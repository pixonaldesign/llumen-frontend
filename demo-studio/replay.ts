import { mkdirSync, rmSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium, type Locator, type Page, type Request } from 'playwright'
import { defaultSlowdown, outputSize, type DemoCamera, type DemoLocator, type DemoScript, type DemoStep, type DemoTarget } from '../src/demo-recorder/types.ts'
import { writeStatus } from './status.ts'
import type { TrackEvent } from './track.ts'

export type Frame = { file: string; t: number }

export type ReplayResult = { frames: Frame[]; events: TrackEvent[]; duration: number }

/** Longest a drag is replayed for, and longest the pointer rests before a drag is let go. */
const MAX_DRAG_MS = 8000
const MAX_REST_MS = 1500
/** How long to wait for a map to stop after a gesture, and how long the correction ease takes. */
const SETTLE_MAX_MS = 3000
const CAMERA_EASE_MS = 600
/**
 * Requests replay waits for. Media streams for as long as a video plays, and Mapbox fetches tiles whenever a map
 * moves, so neither counts; maps report their own readiness instead. Only documents are cut: the app prefetches
 * views in the background while the screen is still animating, and what's visible is covered by the page probe.
 */
const LOADING_REQUESTS = new Set(['document', 'stylesheet', 'script', 'image', 'font', 'fetch', 'xhr'])
const VISIBLE_REQUESTS = new Set(['document'])
const MAPBOX_HOST = /(^|\.)mapbox\.com$/
/** A request open longer than this is a long poll or stuck, not loading. */
const STUCK_REQUEST_MS = 10000
/** How long nothing must load before the app counts as ready, and the longest replay waits for that. */
const READY_QUIET_MS = 400
const READY_MAX_MS = 10000
/** Beat after a wait for loading, so the loaded view is seen before the cursor moves on. */
const LOADED_BEAT_MS = 400
const LOADING_POLL_MS = 50
/** Loading stretches closer than this are cut as one, so a half-loaded view doesn't flash between them. */
const CUT_MERGE_S = 0.3
/** How long a step waits for its target, and how many steps in a row may miss before the replay gives up. */
const RESOLVE_MS = 8000
const MAX_MISSES = 3
/** When a target matches several elements, how close (CSS px) one must be to where the take had it to be used at once. */
const AMBIGUOUS_NEAR_PX = 240

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)

/** Deterministic noise so typing rhythm and paths are identical on every render. */
function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Runs in the page before any app code: restores the recorded storage once, pins the clock and Math.random, and runs
 * the page's time `slowdown` times slower. Everything JavaScript animates by (performance.now, animation frames,
 * timers, event timestamps, Date) slows together; CSS and Web Animations are slowed through CDP, and media here.
 */
function prepareReplay(init: { session: Record<string, string>; local: Record<string, string>; clock: number; seed: number; slowdown: number }) {
  const w = window as unknown as { __LLUMEN_DEMO_REPLAY__: boolean; __LLUMEN_DEMO_REAL_NOW__: () => number }
  w.__LLUMEN_DEMO_REPLAY__ = true
  const k = init.slowdown
  const realPerformanceNow = performance.now.bind(performance)
  w.__LLUMEN_DEMO_REAL_NOW__ = () => performance.timeOrigin + realPerformanceNow()
  if (k !== 1) {
    performance.now = () => realPerformanceNow() / k
    /* Frame timestamps follow the document timeline, which CDP may already slow, so frames get the slowed clock instead. */
    const realRaf = window.requestAnimationFrame.bind(window)
    let frameStamp = -1
    let frameTime = 0
    window.requestAnimationFrame = (callback) =>
      realRaf((stamp) => {
        if (stamp !== frameStamp) {
          frameStamp = stamp
          frameTime = performance.now()
        }
        callback(frameTime)
      })
    const realSetTimeout = window.setTimeout.bind(window)
    const realSetInterval = window.setInterval.bind(window)
    window.setTimeout = ((handler: TimerHandler, ms = 0, ...args: unknown[]) => realSetTimeout(handler, ms * k, ...args)) as typeof setTimeout
    window.setInterval = ((handler: TimerHandler, ms = 0, ...args: unknown[]) => realSetInterval(handler, ms * k, ...args)) as typeof setInterval
    const timeStamp = Object.getOwnPropertyDescriptor(Event.prototype, 'timeStamp')?.get
    if (timeStamp) Object.defineProperty(Event.prototype, 'timeStamp', { configurable: true, get: function (this: Event) { return timeStamp.call(this) / k } })
    document.addEventListener('play', (event) => {
      if (event.target instanceof HTMLMediaElement) event.target.playbackRate = 1 / k
    }, true)
  }
  const MARK = '__llumen_demo_replay_start'
  let realStart = Number(sessionStorage.getItem(MARK))
  if (!realStart) {
    sessionStorage.clear()
    localStorage.clear()
    Object.entries(init.session).forEach(([key, value]) => sessionStorage.setItem(key, value))
    Object.entries(init.local).forEach(([key, value]) => localStorage.setItem(key, value))
    realStart = Date.now()
    sessionStorage.setItem(MARK, String(realStart))
  }
  const offset = init.clock - realStart
  const RealDate = Date
  const demoNow = () => realStart + (RealDate.now() - realStart) / k + offset
  class DemoDate extends RealDate {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(demoNow())
      else super(...(args as [string]))
    }
    static now() {
      return demoNow()
    }
  }
  window.Date = DemoDate as DateConstructor
  let s = init.seed >>> 0
  Math.random = () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Runs in the page before any app code. `__LLUMEN_DEMO_LOADING__()` returns since when (epoch ms) something on screen
 * has been loading, or 0: the document itself, a font, an image, a map (see `demoMaps.ts`) or anything marked
 * `data-demo-loading`.
 */
function installLoadingProbe() {
  const w = window as unknown as {
    __LLUMEN_DEMO_LOADING__: () => number
    __LLUMEN_DEMO_MAPS_LOADING__?: () => boolean
    __LLUMEN_DEMO_REAL_NOW__?: () => number
  }
  const MARKER = '[data-demo-loading]'
  /* Real time, not the page's slowed clock: replay compares it with its own. */
  const now = () => w.__LLUMEN_DEMO_REAL_NOW__?.() ?? performance.timeOrigin + performance.now()
  const onScreen = (el: Element) => {
    const box = el.getBoundingClientRect()
    return (
      box.width > 0 &&
      box.height > 0 &&
      box.bottom > 0 &&
      box.right > 0 &&
      box.top < innerHeight &&
      box.left < innerWidth &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    )
  }
  const loading = () =>
    document.readyState !== 'complete' ||
    document.fonts.status === 'loading' ||
    [...document.querySelectorAll(MARKER)].some(onScreen) ||
    [...document.images].some((img) => !img.complete && onScreen(img)) ||
    (w.__LLUMEN_DEMO_MAPS_LOADING__?.() ?? false)
  let since = 0
  /* Polling notices a skeleton a moment late; the observer notes when it was added, without forcing layout. */
  let markedAt = 0
  new MutationObserver((records) => {
    if (markedAt) return
    const marked = records.some((record) =>
      record.type === 'attributes'
        ? true
        : [...record.addedNodes].some((node) => node instanceof Element && (node.matches(MARKER) || node.querySelector(MARKER) !== null)),
    )
    if (marked) markedAt = now()
  }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-demo-loading'] })
  w.__LLUMEN_DEMO_LOADING__ = () => {
    if (!loading()) since = 0
    else if (!since) since = markedAt || now()
    markedAt = 0
    return since
  }
}

/**
 * Runs in the page: whether the spot the step uses in `el` is hidden under an unrelated layer (an intro, a modal). Its
 * own parts, its ancestors and decorations inside its parent don't count. Off-screen targets get scrolled to, so they
 * pass. Big surfaces like the map can have panels over their middle, hence the spot rather than the centre.
 */
function isCovered(el: Element, [fx, fy]: [number, number]) {
  const box = el.getBoundingClientRect()
  const x = box.left + box.width * fx
  const y = box.top + box.height * fy
  if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false
  const hit = document.elementFromPoint(x, y)
  return hit !== null && !hit.contains(el) && !(el.parentElement ?? el).contains(hit)
}

type Cut = [start: number, end: number]

/**
 * Removes the footage between each cut's start and end and closes the gap; events inside a cut land where it was. The
 * picture on screen when loading finished carries on from the cut, even if nothing repaints after it.
 */
function applyCuts(result: ReplayResult, cuts: Cut[]): ReplayResult {
  const merged: Cut[] = []
  for (const [start, end] of [...cuts].sort((a, b) => a[0] - b[0])) {
    const last = merged[merged.length - 1]
    if (last && start - last[1] < CUT_MERGE_S) last[1] = Math.max(last[1], end)
    else if (end > start) merged.push([start, end])
  }
  if (!merged.length) return result
  const shift = (t: number) => {
    let removed = 0
    for (const [start, end] of merged) {
      if (t >= end) removed += end - start
      else if (t > start) return start - removed
      else break
    }
    return t - removed
  }
  const frames: Frame[] = []
  result.frames.forEach((frame, i) => {
    const cut = merged.find(([start, end]) => frame.t >= start && frame.t < end)
    if (!cut) frames.push({ ...frame, t: shift(frame.t) })
    else if ((result.frames[i + 1]?.t ?? Infinity) >= cut[1]) frames.push({ ...frame, t: shift(cut[1]) })
  })
  const removed = result.duration - shift(result.duration)
  console.log(`Cut ${merged.length} loading ${merged.length === 1 ? 'stretch' : 'stretches'} (${removed.toFixed(1)} s)`)
  return {
    frames,
    events: result.events.map((event) => ({ ...event, t: shift(event.t) })),
    duration: shift(result.duration),
  }
}

function toLocator(page: Page, locator: DemoLocator): Locator {
  switch (locator.kind) {
    case 'testid':
      return page.locator(`[data-demo="${locator.value}"], [data-testid="${locator.value}"]`)
    case 'css':
      return page.locator(locator.value)
    case 'role':
      return page.getByRole(locator.role as Parameters<Page['getByRole']>[0], { name: locator.name, exact: true })
    case 'text':
      return page.getByText(locator.value, { exact: true })
    case 'placeholder':
      return page.getByPlaceholder(locator.value, { exact: true })
  }
}

export async function replay(
  script: DemoScript,
  options: { origin: string; outDir: string; headed?: boolean },
): Promise<ReplayResult> {
  const { format } = script
  const size = outputSize(format)
  /*
   * The page runs this many times slower than real time, so heavy screens still paint a frame for every video frame.
   * Replay paces itself in page time (pageSleep, pageNow) and stamps footage in it; polling stays in real time.
   */
  const slowdown = format.slowdown ?? defaultSlowdown(format.scale)
  const pageSleep = (ms: number) => sleep(ms * slowdown)
  const pageNow = () => Date.now() / slowdown
  const pace = script.pace ?? 1
  const typingSpeed = script.typingSpeed ?? 14
  const random = seeded(script.name.length * 7919 + script.steps.length)
  const framesDir = path.join(options.outDir, 'frames')
  rmSync(framesDir, { recursive: true, force: true })
  mkdirSync(framesDir, { recursive: true })

  const browser = await chromium.launch({
    headless: !options.headed,
    channel: options.headed ? undefined : 'chromium',
    args: [
      /* Without this the screencast is captured at CSS px, ignoring the context's deviceScaleFactor. */
      `--force-device-scale-factor=${format.scale}`,
      '--force-color-profile=srgb',
      '--disable-features=Translate',
      '--autoplay-policy=no-user-gesture-required',
    ],
  })
  const context = await browser.newContext({
    viewport: { width: format.width, height: format.height },
    deviceScaleFactor: format.scale,
    colorScheme: 'dark',
    locale: 'en-US',
  })
  await context.addInitScript(prepareReplay, {
    session: script.start.sessionStorage,
    local: script.start.localStorage,
    clock: script.start.clock,
    seed: 42,
    slowdown,
  })
  await context.addInitScript(installLoadingProbe)
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  const cdp = await context.newCDPSession(page)
  /* CSS transitions and animations, and the Web Animations the app's motion library uses, follow the page's clock. */
  const slowAnimations = () => cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / slowdown }).catch(() => {})
  if (slowdown !== 1) {
    await cdp.send('Animation.enable')
    await slowAnimations()
    page.on('framenavigated', (frame) => {
      if (frame === page.mainFrame()) void slowAnimations()
    })
  }

  const requests = new Map<Request, number>()
  page.on('request', (request) => {
    /* Workers load from blob: URLs that never report finishing. */
    const url = new URL(request.url())
    if (LOADING_REQUESTS.has(request.resourceType()) && url.protocol.startsWith('http') && !MAPBOX_HOST.test(url.hostname)) requests.set(request, Date.now())
  })
  page.on('requestfinished', (request) => requests.delete(request))
  page.on('requestfailed', (request) => requests.delete(request))

  /** Since when (epoch ms) the app has been loading, or 0 when it is ready. `visible` leaves out background requests. */
  async function loadingSince(visible = false) {
    const recent = Date.now() - STUCK_REQUEST_MS
    const started = [...requests]
      .filter(([request, t]) => t > recent && (!visible || VISIBLE_REQUESTS.has(request.resourceType())))
      .map(([, t]) => t)
    /* Between documents there is nothing to ask, and that is loading too. */
    const onPage = await Promise.race([
      page
        .evaluate(() => (window as unknown as { __LLUMEN_DEMO_LOADING__?: () => number }).__LLUMEN_DEMO_LOADING__?.() ?? 0)
        .catch(() => Date.now()),
      sleep(1000).then(() => Date.now()),
    ])
    if (onPage) started.push(onPage)
    return started.length ? Math.min(...started) : 0
  }

  /** Waits until nothing has loaded for a moment. Returns whether there was anything to wait for. */
  async function untilLoaded() {
    if (!(await loadingSince())) return false
    const deadline = Date.now() + READY_MAX_MS * slowdown
    let quietSince = 0
    while (Date.now() < deadline) {
      await sleep(LOADING_POLL_MS)
      if (await loadingSince()) quietSince = 0
      else if (!quietSince) quietSince = Date.now()
      else if (Date.now() - quietSince >= READY_QUIET_MS * slowdown) return true
    }
    const open = [...requests.keys()].slice(0, 3).map((request) => request.url())
    console.warn(`Still loading after ${READY_MAX_MS / 1000} s${open.length ? `: ${open.join(', ')}` : ' (an image, a map or data-demo-loading)'}; carrying on`)
    return true
  }

  const baseUrl = new URL(script.start.path, options.origin).href
  writeStatus(script.name, { phase: 'replaying', message: 'Loading the app' }, true)
  await page.goto(baseUrl, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await pageSleep(1500)
  await untilLoaded()

  /*
   * Frames arrive whenever the page repaints, stamped in page time; encode.ts resamples them to a constant frame rate.
   * Only the newest picture within each video frame is kept, since light screens paint many per frame when slowed.
   */
  const frames: Frame[] = []
  const writes: Promise<void>[] = []
  let t0 = 0
  let pending: { t: number; data: string } | null = null
  const keep = ({ t, data }: { t: number; data: string }) => {
    const file = path.join(framesDir, `${String(frames.length).padStart(6, '0')}.jpg`)
    frames.push({ file, t })
    writes.push(writeFile(file, Buffer.from(data, 'base64')))
  }
  cdp.on('Page.screencastFrame', (frame) => {
    void cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {})
    const real = frame.metadata.timestamp ?? Date.now() / 1000
    if (!t0) t0 = real
    const t = (real - t0) / slowdown
    if (pending && Math.floor(pending.t * format.fps) !== Math.floor(t * format.fps)) keep(pending)
    pending = { t, data: frame.data }
  })
  const startedAt = Date.now() / 1000
  await cdp.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 95,
    maxWidth: size.width,
    maxHeight: size.height,
    everyNthFrame: 1,
  })

  const events: TrackEvent[] = []
  /** Seconds of footage so far, in page time. */
  const toFootage = (realSeconds: number) => (realSeconds - (t0 || startedAt)) / slowdown
  const clock = () => toFootage(Date.now() / 1000)
  const cursor = { x: format.width * 0.62, y: format.height * 0.7 }
  events.push({ t: 0, type: 'move', ...cursor })

  const cuts: Cut[] = []
  let filming = true
  const watching = script.ignoreLoading
    ? (async () => {
        let start: number | null = null
        while (filming) {
          const since = await loadingSince(true)
          if (since && start === null) start = Math.max(0, toFootage(since / 1000))
          else if (!since && start !== null) {
            cuts.push([start, clock()])
            start = null
          }
          await sleep(LOADING_POLL_MS)
        }
        if (start !== null) cuts.push([start, clock()])
      })()
    : Promise.resolve()

  async function moveTo(x: number, y: number) {
    const from = { ...cursor }
    const distance = Math.hypot(x - from.x, y - from.y)
    if (distance < 2) return
    const duration = clamp(280 + distance * 0.45, 380, 1000)
    /* A slight arc reads as a hand, a straight line as a robot. */
    const bend = (random() > 0.5 ? 1 : -1) * Math.min(80, distance * 0.12)
    const cx = (from.x + x) / 2 + (-(y - from.y) / distance) * bend
    const cy = (from.y + y) / 2 + ((x - from.x) / distance) * bend
    const start = pageNow()
    for (;;) {
      const p = Math.min(1, (pageNow() - start) / duration)
      const e = easeInOut(p)
      const px = (1 - e) * (1 - e) * from.x + 2 * (1 - e) * e * cx + e * e * x
      const py = (1 - e) * (1 - e) * from.y + 2 * (1 - e) * e * cy + e * e * y
      await page.mouse.move(px, py)
      cursor.x = px
      cursor.y = py
      events.push({ t: clock(), type: 'move', x: px, y: py })
      if (p >= 1) break
      await sleep(12)
    }
  }

  /** Steps in a row whose target never turned up; past MAX_MISSES the replay has left the take behind. */
  let misses = 0

  /** Where the take had the target, in this viewport. */
  const recordedPoint = (target: DemoTarget) => ({
    x: (target.viewport[0] / script.start.recordedViewport.width) * format.width,
    y: (target.viewport[1] / script.start.recordedViewport.height) * format.height,
  })

  async function resolve(target: DemoTarget, at: [number, number] = [0.5, 0.5]): Promise<Locator | null> {
    const deadline = Date.now() + RESOLVE_MS * slowdown
    const wanted = recordedPoint(target)
    let covered = false
    let fallback: Locator | null = null
    while (Date.now() < deadline) {
      for (const candidate of target.locators) {
        try {
          const base = toLocator(page, candidate)
          const count = await base.count()
          if (!count) continue
          const nth = 'nth' in candidate ? candidate.nth : undefined
          const options = nth !== undefined && nth < count ? [base.nth(nth)] : Array.from({ length: count }, (_, i) => base.nth(i))
          /*
           * Several matches (the same label on a view that is leaving, or on another card) resolve to the one nearest
           * where the take had it. One under something else (an intro, a modal) means the screen isn't there yet.
           */
          let best: { locator: Locator; distance: number } | null = null
          for (const option of options) {
            if (!(await option.isVisible())) continue
            if (await option.evaluate(isCovered, at)) {
              covered = true
              continue
            }
            const box = await option.boundingBox()
            const distance = box ? Math.hypot(box.x + box.width / 2 - wanted.x, box.y + box.height / 2 - wanted.y) : Infinity
            if (!best || distance < best.distance) best = { locator: option, distance }
          }
          if (!best) continue
          /* A far-off match among several is likely the leaving view's; give the screen until the deadline to settle. */
          if (options.length > 1 && best.distance > AMBIGUOUS_NEAR_PX) {
            fallback ??= best.locator
            continue
          }
          misses = 0
          return best.locator
        } catch {
          /* Invalid or stale selector; try the next one. */
        }
      }
      await sleep(150)
    }
    if (fallback) {
      misses = 0
      console.warn(`${target.label} matched several elements, none near where the take had it; using the nearest`)
      return fallback
    }
    misses++
    console.warn(`Could not find ${target.label}${covered ? ' uncovered' : ''}; using its recorded position`)
    return null
  }

  async function pointFor(target: DemoTarget, at: [number, number] = [0.5, 0.5]): Promise<{ x: number; y: number; locator: Locator | null }> {
    const locator = await resolve(target, at)
    if (!locator) return { ...recordedPoint(target), locator }
    let box = await locator.boundingBox()
    const offscreen = box && (box.y < 0 || box.y + box.height > format.height || box.x < 0 || box.x + box.width > format.width)
    if (offscreen) {
      await locator.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' }))
      await pageSleep(700)
      box = await locator.boundingBox()
    }
    if (!box) return { x: cursor.x, y: cursor.y, locator }
    /* Small controls are hit near their middle; big surfaces (the map) keep the exact spot. */
    const small = box.width < 240 && box.height < 120
    const fx = small ? 0.5 + (at[0] - 0.5) * 0.35 : at[0]
    const fy = small ? 0.5 + (at[1] - 0.5) * 0.35 : at[1]
    return { x: box.x + box.width * fx, y: box.y + box.height * fy, locator }
  }

  const current = { step: 0, label: '', landed: false }
  /** Marks the instant the current step happens, once, so edits in Studio can refer to it by number. */
  const land = (x = cursor.x, y = cursor.y) => {
    if (current.landed) return
    current.landed = true
    events.push({ t: clock(), type: 'moment', step: current.step, label: current.label, x, y })
  }
  const focus = (step: DemoStep, x: number, y: number) => {
    land(x, y)
    events.push({ t: clock(), type: 'focus', x, y, step: current.step, ...(step.zoom !== undefined ? { zoom: step.zoom } : {}) })
  }

  /**
   * Lets the map under (x, y) finish moving, then eases it to where it stopped in the take if it is off. Gestures
   * replay closely but not exactly (inertia, tile timing), and clicks on the map land by position, so drift would
   * compound into clicking the wrong place.
   */
  async function settleCamera(x: number, y: number, camera: DemoCamera) {
    const drift = await page.evaluate(
      ({ x, y, camera, maxWait, easeMs }) =>
        new Promise<string | null>((done) => {
          type LiveMap = {
            getContainer(): HTMLElement
            isMoving(): boolean
            getCenter(): { lng: number; lat: number }
            getZoom(): number
            getBearing(): number
            getPitch(): number
            project(lngLat: [number, number]): { x: number; y: number }
            easeTo(options: object): void
            once(type: string, listener: () => void): void
          }
          const maps = (window as unknown as { __LLUMEN_DEMO_MAPS__?: Set<LiveMap> }).__LLUMEN_DEMO_MAPS__
          const el = document.elementFromPoint(x, y)
          const map = el && maps ? [...maps].find((m) => m.getContainer().isConnected && m.getContainer().contains(el)) : undefined
          if (!map) return done(null)
          const deadline = performance.now() + maxWait
          const check = () => {
            if (map.isMoving() && performance.now() < deadline) return void requestAnimationFrame(check)
            const { lng, lat } = map.getCenter()
            const here = map.project([lng, lat])
            const there = map.project(camera.center)
            const px = Math.hypot(here.x - there.x, here.y - there.y)
            const zoom = Math.abs(map.getZoom() - camera.zoom)
            const bearing = Math.abs(((map.getBearing() - camera.bearing + 540) % 360) - 180)
            const pitch = Math.abs(map.getPitch() - camera.pitch)
            if (px <= 2 && zoom <= 0.01 && bearing <= 0.5 && pitch <= 0.5) return done(null)
            const summary = `${px.toFixed(0)} px, zoom ${zoom.toFixed(2)}, bearing ${bearing.toFixed(1)}°, pitch ${pitch.toFixed(1)}°`
            map.once('moveend', () => done(summary))
            map.easeTo({ ...camera, duration: easeMs, essential: true })
          }
          requestAnimationFrame(check)
        }),
      { x, y, camera, maxWait: SETTLE_MAX_MS, easeMs: CAMERA_EASE_MS },
    )
    if (drift) console.log(`Step ${current.step}: map was off by ${drift}; eased back to the recorded camera`)
  }

  async function press(button: 'left' | 'right', clickCount = 1) {
    events.push({ t: clock(), type: 'down' })
    await page.mouse.down({ button, clickCount })
    await pageSleep(70)
    await page.mouse.up({ button, clickCount })
    events.push({ t: clock(), type: 'up' })
  }

  async function run(step: DemoStep) {
    switch (step.kind) {
      case 'click': {
        const { x, y } = await pointFor(step.target, step.at)
        await moveTo(x, y)
        await pageSleep(90)
        focus(step, x, y)
        await press(step.button ?? 'left')
        if (step.clicks === 2) {
          await pageSleep(60)
          await press('left', 2)
        }
        return
      }
      case 'hover': {
        const { x, y } = await pointFor(step.target, step.at)
        await moveTo(x, y)
        if (typeof step.zoom === 'number') focus(step, x, y)
        else land(x, y)
        await pageSleep(700)
        return
      }
      case 'drag': {
        const { x, y } = await pointFor(step.target, step.at)
        await moveTo(x, y)
        focus(step, x, y)
        const button = step.button ?? 'left'
        const modifiers = step.modifiers ?? []
        for (const key of modifiers) await page.keyboard.down(key)
        events.push({ t: clock(), type: 'down' })
        await page.mouse.down({ button })
        const recorded = step.path[step.path.length - 1]?.[2] ?? 0
        /* Real speed when the take has it: a map's inertia depends on how fast the pointer was let go. */
        const duration = step.duration === undefined ? clamp(recorded, 500, 2500) : Math.min(recorded, MAX_DRAG_MS)
        const start = pageNow()
        for (;;) {
          const elapsed = pageNow() - start
          const at = duration ? (Math.min(elapsed, duration) / duration) * recorded : recorded
          const next = step.path.findIndex((point) => point[2] >= at)
          const b = step.path[next === -1 ? step.path.length - 1 : next]
          const a = step.path[Math.max(0, next - 1)] ?? b
          const span = b[2] - a[2] || 1
          const k = clamp((at - a[2]) / span, 0, 1)
          const px = x + a[0] + (b[0] - a[0]) * k
          const py = y + a[1] + (b[1] - a[1]) * k
          await page.mouse.move(px, py)
          cursor.x = px
          cursor.y = py
          events.push({ t: clock(), type: 'move', x: px, y: py })
          if (elapsed >= duration) break
          await sleep(12)
        }
        const rest = clamp((step.duration ?? recorded) - recorded, 0, MAX_REST_MS)
        if (rest) await pageSleep(rest)
        await page.mouse.up({ button })
        for (const key of [...modifiers].reverse()) await page.keyboard.up(key)
        events.push({ t: clock(), type: 'up' })
        if (step.camera) await settleCamera(x, y, step.camera)
        return
      }
      case 'type': {
        const { x, y, locator } = await pointFor(step.target)
        const focused = locator ? await locator.evaluate((el) => el === document.activeElement || el.contains(document.activeElement)) : true
        if (!focused) {
          await moveTo(x, y)
          await pageSleep(90)
          await press('left')
          await pageSleep(200)
        }
        focus(step, x, y)
        if (step.replace) await page.keyboard.press('ControlOrMeta+A')
        const fieldText = () =>
          page.evaluate(() => {
            const el = document.activeElement
            return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.value : (el?.textContent ?? '')
          })
        const start = step.replace ? 0 : (await fieldText()).length
        let typed = 0
        for (const char of step.text) {
          await page.keyboard.type(char)
          typed++
          const base = 1000 / typingSpeed
          await pageSleep(char === ' ' ? base * 1.4 : base * (0.6 + random() * 0.8))
          /* Some fields type for you (the landing bar's demo prompt); let them finish instead of typing over them. */
          if ((await fieldText()).length > start + typed + 1) {
            let last = ''
            const deadline = pageNow() + 15000
            while (pageNow() < deadline) {
              await pageSleep(400)
              const now = await fieldText()
              if (now === last) break
              last = now
            }
            break
          }
        }
        return
      }
      case 'key': {
        land()
        events.push({ t: clock(), type: 'key', key: step.key })
        await page.keyboard.press(step.key)
        return
      }
      case 'scroll': {
        const locator = await resolve(step.target)
        const box = locator ? await locator.boundingBox() : null
        if (box) {
          const inside = cursor.x >= box.x && cursor.x <= box.x + box.width && cursor.y >= box.y && cursor.y <= box.y + box.height
          if (!inside) await moveTo(box.x + box.width / 2, clamp(box.y + box.height / 2, 0, format.height))
        }
        land()
        const target = locator ?? page.locator('html')
        await target.evaluate(
          (el, to) =>
            new Promise<void>((done) => {
              const root = el === document.documentElement || el === document.body
              const scroller = (root ? document.scrollingElement : el) as HTMLElement
              const behavior = scroller.style.scrollBehavior
              scroller.style.scrollBehavior = 'auto'
              const fromTop = scroller.scrollTop
              const fromLeft = scroller.scrollLeft
              const distance = Math.max(Math.abs(to.top - fromTop), Math.abs(to.left - fromLeft))
              const duration = Math.min(1800, Math.max(600, 400 + distance * 0.6))
              const start = performance.now()
              const frame = (now: number) => {
                const p = Math.min(1, (now - start) / duration)
                const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
                scroller.scrollTop = fromTop + (to.top - fromTop) * e
                scroller.scrollLeft = fromLeft + (to.left - fromLeft) * e
                if (p < 1) requestAnimationFrame(frame)
                else {
                  scroller.style.scrollBehavior = behavior
                  done()
                }
              }
              requestAnimationFrame(frame)
            }),
          { top: step.top, left: step.left },
        )
        return
      }
      case 'wheel': {
        const { x, y } = await pointFor(step.target, step.at)
        await moveTo(x, y)
        focus(step, x, y)
        const modifiers = step.modifiers ?? []
        for (const key of modifiers) await page.keyboard.down(key)
        if (step.ticks?.length) {
          const start = pageNow()
          for (const [dx, dy, ms] of step.ticks) {
            const wait = ms - (pageNow() - start)
            if (wait > 0) await pageSleep(wait)
            await page.mouse.wheel(dx, dy)
          }
        } else {
          const ticks = clamp(Math.round(Math.max(Math.abs(step.deltaX), Math.abs(step.deltaY)) / 40), 6, 30)
          for (let i = 0; i < ticks; i++) {
            await page.mouse.wheel(step.deltaX / ticks, step.deltaY / ticks)
            await pageSleep(24)
          }
        }
        for (const key of [...modifiers].reverse()) await page.keyboard.up(key)
        if (step.camera) await settleCamera(x, y, step.camera)
        return
      }
      case 'navigate': {
        const wanted = new URL(step.path, options.origin)
        const same = () => {
          const current = new URL(page.url())
          return current.pathname === wanted.pathname && current.search === wanted.search
        }
        const deadline = Date.now() + 2000 * slowdown
        while (!same() && Date.now() < deadline) await sleep(100)
        if (!same()) await page.goto(wanted.href, { waitUntil: 'load' })
        await pageSleep(800)
        return
      }
      case 'command': {
        land()
        const ran = await page.evaluate((id) => {
          type Listed = { id: string; run: () => void }
          const lists = (window as unknown as { __LLUMEN_DEMO_COMMANDS__?: Set<() => Listed[]> }).__LLUMEN_DEMO_COMMANDS__
          const command = [...(lists ?? [])].flatMap((list) => list()).find((candidate) => candidate.id === id)
          command?.run()
          return Boolean(command)
        }, step.id)
        if (ran) misses = 0
        else {
          misses++
          console.warn(`No palette command ${step.id} (${step.label}) on this screen`)
        }
        return
      }
      case 'wait':
        await pageSleep(step.ms)
        return
    }
  }

  for (let i = 0; i < script.steps.length; i++) {
    const step = script.steps[i]
    const gap = i === 0 ? 0 : step.t - script.steps[i - 1].t
    const pause = (i === 0 ? 900 : clamp(gap * 0.45, 250, 1600)) * pace + (step.pause ?? 0)
    await pageSleep(pause)
    if (await untilLoaded()) await pageSleep(LOADED_BEAT_MS * pace)
    const label =
      'target' in step
        ? step.target.label
        : step.kind === 'key'
          ? step.key
          : step.kind === 'navigate'
            ? step.path
            : step.kind === 'command'
              ? step.label
              : step.kind
    Object.assign(current, { step: i + 1, label: `${step.kind} ${label}`, landed: false })
    writeStatus(script.name, { phase: 'replaying', message: `${step.kind} ${label}`, progress: i / script.steps.length })
    try {
      if (step.kind === 'navigate' || step.kind === 'wait') land()
      await run(step)
    } catch (error) {
      console.warn(`Step ${i + 1} (${step.kind}) failed: ${(error as Error).message}`)
    }
    if (misses >= MAX_MISSES) {
      filming = false
      await watching
      await browser.close()
      throw new Error(
        `Stopped at step ${i + 1}: the last ${misses} steps' targets weren't on screen, so the replay no longer matches the take. ` +
          'Check what the app shows at the start (an intro, a tour, a different view) and that the storage snapshot covers it.',
      )
    }
    land()
  }

  await untilLoaded()
  await pageSleep(1600 * pace)
  const duration = clock()
  filming = false
  await watching
  await cdp.send('Page.stopScreencast')
  if (pending) keep(pending)
  await Promise.all(writes)
  await browser.close()

  if (!frames.length) throw new Error('No frames were captured')
  return applyCuts({ frames, events, duration }, cuts.filter(([start]) => start < duration).map(([start, end]): Cut => [start, Math.min(end, duration)]))
}

import type { Map as MapboxMap } from 'mapbox-gl'
import { demoMapFor, readCamera } from './demoMaps'
import { describeTarget, intendedElement, isInteractive, relativePoint } from './locators'
import type { DemoModifier, DemoStep, DemoTarget } from './types'

const DRAG_THRESHOLD = 6
const DOUBLE_CLICK_MS = 400
const HOVER_DWELL_MS = 700
const GESTURE_IDLE_MS = 300
/** Mapbox starts its inertia after our capture-phase pointerup, so look a moment later to see if the map is still going. */
const SETTLE_CHECK_MS = 80
const SETTLE_MAX_MS = 2500
/** Mapbox scales line-mode wheel deltas by this much. */
const WHEEL_LINE_PX = 40
/** Keys worth replaying on their own; printable keys in a field are covered by `type`. */
const NAMED_KEYS = new Set(['Enter', 'Escape', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace', 'Delete', ' '])
/** Pressed on their own they do nothing; as part of a shortcut they arrive with the key they modify. */
const MODIFIER_KEYS = new Set(['Control', 'Shift', 'Alt', 'Meta'])

type TextField = HTMLInputElement | HTMLTextAreaElement | HTMLElement

const isTextField = (el: EventTarget | null): el is TextField =>
  (el instanceof HTMLInputElement && !['button', 'submit', 'reset', 'checkbox', 'radio', 'range', 'color', 'file'].includes(el.type)) ||
  el instanceof HTMLTextAreaElement ||
  (el instanceof HTMLElement && el.isContentEditable)

const fieldValue = (el: TextField) =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.value : (el.textContent ?? '')

const ignored = (node: EventTarget | null) => node instanceof Element && node.closest('[data-demo-ignore]') !== null

function keyName(event: KeyboardEvent) {
  const mods = [event.ctrlKey && 'Control', event.altKey && 'Alt', event.shiftKey && 'Shift', event.metaKey && 'Meta'].filter(Boolean)
  const key = event.key === ' ' ? 'Space' : event.key.length === 1 ? event.key.toUpperCase() : event.key
  return [...mods, key].join('+')
}

function heldModifiers(event: MouseEvent): DemoModifier[] | undefined {
  const held = (
    [
      [event.altKey, 'Alt'],
      [event.ctrlKey, 'Control'],
      [event.metaKey, 'Meta'],
      [event.shiftKey, 'Shift'],
    ] as const
  )
    .filter(([down]) => down)
    .map(([, name]) => name)
  return held.length ? held : undefined
}

type GestureStep = Extract<DemoStep, { kind: 'drag' | 'wheel' }>

/**
 * Listens to the whole document and reports clean, replayable steps. Pointer jitter is dropped on purpose: only the
 * element, where in it, and roughly when are kept, so replay can redo the motion smoothly.
 */
export function startCapture(onStep: (step: DemoStep) => void, startedAt: number, onMarkZoom: () => void) {
  const now = () => Math.round(performance.now() - startedAt)
  const cleanups: (() => void)[] = []
  const listen = <K extends keyof DocumentEventMap>(type: K, handler: (event: DocumentEventMap[K]) => void, passive = true) => {
    const wrapped = (event: Event) => {
      if (!ignored(event.target)) handler(event as DocumentEventMap[K])
    }
    document.addEventListener(type, wrapped, { capture: true, passive })
    cleanups.push(() => document.removeEventListener(type, wrapped, { capture: true }))
  }

  /* ⌥Z marks the next step for the camera; it is never replayed, and must not type "Ω" into a field. */
  listen(
    'keydown',
    (event) => {
      if (!event.altKey || event.code !== 'KeyZ' || event.metaKey || event.ctrlKey) return
      event.preventDefault()
      event.stopImmediatePropagation()
      if (!event.repeat) onMarkZoom()
    },
    false,
  )

  let lastClick: { step: Extract<DemoStep, { kind: 'click' }>; el: Element; at: number } | null = null
  let pendingHover: Extract<DemoStep, { kind: 'hover' }> | null = null
  const emit = (step: DemoStep) => {
    flushTyping()
    flushWheel()
    settleGesture()
    if (pendingHover && step.kind === 'click' && pendingHover.target.label === step.target.label) pendingHover = null
    if (pendingHover) onStep(pendingHover)
    pendingHover = null
    onStep(step)
  }

  /*
   * A drag or wheel on a map waits for the map to stop (inertia, zoom easing) and keeps the camera it stopped at.
   * Anything that happens next settles it straight away, so steps stay in order.
   */
  let gesture: { step: GestureStep; map: MapboxMap; timer: number; stop: () => void } | null = null
  function settleGesture() {
    if (!gesture) return
    const { step, map, timer, stop } = gesture
    gesture = null
    window.clearTimeout(timer)
    stop()
    onStep({ ...step, camera: readCamera(map) })
  }
  function emitGesture(step: GestureStep, el: Element) {
    settleGesture()
    const map = demoMapFor(el)
    if (!map) return onStep(step)
    const onMoveEnd = () => settleGesture()
    map.on('moveend', onMoveEnd)
    const timer = window.setTimeout(() => {
      if (!gesture) return
      if (!map.isMoving()) settleGesture()
      else gesture.timer = window.setTimeout(settleGesture, SETTLE_MAX_MS)
    }, SETTLE_CHECK_MS)
    gesture = { step, map, timer, stop: () => map.off('moveend', onMoveEnd) }
  }

  /* Typing: one step per field visit, holding the final text rather than each keystroke. */
  const initialValues = new WeakMap<Element, string>()
  let typing: { el: TextField; target: DemoTarget; t: number } | null = null
  const flushTyping = () => {
    if (!typing) return
    const { el, target, t } = typing
    typing = null
    const initial = initialValues.get(el) ?? ''
    const text = fieldValue(el)
    initialValues.set(el, text)
    if (text === initial) return
    const replace = initial !== '' && !text.startsWith(initial)
    const step: DemoStep = { kind: 'type', t, target, text: replace ? text : text.slice(initial.length), replace }
    settleGesture()
    if (pendingHover) onStep(pendingHover)
    pendingHover = null
    onStep(step)
  }
  listen('focusin', (event) => {
    if (isTextField(event.target)) initialValues.set(event.target, fieldValue(event.target))
  })
  listen('input', (event) => {
    const el = event.target
    if (!isTextField(el)) return
    if (typing && typing.el !== el) flushTyping()
    if (!typing) {
      if (!initialValues.has(el)) initialValues.set(el, '')
      const box = el.getBoundingClientRect()
      typing = { el, t: now(), target: describeTarget(el, [box.left + box.width / 2, box.top + box.height / 2]) }
    }
  })
  listen('focusout', (event) => {
    if (typing?.el === event.target) flushTyping()
  })

  listen('keydown', (event) => {
    if (event.repeat || event.isComposing || MODIFIER_KEYS.has(event.key)) return
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') return
    if (event.altKey && event.code === 'KeyZ') return
    const inField = isTextField(event.target)
    const modified = event.metaKey || event.ctrlKey || event.altKey
    if (inField && !modified && !['Enter', 'Escape', 'Tab', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
    if (!modified && !NAMED_KEYS.has(event.key)) return
    if (inField && modified && ['a', 'c', 'v', 'x', 'z'].includes(event.key.toLowerCase())) return
    emit({ kind: 'key', t: now(), key: keyName(event) })
  })

  /* Pointer: press → release is a click unless it travelled, then it is a drag with its path. */
  let press: {
    el: Element
    target: DemoTarget
    at: [number, number]
    x: number
    y: number
    t: number
    startedAt: number
    button: 'left' | 'right'
    modifiers: DemoModifier[] | undefined
    path: [number, number, number][]
    dragging: boolean
    /** Dragging a scrollbar: the scroll step already covers it. */
    scrolled: boolean
  } | null = null
  listen('pointerdown', (event) => {
    if (!event.isPrimary || event.button > 2 || event.button === 1) return
    window.clearTimeout(hoverTimer)
    settleGesture()
    const el = intendedElement(event.target as Element)
    press = {
      el,
      target: describeTarget(el, [event.clientX, event.clientY]),
      at: relativePoint(el, event.clientX, event.clientY),
      x: event.clientX,
      y: event.clientY,
      t: now(),
      startedAt: performance.now(),
      button: event.button === 2 ? 'right' : 'left',
      modifiers: heldModifiers(event),
      path: [],
      dragging: false,
      scrolled: false,
    }
  })
  listen('pointermove', (event) => {
    if (press) {
      const dx = event.clientX - press.x
      const dy = event.clientY - press.y
      if (!press.dragging && Math.hypot(dx, dy) > DRAG_THRESHOLD) press.dragging = true
      if (press.dragging) press.path.push([Math.round(dx), Math.round(dy), Math.round(performance.now() - press.startedAt)])
      return
    }
    trackHover(event)
  })
  listen('pointerup', (event) => {
    if (!press || !event.isPrimary) return
    const current = press
    press = null
    if (current.scrolled) {
      flushScroll()
      lastClick = null
      return
    }
    if (current.dragging) {
      flushTyping()
      flushWheel()
      settleGesture()
      if (pendingHover) onStep(pendingHover)
      pendingHover = null
      const step: GestureStep = {
        kind: 'drag',
        t: current.t,
        target: current.target,
        at: current.at,
        path: simplify(current.path),
        duration: Math.round(performance.now() - current.startedAt),
        ...(current.button === 'right' ? { button: 'right' as const } : {}),
        ...(current.modifiers ? { modifiers: current.modifiers } : {}),
      }
      emitGesture(step, current.el)
      lastClick = null
      return
    }
    if (
      lastClick &&
      lastClick.el === current.el &&
      current.button === 'left' &&
      performance.now() - lastClick.at < DOUBLE_CLICK_MS &&
      lastClick.step.clicks !== 2
    ) {
      lastClick.step.clicks = 2
      lastClick.at = performance.now()
      return
    }
    const step: Extract<DemoStep, { kind: 'click' }> = {
      kind: 'click',
      t: current.t,
      target: current.target,
      at: current.at,
      ...(current.button === 'right' ? { button: 'right' as const } : {}),
    }
    lastClick = { step, el: current.el, at: performance.now() }
    emit(step)
  })

  /* Hover: resting on something interactive without clicking it is worth showing. */
  let hoverEl: Element | null = null
  let hoverTimer = 0
  function trackHover(event: PointerEvent) {
    const raw = event.target instanceof Element ? event.target : null
    const el = raw ? intendedElement(raw) : null
    if (el === hoverEl) return
    hoverEl = el
    window.clearTimeout(hoverTimer)
    if (!el || !isInteractive(el) || ignored(el)) return
    const { clientX, clientY } = event
    const t = now()
    hoverTimer = window.setTimeout(() => {
      if (hoverEl !== el) return
      flushTyping()
      if (pendingHover) onStep(pendingHover)
      pendingHover = { kind: 'hover', t, target: describeTarget(el, [clientX, clientY]), at: relativePoint(el, clientX, clientY) }
    }, HOVER_DWELL_MS)
  }
  cleanups.push(() => window.clearTimeout(hoverTimer))

  /* Scrolling: settle on where each scroller ended up. A wheel that scrolled nothing (a map zoom) is kept as a wheel. */
  let wheel: {
    el: Element
    x: number
    y: number
    deltaX: number
    deltaY: number
    ticks: [number, number, number][]
    modifiers: Set<DemoModifier>
    t: number
    startedAt: number
    scrolled: boolean
  } | null = null
  let wheelTimer = 0
  const scrolled = new Map<Element, { t: number; target: DemoTarget }>()
  let scrollTimer = 0
  function flushWheel() {
    window.clearTimeout(wheelTimer)
    const current = wheel
    wheel = null
    if (current && !current.scrolled && (current.deltaX || current.deltaY)) {
      const el = intendedElement(current.el)
      emitGesture(
        {
          kind: 'wheel',
          t: current.t,
          target: describeTarget(el, [current.x, current.y]),
          at: relativePoint(el, current.x, current.y),
          deltaX: Math.round(current.deltaX),
          deltaY: Math.round(current.deltaY),
          ticks: current.ticks,
          ...(current.modifiers.size ? { modifiers: [...current.modifiers] } : {}),
        },
        current.el,
      )
    }
    flushScroll()
  }
  function flushScroll() {
    window.clearTimeout(scrollTimer)
    if (scrolled.size) settleGesture()
    scrolled.forEach(({ t, target }, el) => {
      const scroller = el === document.documentElement ? document.scrollingElement ?? el : el
      onStep({ kind: 'scroll', t, target, top: Math.round(scroller.scrollTop), left: Math.round(scroller.scrollLeft) })
    })
    scrolled.clear()
  }
  listen('wheel', (event) => {
    if (!wheel) {
      settleGesture()
      wheel = {
        el: event.target as Element,
        x: event.clientX,
        y: event.clientY,
        deltaX: 0,
        deltaY: 0,
        ticks: [],
        modifiers: new Set(),
        t: now(),
        startedAt: performance.now(),
        scrolled: false,
      }
    }
    const scale = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? WHEEL_LINE_PX : 1
    const dx = event.deltaX * scale
    const dy = event.deltaY * scale
    wheel.deltaX += dx
    wheel.deltaY += dy
    wheel.ticks.push([Number(dx.toFixed(2)), Number(dy.toFixed(2)), Math.round(performance.now() - wheel.startedAt)])
    heldModifiers(event)?.forEach((name) => wheel!.modifiers.add(name))
    window.clearTimeout(wheelTimer)
    wheelTimer = window.setTimeout(flushWheel, GESTURE_IDLE_MS)
  })
  listen('scroll', (event) => {
    if (!wheel && !press) return
    const raw = event.target === document ? document.documentElement : (event.target as Element)
    if (wheel) wheel.scrolled = true
    if (press?.dragging) press.scrolled = true
    if (!scrolled.has(raw)) {
      const box = raw.getBoundingClientRect()
      const point: [number, number] = wheel ? [wheel.x, wheel.y] : [box.left + box.width / 2, box.top + box.height / 2]
      flushTyping()
      scrolled.set(raw, { t: now(), target: describeTarget(raw, point) })
    }
    window.clearTimeout(scrollTimer)
    scrollTimer = window.setTimeout(flushScroll, GESTURE_IDLE_MS)
  })

  return () => {
    flushTyping()
    flushWheel()
    settleGesture()
    if (pendingHover) onStep(pendingHover)
    pendingHover = null
    cleanups.forEach((cleanup) => cleanup())
  }
}

/** Keeps a drag's shape with far fewer points: one every ~40 ms, plus the last. */
function simplify(path: [number, number, number][]) {
  const out: [number, number, number][] = []
  for (const point of path) {
    const last = out[out.length - 1]
    if (!last || point[2] - last[2] >= 40) out.push(point)
  }
  const end = path[path.length - 1]
  if (end && out[out.length - 1] !== end) out.push(end)
  return out
}

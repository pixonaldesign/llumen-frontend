/**
 * The marker designs for the risk map. Each draws one area on a 2D canvas over the map, in the order the
 * renderer calls it (farthest first), from the same `MarkerFrame`: so a design is one function, and the
 * dropdown's previews draw with the very code the map does.
 */
import { RISK_BANDS, type RiskMarker } from './riskAreas'

export type MarkerStyleId = 'glow' | 'radar' | 'beacon' | 'gauge' | 'pin' | 'original'

export type MarkerFrame = {
  ctx: CanvasRenderingContext2D
  marker: Pick<RiskMarker, 'value' | 'band'>
  /** Its place on the ground, px. */
  x: number
  y: number
  /** 1 when a grid cell is 40 px wide: how big upright marks draw. */
  size: number
  /** Px on screen per metre east, north and up from its place. */
  east: readonly [number, number]
  north: readonly [number, number]
  up: number
  /** 0 to 1 as it arrives. */
  grow: number
  /** 0 to 1 under the pointer or selected. */
  focus: number
  /** Seconds, for designs that move; offset per marker so neighbours don't move in step. */
  time: number
  phase: number
}

export type MarkerStyle = {
  id: MarkerStyleId
  name: string
  hint: string
  /** Redraws every frame, not only when the map moves. */
  animated?: boolean
  draw: (frame: MarkerFrame) => void
  /** Px above its place where its body sits, for the pointer and the details card. */
  anchor: (frame: Pick<MarkerFrame, 'marker' | 'size' | 'up'>) => { rise: number; radius: number }
}

const TAU = Math.PI * 2
const COLORS = RISK_BANDS.map((band) => band.color)
const RGB = COLORS.map((color) => [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16)) as [number, number, number])

const tint = (band: number, alpha: number) => {
  const [r, g, b] = RGB[band]
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
/** The band colour moved towards white (positive) or black (negative). */
const shade = (band: number, by: number, alpha = 1) => {
  const to = by > 0 ? 255 : 0
  const [r, g, b] = RGB[band].map((c) => Math.round(c + (to - c) * Math.abs(by)))
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

/** A circle lying on the ground, `radius` in metres; stroked or filled by the caller in screen px. */
function groundCircle({ ctx, x, y, east, north }: MarkerFrame, radius: number, from = 0, to = TAU) {
  ctx.save()
  ctx.transform(east[0], east[1], north[0], north[1], x, y)
  ctx.beginPath()
  ctx.arc(0, 0, Math.max(0, radius), from, to)
  ctx.restore()
}

/** A soft radial light lying on the ground. */
function groundGlow(frame: MarkerFrame, radius: number, alpha: number) {
  const { ctx, x, y, east, north, marker } = frame
  ctx.save()
  ctx.transform(east[0], east[1], north[0], north[1], x, y)
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
  light.addColorStop(0, tint(marker.band, alpha))
  light.addColorStop(0.35, tint(marker.band, alpha * 0.42))
  light.addColorStop(1, tint(marker.band, 0))
  ctx.fillStyle = light
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, TAU)
  ctx.fill()
  ctx.restore()
}

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath()
  ctx.arc(x, y, Math.max(0, radius), 0, TAU)
}

function digits(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, color: string) {
  ctx.font = `600 ${px}px 'Innovator Grotesk', system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = color
  ctx.fillText(text, x, y + px * 0.35)
}

/* —— 1 · Glow: city lights. Risk is brightness, so low areas fall back to a spark. —— */

const GLOW_RADIUS = [46, 92, 150, 205]
const GLOW_ALPHA = [0.3, 0.42, 0.55, 0.72]
const GLOW_CORE = [1.4, 2, 2.7, 3.5]

const glow: MarkerStyle = {
  id: 'glow',
  name: 'Glow',
  hint: 'Light on the ground, brighter with risk',
  animated: true,
  draw: (frame) => {
    const { ctx, marker, x, y, size, grow, focus, time, phase } = frame
    const { band } = marker
    const breathe = band === 3 ? 1 + 0.1 * Math.sin(time * 1.9 + phase * TAU) : 1
    ctx.globalCompositeOperation = 'lighter'
    groundGlow(frame, GLOW_RADIUS[band] * grow * breathe * (1 + focus * 0.25), GLOW_ALPHA[band] * grow * (1 + focus * 0.4))
    ctx.globalCompositeOperation = 'source-over'
    const core = GLOW_CORE[band] * size * grow * (1 + focus * 0.5)
    const halo = ctx.createRadialGradient(x, y, 0, x, y, core * 3.4)
    halo.addColorStop(0, shade(band, 0.35, 0.95))
    halo.addColorStop(0.3, tint(band, 0.6))
    halo.addColorStop(1, tint(band, 0))
    ctx.fillStyle = halo
    disc(ctx, x, y, core * 3.4)
    ctx.fill()
    ctx.fillStyle = shade(band, band === 0 ? 0.55 : 0.86)
    disc(ctx, x, y, core)
    ctx.fill()
  },
  anchor: ({ size }) => ({ rise: 0, radius: 12 * size }),
}

/* —— 2 · Radar: rings lying on the streets, each band adding one. —— */

const RADAR_RADIUS = [17, 36, 54, 64]

const radar: MarkerStyle = {
  id: 'radar',
  name: 'Radar',
  hint: 'Rings on the ground, pulsing when critical',
  animated: true,
  draw: (frame) => {
    const { ctx, marker, x, y, size, grow, focus, time, phase } = frame
    const { band } = marker
    const radius = RADAR_RADIUS[band] * grow * (1 + focus * 0.18)
    const line = Math.max(0.8, Math.min(1.6, 1.3 * size))
    if (band === 3) {
      const swell = (time * 0.42 + phase) % 1
      groundCircle(frame, radius * (1 + swell * 1.15))
      ctx.strokeStyle = tint(band, 0.7 * (1 - swell) * grow)
      ctx.lineWidth = line
      ctx.stroke()
    }
    groundCircle(frame, radius)
    ctx.fillStyle = tint(band, [0.14, 0.2, 0.26, 0.36][band] + focus * 0.15)
    ctx.fill()
    ctx.strokeStyle = tint(band, band === 0 ? 0.6 : 0.95)
    ctx.lineWidth = line
    ctx.stroke()
    if (band >= 2) {
      groundCircle(frame, radius * 0.56)
      ctx.fillStyle = tint(band, 0.34)
      ctx.fill()
      const turn = time * 0.25 + phase * TAU
      ctx.lineWidth = line * 1.15
      ctx.strokeStyle = shade(band, 0.45, 0.95)
      for (let arc = 0; arc < 3; arc += 1) {
        groundCircle(frame, radius * 0.78, turn + (arc * TAU) / 3, turn + (arc * TAU) / 3 + 1.15)
        ctx.stroke()
      }
    }
    ctx.fillStyle = band === 0 ? shade(band, 0.5) : '#fff'
    disc(ctx, x, y, [1.2, 1.7, 2.3, 2.8][band] * size * grow * (1 + focus * 0.4))
    ctx.fill()
  },
  anchor: ({ size }) => ({ rise: 0, radius: 13 * size }),
}

/* —— 3 · Beacon: a lit stem as tall as the risk, with a glass bead on top. —— */

const beaconHeight = (value: number) => 10 + 250 * (value / 100) ** 1.7
const BEAD = [2.3, 4.1, 6.4, 8.6]

const beacon: MarkerStyle = {
  id: 'beacon',
  name: 'Beacon',
  hint: 'Stems that rise with risk',
  draw: (frame) => {
    const { ctx, marker, x, y, size, up, grow, focus } = frame
    const { band, value } = marker
    const top = y - beaconHeight(value) * up * grow
    if (band > 0) groundGlow(frame, [0, 30, 44, 58][band], 0.5 * grow)
    groundCircle(frame, [7, 10, 13, 16][band] * grow)
    ctx.strokeStyle = tint(band, 0.8)
    ctx.lineWidth = 1
    ctx.stroke()
    const stem = ctx.createLinearGradient(0, y, 0, top)
    stem.addColorStop(0, tint(band, 0.08))
    stem.addColorStop(1, shade(band, 0.3, 0.95))
    ctx.strokeStyle = stem
    ctx.lineWidth = Math.max(0.9, [0.9, 1.2, 1.7, 2.1][band] * size) * (1 + focus * 0.4)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x, top)
    ctx.stroke()
    const bead = BEAD[band] * size * grow * (1 + focus * 0.3)
    if (band >= 2) {
      const halo = ctx.createRadialGradient(x, top, bead * 0.8, x, top, bead * 2.3)
      halo.addColorStop(0, tint(band, 0.42))
      halo.addColorStop(1, tint(band, 0))
      ctx.fillStyle = halo
      disc(ctx, x, top, bead * 2.3)
      ctx.fill()
    }
    const glass = ctx.createRadialGradient(x - bead * 0.35, top - bead * 0.45, 0, x, top, bead)
    glass.addColorStop(0, shade(band, 0.72))
    glass.addColorStop(0.45, shade(band, 0.06))
    glass.addColorStop(1, shade(band, -0.42))
    ctx.fillStyle = glass
    disc(ctx, x, top, bead)
    ctx.fill()
    if (band > 0) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
      ctx.lineWidth = Math.max(0.5, 0.7 * size)
      ctx.stroke()
    }
  },
  anchor: ({ marker, size, up }) => ({ rise: beaconHeight(marker.value) * up, radius: Math.max(8, BEAD[marker.band] * size + 3) }),
}

/* —— 4 · Gauge: a dark glass dial, its arc and number the predicted risk. —— */

const DIAL = [3, 6.8, 10.4, 12.6]
/** A number under this many px is a smudge; the arc alone still reads. */
const MIN_DIGITS_PX = 8

const gauge: MarkerStyle = {
  id: 'gauge',
  name: 'Gauge',
  hint: 'A dial that reads the exact risk',
  draw: ({ ctx, marker, x, y, size, grow, focus }) => {
    const { band, value } = marker
    if (band === 0 && focus < 0.05) {
      ctx.strokeStyle = tint(band, 0.9)
      ctx.lineWidth = Math.max(0.8, 1.1 * size)
      disc(ctx, x, y - DIAL[0] * size, DIAL[0] * size * grow)
      ctx.stroke()
      return
    }
    const radius = DIAL[band] * size * grow * (1 + focus * (band === 0 ? 2.6 : 0.5))
    const cy = y - radius
    const line = Math.max(1, radius * 0.17)
    ctx.save()
    if (band >= 2) {
      ctx.shadowColor = 'rgba(4, 6, 14, 0.7)'
      ctx.shadowBlur = 8 * size
      ctx.shadowOffsetY = 3 * size
    }
    ctx.fillStyle = band === 3 ? shade(band, -0.72, 0.96) : 'rgba(13, 16, 28, 0.92)'
    disc(ctx, x, cy, radius)
    ctx.fill()
    ctx.restore()
    ctx.lineCap = 'round'
    ctx.lineWidth = line
    ctx.strokeStyle = tint(band, 0.26)
    disc(ctx, x, cy, radius - line * 0.5)
    ctx.stroke()
    ctx.strokeStyle = COLORS[band]
    ctx.beginPath()
    ctx.arc(x, cy, Math.max(0, radius - line * 0.5), -TAU / 4, -TAU / 4 + TAU * Math.max(0.04, value / 100) * grow)
    ctx.stroke()
    const px = radius * 0.92
    if (px >= MIN_DIGITS_PX) digits(ctx, String(value), x, cy, px, '#fff')
    else if (band > 0) {
      ctx.fillStyle = tint(band, 0.95)
      disc(ctx, x, cy, radius * 0.28)
      ctx.fill()
    }
  },
  anchor: ({ marker, size }) => ({ rise: DIAL[marker.band] * size, radius: Math.max(8, DIAL[marker.band] * size) }),
}

/* —— 5 · Pin: a teardrop with a rank mark, so the band reads without its colour. —— */

const PIN = [0, 6, 9.6, 12]
const pinRise = (head: number) => head * 2.05

function chevron(ctx: CanvasRenderingContext2D, x: number, y: number, width: number) {
  ctx.moveTo(x - width, y + width * 0.5)
  ctx.lineTo(x, y - width * 0.5)
  ctx.lineTo(x + width, y + width * 0.5)
}

const pin: MarkerStyle = {
  id: 'pin',
  name: 'Pin',
  hint: 'Rank marks: one chevron, two, then a warning',
  draw: (frame) => {
    const { ctx, marker, x, y, size, grow, focus } = frame
    const { band } = marker
    if (band === 0) {
      groundCircle(frame, 11 * grow * (1 + focus * 0.6))
      ctx.fillStyle = tint(band, 0.3)
      ctx.fill()
      ctx.strokeStyle = tint(band, 0.9)
      ctx.lineWidth = 1
      ctx.stroke()
      return
    }
    groundGlow(frame, [0, 22, 34, 44][band], 0.75 * grow)
    const head = PIN[band] * size * grow * (1 + focus * 0.28)
    if (head < 0.5) return
    const cy = y - pinRise(head)
    const lean = 0.62
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x - head * 0.2, y - head * 0.62, x - Math.cos(lean) * head, cy + Math.sin(lean) * head)
    ctx.arc(x, cy, head, Math.PI - lean, lean)
    ctx.quadraticCurveTo(x + head * 0.2, y - head * 0.62, x, y)
    ctx.closePath()
    const body = ctx.createLinearGradient(x, cy - head, x, y)
    body.addColorStop(0, shade(band, 0.26))
    body.addColorStop(0.5, COLORS[band])
    body.addColorStop(1, shade(band, -0.38))
    ctx.fillStyle = body
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.lineWidth = Math.max(0.6, 0.8 * size)
    ctx.stroke()
    ctx.fillStyle = 'rgba(14, 12, 24, 0.86)'
    disc(ctx, x, cy, head * 0.68)
    ctx.fill()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = Math.max(0.9, head * 0.15)
    ctx.beginPath()
    if (band === 1) chevron(ctx, x, cy, head * 0.3)
    else if (band === 2) {
      chevron(ctx, x, cy - head * 0.16, head * 0.3)
      chevron(ctx, x, cy + head * 0.2, head * 0.3)
    } else {
      ctx.moveTo(x, cy - head * 0.36)
      ctx.lineTo(x, cy + head * 0.06)
      ctx.moveTo(x, cy + head * 0.36)
      ctx.lineTo(x, cy + head * 0.361)
    }
    ctx.stroke()
  },
  anchor: ({ marker, size }) => {
    const head = PIN[marker.band] * size
    return { rise: pinRise(head), radius: Math.max(8, head) }
  },
}

/* —— What the story shipped with, to compare against. —— */

const ORIGINAL = ['#081230', '#2c1560', '#d8500f', '#e01222']

const original: MarkerStyle = {
  id: 'original',
  name: 'Original',
  hint: 'The current flat circles, for comparison',
  draw: ({ ctx, marker, x, y, size, grow, focus }) => {
    const radius = 9 * size * grow * (1 + focus * 0.2)
    ctx.fillStyle = ORIGINAL[marker.band]
    disc(ctx, x, y, radius)
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = Math.max(0.7, radius * 0.12)
    disc(ctx, x, y, radius * 0.42)
    ctx.stroke()
    ctx.fillStyle = '#fff'
    disc(ctx, x, y, radius * 0.17)
    ctx.fill()
  },
  anchor: ({ size }) => ({ rise: 0, radius: 9 * size }),
}

/** The five designs, then the original. */
export const MARKER_STYLES: readonly MarkerStyle[] = [glow, radar, beacon, gauge, pin, original]
export const DEFAULT_MARKER_STYLE: MarkerStyleId = 'glow'

export const markerStyle = (id: MarkerStyleId) => MARKER_STYLES.find((style) => style.id === id) ?? MARKER_STYLES[0]

const STYLE_PARAM = 'marker'

/** The design in the URL, so a link opens on it. */
export function readMarkerStyle(): MarkerStyleId {
  const id = new URLSearchParams(window.location.search).get(STYLE_PARAM)
  return MARKER_STYLES.find((style) => style.id === id)?.id ?? DEFAULT_MARKER_STYLE
}

export function writeMarkerStyle(id: MarkerStyleId) {
  const url = new URL(window.location.href)
  url.searchParams.set(STYLE_PARAM, id)
  window.history.replaceState(window.history.state, '', url)
}

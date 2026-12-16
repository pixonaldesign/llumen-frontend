/**
 * The marker designs for the risk map, each built from a map on the reference board: flat colour, hairlines
 * and plain shapes, no glow, gradient or pulse. Each draws one area on a 2D canvas over the map, in the order
 * the renderer calls it (farthest first), from the same `MarkerFrame`: so a design is one function, and the
 * dropdown's previews draw with the very code the map does. Low areas stay small in all of them, so the
 * risky ones read first.
 */
import { RISK_BANDS, type RiskMarker } from './riskAreas'

export type MarkerStyleId = 'disc' | 'outline' | 'tag' | 'original'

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
}

export type MarkerStyle = {
  id: MarkerStyleId
  name: string
  hint: string
  draw: (frame: MarkerFrame) => void
  /** Px above its place where its body's centre sits, and how far that body reaches, for the pointer and the details card. */
  anchor: (frame: Pick<MarkerFrame, 'marker' | 'size' | 'up'>) => { rise: number; radius: number }
}

type Ctx = CanvasRenderingContext2D

const TAU = Math.PI * 2
const COLORS = RISK_BANDS.map((band) => band.color)
const RGB = COLORS.map((color) => [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16)) as [number, number, number])
const WHITE = '#fff'
const INK = '#0e1017'
/** The streets' own dark: a hairline of it keeps overlapping marks apart. */
const GAP = 'rgba(16, 18, 28, 0.9)'
/** A number under this many px is a smudge. */
const MIN_DIGITS_PX = 7
/** The risk, %, from which the Value tag and Ground disc single an area out. */
const WORST_FROM = 80
/** The smallest body a pointer can comfortably hit. */
const MIN_HIT_PX = 8

const tint = (band: number, alpha: number) => `rgba(${RGB[band].join(', ')}, ${alpha})`

function disc(ctx: Ctx, x: number, y: number, radius: number) {
  ctx.beginPath()
  ctx.arc(x, y, Math.max(0, radius), 0, TAU)
}

/** A circle lying on the ground, `radius` in metres; stroked or filled by the caller in screen px. */
function groundCircle({ ctx, x, y, east, north }: MarkerFrame, radius: number) {
  ctx.save()
  ctx.transform(east[0], east[1], north[0], north[1], x, y)
  disc(ctx, 0, 0, radius)
  ctx.restore()
}

function digits(ctx: Ctx, text: string, x: number, y: number, px: number, color: string) {
  ctx.font = `600 ${px}px 'Innovator Grotesk', system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = color
  ctx.fillText(text, x, y + px * 0.35)
}

/** A triangle with rounded corners, standing on its base and centred on its body. */
function triangle(ctx: Ctx, x: number, y: number, half: number) {
  const corner = half * 0.3
  const top = y - half * 1.02
  const foot = y + half * 0.74
  ctx.beginPath()
  ctx.moveTo(x, foot)
  ctx.arcTo(x + half, foot, x, top, corner)
  ctx.arcTo(x, top, x - half, foot, corner)
  ctx.arcTo(x - half, foot, x, foot, corner)
  ctx.closePath()
}

function exclamation(ctx: Ctx, x: number, y: number, half: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(x - half * 0.19, y - half, half * 0.38, half * 1.24, half * 0.19)
  ctx.fill()
  disc(ctx, x, y + half * 0.76, half * 0.24)
  ctx.fill()
}

/** What each band reads as without its colour: a ring, an exclamation mark, then a warning triangle. */
function glyph(ctx: Ctx, band: number, x: number, y: number, half: number, color: string, behind: string) {
  if (band === 3) {
    triangle(ctx, x, y - half * 0.08, half * 1.15)
    ctx.fillStyle = color
    ctx.fill()
    exclamation(ctx, x, y + half * 0.06, half * 0.5, behind)
  } else if (band === 2) exclamation(ctx, x, y, half * 0.95, color)
  else {
    disc(ctx, x, y, half * 0.6)
    ctx.strokeStyle = color
    ctx.lineWidth = half * 0.42
    ctx.stroke()
  }
}

/** The small tail under a round marker. */
function pointer(ctx: Ctx, x: number, top: number, half: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x - half, top)
  ctx.lineTo(x + half, top)
  ctx.lineTo(x, top + half * 1.1)
  ctx.closePath()
  ctx.fill()
}

/* —— 1 · Disc: a flat token lying on the streets, with a dashed ring round the worst. —— */

const DISC_M = [12, 31, 42, 52]
const DASHED_M = 74

const token: MarkerStyle = {
  id: 'disc',
  name: 'Ground disc',
  hint: 'From the traffic management screen',
  draw: (frame) => {
    const { ctx, marker, x, y, east, north, size, grow, focus } = frame
    const { band } = marker
    const radius = DISC_M[band] * grow * (1 + focus * 0.16)
    if (marker.value >= WORST_FROM || focus > 0.02) {
      groundCircle(frame, Math.max(DASHED_M, radius * 1.22) * Math.min(1, grow))
      ctx.setLineDash([3.2 * size, 2.6 * size])
      ctx.strokeStyle = WHITE
      ctx.lineWidth = Math.max(0.8, size)
      ctx.stroke()
      ctx.setLineDash([])
    }
    groundCircle(frame, radius)
    ctx.fillStyle = band === 0 ? '#c3c9d6' : COLORS[band]
    ctx.fill()
    if (band === 0) return
    ctx.save()
    ctx.transform(east[0], east[1], -north[0], -north[1], x, y)
    glyph(ctx, band, 0, 0, radius * 0.56, INK, COLORS[band])
    ctx.restore()
  },
  anchor: ({ size }) => ({ rise: 0, radius: Math.max(MIN_HIT_PX, 12 * size) }),
}

/* —— 2 · Outline: a thin ring and its mark in one colour, floating over a hollow dot on the ground. —— */

const OUTLINE = [0, 6, 8.6, 10.6]
/** From the dot on the ground up to the ring. */
const OUTLINE_LIFT = 8.5

const outline: MarkerStyle = {
  id: 'outline',
  name: 'Outline',
  hint: 'From the crypto globe',
  draw: ({ ctx, marker: { band }, x, y, size, grow, focus }) => {
    const line = Math.max(1, 1.35 * size)
    ctx.lineWidth = line
    ctx.strokeStyle = COLORS[band]
    ctx.fillStyle = INK
    disc(ctx, x, y, (band === 0 ? 2.3 : 2) * size * grow * (band === 0 ? 1 + focus * 0.5 : 1))
    ctx.fill()
    ctx.stroke()
    if (band === 0) return
    const r = OUTLINE[band] * size * grow * (1 + focus * 0.2)
    const cy = y - OUTLINE_LIFT * size * grow - r
    pointer(ctx, x, cy + r, r * 0.26, COLORS[band])
    disc(ctx, x, cy, r)
    ctx.fillStyle = 'rgba(14, 16, 23, 0.86)'
    ctx.fill()
    ctx.lineWidth = line
    ctx.strokeStyle = COLORS[band]
    ctx.stroke()
    glyph(ctx, band, x, cy, r * 0.5, COLORS[band], INK)
  },
  anchor: ({ marker: { band }, size }) => ({
    rise: band === 0 ? 0 : (OUTLINE_LIFT + OUTLINE[band]) * size,
    radius: Math.max(MIN_HIT_PX, OUTLINE[band] * size),
  }),
}

/* —— 3 · Tag: every area wears its reading on a small plate; the worst also raise a warning. —— */

const tag: MarkerStyle = {
  id: 'tag',
  name: 'Value tag',
  hint: 'From the solar panel dashboard',
  draw: ({ ctx, marker: { band, value }, x, y, size, grow, focus }) => {
    const k = size * grow * (1 + focus * 0.2) * (band === 0 ? 0.82 : 1)
    const px = 9 * k
    const readable = px >= MIN_DIGITS_PX
    const width = (band === 0 && !readable ? 9 : 19) * k
    const height = (band === 0 && !readable ? 5 : 12.5) * k
    ctx.beginPath()
    ctx.roundRect(x - width / 2, y - height / 2, width, height, 3 * k)
    ctx.fillStyle = band >= 2 ? COLORS[band] : 'rgba(24, 28, 40, 0.94)'
    ctx.fill()
    ctx.strokeStyle = band >= 2 ? GAP : tint(band, band === 0 ? 0.45 : 0.9)
    ctx.lineWidth = 1
    ctx.stroke()
    if (readable) digits(ctx, String(value), x, y, px, band === 2 ? INK : band === 0 ? '#aab3c6' : WHITE)
    if (value < WORST_FROM) return
    const r = 7.6 * k
    const cy = y - height / 2 - r * 1.36
    pointer(ctx, x, cy + r * 0.94, r * 0.28, COLORS[band])
    ctx.fillStyle = COLORS[band]
    disc(ctx, x, cy, r)
    ctx.fill()
    ctx.strokeStyle = GAP
    ctx.lineWidth = 0.8
    ctx.stroke()
    glyph(ctx, 3, x, cy, r * 0.5, WHITE, COLORS[band])
  },
  anchor: ({ size }) => ({ rise: 0, radius: Math.max(MIN_HIT_PX, 9 * size) }),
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

/** The chosen designs, then the original. */
export const MARKER_STYLES: readonly MarkerStyle[] = [token, outline, tag, original]
export const DEFAULT_MARKER_STYLE: MarkerStyleId = 'disc'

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

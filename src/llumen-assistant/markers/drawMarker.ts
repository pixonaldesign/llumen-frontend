/**
 * Draws a 2D marker on a canvas, for the maps: flat colour and clean edges
 * only. From the ground up: its disc, its stick, the shape with its tip, then the icon.
 */
import type { MarkerDesign } from './markerDesign'
import { iconDrawing } from './markerIcons'
import { markerShape, pathData, shapePath, takesTip, wedge, type MarkerShape } from './markerShapes'

type Ctx = CanvasRenderingContext2D

export type MarkerPlace = {
  /** Its place on the ground, px. */
  x: number
  y: number
  /** How big upright marks draw: 1 is the standard size. */
  size: number
  /** Px on screen per metre east and north of its place, which lay the disc on the ground. */
  east: readonly [number, number]
  north: readonly [number, number]
  /** 0 to 1 as it arrives. */
  grow: number
  /** 0 to 1 under the pointer or selected. */
  focus: number
}

/** The map under the markers, blurred, and its px per screen px: what an outlined marker's surface is made of. */
export type Backdrop = { image: CanvasImageSource; scale: readonly [number, number] }

/** The standard shape's radius, px. */
const RADIUS = 16
const INK = '#0d1320'
const WHITE = '#ffffff'
/** Lifts the blurred map a little, so the surface reads as frosted glass rather than as a hole. */
const FROST = 'rgba(206, 218, 240, 0.14)'
const TAU = Math.PI * 2
/** Phosphor's icons reach about this far from their middle; wider ones shrink to fit, smaller ones don't grow. */
const ICON_REACH = 108
/** A full-size icon takes this much of the room in its shape; the rest stays clear around it. */
const ICON_SHARE = 0.7
/** Dots across a disc's radius, and the closest they may stand on screen. */
const DOTS = 8
const MIN_DOT_GAP_PX = 3.2

type Body = { shape: MarkerShape; path: Path2D; bottom: number }
const bodies = new Map<string, Body>()

/** The shape joined with its tip, so both fill and edge as one. */
function bodyOf({ shape: id, tip, flat }: MarkerDesign): Body {
  const tipped = tip.on && takesTip(id) && !flat
  const key = tipped ? `${id}:${tip.length}` : id
  const known = bodies.get(key)
  if (known) return known
  const shape = markerShape(id)
  const bottom = shape.bottom + (tipped ? tip.length / 100 : 0)
  const body = { shape, path: new Path2D(shapePath(shape) + (tipped ? pathData(wedge(shape.fit, bottom)) : '')), bottom }
  bodies.set(key, body)
  return body
}

const channel = (hex: string, at: number) => {
  const value = parseInt(hex.slice(at, at + 2), 16) / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}
const luminance = (hex: string) => 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5)

/** What an icon draws in when no colour is chosen for it. */
export function autoIconColor({ style, color }: MarkerDesign) {
  if (style === 'outline') return color
  return luminance(color) > 0.3 ? INK : WHITE
}

const radiusOf = (design: MarkerDesign, { size, grow, focus }: Pick<MarkerPlace, 'size' | 'grow' | 'focus'>) =>
  RADIUS * (design.flat ? FLAT_SPREAD : 1) * design.size * size * grow * (1 + focus * 0.1)

const liftOf = ({ stick }: MarkerDesign, { size, grow }: Pick<MarkerPlace, 'size' | 'grow'>) => (stick.on ? stick.length * size * grow : 0)

export function drawDisc(ctx: Ctx, { disc }: MarkerDesign, { x, y, east, north, grow, focus }: MarkerPlace) {
  const radius = disc.radius * grow
  const width = radius * Math.hypot(east[0], north[0])
  if (width < 2) return
  const onGround = (draw: () => void) => {
    ctx.save()
    ctx.transform(east[0], east[1], north[0], north[1], x, y)
    draw()
    ctx.restore()
  }
  ctx.save()
  ctx.fillStyle = disc.color
  ctx.strokeStyle = disc.color
  ctx.beginPath()
  if (disc.fill === 'dotted') {
    const gap = Math.max(radius / DOTS, (MIN_DOT_GAP_PX * radius) / width)
    ctx.globalAlpha = disc.opacity / 100
    onGround(() => {
      for (let row = -Math.floor(radius / gap); row * gap <= radius; row += 1) {
        for (let column = -Math.ceil(radius / gap); column * gap <= radius; column += 1) {
          const dx = (column + (row % 2 ? 0.5 : 0)) * gap
          const dy = row * gap
          if (Math.hypot(dx, dy) > radius - gap * 0.5) continue
          ctx.moveTo(dx + gap * 0.2, dy)
          ctx.arc(dx, dy, gap * 0.2, 0, TAU)
        }
      }
    })
    ctx.fill()
  } else if (disc.fill === 'solid') {
    ctx.globalAlpha = disc.opacity / 100
    onGround(() => ctx.arc(0, 0, radius, 0, TAU))
    ctx.fill()
  }
  ctx.beginPath()
  onGround(() => ctx.arc(0, 0, radius, 0, TAU))
  ctx.globalAlpha = 0.5 + focus * 0.4
  ctx.lineWidth = 1
  ctx.setLineDash([3, 3])
  ctx.stroke()
  ctx.restore()
}

/** The soft dark patch where a 3D marker meets the ground, `radius` in metres. */
export function drawContact(ctx: Ctx, { x, y, east, north }: MarkerPlace, radius: number) {
  if (radius <= 0) return
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
  shade.addColorStop(0, 'rgba(4, 7, 16, 0.6)')
  shade.addColorStop(0.45, 'rgba(4, 7, 16, 0.34)')
  shade.addColorStop(1, 'rgba(4, 7, 16, 0)')
  ctx.save()
  ctx.transform(east[0], east[1], north[0], north[1], x, y)
  ctx.fillStyle = shade
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, TAU)
  ctx.fill()
  ctx.restore()
}

/** From a low camera the ground is a sliver: a flat marker never closes further than this, so its icon stays readable. */
const MIN_SQUASH = 0.46
/** Lying down costs a marker height, so it spreads a little to keep its weight on the map. */
const FLAT_SPREAD = 1.3

/**
 * How a flat marker leans on screen: as a circle on the ground there would, within reason. It keeps facing the
 * viewer as the map turns, so its icon stays the right way up.
 */
function lean({ flat }: MarkerDesign, { east, north }: MarkerPlace): readonly [skew: number, squash: number] {
  const across = east[0] ** 2 + north[0] ** 2
  if (!flat || across === 0) return [0, 1]
  return [(east[0] * east[1] + north[0] * north[1]) / across, Math.max(MIN_SQUASH, Math.abs(east[0] * north[1] - east[1] * north[0]) / across)]
}

/** Fills an outlined marker with the blurred map behind it. `place` takes the canvas to the marker's own units. */
function drawFrost(ctx: Ctx, { path, shape, bottom }: Body, { image, scale }: Backdrop, x: number, cy: number, r: number, place: () => void) {
  const halfW = r * 1.4
  const top = cy + shape.top * r * 1.2 - 1
  const height = (bottom - shape.top) * r * 1.2 + 2
  const screen = ctx.getTransform()
  ctx.save()
  place()
  ctx.clip(path)
  ctx.setTransform(screen)
  ctx.drawImage(
    image,
    (x - halfW) * scale[0],
    top * scale[1],
    halfW * 2 * scale[0],
    height * scale[1],
    x - halfW,
    top,
    halfW * 2,
    height,
  )
  ctx.fillStyle = FROST
  ctx.fillRect(x - halfW, top, halfW * 2, height)
  ctx.restore()
}

export function drawMarker(ctx: Ctx, design: MarkerDesign, place: MarkerPlace, backdrop?: Backdrop) {
  const { x, y, size, grow } = place
  if (design.disc.on) drawDisc(ctx, design, place)
  const r = radiusOf(design, place)
  if (r <= 0.2) return
  const body = bodyOf(design)
  const { shape, path, bottom } = body
  const outlined = design.style === 'outline'
  const edge = design.stroke / 100
  const lift = liftOf(design, place)
  const [skew, squash] = lean(design, place)
  const cy = y - lift - (design.flat ? 0 : (bottom + edge) * r)
  const toMarker = () => {
    ctx.translate(x, cy)
    ctx.transform(r, skew * r, 0, squash * r, 0, 0)
  }

  if (lift > 0) {
    /* It starts inside the shape, so no seam shows between them. */
    const from = cy + shape.fit.y * r * squash
    ctx.globalAlpha = design.stick.opacity / 100
    ctx.strokeStyle = design.stick.color
    ctx.lineWidth = Math.max(1, design.stick.width * size * grow)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x, Math.min(from, y))
    ctx.lineTo(x, y)
    ctx.stroke()
    ctx.lineCap = 'butt'
    ctx.globalAlpha = 1
  }

  ctx.save()
  toMarker()
  if (edge > 0) {
    /* Drawn twice as wide, then half covered by the fill: the edge runs round shape and tip as one. */
    ctx.strokeStyle = outlined ? design.color : design.strokeColor
    ctx.lineWidth = edge * 2
    ctx.lineJoin = 'round'
    ctx.stroke(path)
  }
  ctx.fillStyle = outlined ? INK : design.color
  ctx.fill(path)
  ctx.restore()
  if (outlined && backdrop) drawFrost(ctx, body, backdrop, x, cy, r, toMarker)

  const { icon } = design
  if (!icon.on) return
  const { x: ix, y: iy, r: room } = shape.fit
  const reach = room * ICON_SHARE * (icon.size / 100)
  const drawing = iconDrawing(icon.name, icon.weight)
  ctx.save()
  toMarker()
  ctx.translate(ix, iy)
  const scale = reach / Math.max(ICON_REACH, drawing.reach)
  ctx.scale(scale, scale)
  ctx.translate(-drawing.x, -drawing.y)
  ctx.fillStyle = icon.color ?? autoIconColor(design)
  ctx.fill(drawing.path)
  ctx.restore()
}

/** Px above its place where the marker's middle sits, and how far it reaches: for the pointer and the details card. */
export function markerAnchor(design: MarkerDesign, size: number) {
  const standing = { size, grow: 1, focus: 0 }
  const r = radiusOf(design, standing)
  const { bottom } = bodyOf(design)
  return { rise: liftOf(design, standing) + (design.flat ? 0 : (bottom + design.stroke / 100) * r), radius: r }
}

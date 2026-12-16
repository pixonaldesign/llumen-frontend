/**
 * How an organization logo sits in the space the app gives it. The original image is never cropped: this is
 * stored beside it, in units of the frame, so one framing draws the same at any size.
 */
export type LogoShape = 'square' | 'wide'

export type LogoFraming = {
  shape: LogoShape
  /** 1 shows the whole logo, as large as the frame allows. Below 1 leaves space around it, above 1 crops. */
  zoom: number
  /** Offset of the logo's centre from the frame's centre, as a share of the frame's width and height. */
  x: number
  y: number
}

/** A size, or just a ratio: only width over height matters here. */
export type Size = { width: number; height: number }

/** The frame's width over its height: a mark in a square, a wordmark in a slot four times as wide as it is tall. */
export const SHAPE_RATIO: Record<LogoShape, number> = { square: 1, wide: 4 }

/** At a quarter of Fit a logo is a speck; past eight times it is a blur. */
export const MIN_ZOOM = 0.25
const MAX_ZOOM = 8

/** From this ratio a logo starts in the wide slot, where it is drawn larger. Anything closer to a square would look lost in it. */
const WIDE_FROM = 1.6

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** The logo's size at zoom 1 as a share of the frame: one side is 1, the other is at most 1. */
function fitted(image: Size, shape: LogoShape): Size {
  const relative = image.width / image.height / SHAPE_RATIO[shape]
  return relative >= 1 ? { width: 1, height: 1 / relative } : { width: relative, height: 1 }
}

/** The zoom at which the logo just covers the frame. */
export function fillZoom(image: Size, shape: LogoShape) {
  const size = fitted(image, shape)
  return 1 / Math.min(size.width, size.height)
}

/** The closest zoom offered: always past Fill, so an extreme ratio can still be filled and cropped further. */
export function maxZoom(image: Size, shape: LogoShape) {
  return Math.max(MAX_ZOOM, fillZoom(image, shape) * 2)
}

/**
 * Keeps the zoom in range and the logo where it belongs: on a side where it is larger than the frame it can't
 * uncover an edge, and on a side where it is smaller it can't leave the frame. Both come to half the difference.
 */
export function clampFraming(framing: LogoFraming, image: Size): LogoFraming {
  const zoom = clamp(framing.zoom, MIN_ZOOM, maxZoom(image, framing.shape))
  const size = fitted(image, framing.shape)
  const roomX = Math.abs(size.width * zoom - 1) / 2
  const roomY = Math.abs(size.height * zoom - 1) / 2
  return { shape: framing.shape, zoom, x: clamp(framing.x, -roomX, roomX) + 0, y: clamp(framing.y, -roomY, roomY) + 0 }
}

/** The framing a new logo starts with: whole, centred, in the shape that suits it. */
export function defaultFraming(image: Size): LogoFraming {
  return { shape: image.width / image.height >= WIDE_FROM ? 'wide' : 'square', zoom: 1, x: 0, y: 0 }
}

export type LogoFit = 'fit' | 'fill'

const near = (a: number, b: number) => Math.abs(a - b) < 0.005

/** Fit or Fill when the zoom is at one of them. A logo with the frame's own ratio is at both; that reads as Fit. */
export function currentFit(framing: LogoFraming, image: Size): LogoFit | null {
  if (near(framing.zoom, 1)) return 'fit'
  return near(framing.zoom, fillZoom(image, framing.shape)) ? 'fill' : null
}

export function applyFit(framing: LogoFraming, image: Size, fit: LogoFit): LogoFraming {
  return clampFraming({ ...framing, zoom: fit === 'fit' ? 1 : fillZoom(image, framing.shape) }, image)
}

/** Moves to another shape, keeping Fit or Fill if the logo was at one. */
export function changeShape(framing: LogoFraming, image: Size, shape: LogoShape): LogoFraming {
  const fit = currentFit(framing, image)
  const moved = { ...framing, shape }
  return fit ? applyFit(moved, image, fit) : clampFraming(moved, image)
}

/** Zooms about a point of the frame (from its centre, in frame shares), which stays under the pointer. */
export function zoomTo(framing: LogoFraming, image: Size, zoom: number, at = { x: 0, y: 0 }): LogoFraming {
  const next = clamp(zoom, MIN_ZOOM, maxZoom(image, framing.shape))
  const ratio = next / framing.zoom
  return clampFraming(
    { ...framing, zoom: next, x: at.x - (at.x - framing.x) * ratio, y: at.y - (at.y - framing.y) * ratio },
    image,
  )
}

/** -1 for left or top, 0 for the middle, 1 for right or bottom. */
export type Alignment = -1 | 0 | 1

/** Puts the logo's edge on the frame's edge, or centres it. Leaving an axis out keeps it as it is. */
export function alignFraming(framing: LogoFraming, image: Size, to: { x?: Alignment; y?: Alignment }): LogoFraming {
  const size = fitted(image, framing.shape)
  const place = (side: number, alignment: Alignment) => ((1 - side * framing.zoom) / 2) * alignment
  return clampFraming(
    {
      ...framing,
      x: to.x === undefined ? framing.x : place(size.width, to.x),
      y: to.y === undefined ? framing.y : place(size.height, to.y),
    },
    image,
  )
}

/** Where the logo is drawn, as CSS percentages of the frame. The one place framing becomes pixels. */
export function logoPlacement(framing: LogoFraming, image: Size) {
  const { zoom, x, y, shape } = clampFraming(framing, image)
  const size = fitted(image, shape)
  const width = size.width * zoom
  const height = size.height * zoom
  return {
    width: `${width * 100}%`,
    height: `${height * 100}%`,
    left: `${((1 - width) / 2 + x) * 100}%`,
    top: `${((1 - height) / 2 + y) * 100}%`,
  }
}

/** Rebuilds a framing read from storage, or null when it isn't one. */
export function parseFraming(value: unknown, image: Size): LogoFraming | null {
  if (typeof value !== 'object' || value === null) return null
  const { shape, zoom, x, y } = value as Record<string, unknown>
  if (shape !== 'square' && shape !== 'wide') return null
  if (![zoom, x, y].every((part) => Number.isFinite(part))) return null
  return clampFraming({ shape, zoom: zoom as number, x: x as number, y: y as number }, image)
}

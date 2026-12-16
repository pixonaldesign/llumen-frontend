import { describe, expect, it } from 'vitest'
import { LOGO_MAX_BYTES, logoFileError, svgSize } from '../src/organization-logo/logoFile'
import {
  alignFraming,
  applyFit,
  changeShape,
  clampFraming,
  currentFit,
  defaultFraming,
  fillZoom,
  logoPlacement,
  maxZoom,
  MIN_ZOOM,
  parseFraming,
  zoomTo,
  type LogoFraming,
} from '../src/organization-logo/logoFraming'

const SQUARE = { width: 512, height: 512 }
const WORDMARK = { width: 1200, height: 200 }
const TALL = { width: 200, height: 800 }

/** The placement as numbers: shares of the frame. */
function box(framing: LogoFraming, image: { width: number; height: number }) {
  const placed = logoPlacement(framing, image)
  const share = (value: string) => parseFloat(value) / 100
  const left = share(placed.left)
  const top = share(placed.top)
  return { left, top, right: left + share(placed.width), bottom: top + share(placed.height) }
}

describe('logo framing', () => {
  it('starts whole and centred in the shape that suits the image', () => {
    expect(defaultFraming(SQUARE)).toEqual({ shape: 'square', zoom: 1, x: 0, y: 0 })
    expect(defaultFraming(TALL).shape).toBe('square')
    expect(defaultFraming(WORDMARK).shape).toBe('wide')
  })

  it.each([
    ['square', SQUARE],
    ['wide', WORDMARK],
    ['tall', TALL],
  ])('fits a %s image inside the frame and fills the frame with it', (_, image) => {
    for (const shape of ['square', 'wide'] as const) {
      const start = { shape, zoom: 1, x: 0, y: 0 }
      const fit = box(applyFit(start, image, 'fit'), image)
      expect(Math.min(fit.left, fit.top)).toBeCloseTo(0)
      expect(Math.max(fit.right, fit.bottom)).toBeCloseTo(1)
      expect(Math.min(fit.left, fit.top)).toBeGreaterThanOrEqual(-1e-9)

      const fill = box(applyFit(start, image, 'fill'), image)
      expect(fill.left).toBeLessThanOrEqual(1e-9)
      expect(fill.top).toBeLessThanOrEqual(1e-9)
      expect(fill.right).toBeGreaterThanOrEqual(1 - 1e-9)
      expect(fill.bottom).toBeGreaterThanOrEqual(1 - 1e-9)
    }
  })

  it('keeps the image ratio at any zoom', () => {
    const placed = box({ shape: 'wide', zoom: 2.3, x: 0.1, y: 0 }, WORDMARK)
    // Shares of a 4:1 frame, so a share of width is worth four of height.
    expect(((placed.right - placed.left) * 4) / (placed.bottom - placed.top)).toBeCloseTo(6)
  })

  it('never uncovers an edge the image can cover', () => {
    const dragged = clampFraming({ shape: 'square', zoom: 2, x: 9, y: -9 }, SQUARE)
    expect(box(dragged, SQUARE)).toEqual({ left: 0, top: -1, right: 2, bottom: 1 })
  })

  it('keeps a smaller image inside the frame', () => {
    const dragged = clampFraming({ shape: 'square', zoom: 0.5, x: -9, y: 9 }, SQUARE)
    expect(box(dragged, SQUARE)).toEqual({ left: 0, top: 0.5, right: 0.5, bottom: 1 })
  })

  it('limits the zoom, and always lets an extreme ratio reach Fill', () => {
    expect(clampFraming({ shape: 'square', zoom: 0, x: 0, y: 0 }, SQUARE).zoom).toBe(MIN_ZOOM)
    expect(clampFraming({ shape: 'square', zoom: 99, x: 0, y: 0 }, SQUARE).zoom).toBe(8)
    const banner = { width: 4000, height: 100 }
    expect(maxZoom(banner, 'square')).toBeGreaterThan(fillZoom(banner, 'square'))
  })

  it('zooms about the pointer', () => {
    const start = { shape: 'square', zoom: 2, x: 0, y: 0 } as const
    const next = zoomTo(start, SQUARE, 3, { x: 0.25, y: -0.25 })
    // The image point under the pointer, as a share of the image, before and after.
    const under = (framing: LogoFraming, at: number, axis: 'x' | 'y') => (at - framing[axis]) / framing.zoom
    expect(under(next, 0.25, 'x')).toBeCloseTo(under(start, 0.25, 'x'))
    expect(under(next, -0.25, 'y')).toBeCloseTo(under(start, -0.25, 'y'))
  })

  it('aligns to each edge, whether the image is smaller or larger than the frame', () => {
    for (const zoom of [0.5, 2]) {
      const start = { shape: 'square', zoom, x: 0, y: 0 } as const
      const topLeft = box(alignFraming(start, SQUARE, { x: -1, y: -1 }), SQUARE)
      expect([topLeft.left, topLeft.top]).toEqual([0, 0])
      const bottomRight = box(alignFraming(start, SQUARE, { x: 1, y: 1 }), SQUARE)
      expect([bottomRight.right, bottomRight.bottom]).toEqual([1, 1])
    }
  })

  it('aligns one axis without moving the other', () => {
    const start = { shape: 'square', zoom: 2, x: 0.3, y: 0.2 } as const
    expect(alignFraming(start, SQUARE, { x: 0 })).toEqual({ ...start, x: 0 })
  })

  it('reports Fit and Fill, and keeps them when the shape changes', () => {
    const fill = applyFit(defaultFraming(WORDMARK), WORDMARK, 'fill')
    expect(currentFit(fill, WORDMARK)).toBe('fill')
    const square = changeShape(fill, WORDMARK, 'square')
    expect(currentFit(square, WORDMARK)).toBe('fill')
    expect(currentFit({ ...square, zoom: 2 }, WORDMARK)).toBeNull()
  })

  it('reopens exactly where it was saved', () => {
    const saved = zoomTo(alignFraming(defaultFraming(WORDMARK), WORDMARK, { y: -1 }), WORDMARK, 2.37, { x: 0.2, y: 0.1 })
    const reopened = parseFraming(JSON.parse(JSON.stringify(saved)), WORDMARK)
    expect(reopened).toEqual(saved)
    expect(logoPlacement(reopened!, WORDMARK)).toEqual(logoPlacement(saved, WORDMARK))
  })

  it('rejects a damaged saved framing', () => {
    for (const bad of [null, 'x', {}, { shape: 'round', zoom: 1, x: 0, y: 0 }, { shape: 'wide', zoom: null, x: 0, y: 0 }]) {
      expect(parseFraming(bad, SQUARE)).toBeNull()
    }
  })
})

describe('logo files', () => {
  const file = (type: string, size = 1000) => ({ name: 'logo', type, size })

  it('accepts the four formats and explains a wrong type, an empty file and one over 5 MB', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']) expect(logoFileError(file(type))).toBeNull()
    expect(logoFileError(file('image/gif'))).toMatch(/not a supported format/)
    expect(logoFileError(file('image/png', 0))).toMatch(/empty/)
    expect(logoFileError(file('image/png', LOGO_MAX_BYTES))).toBeNull()
    expect(logoFileError(file('image/png', LOGO_MAX_BYTES + 1))).toMatch(/5\.1 MB/)
  })

  it('reads an SVG size from its attributes, or its viewBox', () => {
    expect(svgSize('<?xml version="1.0"?><svg width="120px" height="30" viewBox="0 0 8 8">')).toEqual({ width: 120, height: 30 })
    expect(svgSize('<svg xmlns="x" viewBox="0 0 300 60">')).toEqual({ width: 300, height: 60 })
    expect(svgSize('<svg width="100%" height="100%" viewBox="0,0,40,20">')).toEqual({ width: 40, height: 20 })
    expect(svgSize('<svg stroke-width="3">')).toBeNull()
    expect(svgSize('not an image')).toBeNull()
  })
})

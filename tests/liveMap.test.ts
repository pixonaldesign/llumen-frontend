import { describe, expect, it } from 'vitest'
import { liveMapScene, type LiveMapData } from '../src/asset-builder/liveMapScene'
import { featureColor, paletteCategoryColors, typeColors, valueRamp } from '../src/asset-builder/mapColors'
import { OPACITY_PRESETS } from '../src/asset-builder/colorPaletteModel'
import { asColorMode } from '../src/asset-builder/previewTheme'
import { defaultFor, isPaletteField, isSeedPalette, seededPalette } from '../src/asset-builder/settingValues'
import { fieldsForVisual } from '../src/asset-builder/visualSettingsCatalog'
import { buildArcs, buildLinks, buildWindGrid, buildWindTrails, RIBBON_STRIDE } from '../src/asset-builder/map3d/overlayGeometry'

const BLUES = OPACITY_PRESETS[0]
const paletteField = (visualId: string) => fieldsForVisual(visualId).find(isPaletteField)!

/** A visual's settings at their defaults, with some changed. */
function settings(visualId: string, changed: Record<string, unknown> = {}) {
  const fields = fieldsForVisual(visualId)
  return (group: string, name: string, fallback: unknown) => {
    const key = `${group}::${name}`
    if (key in changed) return changed[key]
    const field = fields.find((o) => o.group === group && o.name === name)
    return field ? defaultFor(field, visualId) : fallback
  }
}

const data = (extra: Partial<LiveMapData> = {}): LiveMapData => ({
  table: null,
  categories: ['Africa', 'Asia', 'Europe'],
  range: { min: 0, max: 100 },
  ...extra,
})

describe('map colors', () => {
  it('gives each category its own opacity of an Opacity palette', () => {
    const palette = asColorMode({ colors: BLUES.colors, style: 'Per Category' })
    const colors = Object.values(paletteCategoryColors(palette, ['a', 'b', 'c']))
    expect(new Set(colors).size).toBe(3)
    expect(colors.every((color) => color.startsWith('#2b61f5'))).toBe(true)
  })

  it('keeps the untouched categories when two opacities are set by hand', () => {
    const categoryOpacities: (number | undefined)[] = [undefined, 40, undefined, 70]
    const palette = asColorMode({ colors: ['#111111', '#222222', '#333333', '#444444'], categoryOpacities })
    expect(paletteCategoryColors(palette, ['a', 'b', 'c', 'd'])).toEqual({
      a: '#111111',
      b: '#22222266',
      c: '#333333',
      d: '#444444b3',
    })
  })

  it('cuts a Steps ramp at its stops and reverses a Gradient', () => {
    const stops = [
      { value: 0, color: '#000000', opacity: 100 },
      { value: 80, color: '#ffffff', opacity: 50 },
    ]
    const steps = valueRamp(asColorMode({ style: 'Steps', stops }), { min: 0, max: 100 })
    expect(new Set(steps)).toEqual(new Set(['#000000', '#ffffff80']))
    expect(steps.filter((color) => color === '#000000').length / steps.length).toBeCloseTo(0.8, 1)
    const reversed = valueRamp(asColorMode({ style: 'Gradient', gradientReverse: true, stops }), { min: 0, max: 80 })
    expect(reversed[reversed.length - 1]).toBe('#000000')
  })

  it('falls back to Other for a category without a color', () => {
    const byCategory = typeColors(['a'], { Other: '#123456' })
    expect(featureColor({ mode: 'categorical', property: 'k', byCategory, rest: [] }, { k: 'zzz' }, null).color).toBe('#123456')
  })
})

describe('live map scenes', () => {
  it('opens Area on per category colors and Pillars with the full color settings', () => {
    const area = liveMapScene('map-area', settings('map-area'), {}, data())!
    expect(area.config.colorMode).toBe('categorical')
    expect(new Set(Object.values(area.config.categoryColors!)).size).toBe(3)
    const names = fieldsForVisual('pillars').map((field) => field.name)
    expect(names).toEqual(expect.arrayContaining(['Color Source', 'Palette', 'Categorical color stops + Other']))
    expect(new Set(names).size).toBe(names.length)
  })

  it('draws 2D points flat and 3D points as shapes', () => {
    expect(liveMapScene('points', settings('points'), {}, data())!.overlay).toMatchObject({ kind: 'markers', shape: 'Circle' })
    const cube = settings('points', { 'Marker Shape::Marker type': '3D', 'Marker Shape::3D shape': 'Cube' })
    const scene = liveMapScene('points', cube, {}, data())!
    expect(scene.overlay).toBeUndefined()
    expect(scene.config.primitive).toBe('pillar')
  })

  it('has a live map for every table visual, even while its table loads', () => {
    for (const id of ['arcs', 'fences', 'discs', 'wind']) {
      expect(liveMapScene(id, settings(id), {}, data()), id).toMatchObject({ table: null, overlay: null })
    }
  })

  it('knows a starting palette from a picked one, whatever its stops', () => {
    const field = paletteField('map-area')
    const seed = seededPalette(field, 'map-area')
    expect(isSeedPalette(field, 'map-area', { ...seed, stops: [{ value: 1, color: '#000000', opacity: 100 }] })).toBe(true)
    expect(isSeedPalette(field, 'map-area', { ...seed, style: 'Single' })).toBe(false)
  })
})

describe('overlay geometry', () => {
  const white = [1, 1, 1, 1] as const
  const point = (points: Float32Array, i: number) => points.subarray((i + 1) * RIBBON_STRIDE, (i + 2) * RIBBON_STRIDE)

  it('takes arcs the short way across the date line and back down to the ground', () => {
    const { points, count } = buildArcs([{ from: { lng: 170, lat: 0 }, to: { lng: -170, lat: 0 }, color: white }])
    expect(point(points, count - 1)[0]).toBeCloseTo(20 / 360, 5)
    expect(point(points, count - 1)[2]).toBeCloseTo(0, 6)
    expect(point(points, count >> 1)[2]).toBeGreaterThan(0)
  })

  it('builds one wall panel between each pair of stations', () => {
    const line = [25, 25.1, 25.2].map((lat) => ({ at: { lng: 55, lat }, color: white }))
    const { wall, rails } = buildLinks([line], 900)
    expect(wall.count).toBe(12)
    expect(rails.count).toBe(6)
  })

  it('carries wind trails downwind and never past the readings', () => {
    const samples = [0, 1].flatMap((lng) => [0, 1].map((lat) => ({ lng, lat, u: 5, v: 0, color: white })))
    const grid = buildWindGrid(samples, 8, 8)
    const { points, count, origin } = buildWindTrails(grid, { west: -1, east: 2, south: -1, north: 2 }, 50)
    expect(count).toBeGreaterThan(50)
    for (let i = 0; i < count; i++) {
      const lng = (point(points, i)[0] + origin[0]) * 360 - 180
      expect(lng).toBeGreaterThanOrEqual(-1e-3)
      expect(lng).toBeLessThanOrEqual(1 + 1e-3)
      if (i && point(points, i)[3] === point(points, i - 1)[3]) {
        expect(point(points, i)[0]).toBeGreaterThan(point(points, i - 1)[0])
      }
    }
  })
})

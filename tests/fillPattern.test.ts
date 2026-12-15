import { describe, expect, it } from 'vitest'
import {
  SIZE_PX,
  SPACING_PX,
  fillPatternFields,
  fillStrokeScale,
  map3dFillPattern,
  migrateFillPatternConfig,
  nearestPreset,
} from '../src/asset-builder/fillPatternSettings'
import { sanitizeAreaPattern, sanitizeDustStorm } from '../src/asset-builder/map3d/configIO'

/** A builder `cfg` reader over a flat `group::name` config. */
const reader = (config: Record<string, unknown>) => (group: string, name: string, fallback: unknown) =>
  config[`${group}::${name}`] ?? fallback

describe('fill pattern presets', () => {
  it('maps the Size and Spacing steps to pixels', () => {
    expect(SIZE_PX).toEqual({ XS: 1, S: 2, M: 3.5, L: 5.5, XL: 8 })
    expect(SPACING_PX).toEqual({ Packed: 8, Normal: 14.5, Sparse: 22 })
  })

  it('snaps a pixel value to the nearest preset, ties going to the smaller one', () => {
    expect(nearestPreset(0.4, SIZE_PX)).toBe('XS')
    expect(nearestPreset(4.3, SIZE_PX)).toBe('M')
    expect(nearestPreset(4.5, SIZE_PX)).toBe('M')
    expect(nearestPreset(12, SIZE_PX)).toBe('XL')
    expect(nearestPreset(3, SPACING_PX)).toBe('Packed')
    expect(nearestPreset(14.5, SPACING_PX)).toBe('Normal')
    expect(nearestPreset(18.25, SPACING_PX)).toBe('Normal')
    expect(nearestPreset(28, SPACING_PX)).toBe('Sparse')
  })

  it('keeps 15% of the Size at the lowest value with Scale with data on', () => {
    expect(fillStrokeScale(true, 0)).toBeCloseTo(0.15)
    expect(fillStrokeScale(true, 1)).toBe(1)
    expect(fillStrokeScale(true, 0.5)).toBeCloseTo(0.575)
    expect(fillStrokeScale(false, 0)).toBe(1)
    expect(fillStrokeScale(true, Number.NaN)).toBeCloseTo(0.15)
  })
})

describe('fillPatternFields', () => {
  it('reads the defaults: Solid, S, Normal, scaled with data', () => {
    expect(fillPatternFields(reader({}), 'Color')).toEqual({
      fill: 'Solid',
      angle: 0,
      staggered: false,
      sizePx: 2,
      scaleWithData: true,
      spacingPx: 14.5,
    })
  })

  it('uses the rotation that matches the fill', () => {
    const lines = fillPatternFields(reader({ 'Color::Fill': 'Lines' }), 'Color')
    expect(lines.angle).toBe(45)
    const cross = fillPatternFields(reader({ 'Color::Fill': 'Cross', 'Color::Line rotation': '90°' }), 'Color')
    expect(cross.angle).toBe(0)
    const crossX = fillPatternFields(reader({ 'Color::Fill': 'Cross', 'Color::Cross rotation': '45°' }), 'Color')
    expect(crossX.angle).toBe(45)
    const steep = fillPatternFields(reader({ 'Color::Fill': 'Lines', 'Color::Line rotation': '-45°' }), 'Color')
    expect(steep.angle).toBe(-45)
  })

  it('staggers only Dots and Rings', () => {
    const cfg = { 'Heatmap Style::Arrangement': 'Staggered' }
    expect(fillPatternFields(reader({ ...cfg, 'Heatmap Style::Fill': 'Dots' }), 'Heatmap Style').staggered).toBe(true)
    expect(fillPatternFields(reader({ ...cfg, 'Heatmap Style::Fill': 'Rings' }), 'Heatmap Style').staggered).toBe(true)
    expect(fillPatternFields(reader({ ...cfg, 'Heatmap Style::Fill': 'Lines' }), 'Heatmap Style').staggered).toBe(false)
  })

  it('translates to the Map 3D pattern keys', () => {
    const s = fillPatternFields(
      reader({
        'Color::Fill': 'Rings',
        'Color::Arrangement': 'Staggered',
        'Color::Size': 'XL',
        'Color::Spacing': 'Sparse',
        'Color::Scale with data': false,
      }),
      'Color',
    )
    expect(map3dFillPattern(s)).toEqual({
      pattern: 'rings',
      patternAngle: 0,
      patternStagger: true,
      patternSpacing: 22,
      patternStroke: 8,
      patternFromValue: false,
    })
  })
})

describe('migrateFillPatternConfig', () => {
  it('maps the old Fill names to a fill and rotation', () => {
    const out = migrateFillPatternConfig({
      'Color::Fill': 'Diagonal',
      'Heatmap Style::Fill': 'X',
    })
    expect(out).toEqual({
      'Color::Fill': 'Lines',
      'Color::Line rotation': '45°',
      'Heatmap Style::Fill': 'Cross',
      'Heatmap Style::Cross rotation': '45°',
    })
    expect(migrateFillPatternConfig({ 'Color::Fill': 'Plus' })).toEqual({
      'Color::Fill': 'Cross',
      'Color::Cross rotation': '0°',
    })
    expect(migrateFillPatternConfig({ 'Color::Fill': 'Circle' })).toEqual({ 'Color::Fill': 'Rings' })
    expect(migrateFillPatternConfig({ 'Color::Fill': 'Dot' })).toEqual({ 'Color::Fill': 'Dots' })
  })

  it('renames Size from data and snaps the old pixel sliders to presets', () => {
    // Spacing 3–28 px and thickness 0.4–12 px were stored as 0–100.
    const out = migrateFillPatternConfig({
      'Heatmap Style::Fill': 'Plus',
      'Heatmap Style::Size from data': false,
      'Heatmap Style::Pattern spacing (px)': 0, // 3 px
      'Heatmap Style::Max thickness (px)': 100, // 12 px
      'Color::Pattern spacing (px)': 46, // 14.5 px
      'Color::Max thickness (px)': 33.6206896551, // 4.3 px
    })
    expect(out).toEqual({
      'Heatmap Style::Fill': 'Cross',
      'Heatmap Style::Cross rotation': '0°',
      'Heatmap Style::Scale with data': false,
      'Heatmap Style::Spacing': 'Packed',
      'Heatmap Style::Size': 'XL',
      'Color::Spacing': 'Normal',
      'Color::Size': 'M',
    })
  })

  it('keeps values already saved under the new keys', () => {
    const out = migrateFillPatternConfig({
      'Color::Fill': 'Diagonal',
      'Color::Line rotation': '90°',
      'Color::Size from data': false,
      'Color::Scale with data': true,
      'Color::Pattern spacing (px)': 100,
      'Color::Spacing': 'Packed',
    })
    expect(out).toEqual({
      'Color::Fill': 'Lines',
      'Color::Line rotation': '90°',
      'Color::Scale with data': true,
      'Color::Spacing': 'Packed',
    })
  })

  it('returns the same object when nothing needs migrating', () => {
    const config = { 'Color::Fill': 'Lines', 'Color::Size': 'L', 'Other::Fill': 'Diagonal' }
    expect(migrateFillPatternConfig(config)).toBe(config)
  })

  it('makes migrated settings read as the new fill', () => {
    const s = fillPatternFields(reader(migrateFillPatternConfig({ 'Color::Fill': 'X' })), 'Color')
    expect(s).toMatchObject({ fill: 'Cross', angle: 45 })
  })
})

describe('Map 3D config import', () => {
  const area = sanitizeAreaPattern(undefined)
  const dust = sanitizeDustStorm(undefined)

  it('maps the old pattern names to the new patterns and angles', () => {
    expect(sanitizeAreaPattern({ pattern: 'diagonal' }, area)).toMatchObject({ pattern: 'lines', patternAngle: 45 })
    expect(sanitizeAreaPattern({ pattern: 'plus' }, area)).toMatchObject({ pattern: 'cross', patternAngle: 0 })
    expect(sanitizeAreaPattern({ pattern: 'x' }, area)).toMatchObject({ pattern: 'cross', patternAngle: 45 })
    expect(sanitizeAreaPattern({ pattern: 'circle' }, area)).toMatchObject({ pattern: 'rings' })
    expect(sanitizeDustStorm({ pattern: 'dot' }, dust)).toMatchObject({ pattern: 'dots' })
  })

  it('keeps an explicit angle and stagger, and rejects unknown patterns', () => {
    expect(sanitizeAreaPattern({ pattern: 'lines', patternAngle: -45, patternStagger: true }, area)).toMatchObject({
      pattern: 'lines',
      patternAngle: -45,
      patternStagger: true,
    })
    expect(sanitizeAreaPattern({ pattern: 'zigzag' }, area).pattern).toBe(area.pattern)
  })
})

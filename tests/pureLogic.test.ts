import { afterEach, describe, expect, it, vi } from 'vitest'
import { derivePreviewSeries } from '../src/asset-builder/derivePreviewSeries'
import { defaultFor } from '../src/asset-builder/settingValues'
import { fieldsForVisual } from '../src/asset-builder/visualSettingsCatalog'
import { countWords, splitWordSpaceSegments } from '../src/llumen-assistant/wordSegments'
import { hash01, kmPerDegLng, metersToPixels } from '../src/llumen-assistant/geoMath'
import {
  loadConversations,
  loadStoryVersions,
  mapStateIds,
  sameStorySnapshot,
  type SavedConversation,
} from '../src/llumen-assistant/savedConversations'
import {
  OPACITY_PRESETS,
  PRESETS,
  gradientStops,
  hslToHex,
  hsvToHex,
  nextId,
  respreadRampStops,
  rgbToHslColor,
  rgbToHsvColor,
  stepStops,
  validHex,
  type Stop,
} from '../src/asset-builder/colorPaletteModel'
import { asColorMode, MAX_RAMP_COLORS, rampColorsFor, resolveColorMode } from '../src/asset-builder/previewTheme'

describe('KPI grid statuses', () => {
  it('starts each status on the badge colour Studio gives it', () => {
    const field = fieldsForVisual('kpi-grid').find((o) => o.name === 'Status → tile accent color')!
    const colors = Object.fromEntries((defaultFor(field, 'kpi-grid') as { label: string; color: string }[]).map((r) => [r.label, r.color]))
    expect(colors).toEqual({ 'On track': '#51c87d', Watch: '#d4d5d7', 'At risk': '#ed5151' })
  })

  it('shows a unit and secondary label only once they are mapped', () => {
    const first = (config: Record<string, unknown>) => derivePreviewSeries({ visualId: 'kpi-grid', chartId: 'kpiGrid', config }).kpiTiles![0]
    expect(first({})).toMatchObject({ unit: '', secondary: '' })
    expect(first({ 'Mapping::Unit': 'unit', 'Mapping::Secondary label/context': 'region' })).toMatchObject({ unit: '%', secondary: 'Metro' })
  })
})

describe('KPI grid columns', () => {
  const tiles = (config: Record<string, unknown>) => derivePreviewSeries({ visualId: 'kpi-grid', chartId: 'kpiGrid', config }).kpiTiles

  it('fills two rows of the chosen columns, and starts on two', () => {
    const field = fieldsForVisual('kpi-grid').find((o) => o.group === 'KPI Grid' && o.name === 'Columns')!
    expect(field.values).toEqual(['2', '3'])
    expect(defaultFor(field, 'kpi-grid')).toBe('2')
    expect(tiles({})).toHaveLength(4)
    expect(tiles({ 'KPI Grid::Columns': '3' })).toHaveLength(6)
  })
})

describe('word segments', () => {
  it('keeps whitespace runs and numbers words from the offset', () => {
    expect(splitWordSpaceSegments('one  two\nthree', 4)).toEqual([
      { text: 'one', isWord: true, wordIndex: 4 },
      { text: '  ', isWord: false, wordIndex: 5 },
      { text: 'two', isWord: true, wordIndex: 5 },
      { text: '\n', isWord: false, wordIndex: 6 },
      { text: 'three', isWord: true, wordIndex: 6 },
    ])
    expect(countWords('  a b  c ')).toBe(3)
    expect(countWords('')).toBe(0)
  })
})

describe('geo maths', () => {
  it('hash01 is repeatable and in [0, 1)', () => {
    for (let i = 0; i < 50; i++) {
      const value = hash01(i, 7)
      expect(value).toBe(hash01(i, 7))
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })

  it('kmPerDegLng shrinks with latitude', () => {
    expect(kmPerDegLng(0)).toBeCloseTo(111.32)
    expect(kmPerDegLng(60)).toBeCloseTo(55.66)
  })

  it('metersToPixels doubles per zoom level', () => {
    const [, , , z0, base, z22, scaled] = metersToPixels(100, 0) as unknown[]
    expect([z0, z22]).toEqual([0, 22])
    expect(base).toEqual(['/', 100, 40075016.686 / 512])
    expect(scaled).toEqual(['*', base, 2 ** 22])
  })
})

describe('saved conversations', () => {
  const store = new Map<string, string>()
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    },
  })
  afterEach(() => store.clear())

  const conversation: SavedConversation = {
    id: 'c1',
    title: 'Schools',
    updatedAt: 1,
    storyId: null,
    story: null,
    messages: [
      { id: 'u1', role: 'user', text: 'Where?' },
      { id: 'a1', role: 'assistant', text: '' },
    ],
  }

  it('loads stored conversations unchanged', () => {
    store.set('llumen.savedConversations.v1', JSON.stringify([conversation]))
    expect(loadConversations()).toEqual([conversation])
  })

  it('drops entries that are not conversations and keeps the rest', () => {
    store.set(
      'llumen.savedConversations.v1',
      JSON.stringify([null, { id: 'x' }, { ...conversation, messages: [{ role: 'bot' }] }, conversation]),
    )
    expect(loadConversations()).toEqual([conversation])
  })

  it('falls back to empty on missing or broken storage', () => {
    expect(loadConversations()).toEqual([])
    store.set('llumen.savedConversations.v1', '{not json')
    expect(loadConversations()).toEqual([])
    store.set('llumen.conversationStoryVersions.v1', '[]')
    expect(loadStoryVersions()).toEqual({})
  })

  it('finds map-state ids in replies', () => {
    expect(mapStateIds(conversation.messages)).toEqual([])
  })

  it('compares snapshots without the camera', () => {
    const snapshot = { cards: null, region: false, areaEffect: null, filterLabels: {} }
    expect(sameStorySnapshot(snapshot, { ...snapshot, camera: { center: [0, 0], zoom: 3 } } as never)).toBe(true)
    expect(sameStorySnapshot(snapshot, { ...snapshot, region: true })).toBe(false)
    expect(sameStorySnapshot(null, null)).toBe(true)
  })
})

describe('colour conversion', () => {
  it('validates and normalises hex input', () => {
    expect(validHex(' 2B61F5 ')).toBe('#2b61f5')
    expect(validHex('#2b61f')).toBeNull()
  })

  it('round-trips through HSV and HSL', () => {
    for (const [r, g, b, hex] of [
      [43, 97, 245, '#2b61f5'],
      [255, 0, 0, '#ff0000'],
      [0, 0, 0, '#000000'],
      [255, 255, 255, '#ffffff'],
    ] as const) {
      expect(hsvToHex(rgbToHsvColor(r, g, b))).toBe(hex)
      expect(hslToHex(rgbToHslColor(r, g, b))).toBe(hex)
    }
  })
})

describe('sequential palette steps', () => {
  const shades = PRESETS.filter((preset) => preset.type === 'Sequential')
  const blue = shades[0].colors
  const addStops = (stops: Stop[], colors: string[], count: number) => {
    let list = stops
    while (list.length < count) {
      const added = { id: nextId(), value: list.length * 100, color: '#000000', opacity: 100 }
      list = respreadRampStops(list, [...list, added], colors)
    }
    return list
  }

  it('uses palette colours first, then in-between steps, and repeats only past the limit', () => {
    for (const { colors } of shades) {
      expect(rampColorsFor(colors, 1)).toEqual([colors[3]])
      expect(rampColorsFor(colors, 2)).toEqual([colors[0], colors[6]])
      expect(rampColorsFor(colors, 7)).toEqual(colors)
      expect(rampColorsFor(colors, 13).filter((_, i) => i % 2 === 0)).toEqual(colors)
      for (let count = 2; count <= MAX_RAMP_COLORS; count++) {
        const ramp = rampColorsFor(colors, count)
        expect(new Set(ramp).size).toBe(count)
        expect([ramp[0], ramp[count - 1]]).toEqual([colors[0], colors[6]])
      }
      const over = rampColorsFor(colors, MAX_RAMP_COLORS + 2)
      expect(over.slice(MAX_RAMP_COLORS)).toEqual(over.slice(0, 2))
    }
  })

  it('draws every added step in its own colour', () => {
    for (const { name, colors } of shades) {
      const stops = addStops(stepStops(colors, 'Sequential'), colors, 15)
      const mode = asColorMode({ paletteName: name, paletteFamily: 'Sequential', colors, style: 'Steps', stops })
      const drawn = Array.from({ length: 15 }, (_, i) => resolveColorMode(mode, (i + 0.5) / 15, i))
      expect(drawn).toEqual(rampColorsFor(colors, 15))
    }
  })

  it('keeps a hand-picked step colour on the chart and through later additions', () => {
    const start = addStops(stepStops(blue, 'Sequential'), blue, 4)
    const picked = start.map((stop, i) => (i === 2 ? { ...stop, color: '#ff0000' } : stop))
    const stops = addStops(picked, blue, 8)
    expect(stops.map((stop) => stop.color)).toEqual(
      rampColorsFor(blue, 8).map((color, i) => (i === 2 ? '#ff0000' : color)),
    )
    const mode = asColorMode({ paletteName: 'Blue', paletteFamily: 'Sequential', colors: blue, style: 'Steps', stops })
    expect(resolveColorMode(mode, 2.5 / 8, 2)).toBe('#ff0000')
  })

  it('spreads opacity palettes by opacity and keeps a hand-set one', () => {
    const { colors } = OPACITY_PRESETS[0]
    const start = addStops(stepStops(colors, 'Sequential'), colors, 3)
    const stops = addStops(start.map((stop, i) => (i === 1 ? { ...stop, opacity: 5 } : stop)), colors, 10)
    const opacities = stops.map((stop) => stop.opacity)
    expect(new Set(opacities).size).toBe(10)
    expect([opacities[0], opacities[1], opacities[9]]).toEqual([10, 5, 100])
    expect(new Set(stops.map((stop) => stop.color)).size).toBe(1)
  })

  it('leaves categorical and diverging stops as they were', () => {
    for (const { type, colors } of PRESETS.filter((preset) => preset.type !== 'Sequential')) {
      expect(stepStops(colors, type).map((stop) => stop.color)).toEqual(colors.slice(0, 2))
      expect(gradientStops(colors, type, 0, 100, 'Linear', 4).map((stop) => stop.color)).toEqual([
        colors[0],
        colors[1],
        colors[2],
        colors[colors.length - 1],
      ])
    }
  })
})

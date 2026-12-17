import { afterEach, describe, expect, it, vi } from 'vitest'
import { IcosahedronGeometry, OctahedronGeometry } from 'three'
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
  hslToHex,
  hsvToHex,
  rgbToHslColor,
  rgbToHsvColor,
  validHex,
} from '../src/asset-builder/colorPaletteModel'
import { pointsValue } from '../src/asset-builder/pointsDefaults'
import { colorAtValue, pointsView } from '../src/asset-builder/pointsMarkers'
import { DEFAULT_COLOR_MODE } from '../src/asset-builder/previewTheme'
import { fieldsForVisual } from '../src/asset-builder/visualSettingsCatalog'
import { DEFAULT_DESIGN, SOLID_FORMS, SOLID_IDS, resetDesign, withChanges } from '../src/llumen-assistant/markers/markerDesign'
import { roundedSolid } from '../src/llumen-assistant/markers/roundedSolid'
import { SHAPE_IDS, markerShape } from '../src/llumen-assistant/markers/markerShapes'
import { RISK_MARKERS } from '../src/llumen-assistant/markers/riskAreas'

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

describe('2D markers', () => {
  it('leaves every shape room for its icon, inside the outline', () => {
    for (const id of SHAPE_IDS) {
      const { outline, fit } = markerShape(id)
      const nearest = Math.min(...outline.map(([x, y]) => Math.hypot(x - fit.x, y - fit.y)))
      expect(fit.r, id).toBeGreaterThan(0.45)
      expect(fit.r, id).toBeLessThanOrEqual(nearest + 1e-6)
    }
  })

  it('marks few enough areas to read, each once', () => {
    expect(RISK_MARKERS).toHaveLength(35)
    expect(new Set(RISK_MARKERS.map(({ id }) => id)).size).toBe(35)
  })
})

describe('3D markers', () => {
  it('rounds a solid into one closed surface, with no holes at its corners', () => {
    for (const solid of [new OctahedronGeometry(1, 0), new IcosahedronGeometry(1, 0)]) {
      const at = roundedSolid(solid, 0.07).getAttribute('position')
      const key = (i: number) => [at.getX(i), at.getY(i), at.getZ(i)].map((n) => Math.round(n * 1e4) + 0).join()
      const open = new Set<string>()
      for (let i = 0; i < at.count; i += 3) {
        for (const [from, to] of [[0, 1], [1, 2], [2, 0]]) {
          const [a, b] = [key(i + from), key(i + to)]
          if (a !== b && !open.delete(`${b}|${a}`)) open.add(`${a}|${b}`)
        }
      }
      expect(open.size).toBe(0)
    }
  })

  it('resets the kind on show and leaves the other as it was', () => {
    const edited = withChanges(DEFAULT_DESIGN, { kind: '3d', shape: 'pinSquare', size: 2, solid: { shape: 'dome' } })
    expect(resetDesign(edited)).toEqual({ ...DEFAULT_DESIGN, kind: '3d', shape: 'pinSquare' })
    expect(resetDesign({ ...edited, kind: '2d' })).toEqual({ ...DEFAULT_DESIGN, solid: edited.solid })
  })
})

describe('points in the asset builder', () => {
  const config: Record<string, unknown> = {}
  const fields = fieldsForVisual('points')
  const cfg = (group: string, name: string, fallback: unknown) => {
    const field = fields.find((o) => o.group === group && o.name === name)
    return (field && pointsValue(config, field)) ?? config[`${group}::${name}`] ?? fallback
  }
  const view = (changes: Record<string, unknown>) => {
    Object.keys(config).forEach((key) => delete config[key])
    Object.assign(config, changes)
    return pointsView(cfg, { min: 20, max: 60 })
  }

  it('opens on the standard marker, with the asset builder’s own icon and no disc', () => {
    const { look } = view({})
    expect(look.design).toEqual(withChanges(DEFAULT_DESIGN, { icon: { name: 'MapPin' } }))
    expect(look.atZoom!(11)).toEqual({ marker: 1, disc: 1, share: 1 })
  })

  it('offers every shape the story does', () => {
    for (const id of SHAPE_IDS) expect(view({ 'Marker Shape::2D shape': markerShape(id).name }).look.design.shape).toBe(id)
    for (const id of SOLID_IDS) expect(view({ 'Marker Shape::3D shape': SOLID_FORMS[id].name }).look.design.solid.shape).toBe(id)
  })

  it('gives each type its color and icon, and the highest value the largest marker', () => {
    const { look } = view({
      'Color::Color Source': 'Type',
      'Color::Categorical color stops + Other': { Residential: '#112233' },
      'Marker Shape::Icon mode': 'By category',
      'Marker appearance::Size by data': true,
    })
    const drawn = [...look.each!.values()]
    expect(drawn.filter(({ icon }) => icon.name === 'House').every(({ color }) => color === '#112233')).toBe(true)
    expect(new Set(drawn.map(({ icon }) => icon.name)).size).toBe(4)
    expect(Math.max(...drawn.map(({ size }) => size))).toBeCloseTo(1.5)
    expect(Math.min(...drawn.map(({ size }) => size))).toBeCloseTo(0.6)
  })

  it('reads a palette in the units of the data', () => {
    const stops = [{ value: 20, color: '#000000', opacity: 100 }, { value: 60, color: '#ffffff', opacity: 50 }]
    const palette = { ...DEFAULT_COLOR_MODE, stops }
    const range = { min: 20, max: 60 }
    expect(colorAtValue({ ...palette, style: 'Gradient' }, range, 20)).toBe('#000000')
    expect(colorAtValue({ ...palette, style: 'Gradient' }, range, 60)).toBe('#ffffff80')
    expect(colorAtValue({ ...palette, style: 'Gradient', gradientReverse: true }, range, 60)).toBe('#000000')
    expect(colorAtValue({ ...palette, style: 'Steps' }, range, 59)).toBe('#000000')
  })
})

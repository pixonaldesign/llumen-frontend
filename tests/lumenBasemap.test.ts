import { describe, expect, it, vi } from 'vitest'
import type { Map as MapboxMap } from 'mapbox-gl'
import { BASEMAP_PRESETS, LUMEN_PRESETS } from '../src/llumen-assistant/story/lumenPresets'
import {
  applyBasemapOptions,
  basemapRequest,
  contrastStrength,
  DEFAULT_BASEMAP_OPTIONS,
  basemapOptions,
  mapboxStyle,
} from '../src/llumen-assistant/story/lumenBasemap'

describe('Lumen basemaps', () => {
  it('uses eleven distinct Studio styles and thumbnails with Dark Teal as the default', () => {
    expect(BASEMAP_PRESETS[0]).toMatchObject({ name: 'Dark Teal', group: 'Dark', url: 'mapbox://styles/pixonal/cmu15yibh003r01r16sdc7t05' })
    expect(BASEMAP_PRESETS.every(p => p.url && p.image && p.description.startsWith('Best for '))).toBe(true)
    expect(new Set(BASEMAP_PRESETS.map(p => p.image)).size).toBe(11)
    expect(BASEMAP_PRESETS.filter(item => item.group === 'Light').map(item => item.name)).toEqual([
      'Celadon', 'Porcelain', 'Limestone', 'Terracotta',
    ])
    expect(BASEMAP_PRESETS.filter(item => item.group === 'Dark')).toHaveLength(7)
    expect(new Set(BASEMAP_PRESETS.map(item => item.url)).size).toBe(11)
    expect(mapboxStyle('mapbox://styles/custom/map')).toBe('mapbox://styles/custom/map')
  })

  it('only refreshes Lumen style documents, preserving existing query parameters', () => {
    const url = LUMEN_PRESETS[0].url.replace('mapbox://styles/', 'https://api.mapbox.com/styles/v1/') + '?a=1'
    expect(basemapRequest(url, 'Style').url).toBe(url + '&fresh=true&lumen=windows3')
    expect(basemapRequest(url, 'Tile').url).toBe(url)
    const custom = 'https://api.mapbox.com/styles/v1/pixonal/custom?a=1'
    expect(basemapRequest(custom, 'Style').url).toBe(custom)
  })

  const standard = {
    id: 'basemap', url: 'mapbox://styles/mapbox/standard',
    config: { showPlaceLabels: false, showRoadLabels: false, show3dBuildings: true, show3dLandmarks: true },
  }

  it('drops legacy satellite preferences and defaults to showing buildings', () => {
    const saved = { url: LUMEN_PRESETS[0].url, options: { texture: 0.08, labels: true, adaptive: false } }
    expect(basemapOptions(saved as unknown as Parameters<typeof basemapOptions>[0]))
      .toEqual({ buildings: true, labels: true, adaptive: false })
    expect(basemapOptions(saved.url)).toEqual(DEFAULT_BASEMAP_OPTIONS)
  })

  it.each(BASEMAP_PRESETS)('shows names without route shields on $name and disables satellite', preset => {
    const setConfigProperty = vi.fn()
    const setPaintProperty = vi.fn()
    const setLayoutProperty = vi.fn()
    const addLayer = vi.fn()
    const addSource = vi.fn()
    const sources = { streets: { type: 'vector', url: 'mapbox://mapbox.mapbox-streets-v8' } }
    const map = {
      getStyle: () => ({ imports: [standard], sources, layers: [] }),
      getLayer: (id: string) => id === 'lumen-regional-texture',
      getConfigProperty: () => '#38605D',
      setConfigProperty, setPaintProperty, setLayoutProperty, addLayer, addSource,
    } as unknown as MapboxMap
    const style = { ...preset, options: DEFAULT_BASEMAP_OPTIONS }
    expect(mapboxStyle(style)).toMatch(/^mapbox:\/\/styles\/pixonal\/[a-z0-9]+$/)
    applyBasemapOptions(map, style, [])
    expect(setConfigProperty).not.toHaveBeenCalled()
    expect(addLayer).not.toHaveBeenCalled()
    expect(setLayoutProperty).toHaveBeenCalledWith('lumen-regional-texture', 'visibility', 'none')
    applyBasemapOptions(map, { ...style, options: { labels: true, buildings: false, adaptive: false } }, [])
    expect(setConfigProperty).toHaveBeenCalledWith('basemap', 'showPlaceLabels', true)
    expect(setConfigProperty).not.toHaveBeenCalledWith('basemap', 'showRoadLabels', true)
    expect(addSource).not.toHaveBeenCalled()
    expect(addLayer).toHaveBeenCalledOnce()
    const streetNames = addLayer.mock.calls[0][0]
    expect(streetNames).toMatchObject({ type: 'symbol', 'source-layer': 'road', source: 'streets' })
    expect(streetNames.layout['text-field']).toEqual(['coalesce', ['get', 'name_en'], ['get', 'name'], ''])
    expect(streetNames.layout).not.toHaveProperty('icon-image')
    for (const key of ['show3dBuildings', 'show3dLandmarks']) expect(setConfigProperty).toHaveBeenCalledWith('basemap', key, false)
    expect(setConfigProperty).toHaveBeenCalledWith('basemap', 'colorBuildings', 'rgba(0,0,0,0)')
    expect(setPaintProperty).not.toHaveBeenCalled()
  })

  it('hides only basemap names and buildings on flat maps, preserving data and custom land use', () => {
    const setLayoutProperty = vi.fn()
    const layers = [
      { id: 'beach', type: 'fill', 'source-layer': 'landuse' },
      { id: 'park', type: 'line', 'source-layer': 'landuse_overlay' },
      { id: 'hospital', type: 'symbol', 'source-layer': 'poi_label', layout: { 'text-field': 'name' } },
      { id: 'city', type: 'symbol', 'source-layer': 'place_label', layout: { 'text-field': 'town' } },
      { id: 'road-number-shield', type: 'symbol', 'source-layer': 'road', layout: { 'text-field': ['get', 'ref'] } },
      { id: 'street', type: 'symbol', 'source-layer': 'road', layout: { 'text-field': 'street' } },
      { id: 'road', type: 'line', 'source-layer': 'road' },
      { id: 'blocks', type: 'fill', 'source-layer': 'building' },
      { id: 'story', type: 'symbol', layout: { 'text-field': 'town' } },
      { id: 'points', type: 'fill-extrusion' },
    ]
    const map = { getStyle: () => ({ layers }), getLayer: () => false, setLayoutProperty } as unknown as MapboxMap
    const options = { ...DEFAULT_BASEMAP_OPTIONS, buildings: false }
    applyBasemapOptions(map, { url: 'mapbox://styles/custom/map', options }, [])
    expect(setLayoutProperty.mock.calls.map(([id]) => id)).toEqual(['hospital', 'city', 'road-number-shield', 'street', 'blocks'])
    setLayoutProperty.mockClear()
    applyBasemapOptions(map, { url: 'mapbox://styles/custom/map', options: { ...options, labels: true, buildings: true } }, [])
    expect(setLayoutProperty).toHaveBeenCalledWith('street', 'visibility', 'visible')
    expect(setLayoutProperty).toHaveBeenCalledWith('road-number-shield', 'visibility', 'none')
    expect(setLayoutProperty).not.toHaveBeenCalledWith('blocks', 'visibility', 'none')
  })

  it('puts the published style back so other options apply without loading it again', () => {
    const published = { ...standard.config, colorBuildings: '#38605D', lightPreset: 'night' }
    const config: Record<string, unknown> = { ...published }
    const visibility: Record<string, string> = { blocks: 'visible', city: 'none' }
    const added = new Set<string>()
    const map = {
      getStyle: () => ({
        // Only part of the config is written in the style; the rest comes from Standard's own defaults.
        imports: [{ ...standard, config: standard.config }],
        sources: {},
        layers: [
          { id: 'blocks', type: 'fill', 'source-layer': 'building' },
          { id: 'city', type: 'symbol', 'source-layer': 'place_label', layout: { 'text-field': 'town', visibility: 'none' } },
        ],
      }),
      getConfigProperty: (_: string, key: string) => config[key],
      setConfigProperty: (_: string, key: string, value: unknown) => { config[key] = value },
      setLayoutProperty: (id: string, _: string, value: string) => { visibility[id] = value },
      getLayer: (id: string) => added.has(id),
      getSource: (id: string) => added.has(id),
      addLayer: ({ id }: { id: string }) => added.add(id),
      addSource: (id: string) => added.add(id),
      removeLayer: (id: string) => added.delete(id),
      removeSource: vi.fn(),
    } as unknown as MapboxMap
    const options = { labels: true, buildings: false, adaptive: false }
    const detach = applyBasemapOptions(map, { url: LUMEN_PRESETS[0].url, options }, [])
    expect(config).toMatchObject({ showPlaceLabels: true, show3dBuildings: false, colorBuildings: 'rgba(0,0,0,0)' })
    expect(visibility).toEqual({ blocks: 'none', city: 'visible' })
    expect(added.size).toBe(1)
    detach!(true)
    expect(config).toEqual(published)
    expect(visibility).toEqual({ blocks: 'visible', city: 'none' })
    expect(added.size).toBe(0)
  })

  it('softens flat map roads without nesting zoom expressions or bringing back hidden buildings', () => {
    vi.useFakeTimers()
    try {
      const setPaintProperty = vi.fn()
      const setConfigProperty = vi.fn()
      const map = {
        getStyle: () => ({
          imports: [{ ...standard, config: { colorLand: 'hsl(216,19%,62%)', colorRoads: 'hsl(224,24%,59%)', colorBuildings: '#aaa' } }],
          layers: [{ id: 'street', type: 'line', 'source-layer': 'road' }, { id: 'block', type: 'fill', 'source-layer': 'building' }],
        }),
        getContainer: () => ({ clientWidth: 1000, clientHeight: 1000 }),
        getPaintProperty: () => ['interpolate', ['linear'], ['zoom'], 4, 0, 10, 1],
        queryRenderedFeatures: () => Array.from({ length: 300 }, (_, id) => ({ id })),
        getConfigProperty: () => null, getLayer: () => false, isMoving: () => false, on: vi.fn(), off: vi.fn(),
        setLayoutProperty: vi.fn(), setConfigProperty, setPaintProperty,
      } as unknown as MapboxMap
      const detach = applyBasemapOptions(map, { url: 'mapbox://styles/custom/map', options: { labels: false, buildings: false, adaptive: true } }, ['points'])
      vi.runOnlyPendingTimers()
      expect(setPaintProperty.mock.calls).toEqual([['street', 'line-opacity', ['interpolate', ['linear'], ['zoom'], 4, 0, 10, 0.52]]])
      expect(setConfigProperty).toHaveBeenCalledWith('basemap', 'colorRoads', expect.any(Array))
      expect(setConfigProperty.mock.calls.filter(([, key]) => key === 'colorBuildings')).toEqual([['basemap', 'colorBuildings', 'rgba(0,0,0,0)']])
      detach!()
    } finally {
      vi.useRealTimers()
    }
  })

  it.each([
    ["Standard's own night lights", [], true],
    ['its own lights', [{ id: 'ambient', type: 'ambient' }], false],
  ])('softens roads toward the land as it looks under %s', (_, lights, corrected) => {
    vi.useFakeTimers()
    try {
      const setConfigProperty = vi.fn()
      const land = 'hsl(216, 19%, 62%)'
      const config = {
        lightPreset: 'night', roadsBrightness: '.25', colorLand: land, colorBuildings: '#aaa',
        colorRoads: 'hsl(224, 24%, 59%)', colorMotorways: 'hsl(214, 24%, 63%)', colorHdRoads: 'hsl(214, 25%, 71%)',
      }
      const map = {
        getStyle: () => ({ lights, layers: [], imports: [{ ...standard, config: { ...standard.config, ...config } }] }),
        getContainer: () => ({ clientWidth: 1000, clientHeight: 1000 }),
        queryRenderedFeatures: () => Array.from({ length: 300 }, (_, id) => ({ id })),
        getLayer: () => false, isMoving: () => false, on: vi.fn(), off: vi.fn(), setConfigProperty,
      } as unknown as MapboxMap
      applyBasemapOptions(map, { url: 'mapbox://styles/custom/map', options: { ...DEFAULT_BASEMAP_OPTIONS, adaptive: true } }, ['points'])
      vi.runOnlyPendingTimers()
      const target = (key: string) => setConfigProperty.mock.calls.find(([, name]) => name === key)![2].at(-1)
      expect(target('colorBuildings')).toEqual(['to-color', land])
      if (!corrected) {
        expect(target('colorRoads')).toEqual(['to-color', land])
        return
      }
      // The brighter a road glows, the darker its colour has to be to look like the land.
      const red = (key: string) => target(key)[1][1][2]
      expect(red('colorRoads')).toBeCloseTo(0.18 / 0.385)
      expect(red('colorHdRoads')).toBeCloseTo(0.18 / 0.508)
      expect(red('colorMotorways')).toBeCloseTo(0.18 / 0.549)
    } finally {
      vi.useRealTimers()
    }
  })

  it.each([true, false])('adapts and restores the original palette with custom landmarks set to %s', custom => {
    vi.useFakeTimers()
    try {
      const events = new Map<string, () => void>()
      const marks = Array.from({ length: 300 }, (_, id) => ({ id, source: 'points' }))
      const rendered = vi.fn(() => marks)
      const setPaintProperty = vi.fn()
      const setConfigProperty = vi.fn()
      const config = {
        colorLand: '#143838', colorBuildings: '#38605D', colorRoads: '#2A5150',
        colorMotorways: '#2A5150', colorTrunks: '#2A5150',
        ...(custom && {
          colorMode3dLandmarks: 'custom', color3dLandmarkWalls: '#38605D',
          color3dLandmarkRoofs: '#38605D', color3dLandmarkWindows: '#2D4D4A',
        }),
      }
      const map = {
        getStyle: () => ({
          imports: [{ ...standard, config: { ...standard.config, ...config } }],
          layers: ['lumen-paths', 'lumen-oneway', 'story-line'].map(id => ({
            id, type: 'line', paint: { 'line-color': config.colorRoads },
          })),
        }),
        getContainer: () => ({ clientWidth: 1000, clientHeight: 1000 }),
        isMoving: () => false,
        getLayer: () => false,
        queryRenderedFeatures: rendered,
        on: (name: string, callback: () => void) => events.set(name, callback),
        off: (name: string) => events.delete(name),
        setPaintProperty,
        setConfigProperty,
      } as unknown as MapboxMap
      const url = LUMEN_PRESETS[0].url
      expect(applyBasemapOptions(map, { url, options: DEFAULT_BASEMAP_OPTIONS }, ['points'])).toBeUndefined()
      expect(events.size).toBe(0)
      expect(contrastStrength(165)).toBe(0.5)
      const detach = applyBasemapOptions(map, { url, options: { ...DEFAULT_BASEMAP_OPTIONS, adaptive: true } }, ['points'])
      vi.runOnlyPendingTimers()
      expect(setConfigProperty).toHaveBeenCalledTimes(custom ? 7 : 4)
      const road = setConfigProperty.mock.calls.find(([, key]) => key === 'colorRoads')![2]
      expect(setPaintProperty).toHaveBeenCalledWith('lumen-paths', 'line-color', road)
      expect(setPaintProperty).toHaveBeenCalledWith('lumen-oneway', 'line-color', road)
      expect(setPaintProperty).not.toHaveBeenCalledWith('story-line', 'line-color', expect.anything())
      if (custom) {
        const building = setConfigProperty.mock.calls.find(([, key]) => key === 'colorBuildings')![2]
        expect(building).not.toBe(config.colorBuildings)
        expect(setConfigProperty).toHaveBeenCalledWith('basemap', 'color3dLandmarkWalls', building)
      }
      events.get('idle')!()
      vi.runOnlyPendingTimers()
      expect(setConfigProperty).toHaveBeenCalledTimes(custom ? 7 : 4)
      rendered.mockReturnValue([...marks.slice(0, 30), ...marks.slice(0, 30)])
      events.get('moveend')!()
      vi.runOnlyPendingTimers()
      expect(setConfigProperty).toHaveBeenCalledWith('basemap', 'colorRoads', config.colorRoads)
      expect(setPaintProperty).toHaveBeenCalledWith('lumen-paths', 'line-color', config.colorRoads)
      if (custom) {
        expect(setConfigProperty).toHaveBeenCalledWith('basemap', 'color3dLandmarkWalls', config.colorBuildings)
        expect(setConfigProperty).toHaveBeenCalledWith('basemap', 'color3dLandmarkRoofs', config.color3dLandmarkRoofs)
        expect(setConfigProperty).toHaveBeenCalledWith('basemap', 'color3dLandmarkWindows', config.color3dLandmarkWindows)
      }
      events.get('resize')!()
      detach!()
      vi.runOnlyPendingTimers()
      expect(events.size).toBe(0)
      expect(rendered).toHaveBeenCalledTimes(3)
    } finally {
      vi.useRealTimers()
    }
  })
})

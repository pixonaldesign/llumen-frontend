import { LUMEN_PRESETS } from './lumenPresets'
import type { ExpressionSpecification, Map as MapboxMap, StyleSpecification } from 'mapbox-gl'

export type BasemapOptions = {
  labels: boolean
  buildings: boolean
  adaptive: boolean
}

export const DEFAULT_BASEMAP_OPTIONS: BasemapOptions = { labels: false, buildings: true, adaptive: false }
export type BasemapStyle = string | { url: string; options: BasemapOptions }

// Older backgrounds may store just a URL or satellite opacity instead of a building preference.
export function basemapOptions(style: BasemapStyle): BasemapOptions {
  if (typeof style === 'string') return DEFAULT_BASEMAP_OPTIONS
  const { labels, buildings = true, adaptive } = style.options
  return { labels, buildings, adaptive }
}

const NAME_SOURCES = new Set(['place_label', 'road_label', 'road', 'transportation_name', 'place', 'natural_label'])
const ROAD_DETAILS = new Set(['lumen-paths', 'lumen-oneway', 'lumen-fences', 'lumen-fence-shade'])

const STREETS = 'mapbox://mapbox.mapbox-streets-v8'
const STREET_NAMES = 'lumen-street-names'

// Standard bundles route and exit shields with its road names. Keep its place
// labels and draw only names from the same Streets tiles used by the basemap.
function addStreetNames(map: MapboxMap, sources: StyleSpecification['sources'], dark: boolean) {
  if (map.getLayer(STREET_NAMES)) return
  const existing = Object.keys(sources).find(id => {
    const source = sources[id]
    return source.type === 'vector' && source.url === STREETS
  })
  if (!existing) map.addSource(STREET_NAMES, { type: 'vector', url: STREETS })
  const name: ExpressionSpecification = ['coalesce', ['get', 'name_en'], ['get', 'name'], '']
  map.addLayer({
    id: STREET_NAMES,
    type: 'symbol',
    source: existing ?? STREET_NAMES,
    'source-layer': 'road',
    slot: 'top',
    minzoom: 11,
    filter: ['all',
      ['==', ['geometry-type'], 'LineString'],
      ['!=', name, ''],
      ['==', ['to-number', name, -1], -1],
      ['step', ['zoom'],
        ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary']]],
        13, ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary', 'tertiary']]],
        15, ['!', ['in', ['get', 'class'], ['literal', ['path', 'service', 'track']]]],
      ],
    ],
    layout: {
      'symbol-placement': 'line',
      'symbol-spacing': 360,
      'text-field': name,
      'text-font': ['DIN Pro Medium', 'Arial Unicode MS Bold'],
      'text-size': ['interpolate', ['linear'], ['zoom'], 11, 10, 15, 12, 19, 15],
      'text-padding': 5,
      'text-max-angle': 28,
      'text-pitch-alignment': 'viewport',
    },
    paint: {
      'text-color': dark ? '#E3E8ED' : '#434047',
      'text-halo-color': dark ? 'rgba(10,16,25,0.75)' : 'rgba(255,255,255,0.85)',
      'text-halo-width': 1.25,
      'text-emissive-strength': 1,
    },
  })
}

export function mapboxStyle(style: BasemapStyle) {
  return typeof style === 'string' ? style : style.url
}

// Keep saved Studio URLs stable. Give the revised style documents a separate
// cache key without invalidating tiles, fonts, Standard imports or custom styles.
const lumenDocuments = new Set(LUMEN_PRESETS.map(preset =>
  preset.url.replace('mapbox://styles/', 'https://api.mapbox.com/styles/v1/'),
))

export function basemapRequest(url: string, resource?: string) {
  if (resource !== 'Style' || !lumenDocuments.has(url.split('?')[0])) return { url }
  return { url: url + (url.includes('?') ? '&' : '?') + 'fresh=true&lumen=windows3' }
}

// Switching between two Standard imports must also remount the story layers and clear overrides.
export function replaceBasemap(map: MapboxMap, style: BasemapStyle) {
  map.setStyle(mapboxStyle(style), {
    diff: false,
    localFontFamily: undefined,
    localIdeographFontFamily: undefined,
  })
}

// The supplied Lumen density curve, rounded to 20 steps to limit Mapbox updates.
export function contrastStrength(marksPerMP: number) {
  const t = Math.max(0, Math.min(1, (marksPerMP - 30) / 270))
  return Math.round(t * t * (3 - 2 * t) * 20) / 20
}

// Let Mapbox interpolate both hex and HSL/RGBA Studio colours. Restore the exact
// original value when the view becomes sparse again.
function mix(color: string, land: string | ExpressionSpecification, amount: number): string | ExpressionSpecification {
  if (!amount) return color
  return ['interpolate', ['linear'], amount, 0, ['to-color', color], 1, ['to-color', land]]
}

// How much of a flat colour Standard's own night lights leave, per channel. Land gets only this light, while
// roads also glow, so the land colour drawn as a road would come out brighter than the land around it.
const NIGHT_LIGHT = [0.18, 0.19, 0.28]

// The road colour that looks like the land once Standard's night lights and the road's glow are applied.
function nightLand(land: string, glow: number): ExpressionSpecification {
  const [r, g, b] = NIGHT_LIGHT.map((light, i): ExpressionSpecification =>
    ['*', ['at', i, ['to-rgba', ['to-color', land]]], light / (light + glow * (1 - light))],
  )
  return ['rgb', r, g, b]
}

// Standard's glow per road colour: HD roads are fixed, motorways and trunks get a little extra.
function roadGlow(key: string, brightness: unknown) {
  if (key === 'colorHdRoads') return 0.4
  const base = Number(brightness ?? 0.4)
  return key === 'colorRoads' ? base : base + 0.2
}

// Keep zoom at the top level of Mapbox camera expressions.
function fade(opacity: number | ExpressionSpecification, factor: number): number | ExpressionSpecification {
  if (factor === 1) return opacity
  if (typeof opacity === 'number') return opacity * factor
  const start = opacity[0] === 'step' ? 2 : opacity[0] === 'interpolate' ? 4 : -1
  if (start > 0) {
    const scaled: ExpressionSpecification = [...opacity]
    for (let i = start; i < scaled.length; i += 2) scaled[i] = fade(opacity[i], factor)
    return scaled
  }
  return ['*', opacity, factor]
}

export function hideSatellite(map: MapboxMap) {
  const texture = 'lumen-regional-texture'
  if (map.getLayer(texture)) map.setLayoutProperty(texture, 'visibility', 'none')
}

/**
 * Returns a cleanup when there is something to clean up. Called with `restore` on a loaded style, the cleanup
 * also puts the style back as published, so other options can be applied to it without loading it again.
 */
export function applyBasemapOptions(map: MapboxMap, style: BasemapStyle, layers: string[]) {
  hideSatellite(map)
  const undo: (() => void)[] = []
  const { labels, buildings, adaptive } = basemapOptions(style)
  const hosted = map.getStyle()
  const standard = hosted.imports?.find(item => item.id === 'basemap' && item.url === 'mapbox://styles/mapbox/standard')
  const adjustments: ((strength: number) => void)[] = []
  const config = { ...standard?.config }
  const setConfig = (key: string, value: boolean | string) => {
    const before = config[key] ?? map.getConfigProperty('basemap', key)
    undo.push(() => map.setConfigProperty('basemap', key, before))
    map.setConfigProperty('basemap', key, value)
  }
  const setVisibility = (layer: StyleSpecification['layers'][number], visibility: 'visible' | 'none') => {
    const before = layer.layout?.visibility ?? 'visible'
    undo.push(() => map.setLayoutProperty(layer.id, 'visibility', before))
    map.setLayoutProperty(layer.id, 'visibility', visibility)
  }
  if (standard) {
    for (const [key, value] of Object.entries({
      showPlaceLabels: labels, showRoadLabels: false,
      show3dBuildings: buildings, show3dLandmarks: buildings,
    })) {
      if (config[key] !== value) setConfig(key, value)
    }
    if (labels) {
      addStreetNames(map, hosted.sources, config.lightPreset === 'night' || config.lightPreset === 'dusk')
      undo.push(() => {
        if (map.getLayer(STREET_NAMES)) map.removeLayer(STREET_NAMES)
        if (map.getSource(STREET_NAMES)) map.removeSource(STREET_NAMES)
      })
    } else {
      for (const key of ['showPointOfInterestLabels', 'showTransitLabels', 'showLandmarkIconLabels']) {
        if (config[key] === true) setConfig(key, false)
      }
    }
    // Standard falls back to 2D footprints when extrusions are off.
    if (!buildings) setConfig('colorBuildings', 'rgba(0,0,0,0)')
    const land = config.colorLand
    if (adaptive && typeof land === 'string') {
      const keys = ['colorRoads', 'colorMotorways', 'colorTrunks', 'colorHdRoads']
      if (buildings) {
        keys.push('colorBuildings')
        if (config.colorMode3dLandmarks === 'custom') {
          keys.push('color3dLandmarkWalls', 'color3dLandmarkRoofs', 'color3dLandmarkWindows')
        }
      }
      // Styles with their own lights keep their colours as written; Dark Teal relies on Standard's night.
      const night = config.lightPreset === 'night' && !hosted.lights?.length
      for (const key of keys) {
        const color = config[key]
        const road = key !== 'colorBuildings' && !key.startsWith('color3dLandmark')
        const target = road && night ? nightLand(land, roadGlow(key, config.roadsBrightness)) : land
        if (typeof color === 'string') {
          adjustments.push(strength => map.setConfigProperty('basemap', key, mix(color, target, strength * (road ? 0.48 : 0.6))))
        }
      }
    }
  }
  for (const layer of hosted.layers) {
    if (layer.type === 'line' && ROAD_DETAILS.has(layer.id)) {
      const color = layer.paint?.['line-color']
      const land = config.colorLand
      if (adaptive && typeof color === 'string' && typeof land === 'string') {
        adjustments.push(strength => map.setPaintProperty(layer.id, 'line-color', mix(color, land, strength * 0.48)))
      }
      continue
    }
    // Only touch vector basemap layers. Story annotations and data are separate GeoJSON sources.
    const source = 'source-layer' in layer ? layer['source-layer'] : undefined
    if (!source) continue
    if (layer.type === 'symbol' && layer.layout?.['text-field']) {
      // Custom styles may expose route shields as standalone layers.
      const shield = /shield|road-number|road-exit/i.test(layer.id)
      if (shield || (!labels && source.endsWith('_label'))) setVisibility(layer, 'none')
      else if (NAME_SOURCES.has(source)) setVisibility(layer, labels ? 'visible' : 'none')
    }
    const building = source === 'building' || source === 'building_part'
    if (layer.type !== 'fill' && layer.type !== 'fill-extrusion' && layer.type !== 'line') continue
    if (building && !buildings) {
      setVisibility(layer, 'none')
      continue
    }
    if (!adaptive || (!building && source !== 'road' && source !== 'transportation')) continue
    const property = `${layer.type}-opacity` as const
    const opacity = map.getPaintProperty(layer.id, property) ?? 1
    if (typeof opacity === 'number' || Array.isArray(opacity)) {
      const amount = building ? 0.6 : 0.48
      adjustments.push(strength => map.setPaintProperty(layer.id, property, fade(opacity, 1 - strength * amount)))
    }
  }
  const putBack = () => {
    for (const step of undo.reverse()) step()
  }
  if (!adjustments.length) {
    if (!undo.length) return
    return (restore = false) => {
      if (restore) putBack()
    }
  }
  let previous = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  const update = () => {
    timer = undefined
    const { clientWidth: width, clientHeight: height } = map.getContainer()
    if (map.isMoving() || !width || !height) return
    const seen = new Set<string>()
    let count = 0
    for (const feature of map.queryRenderedFeatures({ layers })) {
      const id = feature.id ?? feature.properties?.id
      if (id != null) {
        const key = `${feature.source}:${id}`
        if (seen.has(key)) continue
        seen.add(key)
      }
      count++
    }
    const strength = contrastStrength(count * 1e6 / (width * height))
    if (strength === previous) return
    previous = strength
    for (const adjust of adjustments) adjust(strength)
  }
  // A playing timeline can update GeoJSON every frame and never reach idle.
  const schedule = () => {
    if (timer === undefined) timer = setTimeout(update, 150)
  }
  const sourceChanged = (event: { sourceId?: string }) => {
    if (event.sourceId && layers.includes(event.sourceId)) schedule()
  }
  map.on('sourcedata', sourceChanged)
  map.on('moveend', schedule)
  map.on('resize', schedule)
  map.on('idle', schedule)
  schedule()
  return (restore = false) => {
    clearTimeout(timer)
    map.off('sourcedata', sourceChanged)
    map.off('moveend', schedule)
    map.off('resize', schedule)
    map.off('idle', schedule)
    if (!restore) return
    if (previous) for (const adjust of adjustments) adjust(0)
    putBack()
  }
}

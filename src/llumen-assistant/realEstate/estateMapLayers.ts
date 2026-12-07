/**
 * The real-estate demo's map layers, shared by the Briefing backdrop, the story and Tell Me More: the
 * night Dubai basemap with towers lit in their own colours, off-plan sales heat under the buildings, and
 * a label on each tower's roof. Two towers can light through the Standard style's building `select` and
 * `highlight` states; any number more are painted as their own extrusions over the basemap's buildings.
 * Every element belongs to a `group`, which the Map Data panel can hide.
 */
import type { CameraFeed } from './cameraFeed'
import mapboxgl from 'mapbox-gl'
import { layoutCallouts } from './calloutLayout'
import type { LngLat } from './estateGeo'
import { WindField, type EstateWind } from './windField'
import { CycloneHeat } from './cycloneHeat'
import { FloodWater, type EstateWater } from './floodWater'
import './estateMap.css'

export type { EstateWind, EstateWater }

export const ESTATE_MAP_STYLE = 'mapbox://styles/pixonal/cmu15yibh003r01r16sdc7t05'

const BASEMAP = 'basemap'
const BUILDINGS = { featuresetId: 'buildings', importId: BASEMAP }

/** A basemap building, as feature state addresses it: the featureset goes in `target`, not beside `id`. */
const building = (id: number) => ({ id, target: BUILDINGS }) as unknown as mapboxgl.TargetFeature

/** What a tower's hover tooltip reads. */
/** `badge` is a status beside the title, in its colour. */
export type EstateTip = {
  title: string
  badge?: { label: string; color: string }
  rows?: [string, string][]
  /** A camera at the place: clicking it pins the camera's feed open over the map. */
  feed?: CameraFeed
}

export type EstateTower = {
  id: string
  featureId: number
  at: LngLat
  heightM: number
  color: string
  state: 'select' | 'highlight'
  /**
   * The basemap building's outline, a little outside it: the tower is then painted as its own extrusion
   * in `color`, rising as the scene grows, and leaves the basemap's two building states alone.
   */
  footprint?: LngLat[]
  /** A ring that keeps swelling out from its foot and fading, to mark it as live. */
  pulse?: boolean
  /** Whether its roof carries a label; its hover tooltip shows either way. */
  label?: boolean
  title: string
  text: string
  tip: EstateTip
  group: string
}

const painted = (tower: EstateTower) => tower.footprint !== undefined
/** Clears the basemap roof the painted extrusion caps. */
const PAINT_TOP_M = 1.5
/** One swell of a pulse ring, and how far out it reaches against the foot's radius. */
const PULSE_MS = 2000
const PULSE_REACH = 5.5

export type EstateHeatPoint = { at: LngLat; weight: number; group: string }

/** A zone or footprint on the ground: a tinted fill with an outline, dashed for modelled or proposed shapes. */
export type EstateArea = {
  id: string
  ring: LngLat[]
  color: string
  /** Fill opacity; 0 leaves only the outline. */
  opacity?: number
  /** Outline width in px; 1.5 by default. */
  outlineWidth?: number
  dashed?: boolean
  group: string
  tip?: EstateTip
}

/**
 * A route along the ground: a pipe, a feeder main, a wind path. With `flow`, something runs along it from
 * its first point to its last: bright pulses travel its length.
 */
export type EstateLine = {
  id: string
  path: LngLat[]
  color: string
  width?: number
  dashed?: boolean
  flow?: boolean
  /** Lifts the line off the ground into an arc this many meters high at its middle; its path wants enough points to curve. */
  liftM?: number
  /**
   * Stands the line up as a fence this many meters tall instead of drawing it on the ground, so its height
   * reads as a measure, such as congestion along a road.
   */
  fenceM?: number
  group: string
  tip?: EstateTip
}

/**
 * A 3D model standing on the ground, such as a vehicle; `scale` blows it up to read at city zoom. Its own
 * texture gives way to `color`, the one material Map 3D gives every model.
 */
export type EstateModel = {
  id: string
  at: LngLat
  url: string
  scale: number
  /** Clockwise from north. */
  bearing: number
  color: string
  group: string
}

/**
 * A hexagonal column standing on a place, its height a measure that moves through the frames of the map's
 * player: `values`, `colors` and `tips` hold one entry per frame. `mark` is a site beside it whose colour
 * also follows the frames (null hides it); each of `flags` opens over the column for its frames.
 */
export type EstatePillar = {
  id: string
  at: LngLat
  values: number[]
  colors: string[]
  tips: EstateTip[]
  group: string
  mark?: { at: LngLat; colors: (string | null)[]; tips: EstateTip[]; group: string }
  flags?: EstatePillarFlag[]
}

/** A tooltip on a pillar's top from frame `from` until `until` (past the last frame when unset). */
export type EstatePillarFlag = { id: string; from: number; until?: number } & Required<Pick<EstateTip, 'title' | 'badge' | 'rows'>>

/** A scene's pillars: `metersPerUnit` turns a value into height, `radiusM` sizes every column alike. */
export type EstatePillars = { items: EstatePillar[]; metersPerUnit: number; radiusM: number }

/** A site: a complaint, a sampling point, a sensor. */
export type EstatePoint = { id: string; at: LngLat; color: string; radius?: number; group: string; tip?: EstateTip }

/**
 * A roof-style label pinned over a place that is not a tower. With `rows` it is a tooltip that stays
 * open instead: the title, then the rows (`text` is not shown).
 */
export type EstateLabel = {
  id: string
  at: LngLat
  heightM: number
  color: string
  title: string
  text: string
  rows?: [string, string][]
  /** With `rows`: a status beside the title, as on `EstateTip`. */
  badge?: EstateTip['badge']
  group: string
  /** An event the map flags as it happens: the tooltip pops up from its stem. */
  flag?: boolean
}

export type EstateMapScene = {
  towers: EstateTower[]
  heat: EstateHeatPoint[]
  heatRadiusM: number
  /** Low to high density. */
  heatRamp: string[]
  /** Heat groups drawn on a heatmap of their own in their own ramp, over the areas, so two populations don't merge into one density. */
  heatRamps?: Record<string, string[]>
  /** Draws the heat under the areas, so their tints and outlines stay readable, instead of over them. */
  heatUnder?: boolean
  areas?: EstateArea[]
  lines?: EstateLine[]
  wind?: EstateWind
  points?: EstatePoint[]
  labels?: EstateLabel[]
  water?: EstateWater
  models?: EstateModel[]
  pillars?: EstatePillars
  /**
   * Raises the city's buildings from the streets tileset where the basemap has footprints but no heights,
   * as in Antananarivo: its own height where a building has one, a plausible one from its id where not.
   */
  cityBlocks?: boolean
}

export const EMPTY_SCENE: EstateMapScene = { towers: [], heat: [], heatRadiusM: 220, heatRamp: ['#5a2fc7', '#f6f2ff'] }

const NO_GROUPS: ReadonlySet<string> = new Set()

/** Web-mercator meters per pixel at zoom 0 for 512px tiles, at Dubai's latitude. */
const METERS_PER_PX_Z0 = (40075016.686 / 512) * Math.cos((25.2 * Math.PI) / 180)

function metersToPixels(meters: mapboxgl.ExpressionSpecification | number): mapboxgl.ExpressionSpecification {
  const base: mapboxgl.ExpressionSpecification = ['/', meters, METERS_PER_PX_Z0]
  return ['interpolate', ['exponential', 2], ['zoom'], 0, base, 22, ['*', base, 2 ** 22]]
}

const heatId = (prefix: string) => `${prefix}-heat`
const heatUnderId = (prefix: string) => `${prefix}-heat-under`
const paintId = (prefix: string) => `${prefix}-paint`
const areaId = (prefix: string) => `${prefix}-area`
const lineId = (prefix: string) => `${prefix}-line`
/** Lifted lines draw on their own layers; their flows take this as their prefix. */
const arcId = (prefix: string) => `${prefix}-arc`
type LineLayout = mapboxgl.LineLayerSpecification['layout']
const GROUND_RIBBONS: Record<string, LineLayout> = { '': { 'line-cap': 'round', 'line-join': 'round' } }
/**
 * A lifted line rises from its ends to `lift` at its middle. An elevated line is a flat ribbon that vanishes
 * edge-on, so each draws twice, lying and standing, and reads as a line from any angle. Standing ribbons take
 * no caps or round joins.
 */
const ribbon = (slope: 0 | 1) =>
  ({
    'line-join': 'bevel',
    'line-elevation-reference': 'sea',
    'line-cross-slope': slope,
    'line-z-offset': ['*', ['get', 'lift'], ['sin', ['*', ['line-progress'], Math.PI]]],
  }) as unknown as LineLayout
const ARC_RIBBONS: Record<string, LineLayout> = { '': ribbon(0), '-up': ribbon(1) }
/** Every layer a flow's base or pulse names, across its ribbons. */
const RIBBON_SUFFIXES = ['', '-up']
const pointId = (prefix: string) => `${prefix}-point`
const pulseId = (prefix: string) => `${prefix}-pulse`
const windId = (prefix: string) => `${prefix}-wind`
const waterId = (prefix: string) => `${prefix}-water`
const flowId = (prefix: string) => `${prefix}-flow`
/** `line-gradient` takes no feature data, so each flow colour in a scene pulses on its own layer. */
const FLOW_SLOTS = 4
const flowPulseId = (prefix: string, slot: number) => `${flowId(prefix)}-pulse-${slot}`
const modelId = (prefix: string) => `${prefix}-model`
const pillarId = (prefix: string) => `${prefix}-pillar`
const pillarMarkId = (prefix: string) => `${prefix}-pillar-mark`
/** The overlay layers a hover can name, top first. */
const fenceId = (prefix: string) => `${prefix}-fence`
/** A fence's thickness on the ground. */
const FENCE_WIDTH_M = 5
const FENCE_OPACITY = 0.82
/** Per fence source, the lines it last drew, so a frame that changes only the fade skips the rebuild. */
const fenceKeys = new WeakMap<mapboxgl.GeoJSONSource, string>()

/** A fence's panels: one thin quad per segment of the path, stood up by the extrusion layer. */
function fencePanels(path: LngLat[]): LngLat[][] {
  const kx = 111320 * Math.cos(((path[0]?.[1] ?? 0) * Math.PI) / 180)
  const ky = 110540
  const half = FENCE_WIDTH_M / 2
  const panels: LngLat[][] = []
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]]
    const dx = (b[0] - a[0]) * kx
    const dy = (b[1] - a[1]) * ky
    const length = Math.hypot(dx, dy)
    if (length < 0.5) continue
    /* Each panel runs a little past both ends, so the corners between panels close. */
    const ux = dx / length
    const uy = dy / length
    const ox = (-uy * half) / kx
    const oy = (ux * half) / ky
    const ex = (ux * half) / kx
    const ey = (uy * half) / ky
    const p0: LngLat = [a[0] - ex, a[1] - ey]
    const p1: LngLat = [b[0] + ex, b[1] + ey]
    panels.push([
      [p0[0] + ox, p0[1] + oy],
      [p1[0] + ox, p1[1] + oy],
      [p1[0] - ox, p1[1] - oy],
      [p0[0] - ox, p0[1] - oy],
      [p0[0] + ox, p0[1] + oy],
    ])
  }
  return panels
}

const tipLayers = (prefix: string) => [
  pointId(prefix),
  fenceId(prefix),
  pillarMarkId(prefix),
  pillarId(prefix),
  ...RIBBON_SUFFIXES.flatMap((suffix) => [`${arcId(prefix)}${suffix}`, `${arcId(prefix)}-dashed${suffix}`, `${flowId(arcId(prefix))}${suffix}`]),
  lineId(prefix),
  `${lineId(prefix)}-dashed`,
  flowId(prefix),
  `${areaId(prefix)}-fill`,
]

const EMPTY: GeoJSON.FeatureCollection = { type: 'FeatureCollection', features: [] }

function heatColor(ramp: string[]): mapboxgl.ExpressionSpecification {
  const stops: (number | string)[] = [0, 'rgba(0,0,0,0)']
  ramp.forEach((color, index) => {
    stops.push(0.12 + (0.88 * index) / Math.max(1, ramp.length - 1), color)
  })
  return ['interpolate', ['linear'], ['heatmap-density'], ...stops] as mapboxgl.ExpressionSpecification
}

/** Paints the basemap's two building states in the towers' colours, and adds the heat under the buildings. */
const SAND_COVER = 'estate-sand-cover'
/** The night land colour as it renders; sand otherwise stands out pale yellow across the desert edge. */
const SAND_COLOR = '#181d2b'

/**
 * Standard draws sand in a fixed pale yellow no config reaches, so a fill of the same polygons covers it
 * in the bottom slot: over the land and landuse, under roads and buildings. Reads Standard's own tiles.
 */
export function coverSand(map: mapboxgl.Map) {
  if (map.getLayer(SAND_COVER)) return
  if (!map.getSource(SAND_COVER)) {
    map.addSource(SAND_COVER, {
      type: 'vector',
      url: 'mapbox://mapbox.mapbox-bathymetry-v2,mapbox.mapbox-streets-v8-lite,mapbox.mapbox-terrain-v3,mapbox.mapbox-models-v1',
    })
  }
  map.addLayer({
    id: SAND_COVER,
    type: 'fill',
    source: SAND_COVER,
    'source-layer': 'landuse',
    slot: 'bottom',
    minzoom: 8,
    filter: ['==', ['get', 'class'], 'sand'],
    paint: { 'fill-color': SAND_COLOR, 'fill-emissive-strength': 1 },
  })
}

export function mountEstateLayers(map: mapboxgl.Map, prefix: string, towers: EstateTower[]) {
  coverSand(map)
  for (const tower of towers) {
    if (painted(tower)) continue
    map.setConfigProperty(BASEMAP, tower.state === 'select' ? 'colorBuildingSelect' : 'colorBuildingHighlight', tower.color)
  }
  mountOverlays(map, prefix)
  const paint = paintId(prefix)
  if (!map.getSource(paint)) {
    map.addSource(paint, { type: 'geojson', data: EMPTY })
    map.addLayer({
      id: paint,
      type: 'fill-extrusion',
      source: paint,
      slot: 'middle',
      paint: {
        'fill-extrusion-color': ['get', 'color'],
        'fill-extrusion-height': ['get', 'height'],
        'fill-extrusion-base': 0,
        'fill-extrusion-opacity': 0.96,
        'fill-extrusion-emissive-strength': 0.8,
        'fill-extrusion-vertical-gradient': true,
      },
    })
  }
  const id = heatId(prefix)
  if (map.getSource(id)) return
  map.addSource(id, { type: 'geojson', data: EMPTY })
  map.addLayer(heatLayer(prefix, id, ['all', ['!=', ['get', 'under'], true], ['==', ['get', 'ramp'], '']]))
  map.addLayer(
    heatLayer(prefix, heatUnderId(prefix), ['all', ['==', ['get', 'under'], true], ['==', ['get', 'ramp'], '']]),
    `${areaId(prefix)}-fill`,
  )
}

/** A heatmap over the scene's heat source; `filter` picks the points it accumulates. */
const heatLayer = (prefix: string, layerId: string, filter: mapboxgl.FilterSpecification): mapboxgl.HeatmapLayerSpecification => ({
  id: layerId,
  type: 'heatmap',
  source: heatId(prefix),
  slot: 'middle',
  filter,
  paint: {
    'heatmap-weight': ['get', 'weight'],
    'heatmap-intensity': 1,
    'heatmap-radius': metersToPixels(['get', 'radius']),
    'heatmap-opacity': 0.55,
    'heatmap-color': ['interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(0,0,0,0)', 1, '#fff'],
  },
})

/**
 * Zones under the buildings, routes over them, then sites facing the camera on top. Every colour and
 * opacity is a feature property, so one source per kind draws any scene; `o` carries the grow.
 */
function mountOverlays(map: mapboxgl.Map, prefix: string) {
  const fence = fenceId(prefix)
  if (!map.getSource(fence)) {
    map.addSource(fence, { type: 'geojson', data: EMPTY })
    map.addLayer({
      id: fence,
      type: 'fill-extrusion',
      source: fence,
      slot: 'middle',
      paint: {
        'fill-extrusion-color': ['get', 'color'],
        'fill-extrusion-height': ['get', 'height'],
        'fill-extrusion-base': 0,
        'fill-extrusion-opacity': 0,
        'fill-extrusion-emissive-strength': 0.9,
        'fill-extrusion-vertical-gradient': true,
      },
    })
  }
  const area = areaId(prefix)
  if (!map.getSource(area)) {
    map.addSource(area, { type: 'geojson', data: EMPTY })
    map.addLayer({
      id: `${area}-fill`,
      type: 'fill',
      source: area,
      slot: 'middle',
      paint: { 'fill-color': ['get', 'color'], 'fill-opacity': ['get', 'o'], 'fill-emissive-strength': 1 },
    })
    map.addLayer({
      id: `${area}-outline`,
      type: 'line',
      source: area,
      slot: 'middle',
      filter: ['!=', ['get', 'dashed'], true],
      paint: { 'line-color': ['get', 'color'], 'line-opacity': ['get', 'lo'], 'line-width': ['get', 'lw'], 'line-emissive-strength': 1 },
    })
    map.addLayer({
      id: `${area}-outline-dashed`,
      type: 'line',
      source: area,
      slot: 'middle',
      filter: ['==', ['get', 'dashed'], true],
      paint: {
        'line-color': ['get', 'color'],
        'line-opacity': ['get', 'lo'],
        'line-width': ['get', 'lw'],
        'line-dasharray': [3, 2],
        'line-emissive-strength': 1,
      },
    })
  }
  const line = lineId(prefix)
  if (!map.getSource(line)) {
    map.addSource(line, { type: 'geojson', data: EMPTY })
    const paint: mapboxgl.LineLayerSpecification['paint'] = {
      'line-color': ['get', 'color'],
      'line-opacity': ['get', 'o'],
      'line-width': ['get', 'width'],
      'line-emissive-strength': 1,
    }
    map.addLayer({
      id: line,
      type: 'line',
      source: line,
      slot: 'middle',
      filter: ['!=', ['get', 'dashed'], true],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint,
    })
    map.addLayer({
      id: `${line}-dashed`,
      type: 'line',
      source: line,
      slot: 'middle',
      filter: ['==', ['get', 'dashed'], true],
      layout: { 'line-join': 'round' },
      paint: { ...paint, 'line-dasharray': [1.6, 1.4] },
    })
  }
  const arc = arcId(prefix)
  if (!map.getSource(arc)) {
    map.addSource(arc, { type: 'geojson', data: EMPTY, lineMetrics: true })
    const paint: mapboxgl.LineLayerSpecification['paint'] = {
      'line-color': ['get', 'color'],
      'line-opacity': ['get', 'o'],
      'line-width': ['get', 'width'],
      'line-emissive-strength': 1,
    }
    for (const [suffix, layout] of Object.entries(ARC_RIBBONS)) {
      map.addLayer({
        id: `${arc}${suffix}`,
        type: 'line',
        source: arc,
        slot: 'middle',
        filter: ['!=', ['get', 'dashed'], true],
        layout,
        paint,
      })
      map.addLayer({
        id: `${arc}-dashed${suffix}`,
        type: 'line',
        source: arc,
        slot: 'middle',
        filter: ['==', ['get', 'dashed'], true],
        layout,
        paint: { ...paint, 'line-dasharray': [1.6, 1.4] },
      })
    }
  }
  mountFlow(map, prefix, GROUND_RIBBONS)
  mountFlow(map, arc, ARC_RIBBONS)
  const pillar = pillarId(prefix)
  if (!map.getSource(pillar)) {
    map.addSource(pillar, { type: 'geojson', data: EMPTY })
    map.addLayer({
      id: pillar,
      type: 'fill-extrusion',
      source: pillar,
      slot: 'middle',
      paint: {
        'fill-extrusion-color': ['get', 'color'],
        'fill-extrusion-height': ['get', 'height'],
        'fill-extrusion-base': 0,
        'fill-extrusion-opacity': 0.88,
        'fill-extrusion-emissive-strength': 0.7,
        'fill-extrusion-vertical-gradient': true,
      },
    })
  }
  const pillarMark = pillarMarkId(prefix)
  if (!map.getSource(pillarMark)) {
    map.addSource(pillarMark, { type: 'geojson', data: EMPTY })
    map.addLayer({
      id: pillarMark,
      type: 'circle',
      source: pillarMark,
      slot: 'top',
      paint: {
        'circle-color': ['get', 'color'],
        'circle-radius': 4,
        'circle-opacity': 0.8,
        'circle-stroke-color': ['get', 'color'],
        'circle-stroke-width': 1.5,
        'circle-pitch-alignment': 'map',
        'circle-pitch-scale': 'map',
        'circle-emissive-strength': 1,
      },
    })
  }
  const wind = windOf(map, prefix)
  if (!map.getLayer(wind.id)) map.addLayer(wind)
  heatOf(map).mount(map, wind.id)
  const pulse = pulseId(prefix)
  if (!map.getSource(pulse)) {
    map.addSource(pulse, { type: 'geojson', data: EMPTY })
    map.addLayer({
      id: pulse,
      type: 'circle',
      source: pulse,
      slot: 'middle',
      paint: {
        ...pulsePaint(0.5),
        'circle-color': ['get', 'color'],
        'circle-stroke-color': ['get', 'color'],
        'circle-stroke-width': 2,
        'circle-pitch-alignment': 'map',
        'circle-pitch-scale': 'map',
        'circle-emissive-strength': 1,
      },
    })
  }
  const point = pointId(prefix)
  if (!map.getSource(point)) {
    map.addSource(point, { type: 'geojson', data: EMPTY })
    map.addLayer({
      id: point,
      type: 'circle',
      source: point,
      slot: 'top',
      paint: {
        'circle-color': ['get', 'color'],
        'circle-radius': ['get', 'radius'],
        'circle-opacity': ['*', ['get', 'o'], 0.8],
        'circle-stroke-color': ['get', 'color'],
        'circle-stroke-width': 1.5,
        'circle-stroke-opacity': ['get', 'o'],
        'circle-pitch-alignment': 'map',
        'circle-pitch-scale': 'map',
        'circle-emissive-strength': 1,
      },
    })
  }
}

/** A flow source with its faint base line and one pulse layer per flow colour, once per ribbon (layout by id suffix). */
function mountFlow(map: mapboxgl.Map, prefix: string, ribbons: Record<string, LineLayout>) {
  const flow = flowId(prefix)
  if (map.getSource(flow)) return
  map.addSource(flow, { type: 'geojson', data: EMPTY, lineMetrics: true })
  for (const [suffix, layout] of Object.entries(ribbons)) {
    map.addLayer({
      id: `${flow}${suffix}`,
      type: 'line',
      source: flow,
      slot: 'middle',
      layout,
      paint: {
        'line-color': ['get', 'color'],
        'line-opacity': 0,
        'line-width': ['get', 'width'],
        'line-emissive-strength': 1,
      },
    })
    for (let slot = 0; slot < FLOW_SLOTS; slot += 1) {
      map.addLayer({
        id: `${flowPulseId(prefix, slot)}${suffix}`,
        type: 'line',
        source: flow,
        slot: 'middle',
        filter: ['==', ['get', 'slot'], slot],
        layout,
        paint: {
          'line-gradient': flowGradient('#ffffff', 0),
          'line-opacity': 0,
          'line-width': ['+', ['get', 'width'], 2],
          'line-blur': 1.5,
          'line-emissive-strength': 1,
        },
      })
    }
  }
}

/** Per map: its wind field layer, kept so a style change can add the same one back. */
const windFields = new WeakMap<mapboxgl.Map, WindField>()

function windOf(map: mapboxgl.Map, prefix: string) {
  let field = windFields.get(map)
  if (!field) {
    field = new WindField(windId(prefix))
    field.setFrame(playerTimes.get(map) ?? null)
    windFields.set(map, field)
  }
  return field
}

/** Per map: its cyclone heatmap, for a storm drawn as heat under its trails. */
const cycloneHeats = new WeakMap<mapboxgl.Map, CycloneHeat>()

function heatOf(map: mapboxgl.Map) {
  let heat = cycloneHeats.get(map)
  if (!heat) {
    heat = new CycloneHeat()
    heat.setFrame(playerTimes.get(map) ?? null)
    cycloneHeats.set(map, heat)
  }
  return heat
}

/** A pulse ring `phase` (0 to 1) of the way through its swell: wider and fainter as it goes. */
function pulsePaint(phase: number) {
  const fade = 1 - phase
  return {
    'circle-radius': metersToPixels(['*', ['get', 'r'], 1 + (PULSE_REACH - 1) * phase]),
    'circle-opacity': ['*', ['get', 'o'], 0.42 * fade] as mapboxgl.ExpressionSpecification,
    'circle-stroke-opacity': ['*', ['get', 'o'], fade] as mapboxgl.ExpressionSpecification,
  }
}

/** Per map: the frame that swells its pulse rings, while a scene has any. */
const pulseFrames = new WeakMap<mapboxgl.Map, number>()
/** Maps whose pulse is frozen because something covers them: no paint changes, so Mapbox stops repainting. */
const heldPulses = new WeakSet<mapboxgl.Map>()

export function holdPulse(map: mapboxgl.Map, held: boolean) {
  if (held) heldPulses.add(map)
  else heldPulses.delete(map)
}

function runPulse(map: mapboxgl.Map, prefix: string, on: boolean) {
  const frame = pulseFrames.get(map)
  if (!on || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (frame !== undefined) window.cancelAnimationFrame(frame)
    pulseFrames.delete(map)
    return
  }
  if (frame !== undefined) return
  const id = pulseId(prefix)
  const tick = (now: number) => {
    if ((map as unknown as { _removed?: boolean })._removed) return void pulseFrames.delete(map)
    if (!heldPulses.has(map) && map.getLayer(id)) {
      for (const [property, value] of Object.entries(pulsePaint((now % PULSE_MS) / PULSE_MS))) {
        map.setPaintProperty(id, property as 'circle-radius', value)
      }
    }
    pulseFrames.set(map, window.requestAnimationFrame(tick))
  }
  pulseFrames.set(map, window.requestAnimationFrame(tick))
}

/** Pulses along a flow line at once, the share of its length each one lights, and how long one takes to run it. */
const FLOW_PULSES = 3
const FLOW_SPREAD = 0.09
const FLOW_MS = 2600
const FLOW_STOPS = 48

/** A flow line's colour along its length, `phase` (0 to 1) of the way through a pulse's run: clear between pulses. */
function flowGradient(color: string, phase: number): mapboxgl.ExpressionSpecification {
  const [r, g, b] = color.startsWith('#')
    ? [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16))
    : (color.match(/[\d.]+/g) ?? ['255', '255', '255']).slice(0, 3).map(Number)
  const stops: (number | string)[] = []
  for (let index = 0; index <= FLOW_STOPS; index += 1) {
    const at = index / FLOW_STOPS
    let glow = 0
    for (let pulse = -1; pulse <= FLOW_PULSES; pulse += 1) {
      const ahead = at - (pulse + phase) / FLOW_PULSES
      glow = Math.max(glow, Math.exp(-((ahead / (ahead > 0 ? FLOW_SPREAD * 0.3 : FLOW_SPREAD)) ** 2)))
    }
    const lift = 0.45 * glow
    stops.push(at, `rgba(${Math.round(r + (255 - r) * lift)}, ${Math.round(g + (255 - g) * lift)}, ${Math.round(b + (255 - b) * lift)}, ${glow.toFixed(3)})`)
  }
  return ['interpolate', ['linear'], ['line-progress'], ...stops] as mapboxgl.ExpressionSpecification
}

/** Per map: the frame that runs its flow pulses, while a scene has flow lines. */
const flowFrames = new WeakMap<mapboxgl.Map, { frame: number; colors: string[] }>()

function paintFlows(map: mapboxgl.Map, prefix: string, colors: string[], phase: number) {
  colors.forEach((color, slot) => {
    const gradient = flowGradient(color, phase)
    for (const base of [flowPulseId(prefix, slot), flowPulseId(arcId(prefix), slot)]) {
      for (const suffix of RIBBON_SUFFIXES) {
        if (map.getLayer(`${base}${suffix}`)) map.setPaintProperty(`${base}${suffix}`, 'line-gradient', gradient)
      }
    }
  })
}

function runFlow(map: mapboxgl.Map, prefix: string, colors: string[]) {
  const running = flowFrames.get(map)
  if (!colors.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (running) window.cancelAnimationFrame(running.frame)
    flowFrames.delete(map)
    paintFlows(map, prefix, colors, 0.5)
    return
  }
  if (running) {
    running.colors = colors
    return
  }
  const state = { frame: 0, colors }
  const tick = (now: number) => {
    if ((map as unknown as { _removed?: boolean })._removed) return void flowFrames.delete(map)
    if (!heldPulses.has(map)) paintFlows(map, prefix, state.colors, (now % FLOW_MS) / FLOW_MS)
    state.frame = window.requestAnimationFrame(tick)
  }
  state.frame = window.requestAnimationFrame(tick)
  flowFrames.set(map, state)
}

/** A footprint's radius in meters: from its point to its first corner. */
function radiusM(at: LngLat, ring: LngLat[]) {
  const [lng, lat] = ring[0]
  const dx = (lng - at[0]) * 111320 * Math.cos((at[1] * Math.PI) / 180)
  const dy = (lat - at[1]) * 110540
  return Math.hypot(dx, dy)
}

/** Per flow source: the lines it holds, so a grow only changes their opacity. */
const flowData = new WeakMap<mapboxgl.GeoJSONSource, string>()

/**
 * Flow lines fade with their layers' opacity, not a property in their data: a gradient line drops out
 * for a frame each time its source is re-tiled, so setting their data every grow frame made them flash.
 */
function setFlows(
  map: mapboxgl.Map,
  prefix: string,
  flows: EstateLine[],
  features: (lines: EstateLine[]) => GeoJSON.FeatureCollection,
  grow: number,
) {
  const id = flowId(prefix)
  const source = map.getSource(id) as mapboxgl.GeoJSONSource | undefined
  if (!source) return
  const key = JSON.stringify(flows)
  if (flowData.get(source) !== key) {
    flowData.set(source, key)
    source.setData(features(flows))
  }
  const opacity = Math.max(0, Math.min(1, grow))
  for (const suffix of RIBBON_SUFFIXES) {
    if (!map.getLayer(`${id}${suffix}`)) continue
    map.setPaintProperty(`${id}${suffix}`, 'line-opacity', 0.5 * opacity)
    for (let slot = 0; slot < FLOW_SLOTS; slot += 1) map.setPaintProperty(`${flowPulseId(prefix, slot)}${suffix}`, 'line-opacity', opacity)
  }
}

function setOverlays(map: mapboxgl.Map, prefix: string, scene: EstateMapScene, grow: number, hidden: ReadonlySet<string>) {
  const shown = <T extends { group: string }>(items: T[] | undefined) =>
    grow <= 0 ? [] : (items ?? []).filter((item) => !hidden.has(item.group))
  const tip = (value: EstateTip | undefined) => (value ? JSON.stringify(value) : undefined)
  ;(map.getSource(areaId(prefix)) as mapboxgl.GeoJSONSource | undefined)?.setData({
    type: 'FeatureCollection',
    features: shown(scene.areas).map((area) => ({
      type: 'Feature',
      properties: {
        id: area.id,
        color: area.color,
        o: (area.opacity ?? 0.22) * grow,
        lo: 0.9 * grow,
        lw: area.outlineWidth ?? 1.5,
        dashed: area.dashed === true,
        tip: tip(area.tip),
      },
      geometry: { type: 'Polygon', coordinates: [[...area.ring, area.ring[0]]] },
    })),
  })
  /* Fences are rebuilt only when the set shown changes, and fade in through the layer's opacity: a road's
     worth of panels, each carrying its tip, is too much to re-tile on every frame of the intro. */
  const fences = shown(scene.lines).filter((line) => line.fenceM)
  const fenceKey = fences.map((line) => line.id).join('|')
  const fenceSource = map.getSource(fenceId(prefix)) as mapboxgl.GeoJSONSource | undefined
  if (fenceSource && fenceKeys.get(fenceSource) !== fenceKey) {
    fenceKeys.set(fenceSource, fenceKey)
    fenceSource.setData({
      type: 'FeatureCollection',
      features: fences.flatMap((line) =>
        fencePanels(line.path).map((panel, index) => ({
          type: 'Feature' as const,
          properties: { id: `${line.id}-${index}`, color: line.color, height: line.fenceM!, tip: tip(line.tip) },
          geometry: { type: 'Polygon' as const, coordinates: [panel] },
        })),
      ),
    })
  }
  if (map.getLayer(fenceId(prefix))) map.setPaintProperty(fenceId(prefix), 'fill-extrusion-opacity', FENCE_OPACITY * Math.max(0, Math.min(1, grow)))
  const lines = shown(scene.lines).filter((line) => !line.fenceM)
  const flows = lines.filter((line) => line.flow)
  const flowColors = [...new Set(flows.map((line) => line.color))].slice(0, FLOW_SLOTS)
  const lineFeatures = (lines: EstateLine[], o: number): GeoJSON.FeatureCollection => ({
    type: 'FeatureCollection',
    features: lines.map((line) => ({
      type: 'Feature',
      properties: {
        id: line.id,
        color: line.color,
        o,
        lift: (line.liftM ?? 0) * Math.min(1, o),
        width: line.width ?? 2.5,
        dashed: line.dashed === true,
        slot: flowColors.includes(line.color) ? flowColors.indexOf(line.color) : FLOW_SLOTS - 1,
        tip: tip(line.tip),
      },
      geometry: { type: 'LineString', coordinates: line.path },
    })),
  })
  const still = lines.filter((line) => !line.flow)
  ;(map.getSource(lineId(prefix)) as mapboxgl.GeoJSONSource | undefined)?.setData(lineFeatures(still.filter((line) => !line.liftM), grow))
  ;(map.getSource(arcId(prefix)) as mapboxgl.GeoJSONSource | undefined)?.setData(lineFeatures(still.filter((line) => line.liftM), grow))
  setFlows(map, prefix, flows.filter((line) => !line.liftM), (lines) => lineFeatures(lines, 1), grow)
  setFlows(map, arcId(prefix), flows.filter((line) => line.liftM), (lines) => lineFeatures(lines, 1), grow)
  runFlow(map, prefix, flowColors)
  setModels(map, prefix, shown(scene.models), grow)
  ;(map.getSource(pointId(prefix)) as mapboxgl.GeoJSONSource | undefined)?.setData({
    type: 'FeatureCollection',
    features: shown(scene.points).map((point) => ({
      type: 'Feature',
      properties: { id: point.id, color: point.color, o: grow, radius: point.radius ?? 5, tip: tip(point.tip) },
      geometry: { type: 'Point', coordinates: point.at },
    })),
  })
  pillarStates.set(map, { prefix, pillars: scene.pillars ?? null, grow, hidden })
  drawPillars(map)
  const wind = scene.wind && grow > 0 && !hidden.has(scene.wind.group) ? scene.wind : null
  windOf(map, prefix).set(wind, grow)
  heatOf(map).set(wind, grow)
  setWater(map, prefix, scene.water && !hidden.has(scene.water.group) ? scene.water : null, grow)
}

/** Per map: the pillars last drawn, so a new player time redraws only them. */
const pillarStates = new WeakMap<
  mapboxgl.Map,
  { prefix: string; pillars: EstatePillars | null; grow: number; hidden: ReadonlySet<string> }
>()
/** Per map: the player's frame, between frames included; null rests on the last. */
const playerTimes = new WeakMap<mapboxgl.Map, number | null>()

/** A hexagon of `radiusM` around `at`, flat side to the north. */
function hexagon([lng, lat]: LngLat, radiusM: number): LngLat[] {
  const dLng = radiusM / (111320 * Math.cos((lat * Math.PI) / 180))
  const dLat = radiusM / 110540
  return Array.from({ length: 7 }, (_, i) => {
    const angle = (Math.PI / 3) * (i % 6)
    return [lng + dLng * Math.cos(angle), lat + dLat * Math.sin(angle)] as LngLat
  })
}

/** A pillar's value at the map's player time, between frames included. */
function pillarValue(map: mapboxgl.Map, item: EstatePillar) {
  const last = item.values.length - 1
  const at = Math.max(0, Math.min(last, playerTimes.get(map) ?? last))
  const low = Math.floor(at)
  const high = Math.min(last, low + 1)
  return item.values[low] + (item.values[high] - item.values[low]) * (at - low)
}

function drawPillars(map: mapboxgl.Map) {
  const state = pillarStates.get(map)
  if (!state) return
  const source = map.getSource(pillarId(state.prefix)) as mapboxgl.GeoJSONSource | undefined
  if (!source) return
  const { pillars, grow, hidden } = state
  const items = !pillars || grow <= 0 ? [] : pillars.items.filter((item) => !hidden.has(item.group))
  const frame = pillarFrame(map, pillars)
  source.setData({
    type: 'FeatureCollection',
    features: items.map((item) => {
      return {
        type: 'Feature',
        properties: {
          id: item.id,
          color: item.colors[frame],
          height: pillarValue(map, item) * pillars!.metersPerUnit * grow,
          tip: JSON.stringify(item.tips[frame]),
        },
        geometry: { type: 'Polygon', coordinates: [hexagon(item.at, pillars!.radiusM)] },
      }
    }),
  })
  ;(map.getSource(pillarMarkId(state.prefix)) as mapboxgl.GeoJSONSource | undefined)?.setData({
    type: 'FeatureCollection',
    features: (grow < 0.5 ? [] : items).flatMap((item) => {
      const color = item.mark && !hidden.has(item.mark.group) ? item.mark.colors[frame] : null
      if (!color) return []
      return [
        {
          type: 'Feature' as const,
          properties: { id: `${item.id}-mark`, color, tip: JSON.stringify(item.mark!.tips[frame]) },
          geometry: { type: 'Point' as const, coordinates: item.mark!.at },
        },
      ]
    }),
  })
}

/** The whole frame the map's pillars stand nearest. */
function pillarFrame(map: mapboxgl.Map, pillars: EstatePillars | null) {
  const last = (pillars?.items[0]?.values.length ?? 1) - 1
  return Math.round(Math.max(0, Math.min(last, playerTimes.get(map) ?? last)))
}

/** Moves what the map's player drives, pillars and a storm's eye, to `frame`, between frames included; null rests on the last. */
export function setPlayerTime(map: mapboxgl.Map, frame: number | null) {
  playerTimes.set(map, frame)
  drawPillars(map)
  windFields.get(map)?.setFrame(frame)
  cycloneHeats.get(map)?.setFrame(frame)
}

type PillarFlagLabel = Labelled & { pillar: EstatePillar }
const flagsOfScene = new WeakMap<EstateMapScene, PillarFlagLabel[]>()

/**
 * Every callout the scene's pillars can open, the same array for the same scene; each in a group of its
 * own. `pillarFlagHeights` sets where each stands.
 */
export function pillarFlags(scene: EstateMapScene): PillarFlagLabel[] {
  let flags = flagsOfScene.get(scene)
  if (!flags) {
    flags = (scene.pillars?.items ?? []).flatMap((item) =>
      (item.flags ?? []).map((flag) => {
        const id = `${item.id}-${flag.id}`
        return {
          id,
          at: item.at,
          heightM: 0,
          pillar: item,
          color: flag.badge.color,
          title: flag.title,
          text: '',
          badge: flag.badge,
          rows: flag.rows,
          group: `flag:${id}`,
          flag: true,
        }
      }),
    )
    flagsOfScene.set(scene, flags)
  }
  return flags
}

/** Each callout's height on its pillar's top at the map's player time, by label id. */
export function pillarFlagHeights(map: mapboxgl.Map, scene: EstateMapScene, grow: number): ReadonlyMap<string, number> {
  const metersPerUnit = scene.pillars?.metersPerUnit ?? 0
  return new Map(pillarFlags(scene).map((flag) => [flag.id, pillarValue(map, flag.pillar) * metersPerUnit * grow]))
}

/** `hidden`, plus the callouts closed at the map's pillar frame and those over a hidden pillar. */
export function pillarFlagsHidden(map: mapboxgl.Map, scene: EstateMapScene, hidden: ReadonlySet<string>): ReadonlySet<string> {
  const pillars = scene.pillars
  if (!pillars) return hidden
  const frame = pillarFrame(map, pillars)
  const off = new Set(hidden)
  for (const item of pillars.items)
    for (const flag of item.flags ?? []) {
      const open = frame >= flag.from && frame < (flag.until ?? item.values.length) && !hidden.has(item.group)
      if (!open) off.add(`flag:${item.id}-${flag.id}`)
    }
  return off
}

/** Per map: its flood layer, kept with its loaded frames so a style change can add the same one back. */
const waters = new WeakMap<mapboxgl.Map, FloodWater>()
/** Per map: the hour set before its flood layer existed. */
const pendingWaterTimes = new WeakMap<mapboxgl.Map, number | null>()

/** The water layer goes in under the zones the first time a scene has water. */
function setWater(map: mapboxgl.Map, prefix: string, water: EstateWater | null, grow: number) {
  let layer = waters.get(map)
  if (!water && !layer) return
  if (!layer) {
    layer = new FloodWater(waterId(prefix))
    layer.setTime(pendingWaterTimes.get(map) ?? null)
    waters.set(map, layer)
  }
  layer.set(water, grow)
  if (!map.getLayer(layer.id)) map.addLayer(layer, `${areaId(prefix)}-fill`)
}

/** Moves the map's water to `hours` after its first frame, between frames included; null rests on the last. */
export function setWaterTime(map: mapboxgl.Map, hours: number | null) {
  const layer = waters.get(map)
  if (layer) layer.setTime(hours)
  else pendingWaterTimes.set(map, hours)
}

/** Per map: the model URLs added to its style, by id. */
const addedModels = new WeakMap<mapboxgl.Map, Set<string>>()

/** Model layers need their model up front, so the layer is added the first time a scene stands one up. */
function setModels(map: mapboxgl.Map, prefix: string, models: EstateModel[], grow: number) {
  const id = modelId(prefix)
  if (!models.length && !map.getLayer(id)) return
  let added = addedModels.get(map)
  if (!added) addedModels.set(map, (added = new Set()))
  for (const model of models) {
    if (added.has(model.url) && map.hasModel(model.url)) continue
    map.addModel(model.url, new URL(model.url, window.location.href).href)
    added.add(model.url)
  }
  if (!map.getSource(id)) {
    map.addSource(id, { type: 'geojson', data: EMPTY })
    map.addLayer({
      id,
      type: 'model',
      source: id,
      slot: 'middle',
      layout: { 'model-id': ['get', 'model'] },
      paint: {
        'model-type': 'common-3d',
        'model-scale': ['array', 'number', 3, ['get', 'scale']] as unknown as [number, number, number],
        'model-rotation': ['array', 'number', 3, ['get', 'rotation']] as unknown as [number, number, number],
        'model-opacity': ['get', 'o'],
        'model-color': ['get', 'color'],
        'model-color-mix-intensity': 1,
        'model-roughness': 0.55,
        'model-emissive-strength': 0.45,
        'model-cast-shadows': false,
      },
    })
  }
  ;(map.getSource(id) as mapboxgl.GeoJSONSource).setData({
    type: 'FeatureCollection',
    features: models.map((model) => ({
      type: 'Feature',
      properties: {
        id: model.id,
        model: model.url,
        color: model.color,
        scale: [model.scale * grow, model.scale * grow, model.scale * grow],
        rotation: [0, 0, model.bearing],
        o: grow,
      },
      geometry: { type: 'Point', coordinates: model.at },
    })),
  })
}

/** The overlay under `point` that names itself on hover, with a key that changes when another does. */
export function overlayTipAt(
  map: mapboxgl.Map,
  point: mapboxgl.PointLike,
  prefix: string,
): { key: string; tip: EstateTip; at?: LngLat } | null {
  const layers = tipLayers(prefix).filter((id) => map.getLayer(id))
  if (!layers.length) return null
  const hit = map.queryRenderedFeatures(point, { layers }).find((feature) => typeof feature.properties?.tip === 'string')
  if (!hit) return null
  const at = hit.geometry.type === 'Point' ? (hit.geometry.coordinates.slice(0, 2) as LngLat) : undefined
  return { key: `${hit.layer?.id}:${hit.properties?.id}`, tip: JSON.parse(hit.properties!.tip as string) as EstateTip, at }
}

/** Per map: the feature each tower lights (its `featureId`, or the building found standing at `at`), and whether it is lit. */
const towerState = new WeakMap<mapboxgl.Map, Map<string, { featureId: number; lit: boolean }>>()

function stateOf(map: mapboxgl.Map) {
  let states = towerState.get(map)
  if (!states) {
    states = new Map()
    towerState.set(map, states)
  }
  return states
}

/** A new style drops the feature states; the towers light again on the next draw. */
export function forgetTowers(map: mapboxgl.Map) {
  towerState.delete(map)
  /* A new basemap comes with its own 3D settings. */
  basemap3d.delete(map)
}

function lightTower(map: mapboxgl.Map, tower: EstateTower, lit: boolean) {
  const states = stateOf(map)
  const current = states.get(tower.id) ?? { featureId: tower.featureId, lit: false }
  if (current.lit === lit && states.has(tower.id)) return
  map.setFeatureState(building(current.featureId), { [tower.state]: lit })
  states.set(tower.id, { ...current, lit })
}

/**
 * Once the towers are on screen, checks each lit building is the one standing at its point; if the
 * basemap's ids have moved, lights the building found there instead. A state set before the building
 * tiles loaded is dropped, so lit towers that lost theirs are lit again.
 */
export function resolveTowers(map: mapboxgl.Map, towers: EstateTower[]) {
  const states = stateOf(map)
  for (const tower of towers) {
    if (painted(tower)) continue
    const lit = states.get(tower.id)
    if (lit?.lit) {
      const target = building(lit.featureId)
      if (!map.getFeatureState(target)?.[tower.state]) map.setFeatureState(target, { [tower.state]: true })
    }
    const point = map.project(tower.at)
    const { clientWidth: w, clientHeight: h } = map.getCanvas()
    if (point.x < 0 || point.y < 0 || point.x > w || point.y > h) continue
    const found = map
      .queryRenderedFeatures(
        [
          [point.x - 4, point.y - 4],
          [point.x + 4, point.y + 4],
        ],
        { target: BUILDINGS },
      )
      .sort((a, b) => Number(b.properties?.height ?? 0) - Number(a.properties?.height ?? 0))[0]
    const current = states.get(tower.id)
    if (!found || found.id === undefined || !current || found.id === current.featureId) continue
    if (current.lit) {
      map.setFeatureState(building(current.featureId), { [tower.state]: false })
      map.setFeatureState(found, { [tower.state]: true })
    }
    states.set(tower.id, { ...current, featureId: Number(found.id) })
  }
}

/** The tower under `point`, if one of `towers` is. */
export function towerAt(
  map: mapboxgl.Map,
  point: mapboxgl.PointLike,
  towers: EstateTower[],
  prefix: string,
): EstateTower | null {
  if (!towers.length) return null
  if (map.getLayer(paintId(prefix))) {
    const hit = map.queryRenderedFeatures(point, { layers: [paintId(prefix)] })[0]?.properties?.tower
    const found = hit ? towers.find((tower) => tower.id === hit) : undefined
    if (found) return found
  }
  const states = stateOf(map)
  const ids = map.queryRenderedFeatures(point, { target: BUILDINGS }).map((feature) => Number(feature.id))
  return towers.find((tower) => ids.includes(states.get(tower.id)?.featureId ?? tower.featureId)) ?? null
}

/** Draws `scene` at `grow` (0 hidden, 1 full): the towers light up and the heat fades in. Hidden groups are left out. */
const CITY_BLOCKS_SOURCE = 'estate-city-blocks'

/** A building's height: its own, or 6 to 27 m picked from its id, with one in thirteen rising to a tower. */
const BLOCK_HEIGHT: mapboxgl.ExpressionSpecification = [
  'coalesce',
  ['get', 'height'],
  [
    '+',
    6,
    ['*', 3, ['%', ['to-number', ['id'], 0], 8]],
    ['case', ['==', ['%', ['to-number', ['id'], 0], 13], 0], 34, 0],
  ],
]

/** Turns the basemap's own 3D trees, buildings and landmarks on or off, once per change. */
function setBasemap3d(map: mapboxgl.Map, on: boolean) {
  if (basemap3d.get(map) === on) return
  basemap3d.set(map, on)
  try {
    map.setConfigProperty(BASEMAP, 'show3dObjects', on)
  } catch {
    /* A style without the Standard import has nothing to turn off. */
  }
}
const basemap3d = new WeakMap<mapboxgl.Map, boolean>()

function setCityBlocks(map: mapboxgl.Map, prefix: string, on: boolean, grow: number) {
  const id = `${prefix}-city-blocks`
  /* The blocks stand in for the basemap's buildings, and a close, steep city view of its trees and
     models as well costs more per frame than the rest of the scene together. */
  setBasemap3d(map, !on)
  if (!on) {
    if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none')
    return
  }
  if (!map.getSource(CITY_BLOCKS_SOURCE)) map.addSource(CITY_BLOCKS_SOURCE, { type: 'vector', url: 'mapbox://mapbox.mapbox-streets-v8' })
  if (!map.getLayer(id)) {
    map.addLayer({
      id,
      type: 'fill-extrusion',
      source: CITY_BLOCKS_SOURCE,
      'source-layer': 'building',
      slot: 'middle',
      minzoom: 13.5,
      filter: ['!=', ['get', 'underground'], 'true'],
      paint: {
        'fill-extrusion-color': ['interpolate', ['linear'], BLOCK_HEIGHT, 6, '#232a3b', 40, '#36405a'],
        'fill-extrusion-height': BLOCK_HEIGHT,
        'fill-extrusion-base': 0,
        'fill-extrusion-opacity': 0.92 * grow,
        'fill-extrusion-vertical-gradient': true,
        'fill-extrusion-ambient-occlusion-intensity': 0.35,
      },
    })
  }
  map.setLayoutProperty(id, 'visibility', 'visible')
  /* The blocks fade in rather than grow: a height tied to `grow` is data-driven, so every frame of the
     intro would rebuild every building in the city, while opacity is one uniform. */
  map.setPaintProperty(id, 'fill-extrusion-opacity', 0.92 * grow)
}

export function drawEstateScene(
  map: mapboxgl.Map,
  prefix: string,
  scene: EstateMapScene,
  grow: number,
  hidden: ReadonlySet<string> = NO_GROUPS,
) {
  setCityBlocks(map, prefix, scene.cityBlocks === true, grow)
  const states = stateOf(map)
  for (const [id, state] of states) {
    if (state.lit && !scene.towers.some((tower) => tower.id === id)) {
      map.setFeatureState(building(state.featureId), { select: false, highlight: false })
      states.set(id, { ...state, lit: false })
    }
  }
  for (const tower of scene.towers) {
    if (!painted(tower)) lightTower(map, tower, grow > 0.3 && !hidden.has(tower.group))
  }
  setOverlays(map, prefix, scene, grow, hidden)
  const shown = scene.towers.filter((tower) => painted(tower) && !hidden.has(tower.group))
  const paintSource = map.getSource(paintId(prefix)) as mapboxgl.GeoJSONSource | undefined
  paintSource?.setData({
    type: 'FeatureCollection',
    features: (grow <= 0 ? [] : shown).map((tower) => ({
      type: 'Feature',
      properties: { tower: tower.id, color: tower.color, height: (tower.heightM + PAINT_TOP_M) * grow },
      geometry: { type: 'Polygon', coordinates: [[...tower.footprint!, tower.footprint![0]]] },
    })),
  })
  const pulsing = grow <= 0 ? [] : shown.filter((tower) => tower.pulse)
  ;(map.getSource(pulseId(prefix)) as mapboxgl.GeoJSONSource | undefined)?.setData({
    type: 'FeatureCollection',
    features: pulsing.map((tower) => ({
      type: 'Feature',
      properties: { color: tower.color, o: grow, r: radiusM(tower.at, tower.footprint!) },
      geometry: { type: 'Point', coordinates: tower.at },
    })),
  })
  runPulse(map, prefix, pulsing.length > 0)
  const source = map.getSource(heatId(prefix)) as mapboxgl.GeoJSONSource | undefined
  if (!source) return
  const ramps = scene.heatRamps ?? {}
  source.setData({
    type: 'FeatureCollection',
    features: (grow <= 0 ? [] : scene.heat.filter((point) => !hidden.has(point.group))).map((point) => ({
      type: 'Feature',
      properties: {
        weight: point.weight * grow,
        radius: scene.heatRadiusM,
        under: scene.heatUnder === true,
        ramp: point.group in ramps ? point.group : '',
      },
      geometry: { type: 'Point', coordinates: point.at },
    })),
  })
  const color = heatColor(scene.heatRamp)
  map.setPaintProperty(heatId(prefix), 'heatmap-color', color)
  if (map.getLayer(heatUnderId(prefix))) map.setPaintProperty(heatUnderId(prefix), 'heatmap-color', color)
  for (const [group, ramp] of Object.entries(ramps)) {
    const layerId = `${heatId(prefix)}-${group}`
    if (!map.getLayer(layerId)) map.addLayer(heatLayer(prefix, layerId, ['==', ['get', 'ramp'], group]), heatId(prefix))
    map.setPaintProperty(layerId, 'heatmap-color', heatColor(ramp))
  }
}

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)
}

/** A tooltip's markup: the title, then label and value rows. */
export function estateTipHtml(tip: EstateTip) {
  const rows = (tip.rows ?? [])
    .map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`)
    .join('')
  const title = `<p class="estate-tip-title">${escapeHtml(tip.title)}</p>`
  const head = tip.badge
    ? `<div class="estate-tip-head">${title}<span class="estate-tip-badge" style="--badge: ${escapeHtml(tip.badge.color)}">${escapeHtml(tip.badge.label)}</span></div>`
    : title
  const hint = tip.feed ? `<p class="estate-tip-hint">Click to open ${escapeHtml(tip.feed.code)}’s live view</p>` : ''
  return `${head}${rows ? `<dl class="estate-tip-rows">${rows}</dl>` : ''}${hint}`
}

/** What a roof label needs: towers that carry one, and the scene's free labels. */
type Labelled = Pick<EstateTower, 'id' | 'at' | 'heightM' | 'color' | 'title' | 'text' | 'group'> & Pick<EstateLabel, 'rows' | 'badge' | 'flag'>

const labelsOfScene = new WeakMap<EstateMapScene, Labelled[]>()

/** The scene's labels, the same array for the same scene so the label layer only rebuilds on a new one. */
export function sceneLabels(scene: EstateMapScene): Labelled[] {
  let labels = labelsOfScene.get(scene)
  if (!labels) {
    labels = [...scene.towers.filter((tower) => tower.label !== false), ...(scene.labels ?? [])]
    labelsOfScene.set(scene, labels)
  }
  return labels
}

/** Keep in step with `--estate-stem` in estateMap.css. */
const STEM_PX = 22
/** Space kept between open tooltips that would otherwise overlap, and between one and the map's side. */
const TIP_GAP_PX = 8
const TIP_EDGE_PX = 12

/** `size` is an open tooltip's width and height, measured once it is laid out. */
type LabelEntry = { el: HTMLButtonElement; tower: Labelled; anchor: [number, number, number]; size?: [number, number] }

/**
 * Each tower's name and headline on its roof, with the story tooltips' blurred card. A no-op custom
 * layer reads the map's projection every frame, so the labels ride the roofs as the camera moves.
 */
export class TowerLabels {
  private map: mapboxgl.Map
  private entries: LabelEntry[] = []
  private towers: Labelled[] = []
  private onPick?: (id: string) => void
  /** The callout layout's last order, see `layoutCallouts`. */
  private order?: number
  readonly layer: mapboxgl.CustomLayerInterface

  constructor(map: mapboxgl.Map, prefix: string, onPick?: (id: string) => void) {
    this.map = map
    this.onPick = onPick
    this.layer = {
      id: `${prefix}-tower-labels`,
      type: 'custom',
      renderingMode: '3d',
      render: (_gl, matrix) => this.place(matrix),
    }
  }

  /** Adds the projection layer; call again after a style change drops it. */
  mount() {
    if (!this.map.getLayer(this.layer.id)) this.map.addLayer(this.layer)
  }

  /** `labels` from `sceneLabels`. */
  sync(labels: Labelled[], grow: number, hidden: ReadonlySet<string> = NO_GROUPS, active: string | null = null) {
    if (labels !== this.towers) {
      this.clear()
      this.towers = labels
      const container = this.map.getContainer()
      this.entries = labels.map((tower) => {
        const el = document.createElement('button')
        const pickable = this.onPick && !tower.rows
        el.type = 'button'
        el.className = `estate-label${tower.rows ? ' estate-label-tip' : ''}${tower.flag ? ' estate-label-flag' : ''}`
        el.style.setProperty('--tower', tower.color)
        el.tabIndex = pickable ? 0 : -1
        el.setAttribute('aria-label', `${tower.title}: open details`)
        el.innerHTML = tower.rows
          ? estateTipHtml({ title: tower.title, badge: tower.badge, rows: tower.rows })
          : `<i aria-hidden="true"></i><span><b>${escapeHtml(tower.title)}</b><span>${escapeHtml(tower.text)}</span></span>`
        if (pickable) el.addEventListener('click', () => this.onPick?.(tower.id))
        else {
          el.dataset.static = 'true'
          el.setAttribute('aria-hidden', 'true')
        }
        container.appendChild(el)
        const { x, y, z } = mapboxgl.MercatorCoordinate.fromLngLat(tower.at, tower.heightM)
        return { el, tower, anchor: [x, y, z] as [number, number, number] }
      })
    }
    for (const entry of this.entries) {
      const off = hidden.has(entry.tower.group)
      entry.el.style.opacity = off ? '0' : String(Math.min(1, Math.max(0, grow * 1.4 - 0.2)))
      entry.el.inert = off || grow < 0.5
      entry.el.dataset.off = off ? 'true' : 'false'
      entry.el.dataset.active = entry.tower.id === active ? 'true' : 'false'
    }
    this.map.triggerRepaint()
  }

  private place(matrix: number[]) {
    const canvas = this.map.getCanvas()
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const tips: { entry: LabelEntry; sx: number; sy: number }[] = []
    for (const entry of this.entries) {
      const { el, anchor } = entry
      const [x, y, z] = anchor
      const cx = matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12]
      const cy = matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13]
      const cw = matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15]
      if (cw <= 0) {
        el.style.visibility = 'hidden'
        continue
      }
      const sx = ((cx / cw + 1) / 2) * width
      const sy = ((1 - cy / cw) / 2) * height
      const offMap = sx < 0 || sx > width || sy < 0 || sy > height
      el.style.visibility = entry.tower.rows && offMap ? 'hidden' : ''
      if (!offMap && el.style.opacity !== '0') tips.push({ entry, sx, sy })
      el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(calc(-50% + var(--estate-shift, 0px)), calc(-100% - var(--estate-stem)))`
    }
    this.declutter(tips, width)
  }

  /** Labels and open tooltips stay on the map, clear of each other's boxes and stems: see `layoutCallouts`. */
  private declutter(tips: { entry: LabelEntry; sx: number; sy: number }[], width: number) {
    const measured = tips.filter(({ entry }) => {
      entry.size ??= entry.el.offsetWidth ? [entry.el.offsetWidth, entry.el.offsetHeight] : undefined
      return entry.size
    })
    const layout = layoutCallouts(
      measured.map(({ entry, sx, sy }) => ({ x: sx, y: sy, width: entry.size![0], height: entry.size![1] })),
      { width, stem: STEM_PX, gap: TIP_GAP_PX, edge: TIP_EDGE_PX, previous: this.order },
    )
    this.order = layout.order
    measured.forEach(({ entry }, i) => {
      const { shift, stem, rank } = layout.placements[i]
      entry.el.style.setProperty('--estate-shift', `${Math.round(shift)}px`)
      entry.el.style.setProperty('--estate-stem', `${Math.round(stem)}px`)
      entry.el.style.zIndex = String(3 + measured.length - rank)
    })
  }

  /** Moves labels to new heights, by id, for places that rise and fall. */
  lift(heights: ReadonlyMap<string, number>) {
    for (const entry of this.entries) {
      const heightM = heights.get(entry.tower.id)
      if (heightM === undefined) continue
      entry.anchor = (({ x, y, z }) => [x, y, z] as [number, number, number])(
        mapboxgl.MercatorCoordinate.fromLngLat(entry.tower.at, heightM),
      )
    }
    this.map.triggerRepaint()
  }

  clear() {
    for (const entry of this.entries) entry.el.remove()
    this.entries = []
    this.towers = []
  }
}

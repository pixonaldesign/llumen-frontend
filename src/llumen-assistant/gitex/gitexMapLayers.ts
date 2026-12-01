/**
 * The GITEX map's layers over Dubai Municipality's classic basemap: the communities (Dubai Municipality's
 * own outlines, from communities.xlsx) tinted by a page metric or by the authority that develops them,
 * and actual land use, drawn from the basemap's land-use and building footprints inside the communities
 * the filters keep. Each community's tint, visibility and hover are feature-states on one GeoJSON source.
 *
 * Mapbox can't filter polygons by area (`within` only tests points and lines), so land use is drawn
 * everywhere just above the basemap's land colour, and a mask in that same colour covers whatever lies
 * outside the kept communities: Dubai's outline cut from the world, plus the communities left out.
 * Water, roads and labels all draw above it, so the mask itself never shows.
 */
import type { ExpressionSpecification, FilterSpecification, GeoJSONSource, Map as MapboxMap, PointLike } from 'mapbox-gl'
import { PALETTE } from '../realEstate/estateTypes'
import type { AuthorityId, BuildingStatus, LandCategory, LandUseId } from './gitexStats'

export const GITEX_MAP_STYLE = 'mapbox://styles/pixonal/cmtjtv10c00dx01qt2z2g3zs4'
const ASSETS = `${import.meta.env.BASE_URL}llumen-assets/gitex`

const SOURCE = 'gitex-communities'
const MASK_SOURCE = 'gitex-mask'
export const CHORO_LAYER = 'gitex-choro'
export const PROJECTS_LAYER = 'gitex-projects'
const LINE_LAYER = 'gitex-line'
const LANDUSE_LAYER = 'gitex-landuse'
const RESIDENTIAL_LAYER = 'gitex-residential'
const BUILDINGS_LAYER = 'gitex-buildings'
const PARCELS_IMAGE = 'gitex-parcels'
const MASK_LAYER = 'gitex-mask'
/** The basemap's land colour, which the mask matches. */
const LAND_LAYER = 'land'
const LAND_FALLBACK = '#31363a'
/**
 * Community fills sit under the land use where it is drawn, so it reads through them at every zoom;
 * without it, over the satellite and sea-depth layers, under the roads. Outlines go over the roads.
 */
const FILL_BEFORE = 'tunnel-path-trail'
const LINE_BEFORE = 'building-extrusion'
const WORLD: GeoJSON.Position[] = [
  [-180, -85],
  [180, -85],
  [180, 85],
  [-180, 85],
  [-180, -85],
]

export const LAND_USE_COLORS: Record<LandUseId, string> = {
  residential: PALETTE.categorical[0],
  mixed: PALETTE.categorical[1],
  publicServices: PALETTE.categorical[2],
  openSpace: PALETTE.categorical[3],
  parking: PALETTE.categorical[4],
  commercial: PALETTE.categorical[5],
  underStudy: PALETTE.categorical[6],
  utilities: PALETTE.categorical[7],
  conservation: PALETTE.categorical[8],
  buffer: PALETTE.categorical[9],
  farms: PALETTE.teal[3],
  lakes: PALETTE.blue[4],
}

export const AUTHORITY_COLORS: Record<AuthorityId, string> = {
  dda: PALETTE.categorical[0],
  dm: PALETTE.categorical[1],
  dsoa: PALETTE.categorical[2],
  dubaiSouth: PALETTE.categorical[3],
  trakhees: PALETTE.categorical[5],
}
const AUTHORITY_ORDER: AuthorityId[] = ['dda', 'dm', 'dsoa', 'dubaiSouth', 'trakhees']

const withAlpha = (hex: string, alpha: number) => {
  const value = parseInt(hex.slice(1, 7), 16)
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`
}

/** Ramps carry their own opacity, so the map and its legends read alike. Density: greyish white, fading as it thins. */
export const DENSITY_RAMP = [0.1, 0.36, 0.63, 0.9].map((alpha) => withAlpha('#E2E5EA', alpha))
export const BUILDOUT_RAMP = [PALETTE.blue[0], PALETTE.blue[2], PALETTE.blue[4], PALETTE.blue[6]].map((color) => withAlpha(color, 0.7))

/** The basemap's land-use classes (Mapbox Streets v8) as DM's; classes left out aren't drawn. */
const LANDUSE_CLASS: Record<string, LandUseId> = {
  residential: 'residential',
  commercial_area: 'commercial',
  industrial: 'utilities',
  parking: 'parking',
  hospital: 'publicServices',
  school: 'publicServices',
  facility: 'publicServices',
  park: 'openSpace',
  grass: 'openSpace',
  pitch: 'openSpace',
  cemetery: 'buffer',
  agriculture: 'farms',
  wood: 'conservation',
  scrub: 'conservation',
}

/**
 * Building footprints have no use of their own; each takes one from its id, mostly homes, in about the
 * proportions of DM's parcels. Keyed in thousandths.
 */
const BUILDING_USES: [LandUseId, number][] = [
  ['residential', 760],
  ['mixed', 70],
  ['commercial', 40],
  ['publicServices', 35],
  ['utilities', 30],
  ['parking', 25],
  ['openSpace', 25],
  ['underStudy', 15],
]
/** The same for building status, from the id's next three digits. */
const BUILDING_STATUSES: [BuildingStatus, number][] = [
  ['existing', 900],
  ['underConstruction', 60],
  ['notBuilt', 25],
  ['demolished', 8],
  ['unknown', 7],
]

export type GitexScene = {
  /** The page it belongs to; a new page fades the old scene out and this one in. */
  id: string
  /** Communities drawn, by id; the rest stay clear. */
  communities: number[]
  /** Each drawn community's place on the ramp, 0–1. */
  values: Record<number, number>
  /** Each drawn community's figure for the metric, as the hover tip reads it. */
  readouts: Record<number, string>
  ramp: string[]
  /** The metric layer's Map Data group and title (the popover's heading). */
  metric: { group: string; title: string }
  /** Development authority by community, for the projects layer. */
  projects?: { group: string; title: string; by: Record<number, AuthorityId> }
  /** Land use inside the drawn communities, narrowed by the Category and Status picks. */
  landUse?: { group: string; categories: readonly LandCategory[]; statuses: readonly BuildingStatus[]; uses: LandUseId[] }
}

export type CommunityFeature = GeoJSON.Feature<GeoJSON.Polygon, { id: number; name: string; type: string }>
export type CommunityCollection = GeoJSON.FeatureCollection<GeoJSON.Polygon, { id: number; name: string; type: string }>

export type GitexMapData = {
  communities: CommunityCollection
  /** Dubai's outer boundary (the union of the communities). */
  outline: GeoJSON.Feature<GeoJSON.MultiPolygon>
}

let dataRequest: Promise<GitexMapData> | null = null

const fetchJson = <T>(file: string) => fetch(`${ASSETS}/${file}`).then((response) => response.json() as Promise<T>)

/** The outlines, fetched once for every map that draws them. */
export function loadGitexMapData() {
  dataRequest ??= Promise.all([
    fetchJson<CommunityCollection>('communities.geojson'),
    fetchJson<GeoJSON.Feature<GeoJSON.MultiPolygon>>('dubai-outline.geojson'),
  ]).then(([communities, outline]) => ({ communities, outline }))
  dataRequest.catch(() => {
    dataRequest = null
  })
  return dataRequest
}

function rampColor(ramp: string[]): ExpressionSpecification {
  const stops = ramp.flatMap((color, index) => [index / (ramp.length - 1), color])
  return ['interpolate', ['linear'], ['coalesce', ['feature-state', 't'], 0], ...stops] as ExpressionSpecification
}

const keyed = (pairs: [string, number][], key: ExpressionSpecification, fallback: string): ExpressionSpecification => {
  const steps: (string | number)[] = []
  let at = 0
  pairs.forEach(([value, share], index) => {
    if (index > 0) steps.push(at)
    steps.push(value)
    at += share
  })
  return pairs.length ? (['step', key, ...steps] as ExpressionSpecification) : (['literal', fallback] as ExpressionSpecification)
}

const buildingKey = (digits: 0 | 1): ExpressionSpecification =>
  ['%', ['floor', ['/', ['to-number', ['id'], 0], digits ? 1000 : 1]], 1000] as ExpressionSpecification

const buildingUse = keyed(BUILDING_USES, buildingKey(0), 'residential')
const buildingStatus = keyed(BUILDING_STATUSES, buildingKey(1), 'existing')

const landUseColor = (input: ExpressionSpecification): ExpressionSpecification =>
  [
    'match',
    input,
    ...Object.entries(LAND_USE_COLORS).flatMap(([use, color]) => [use, color]),
    'rgba(0,0,0,0)',
  ] as ExpressionSpecification

const landuseUse: ExpressionSpecification = [
  'match',
  ['get', 'class'],
  ...Object.entries(LANDUSE_CLASS).flatMap(([cls, use]) => [cls, use]),
  '',
] as ExpressionSpecification

/**
 * Residential areas as a collection of parcels: blocks of uneven size with a few empty plots, in device
 * pixels at 2×. The gaps let the density tint under them read.
 */
function parcelPattern(color: string) {
  const cell = 8
  const cells = 6
  const size = cell * cells
  const data = new Uint8Array(size * size * 4)
  const value = parseInt(color.slice(1, 7), 16)
  let seed = 7
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < cells; col++) {
      if (random() < 0.14) continue
      const w = 4 + Math.round(random() * 2)
      const h = 4 + Math.round(random() * 2)
      const x0 = col * cell + Math.floor(random() * (cell - w))
      const y0 = row * cell + Math.floor(random() * (cell - h))
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          const i = (y * size + x) * 4
          data[i] = (value >> 16) & 255
          data[i + 1] = (value >> 8) & 255
          data[i + 2] = value & 255
          data[i + 3] = 255
        }
      }
    }
  }
  return { width: size, height: size, data }
}

/** Puts the layers on a freshly loaded style; their content comes with `drawGitexScene`. */
export function mountGitexLayers(map: MapboxMap, data: GitexMapData) {
  if (map.getSource(SOURCE)) return
  const before = (id: string) => (map.getLayer(id) ? id : undefined)
  const styleLayers = map.getStyle()?.layers ?? []
  const landIndex = styleLayers.findIndex((layer) => layer.id === LAND_LAYER)
  map.addSource(SOURCE, { type: 'geojson', data: data.communities })
  /* Land use needs a Streets basemap with a plain land colour to sit on; other backgrounds go without. */
  if (landIndex >= 0 && map.getSource('composite')) mountLandUse(map, data, styleLayers[landIndex + 1]?.id)
  addCommunityLayers(map, before)
}

function mountLandUse(map: MapboxMap, data: GitexMapData, overLand: string | undefined) {
  const landColor = map.getPaintProperty(LAND_LAYER, 'background-color')
  map.addSource(MASK_SOURCE, { type: 'geojson', data: maskShape(data, new Set()) })
  map.addLayer(
    {
      id: LANDUSE_LAYER,
      type: 'fill',
      source: 'composite',
      'source-layer': 'landuse',
      layout: { visibility: 'none' },
      filter: ['boolean', false],
      paint: { 'fill-color': landUseColor(landuseUse), 'fill-opacity': 0, 'fill-antialias': false },
    },
    overLand,
  )
  if (!map.hasImage(PARCELS_IMAGE)) map.addImage(PARCELS_IMAGE, parcelPattern(LAND_USE_COLORS.residential), { pixelRatio: 2 })
  map.addLayer(
    {
      id: RESIDENTIAL_LAYER,
      type: 'fill',
      source: 'composite',
      'source-layer': 'landuse',
      layout: { visibility: 'none' },
      filter: ['boolean', false],
      paint: { 'fill-pattern': PARCELS_IMAGE, 'fill-opacity': 0, 'fill-antialias': false },
    },
    overLand,
  )
  map.addLayer(
    {
      id: BUILDINGS_LAYER,
      type: 'fill',
      source: 'composite',
      'source-layer': 'building',
      layout: { visibility: 'none' },
      filter: ['boolean', false],
      paint: { 'fill-color': landUseColor(buildingUse), 'fill-opacity': 0, 'fill-outline-color': 'rgba(10, 14, 20, 0.6)' },
    },
    overLand,
  )
  map.addLayer(
    {
      id: MASK_LAYER,
      type: 'fill',
      source: MASK_SOURCE,
      layout: { visibility: 'none' },
      paint: { 'fill-color': typeof landColor === 'string' ? landColor : LAND_FALLBACK, 'fill-antialias': false },
    },
    overLand,
  )
}

/** An outline's width at one zoom stop: wider while hovered or selected. */
const lineWidth = (rest: number): ExpressionSpecification => [
  'case',
  ['boolean', ['feature-state', 'selected'], false],
  2.25,
  ['boolean', ['feature-state', 'hover'], false],
  1.6,
  rest,
]

function addCommunityLayers(map: MapboxMap, before: (id: string) => string | undefined) {
  const fillBefore = before(LANDUSE_LAYER) ?? before(FILL_BEFORE)
  map.addLayer(
    {
      id: CHORO_LAYER,
      type: 'fill',
      source: SOURCE,
      paint: { 'fill-color': rampColor(DENSITY_RAMP), 'fill-opacity': 0 },
    },
    fillBefore,
  )
  map.addLayer(
    {
      id: PROJECTS_LAYER,
      type: 'fill',
      source: SOURCE,
      layout: { visibility: 'none' },
      paint: {
        'fill-color': [
          'match',
          ['coalesce', ['feature-state', 'auth'], -1],
          ...AUTHORITY_ORDER.flatMap((id, index) => [index, AUTHORITY_COLORS[id]]),
          'rgba(0,0,0,0)',
        ] as ExpressionSpecification,
        'fill-opacity': 0,
      },
    },
    fillBefore,
  )
  map.addLayer(
    {
      id: LINE_LAYER,
      type: 'line',
      source: SOURCE,
      layout: { 'line-join': 'round' },
      paint: {
        'line-color': [
          'case',
          ['boolean', ['feature-state', 'selected'], false],
          '#ffffff',
          ['boolean', ['feature-state', 'hover'], false],
          'rgba(255, 255, 255, 0.86)',
          'rgba(255, 255, 255, 0.32)',
        ],
        'line-width': ['interpolate', ['linear'], ['zoom'], 9, lineWidth(0.5), 13, lineWidth(1)],
        'line-opacity': 0,
      },
    },
    before(LINE_BEFORE),
  )
}

/** Everything but the kept communities: the world with Dubai cut out, and the communities left out. */
function maskShape(data: GitexMapData, kept: ReadonlySet<number>): GeoJSON.FeatureCollection {
  const outside: GeoJSON.Feature = {
    type: 'Feature',
    properties: {},
    geometry: { type: 'Polygon', coordinates: [WORLD, ...data.outline.geometry.coordinates.map((polygon) => polygon[0])] },
  }
  const dropped: GeoJSON.Feature = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'MultiPolygon',
      coordinates: data.communities.features
        .filter((feature) => !kept.has(feature.properties.id))
        .map((feature) => feature.geometry.coordinates),
    },
  }
  return { type: 'FeatureCollection', features: [outside, dropped] }
}

export type DrawnState = { communities: string; landUse: string }

/** Applies a scene: each community's tint and visibility, the ramp, the land-use filter, and which groups show. */
export function drawGitexScene(
  map: MapboxMap,
  data: GitexMapData,
  scene: GitexScene,
  hidden: ReadonlySet<string>,
  previous: DrawnState | null,
): DrawnState {
  const on = new Set(scene.communities)
  for (const feature of data.communities.features) {
    const id = feature.properties.id
    const auth = scene.projects?.by[id]
    map.setFeatureState(
      { source: SOURCE, id },
      { on: on.has(id), t: scene.values[id] ?? 0, auth: auth ? AUTHORITY_ORDER.indexOf(auth) : -1 },
    )
  }
  map.setPaintProperty(CHORO_LAYER, 'fill-color', rampColor(scene.ramp))
  const show = (layer: string, visible: boolean) => map.setLayoutProperty(layer, 'visibility', visible ? 'visible' : 'none')
  show(CHORO_LAYER, !hidden.has(scene.metric.group))
  show(PROJECTS_LAYER, Boolean(scene.projects) && !hidden.has(scene.projects!.group))
  const landUseOn = Boolean(scene.landUse) && !hidden.has(scene.landUse!.group)
  const hasLandUse = Boolean(map.getLayer(LANDUSE_LAYER))
  if (!hasLandUse) return { communities: '', landUse: '' }
  show(LANDUSE_LAYER, landUseOn)
  show(RESIDENTIAL_LAYER, landUseOn)
  show(BUILDINGS_LAYER, landUseOn)
  show(MASK_LAYER, landUseOn)

  const communitiesKey = [...on].sort((a, b) => a - b).join(',')
  if (landUseOn && communitiesKey !== previous?.communities) {
    ;(map.getSource(MASK_SOURCE) as GeoJSONSource | undefined)?.setData(maskShape(data, on))
  }
  const landUseKey = scene.landUse ? `${scene.landUse.uses.join(',')}|${scene.landUse.statuses.join(',')}` : ''
  if (scene.landUse && landUseKey !== previous?.landUse) {
    const uses = ['literal', scene.landUse.uses] as ExpressionSpecification
    const statuses = scene.landUse.statuses
    const residential: ExpressionSpecification = ['==', ['get', 'class'], 'residential']
    map.setFilter(LANDUSE_LAYER, ['all', ['in', landuseUse, uses], ['!', residential]] as FilterSpecification)
    map.setFilter(RESIDENTIAL_LAYER, scene.landUse.uses.includes('residential') ? residential : ['boolean', false])
    map.setFilter(BUILDINGS_LAYER, [
      'all',
      ['in', buildingUse, uses],
      ...(statuses.length ? [['in', buildingStatus, ['literal', statuses]]] : []),
    ] as FilterSpecification)
  }
  return {
    communities: landUseOn ? communitiesKey : (previous?.communities ?? ''),
    landUse: scene.landUse ? landUseKey : (previous?.landUse ?? ''),
  }
}

/**
 * Fades every layer by `fade` (0–1), for the swap between pages; only paint opacities change, so it is
 * cheap per frame. Metric tints take their opacity from the ramp.
 */
export function fadeGitexScene(
  map: MapboxMap,
  scene: GitexScene,
  fade: number,
  opacities: Readonly<Record<string, number>>,
) {
  const of = (group: string | undefined) => fade * (group ? (opacities[group] ?? 1) : 1)
  const visible = (base: number): ExpressionSpecification =>
    ['case', ['boolean', ['feature-state', 'on'], false], base, 0] as ExpressionSpecification
  map.setPaintProperty(CHORO_LAYER, 'fill-opacity', visible(of(scene.metric.group)))
  map.setPaintProperty(PROJECTS_LAYER, 'fill-opacity', visible(0.72 * of(scene.projects?.group)))
  map.setPaintProperty(LINE_LAYER, 'line-opacity', visible(fade))
  if (!map.getLayer(LANDUSE_LAYER)) return
  const landUse = of(scene.landUse?.group)
  map.setPaintProperty(LANDUSE_LAYER, 'fill-opacity', 0.5 * landUse)
  /* The parcels give way to the real footprints as those come in. */
  map.setPaintProperty(RESIDENTIAL_LAYER, 'fill-opacity', [
    'interpolate',
    ['linear'],
    ['zoom'],
    13,
    0.85 * landUse,
    14.5,
    0.2 * landUse,
  ] as ExpressionSpecification)
  map.setPaintProperty(BUILDINGS_LAYER, 'fill-opacity', 0.92 * landUse)
}

/** The drawn community under a point, from the topmost shown fill. */
export function communityAt(map: MapboxMap, point: PointLike): { id: number; layer: string } | null {
  const layers = [PROJECTS_LAYER, CHORO_LAYER].filter((layer) => map.getLayoutProperty(layer, 'visibility') !== 'none')
  if (!layers.length) return null
  for (const feature of map.queryRenderedFeatures(point, { layers })) {
    const id = Number(feature.id)
    if (map.getFeatureState({ source: SOURCE, id })?.on) return { id, layer: feature.layer?.id ?? CHORO_LAYER }
  }
  return null
}

export function setCommunityState(map: MapboxMap, id: number | null, key: 'hover' | 'selected', value: boolean) {
  if (id === null || !map.getSource(SOURCE)) return
  map.setFeatureState({ source: SOURCE, id }, { [key]: value })
}

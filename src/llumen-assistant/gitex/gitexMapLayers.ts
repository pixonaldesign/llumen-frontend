/**
 * The GITEX map's layers over Dubai Municipality's classic basemap: the communities (Dubai Municipality's
 * own outlines, from communities.xlsx) tinted by a page metric or by the authority that develops them,
 * and actual land use, drawn from the basemap's land-use and building footprints inside the communities
 * the filters keep, public assets as 3D pins coloured by age, public facilities by category, and essential
 * services as diamonds. Pins, facilities and diamonds keep to land, inside the communities' outlines. Each community's tint, visibility and
 * hover are feature-states on one GeoJSON source.
 *
 * Mapbox can't filter polygons by area (`within` only tests points and lines), so land use is drawn
 * everywhere just above the basemap's land colour, and a mask in that same colour covers whatever lies
 * outside the kept communities: Dubai's outline cut from the world, plus the communities left out.
 * Water, roads and labels all draw above it, so the mask itself never shows.
 */
import type { ExpressionSpecification, FilterSpecification, GeoJSONSource, Map as MapboxMap, PointLike } from 'mapbox-gl'
import { PALETTE } from '../realEstate/estateTypes'
import { PIN_TIERS, assetPins, type PinProps } from './gitexAssets'
import { FACILITY_CATEGORIES, facilityFootprints } from './gitexFacilities'
import { servicePoints } from './gitexAccess'
import { LAND_MASK_FILE, decodeLandMask, type LandMask } from './gitexGeo'
import type { AuthorityId, BuildingStatus, LandCategory, LandUseId } from './gitexStats'

export const GITEX_MAP_STYLE = 'mapbox://styles/pixonal/cmtjtv10c00dx01qt2z2g3zs4'
const ASSETS = `${import.meta.env.BASE_URL}llumen-assets/gitex`

const SOURCE = 'gitex-communities'
const MASK_SOURCE = 'gitex-mask'
export const CHORO_LAYER = 'gitex-choro'
export const PROJECTS_LAYER = 'gitex-projects'
export const ALT_LAYER = 'gitex-alt'
const LINE_LAYER = 'gitex-line'
const LANDUSE_LAYER = 'gitex-landuse'
const BUILDINGS_LAYER = 'gitex-buildings'
const MASK_LAYER = 'gitex-mask'
const PINS_SOURCE = 'gitex-pins'
const PIN_LAYERS = PIN_TIERS.map((_, tier) => `gitex-pins-${tier}`)
const FACILITIES_SOURCE = 'gitex-facilities'
const FACILITIES_LAYER = 'gitex-facilities'
const DIAMONDS_SOURCE = 'gitex-diamonds'
const DIAMONDS_LAYER = 'gitex-diamonds'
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

/** DM's own colours for the authorities. */
export const AUTHORITY_COLORS: Record<AuthorityId, string> = {
  dda: '#055DE1',
  dm: '#B60438',
  dsoa: '#E19D0B',
  dubaiSouth: '#3FA70D',
  trakhees: '#E4EA09',
}
const AUTHORITY_ORDER: AuthorityId[] = ['dda', 'dm', 'dsoa', 'dubaiSouth', 'trakhees']

const withAlpha = (hex: string, alpha: number) => {
  const value = parseInt(hex.slice(1, 7), 16)
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`
}

/** Ramps carry their own opacity, so the map and its legends read alike: 90% at the high end, fading below. */
const HEAT_ALPHAS = [0.1, 0.36, 0.63, 0.9]
export const DENSITY_RAMP = HEAT_ALPHAS.map((alpha) => withAlpha('#E2E5EA', alpha))
export const BUILDOUT_RAMP = HEAT_ALPHAS.map((alpha) => withAlpha(PALETTE.blue[4], alpha))
export const PRIORITY_RAMP = HEAT_ALPHAS.map((alpha) => withAlpha('#FFC83D', alpha))

/** DM's colours for public assets by age, youngest first. */
export const AGE_COLORS = ['#3FB68B', '#F2BA0F', '#F4876B', '#F7A04B', '#E8423F']

export const ACCESS_RAMP = HEAT_ALPHAS.map((alpha) => withAlpha('#5CD6BA', alpha))
export const GLANCE_RAMP = HEAT_ALPHAS.map((alpha) => withAlpha('#B69CFF', alpha))
/** DM's colours for the essential services, in `SERVICES` order. */
export const SERVICE_COLORS = PALETTE.categorical.slice(0, 5)

/** DM's sale and rental price maps: the cheapest grey, then the colour deepening with the price. */
const priceRamp = (color: string) => ['rgba(226, 229, 234, 0.14)', withAlpha(color, 0.3), withAlpha(color, 0.6), withAlpha(color, 0.9)]
export const PURCHASE_RAMP = priceRamp('#F5B300')
export const RENTAL_RAMP = priceRamp('#14BE82')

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
  /** A second metric tinted over the first, toggled on its own; its readouts replace the first's while it shows. */
  alt?: { group: string; title: string; values: Record<number, number>; readouts: Record<number, string>; ramp: string[] }
  /** Development authority by community, for the projects layer. */
  projects?: { group: string; title: string; by: Record<number, AuthorityId> }
  /** Land use inside the drawn communities, narrowed by the Category and Status picks. */
  landUse?: { group: string; categories: readonly LandCategory[]; statuses: readonly BuildingStatus[]; uses: LandUseId[] }
  /** Public assets as 3D pins coloured by age, in the drawn communities; empty pick lists keep every pin. */
  assets?: { group: string; categories: number[]; statuses: number[] }
  /** Public facilities' footprints coloured by category, in the drawn communities. */
  facilities?: { group: string }
  /** Essential services as 3D diamonds coloured by kind, in the drawn communities. */
  services?: { group: string }
  /** Clicking a community on the metric layer opens its details straight away, with no popover first. */
  openOnClick?: boolean
}

export type CommunityFeature = GeoJSON.Feature<GeoJSON.Polygon, { id: number; name: string; type: string }>
export type CommunityCollection = GeoJSON.FeatureCollection<GeoJSON.Polygon, { id: number; name: string; type: string }>

export type GitexMapData = {
  communities: CommunityCollection
  /** Dubai's outer boundary (the union of the communities). */
  outline: GeoJSON.Feature<GeoJSON.MultiPolygon>
  /** Where the land is, so marks scattered inside communities stay out of the sea; null if it failed to load. */
  land: LandMask | null
}

let dataRequest: Promise<GitexMapData> | null = null

const fetchJson = <T>(file: string) => fetch(`${ASSETS}/${file}`).then((response) => response.json() as Promise<T>)

/** The outlines, fetched once for every map that draws them. */
export function loadGitexMapData() {
  dataRequest ??= Promise.all([
    fetchJson<CommunityCollection>('communities.geojson'),
    fetchJson<GeoJSON.Feature<GeoJSON.MultiPolygon>>('dubai-outline.geojson'),
    fetch(`${ASSETS}/${LAND_MASK_FILE}`)
      .then((response) => response.blob())
      .then(decodeLandMask)
      .catch(() => null),
  ]).then(([communities, outline, land]) => ({ communities, outline, land }))
  dataRequest.catch(() => {
    dataRequest = null
  })
  return dataRequest
}

function rampColor(ramp: string[], key = 't'): ExpressionSpecification {
  const stops = ramp.flatMap((color, index) => [index / (ramp.length - 1), color])
  return ['interpolate', ['linear'], ['coalesce', ['feature-state', key], 0], ...stops] as ExpressionSpecification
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
      id: ALT_LAYER,
      type: 'fill',
      source: SOURCE,
      layout: { visibility: 'none' },
      paint: { 'fill-color': rampColor(DENSITY_RAMP, 't2'), 'fill-opacity': 0 },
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

/**
 * 3D marks drawn once per size tier, under the labels; only the tier for the current zoom renders, so a
 * mark keeps about the same size on screen as the map zooms. Each feature carries its tier as `t`.
 */
function addTierLayers(map: MapboxMap, source: string, ids: string[], color: ExpressionSpecification, base: ExpressionSpecification | number) {
  const labels = map.getStyle()?.layers?.find((layer) => layer.type === 'symbol')?.id
  PIN_TIERS.forEach(({ minzoom }, tier) => {
    const next = PIN_TIERS[tier + 1]
    map.addLayer(
      {
        id: ids[tier],
        type: 'fill-extrusion',
        source,
        minzoom,
        ...(next ? { maxzoom: next.minzoom } : null),
        layout: { visibility: 'none' },
        filter: ['boolean', false],
        paint: {
          'fill-extrusion-color': color,
          'fill-extrusion-base': base,
          'fill-extrusion-height': ['get', 'top'],
          'fill-extrusion-opacity': 0,
        },
      },
      labels && map.getLayer(labels) ? labels : undefined,
    )
  })
}

/** A hovered or picked pin. */
const PIN_LIT = '#ffffff'
/** How far from the pointer a pin still counts as under it, in px: pins are only a few pixels across. */
const PIN_REACH = 4

/** The asset pins, put on the first scene that draws them so pages without them never build the data. */
function mountPins(map: MapboxMap, data: GitexMapData) {
  map.addSource(PINS_SOURCE, { type: 'geojson', data: assetPins(data.communities, data.land), promoteId: 'id' })
  const color = [
    'case',
    ['any', ['boolean', ['feature-state', 'hover'], false], ['boolean', ['feature-state', 'selected'], false]],
    PIN_LIT,
    ['match', ['get', 'a'], ...AGE_COLORS.flatMap((value, band) => [band, value]), AGE_COLORS[0]],
  ] as ExpressionSpecification
  addTierLayers(map, PINS_SOURCE, PIN_LAYERS, color, ['get', 'base'])
}

const mix = (hex: string, toward: number, amount: number) => {
  const value = parseInt(hex.slice(1, 7), 16)
  const channel = (shift: number) => Math.round(((value >> shift) & 255) * (1 - amount) + toward * amount)
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`
}

/**
 * A cut gem in one colour, as DM marks its services: a rhombus split into four facets, lit from the top
 * left, so it reads as a diamond from every angle. Drawn at twice its 12 by 16 px size.
 */
function diamondImage(color: string): ImageData {
  const [width, height] = [24, 32]
  const context = new OffscreenCanvas(width, height).getContext('2d')!
  const top: [number, number] = [width / 2, 1]
  const right: [number, number] = [width - 1, height * 0.42]
  const bottom: [number, number] = [width / 2, height - 1]
  const left: [number, number] = [1, height * 0.42]
  const middle: [number, number] = [width / 2, height * 0.42]
  const facet = (points: [number, number][], fill: string) => {
    context.beginPath()
    points.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)))
    context.closePath()
    context.fillStyle = fill
    context.fill()
  }
  facet([top, middle, left], mix(color, 255, 0.5))
  facet([top, right, middle], mix(color, 255, 0.22))
  facet([left, middle, bottom], mix(color, 0, 0))
  facet([middle, right, bottom], mix(color, 0, 0.22))
  context.beginPath()
  ;[top, right, bottom, left].forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)))
  context.closePath()
  context.strokeStyle = 'rgba(8, 12, 18, 0.55)'
  context.lineWidth = 1.5
  context.stroke()
  return context.getImageData(0, 0, width, height)
}

/** The service diamonds, put on the first scene that draws them: one icon per kind, upright on screen. */
function mountDiamonds(map: MapboxMap, data: GitexMapData) {
  map.addSource(DIAMONDS_SOURCE, { type: 'geojson', data: servicePoints(data.communities, data.land) })
  SERVICE_COLORS.forEach((color, k) => {
    if (!map.hasImage(`${DIAMONDS_LAYER}-${k}`)) map.addImage(`${DIAMONDS_LAYER}-${k}`, diamondImage(color), { pixelRatio: 2 })
  })
  const labels = map.getStyle()?.layers?.find((layer) => layer.type === 'symbol')?.id
  map.addLayer(
    {
      id: DIAMONDS_LAYER,
      type: 'symbol',
      source: DIAMONDS_SOURCE,
      layout: {
        visibility: 'none',
        'icon-image': ['concat', `${DIAMONDS_LAYER}-`, ['to-string', ['get', 'k']]],
        'icon-size': ['interpolate', ['linear'], ['zoom'], 9, 0.5, 12, 0.85, 15, 1.2],
        'icon-anchor': 'bottom',
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
        'icon-pitch-alignment': 'viewport',
        'icon-rotation-alignment': 'viewport',
      },
      filter: ['boolean', false],
      paint: { 'icon-opacity': 0 },
    },
    labels && map.getLayer(labels) ? labels : undefined,
  )
}

/** The facility footprints, put on the first scene that draws them, over the community tints. */
function mountFacilities(map: MapboxMap, data: GitexMapData) {
  map.addSource(FACILITIES_SOURCE, { type: 'geojson', data: facilityFootprints(data.communities, data.land) })
  const before = [LANDUSE_LAYER, FILL_BEFORE].find((id) => map.getLayer(id))
  map.addLayer(
    {
      id: FACILITIES_LAYER,
      type: 'fill',
      source: FACILITIES_SOURCE,
      layout: { visibility: 'none' },
      filter: ['boolean', false],
      paint: {
        'fill-color': ['match', ['get', 'k'], ...FACILITY_CATEGORIES.flatMap(({ color }, k) => [k, color]), FACILITY_CATEGORIES[0].color] as ExpressionSpecification,
        'fill-opacity': 0,
      },
    },
    before,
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

export type DrawnState = { communities: string; landUse: string; assets: string; facilities: string; services: string }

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
      { on: on.has(id), t: scene.values[id] ?? 0, t2: scene.alt?.values[id] ?? 0, auth: auth ? AUTHORITY_ORDER.indexOf(auth) : -1 },
    )
  }
  map.setPaintProperty(CHORO_LAYER, 'fill-color', rampColor(scene.ramp))
  const show = (layer: string, visible: boolean) => map.setLayoutProperty(layer, 'visibility', visible ? 'visible' : 'none')
  show(CHORO_LAYER, !hidden.has(scene.metric.group))
  if (scene.alt) map.setPaintProperty(ALT_LAYER, 'fill-color', rampColor(scene.alt.ramp, 't2'))
  show(ALT_LAYER, Boolean(scene.alt) && !hidden.has(scene.alt!.group))
  show(PROJECTS_LAYER, Boolean(scene.projects) && !hidden.has(scene.projects!.group))
  const assets = drawPins(map, data, scene, hidden, previous?.assets ?? '')
  const facilities = drawFacilities(map, data, scene, hidden, previous?.facilities ?? '')
  const services = drawDiamonds(map, data, scene, hidden, previous?.services ?? '')
  const landUseOn = Boolean(scene.landUse) && !hidden.has(scene.landUse!.group)
  const hasLandUse = Boolean(map.getLayer(LANDUSE_LAYER))
  if (!hasLandUse) return { communities: '', landUse: '', assets, facilities, services }
  show(LANDUSE_LAYER, landUseOn)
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
    /*
     * Residential areas would cover most communities and hide the density tint. The basemap's areas carry
     * no id to thin them by, only a `type` on most of them, so just the untyped third is drawn.
     */
    const someResidential = ['any', ['!=', ['get', 'class'], 'residential'], ['!', ['has', 'type']]]
    map.setFilter(LANDUSE_LAYER, ['all', ['in', landuseUse, uses], someResidential] as FilterSpecification)
    map.setFilter(BUILDINGS_LAYER, [
      'all',
      ['in', buildingUse, uses],
      ...(statuses.length ? [['in', buildingStatus, ['literal', statuses]]] : []),
    ] as FilterSpecification)
  }
  return {
    communities: landUseOn ? communitiesKey : (previous?.communities ?? ''),
    landUse: scene.landUse ? landUseKey : (previous?.landUse ?? ''),
    assets,
    facilities,
    services,
  }
}

/** Shows the pins the scene keeps; the filter only changes with the picks. Returns its key. */
function drawPins(map: MapboxMap, data: GitexMapData, scene: GitexScene, hidden: ReadonlySet<string>, previous: string) {
  const on = Boolean(scene.assets) && !hidden.has(scene.assets!.group)
  if (on && !map.getSource(PINS_SOURCE)) mountPins(map, data)
  if (!map.getSource(PINS_SOURCE)) return ''
  for (const layer of PIN_LAYERS) map.setLayoutProperty(layer, 'visibility', on ? 'visible' : 'none')
  if (!scene.assets) return previous
  const { categories, statuses } = scene.assets
  const key = `${scene.communities.join(',')}|${categories.join(',')}|${statuses.join(',')}`
  if (key === previous) return key
  const filter = [
    'all',
    ['in', ['get', 'c'], ['literal', scene.communities]],
    ...(categories.length ? [['in', ['get', 'k'], ['literal', categories]]] : []),
    ...(statuses.length ? [['in', ['get', 's'], ['literal', statuses]]] : []),
  ] as FilterSpecification
  PIN_LAYERS.forEach((layer, tier) => map.setFilter(layer, ['all', ['==', ['get', 't'], tier], filter] as FilterSpecification))
  return key
}

/** Shows the facilities in the drawn communities; the filter only changes with them. Returns its key. */
function drawFacilities(map: MapboxMap, data: GitexMapData, scene: GitexScene, hidden: ReadonlySet<string>, previous: string) {
  const on = Boolean(scene.facilities) && !hidden.has(scene.facilities!.group)
  if (on && !map.getSource(FACILITIES_SOURCE)) mountFacilities(map, data)
  if (!map.getSource(FACILITIES_SOURCE)) return ''
  map.setLayoutProperty(FACILITIES_LAYER, 'visibility', on ? 'visible' : 'none')
  if (!scene.facilities) return previous
  const key = scene.communities.join(',')
  if (key !== previous) map.setFilter(FACILITIES_LAYER, ['in', ['get', 'c'], ['literal', scene.communities]] as FilterSpecification)
  return key
}

/** Shows the service diamonds in the drawn communities; the filter only changes with them. Returns its key. */
function drawDiamonds(map: MapboxMap, data: GitexMapData, scene: GitexScene, hidden: ReadonlySet<string>, previous: string) {
  const on = Boolean(scene.services) && !hidden.has(scene.services!.group)
  if (on && !map.getSource(DIAMONDS_SOURCE)) mountDiamonds(map, data)
  if (!map.getSource(DIAMONDS_SOURCE)) return ''
  map.setLayoutProperty(DIAMONDS_LAYER, 'visibility', on ? 'visible' : 'none')
  if (!scene.services) return previous
  const key = scene.communities.join(',')
  if (key !== previous) map.setFilter(DIAMONDS_LAYER, ['in', ['get', 'c'], ['literal', scene.communities]] as FilterSpecification)
  return key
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
  map.setPaintProperty(ALT_LAYER, 'fill-opacity', visible(of(scene.alt?.group)))
  map.setPaintProperty(PROJECTS_LAYER, 'fill-opacity', visible(0.72 * of(scene.projects?.group)))
  map.setPaintProperty(LINE_LAYER, 'line-opacity', visible(fade))
  if (map.getSource(PINS_SOURCE)) {
    const pins = scene.assets ? of(scene.assets.group) : 0
    for (const layer of PIN_LAYERS) map.setPaintProperty(layer, 'fill-extrusion-opacity', pins)
  }
  if (map.getSource(DIAMONDS_SOURCE)) {
    map.setPaintProperty(DIAMONDS_LAYER, 'icon-opacity', scene.services ? of(scene.services.group) : 0)
  }
  if (map.getSource(FACILITIES_SOURCE)) {
    map.setPaintProperty(FACILITIES_LAYER, 'fill-opacity', scene.facilities ? 0.9 * of(scene.facilities.group) : 0)
  }
  if (!map.getLayer(LANDUSE_LAYER)) return
  map.setPaintProperty(LANDUSE_LAYER, 'fill-opacity', 0.5 * of(scene.landUse?.group))
  map.setPaintProperty(BUILDINGS_LAYER, 'fill-opacity', 0.92 * of(scene.landUse?.group))
}

/** The drawn community under a point, from the topmost shown fill. */
export function communityAt(map: MapboxMap, point: PointLike): { id: number; layer: string } | null {
  const layers = [PROJECTS_LAYER, ALT_LAYER, CHORO_LAYER].filter((layer) => map.getLayoutProperty(layer, 'visibility') !== 'none')
  if (!layers.length) return null
  for (const feature of map.queryRenderedFeatures(point, { layers })) {
    const id = Number(feature.id)
    if (map.getFeatureState({ source: SOURCE, id })?.on) return { id, layer: feature.layer?.id ?? CHORO_LAYER }
  }
  return null
}

/** The shown asset pin nearest the top under a point. */
export function assetPinAt(map: MapboxMap, point: { x: number; y: number }): PinProps | null {
  if (!map.getSource(PINS_SOURCE)) return null
  const layers = PIN_LAYERS.filter(
    (layer) => map.getLayoutProperty(layer, 'visibility') !== 'none' && Number(map.getPaintProperty(layer, 'fill-extrusion-opacity')) > 0.5,
  )
  if (!layers.length) return null
  const box: [PointLike, PointLike] = [
    [point.x - PIN_REACH, point.y - PIN_REACH],
    [point.x + PIN_REACH, point.y + PIN_REACH],
  ]
  const feature = map.queryRenderedFeatures(box, { layers })[0]
  return feature ? (feature.properties as PinProps) : null
}

export function setPinState(map: MapboxMap, id: number | null, key: 'hover' | 'selected', value: boolean) {
  if (id === null || !map.getSource(PINS_SOURCE)) return
  map.setFeatureState({ source: PINS_SOURCE, id }, { [key]: value })
}

export function setCommunityState(map: MapboxMap, id: number | null, key: 'hover' | 'selected', value: boolean) {
  if (id === null || !map.getSource(SOURCE)) return
  map.setFeatureState({ source: SOURCE, id }, { [key]: value })
}

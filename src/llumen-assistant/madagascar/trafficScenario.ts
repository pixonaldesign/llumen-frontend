/**
 * Monitor operations · Antananarivo morning traffic. Seven monitored corridors in the capital, read from
 * traffic cameras and taxi-be GPS between 05:00 and 10:00: where the morning peak slows, and why Avenue de
 * l'Indépendance through Analakely is the slowest. The map flies in close enough to show the city's
 * buildings; each camera opens its live view on click. Every figure is simulated.
 */
import type { LngLat } from '../realEstate/estateGeo'
import type { EstateHeatPoint, EstateLabel, EstateLine, EstatePoint } from '../realEstate/estateMapLayers'
import {
  PALETTE,
  STATUS,
  type EstateAskView,
  type EstateCamera,
  type EstateCard,
  type EstatePlace,
  type EstateStory,
  type MapDataLayer,
} from '../realEstate/estateTypes'
import { fmt, rows, scene, toned } from './mdgShared'
import { TANA_ROADS, type TanaRoadId } from './tanaRoads'

type Corridor = {
  id: TanaRoadId
  name: string
  /** Average speed in km/h: at 05:00, free of traffic, and over the 07:00 to 09:00 peak. */
  free: number
  peak: number
  /** Vehicles an hour at the peak, both ways. */
  volume: number
}

const CORRIDORS: Corridor[] = [
  { id: 'independance', name: 'Avenue de l’Indépendance', free: 27, peak: 6, volume: 1180 },
  { id: 'ambanidia', name: 'Analakely – Ambanidia', free: 30, peak: 8, volume: 1320 },
  { id: 'ampefiloha', name: 'Soarano – Ampefiloha', free: 32, peak: 11, volume: 1460 },
  { id: 'behoririka', name: 'Behoririka – Soarano', free: 31, peak: 12, volume: 1240 },
  { id: 'hydrocarbures', name: 'Route des Hydrocarbures', free: 44, peak: 14, volume: 2150 },
  { id: 'anosy', name: 'Anosy – Mahamasina', free: 38, peak: 17, volume: 1720 },
  { id: 'digue', name: 'Route Digue', free: 52, peak: 26, volume: 2480 },
]
const CORRIDOR = Object.fromEntries(CORRIDORS.map((corridor) => [corridor.id, corridor])) as Record<TanaRoadId, Corridor>

/** Slow to flowing, for a corridor's speed in km/h. */
const SPEED_STEPS = [
  { label: 'Under 10 km/h', max: 10, color: STATUS.critical },
  { label: '10 to 15 km/h', max: 15, color: PALETTE.categorical[5] },
  { label: '15 to 22 km/h', max: 22, color: '#ffcf6b' },
  { label: 'Over 22 km/h', max: Infinity, color: PALETTE.teal[2] },
]
const speedStep = (kmh: number) => SPEED_STEPS.find((step) => kmh < step.max)!
const speedColor = (kmh: number) => speedStep(kmh).color

const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
/** Weighted by volume, so the busy corridors count for more. */
const AVERAGE_PEAK = Math.round(CORRIDORS.reduce((sum, c) => sum + c.peak * c.volume, 0) / CORRIDORS.reduce((sum, c) => sum + c.volume, 0))
const AVERAGE_FREE = Math.round(CORRIDORS.reduce((sum, c) => sum + c.free * c.volume, 0) / CORRIDORS.reduce((sum, c) => sum + c.volume, 0))
const SLOWDOWN = Math.round((1 - AVERAGE_PEAK / AVERAGE_FREE) * 100)
const SLOWEST = [...CORRIDORS].sort((a, b) => a.peak - b.peak)
/** A 12 km commute across the centre and back, at the peak against free flow. */
const EXTRA_MIN = Math.round(((24 / AVERAGE_PEAK - 24 / AVERAGE_FREE) * 60) / 5) * 5

const HOURS = ['05:00', '05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00']
/** The average speed through the morning, today and on a typical weekday this term. */
const TODAY = [AVERAGE_FREE, 30, 24, 17, 13, AVERAGE_PEAK, 10, 11, 13, 17, 21]
const TYPICAL = [AVERAGE_FREE, 31, 27, 21, 17, 15, 14, 15, 17, 20, 24]
/** 07:00 to 09:00 on a typical weekday. */
const TYPICAL_PEAK = Math.round(average(TYPICAL.slice(4, 9)))

/* —— The map —— */

/** A road's length in meters, near enough at Antananarivo's latitude. */
function lengthM(path: LngLat[]) {
  const kx = 111320 * Math.cos((18.9 * Math.PI) / 180)
  let total = 0
  for (let i = 1; i < path.length; i++) total += Math.hypot((path[i][0] - path[i - 1][0]) * kx, (path[i][1] - path[i - 1][1]) * 110540)
  return total
}

/** The point `share` of the way along a road, and its heading there, clockwise from north. */
function along(path: LngLat[], share: number): { at: LngLat; bearing: number } {
  const target = lengthM(path) * share
  let walked = 0
  for (let i = 1; i < path.length; i++) {
    const step = lengthM([path[i - 1], path[i]])
    if (walked + step >= target || i === path.length - 1) {
      const t = step ? Math.min(1, (target - walked) / step) : 0
      const [a, b] = [path[i - 1], path[i]]
      const at: LngLat = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
      const bearing = (Math.atan2((b[0] - a[0]) * Math.cos((18.9 * Math.PI) / 180), b[1] - a[1]) * 180) / Math.PI
      return { at, bearing: (bearing + 360) % 360 }
    }
    walked += step
  }
  return { at: path[0], bearing: 0 }
}

type Speeds = Partial<Record<TanaRoadId, number>>

/** Minutes lost per km at the peak against free flow, and the meters of fence that stand for one of them. */
const delayPerKm = (kmh: number, free: number) => 60 / kmh - 60 / free
const FENCE_M_PER_MIN = 9
const fenceHeight = (kmh: number, free: number) => Math.max(4, Math.round(delayPerKm(kmh, free) * FENCE_M_PER_MIN))

function corridorLines(speeds: Speeds = {}): EstateLine[] {
  return CORRIDORS.map((corridor) => {
    const kmh = speeds[corridor.id] ?? corridor.peak
    return {
      id: `road-${corridor.id}`,
      path: TANA_ROADS[corridor.id],
      color: speedColor(kmh),
      fenceM: fenceHeight(kmh, corridor.free),
      group: 'traffic',
      tip: {
        title: corridor.name,
        badge: { label: speedStep(kmh).label, color: speedColor(kmh) },
        rows: rows(
          ['Peak speed', `${kmh} km/h`],
          ['At 05:00', `${corridor.free} km/h`],
          ['Delay', `${fmt(delayPerKm(kmh, corridor.free), 1)} min per km`],
          ['Vehicles at the peak', `${fmt(corridor.volume)} an hour`],
        ),
      },
    }
  })
}

/** A glow under the slow stretches, brightest where the traffic is slowest. */
function congestionHeat(speeds: Speeds = {}): EstateHeatPoint[] {
  return CORRIDORS.flatMap((corridor) => {
    const kmh = speeds[corridor.id] ?? corridor.peak
    const weight = Math.max(0, (22 - kmh) / 16)
    if (!weight) return []
    const path = TANA_ROADS[corridor.id]
    const count = Math.max(4, Math.round(lengthM(path) / 90))
    return Array.from({ length: count }, (_, i) => ({ at: along(path, (i + 0.5) / count).at, weight, group: 'traffic' }))
  })
}

type Camera = {
  code: string
  name: string
  road: TanaRoadId
  share: number
  queueM: number
  cause: string
}

const CAMERAS: Camera[] = [
  { code: 'CAM 01', name: 'Soarano station forecourt', road: 'independance', share: 0.06, queueM: 420, cause: 'Taxi-be loading in the lane' },
  { code: 'CAM 02', name: 'Analakely market', road: 'independance', share: 0.92, queueM: 640, cause: 'Stalls and double parking' },
  { code: 'CAM 03', name: 'Ambanidia tunnel', road: 'ambanidia', share: 0.55, queueM: 380, cause: 'Merge into a single lane' },
  { code: 'CAM 04', name: 'Ankorondrano roundabout', road: 'hydrocarbures', share: 0.08, queueM: 510, cause: 'Roundabout blocked by turning trucks' },
  { code: 'CAM 05', name: 'Anosy roundabout', road: 'anosy', share: 0.45, queueM: 290, cause: 'Signals out of step' },
  { code: 'CAM 06', name: 'Behoririka junction', road: 'behoririka', share: 0.12, queueM: 350, cause: 'Pedestrians crossing between buses' },
]
const CAMERA_COLOR = '#ffffff'

function cameraPoints(speeds: Speeds = {}): EstatePoint[] {
  return CAMERAS.map((camera) => {
    const { at, bearing } = along(TANA_ROADS[camera.road], camera.share)
    const kmh = speeds[camera.road] ?? CORRIDOR[camera.road].peak
    return {
      id: `camera-${camera.code}`,
      at,
      color: CAMERA_COLOR,
      radius: 8,
      group: 'cameras',
      tip: {
        title: camera.name,
        badge: { label: `${kmh} km/h`, color: speedColor(kmh) },
        rows: rows(['Road', CORRIDOR[camera.road].name], ['Queue', `${fmt(camera.queueM)} m`], ['Holding it up', camera.cause]),
        feed: { code: camera.code, bearing, zoom: 18.4 },
      },
    }
  })
}

const flag = (id: string, at: LngLat, title: string, rowsOf: [string, string][], color: string): EstateLabel => ({
  id,
  at,
  heightM: 60,
  color,
  title,
  text: '',
  rows: rowsOf,
  group: 'traffic',
})

const LAYER = {
  traffic: {
    group: 'traffic',
    title: 'Morning peak, 07:00 to 09:00: colour is speed, fence height the delay per km',
    mark: 'line',
    color: { items: SPEED_STEPS.map((step) => ({ label: step.label, color: step.color, count: `${CORRIDORS.filter((c) => speedStep(c.peak) === step).length}` })) },
  },
  cameras: {
    group: 'cameras',
    title: 'Traffic cameras',
    mark: 'point',
    color: { items: [{ label: 'Live, click for the view', color: CAMERA_COLOR, count: `${CAMERAS.length}` }] },
  },
} satisfies Record<string, MapDataLayer>

function trafficScene(speeds: Speeds = {}, extra: { lines?: EstateLine[]; labels?: EstateLabel[] } = {}) {
  return scene({
    heat: congestionHeat(speeds),
    heatRadiusM: 90,
    heatRamp: ['rgba(223, 63, 63, 0)', 'rgba(223, 63, 63, 0.35)', 'rgba(240, 120, 80, 0.6)'],
    heatUnder: true,
    lines: [...corridorLines(speeds), ...(extra.lines ?? [])],
    points: cameraPoints(speeds),
    labels: extra.labels,
    cityBlocks: true,
  })
}

/** The centre from the north-west, the hills behind: low enough to see the buildings. */
const CITY_CAMERA: EstateCamera = { center: [47.5242, -18.9028], zoom: 15.25, pitch: 62, bearing: 22 }
/** Analakely, close in among the buildings. */
const ANALAKELY_CAMERA: EstateCamera = { center: [47.5238, -18.906], zoom: 16.4, pitch: 66, bearing: 152 }

const independance = TANA_ROADS.independance
const CITY_SCENE = trafficScene({}, {
  labels: [
    flag('slowest', along(independance, 0.55).at, 'Avenue de l’Indépendance', rows(['Peak speed', `${CORRIDOR.independance.peak} km/h`], ['At 05:00', `${CORRIDOR.independance.free} km/h`]), STATUS.critical),
  ],
})
const ANALAKELY_SCENE = trafficScene()

/* —— Cards —— */

const cityCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Llumen Summary',
    parts: [
      'Across the seven monitored corridors, traffic in the morning peak averages ',
      { em: [`${AVERAGE_PEAK} km/h`] },
      `, ${SLOWDOWN}% slower than at 05:00. `,
      { em: [`${CORRIDOR.independance.name} is the slowest at ${CORRIDOR.independance.peak} km/h`] },
      `, and its queue reaches back past Soarano by 08:00. A 24 km round trip across the centre takes ${EXTRA_MIN} minutes longer than in free flow.`,
    ],
  },
  {
    id: 'speed',
    kind: 'cell',
    title: 'Average peak speed',
    value: `${AVERAGE_PEAK} km/h`,
    note: `${CORRIDORS.length} corridors, weighted by traffic`,
    spark: TODAY,
    sparkTarget: 20,
    sparkAxis: ['05:00', '10:00'],
    status: 'critical',
  },
  { id: 'extra', kind: 'cell', title: 'Added to a commute', value: `+${EXTRA_MIN} min`, note: 'a 24 km round trip, against free flow', status: 'critical' },
  { id: 'cameras', kind: 'cell', title: 'Cameras watching', value: `${CAMERAS.length} live`, note: 'click one on the map for its view' },
  {
    id: 'corridors',
    kind: 'hbars',
    title: 'Peak speed by corridor, km/h',
    height: 2,
    bars: SLOWEST.map((corridor) => ({ label: corridor.name, value: corridor.peak, display: `${corridor.peak}`, color: speedColor(corridor.peak) })),
  },
  {
    id: 'morning',
    kind: 'line',
    title: 'Average speed through the morning',
    height: 2,
    span: 'full',
    kpi: { value: `${AVERAGE_PEAK} km/h`, unit: `at the peak, against ${TYPICAL_PEAK} on a typical weekday` },
    x: HOURS,
    yLabels: ['40', '30', '20', '10', '0'],
    yMax: 40,
    series: [
      { name: 'Today', points: TODAY, color: STATUS.critical },
      { name: 'Typical weekday', points: TYPICAL, dashed: true },
    ],
  },
])

const CAUSES = [
  { name: 'Taxi-be stopping in the lane', value: 38, color: STATUS.critical },
  { name: 'Double parking', value: 24, color: PALETTE.categorical[5] },
  { name: 'Market stalls on the kerb', value: 21, color: '#ffcf6b' },
  { name: 'Pedestrians crossing between buses', value: 17, color: PALETTE.categorical[1] },
]

const analakelyCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Llumen Summary',
    parts: [
      `Between Soarano and Analakely market, ${fmt(CORRIDOR.independance.volume)} vehicles an hour crawl at ${CORRIDOR.independance.peak} km/h. Cameras 01 and 02 put `,
      { em: ['62% of the delay on the kerb'] },
      ': taxi-be loading in the traffic lane and double-parked delivery vans, with market stalls narrowing the road further.',
    ],
  },
  { id: 'stops', kind: 'cell', title: 'Taxi-be stops in the lane', value: '140', note: 'an hour at the peak, Soarano to Analakely', status: 'critical' },
  { id: 'queue', kind: 'cell', title: 'Queue at 08:00', value: '640 m', note: 'from Analakely market back to Soarano', status: 'critical' },
  {
    id: 'causes',
    kind: 'donut',
    title: 'What slows the avenue',
    total: `${CORRIDOR.independance.peak} km/h`,
    totalLabel: 'at the peak',
    slices: CAUSES.map((cause) => ({ ...cause, display: `${cause.value}%` })),
  },
  {
    id: 'plan',
    kind: 'note',
    title: 'What would move it',
    text: 'Moving taxi-be loading into the Soarano bay from 07:00 to 09:00 and enforcing no-stopping along the avenue would lift the peak to about 11 km/h in the model, and shorten the queue to 250 m.',
  },
])

/* —— The story —— */

export const TRAFFIC_STORY: EstateStory = {
  id: 'mdg-traffic',
  title: 'Antananarivo traffic',
  description:
    'The capital’s morning peak on seven monitored corridors, read from traffic cameras and taxi-be GPS: where traffic slows, how much time it costs a commute, and what holds up Avenue de l’Indépendance through Analakely. Click a camera on the map for its live view.',
  place: 'mdg-traffic',
  pages: [
    {
      id: 'mdg-traffic-city',
      title: 'The Morning Peak',
      finding: `Traffic on the seven monitored corridors averages ${AVERAGE_PEAK} km/h between 07:00 and 09:00, ${SLOWDOWN}% slower than at 05:00. Avenue de l’Indépendance is the slowest at ${CORRIDOR.independance.peak} km/h.`,
      camera: CITY_CAMERA,
      scene: CITY_SCENE,
      filters: ['Antananarivo Renivohitra', 'Today · 07:00 to 09:00'],
      cards: cityCards,
      layers: [LAYER.traffic, LAYER.cameras],
    },
    {
      id: 'mdg-traffic-analakely',
      title: 'The Analakely Bottleneck',
      finding: `Between Soarano and Analakely market traffic crawls at ${CORRIDOR.independance.peak} km/h. Taxi-be loading in the lane and double parking cause 62% of the delay.`,
      camera: ANALAKELY_CAMERA,
      scene: ANALAKELY_SCENE,
      filters: ['Analakely', 'Today · 07:00 to 09:00'],
      cards: analakelyCards,
      layers: [LAYER.traffic, LAYER.cameras],
    },
  ],
}

export const TRAFFIC_PLACE: EstatePlace = { id: 'mdg-traffic', camera: CITY_CAMERA, scene: CITY_SCENE }

/* —— Tell Me More's three responses —— */

const BAY: LngLat = along(independance, 0.04).at
const proposed = (id: string, path: LngLat[], color: string): EstateLine => ({ id, path, color, width: 4, dashed: true, flow: true, group: 'actions' })

const ACTION_LAYER = (title: string, label: string, color: string): MapDataLayer => ({
  group: 'actions',
  title,
  mark: 'line',
  color: { items: [{ label, color }] },
})

const RESPONSE_COLOR = PALETTE.purple[3]

export const TRAFFIC_ASK_VIEWS: Record<`mdg-${string}`, EstateAskView> = {
  'mdg-traffic': { camera: CITY_CAMERA, scene: CITY_SCENE, layers: [LAYER.traffic, LAYER.cameras] },
  'mdg-traffic-immediate': {
    camera: ANALAKELY_CAMERA,
    scene: trafficScene(
      { independance: 11, ambanidia: 10 },
      { labels: [flag('bay', BAY, 'Soarano loading bay', rows(['Taxi-be lines', '14'], ['Hours', '07:00 to 09:00']), RESPONSE_COLOR)] },
    ),
    layers: [LAYER.traffic, LAYER.cameras],
  },
  'mdg-traffic-intermediate': {
    camera: CITY_CAMERA,
    scene: trafficScene(
      { hydrocarbures: 19, anosy: 22, ampefiloha: 14, behoririka: 15 },
      { lines: [proposed('green-wave', [...TANA_ROADS.anosy], RESPONSE_COLOR)] },
    ),
    layers: [ACTION_LAYER('Response', 'Retimed signals, Anosy loop', RESPONSE_COLOR), LAYER.traffic, LAYER.cameras],
  },
  'mdg-traffic-long': {
    camera: { ...CITY_CAMERA, zoom: 13.4, center: [47.508, -18.893] },
    scene: trafficScene(
      { digue: 30, ampefiloha: 16, independance: 12 },
      { lines: [proposed('bus-lane', [...TANA_ROADS.digue].reverse().concat(TANA_ROADS.ampefiloha.slice().reverse()), RESPONSE_COLOR)] },
    ),
    layers: [ACTION_LAYER('Response', 'Bus lane, Route Digue to Soarano', RESPONSE_COLOR), LAYER.traffic, LAYER.cameras],
  },
}

/** What the Briefing and Tell Me More quote. */
export const TRAFFIC_BRIEFING = {
  averagePeak: AVERAGE_PEAK,
  averageFree: AVERAGE_FREE,
  slowdown: SLOWDOWN,
  extraMin: EXTRA_MIN,
  slowest: { name: CORRIDOR.independance.name, peak: CORRIDOR.independance.peak, volume: CORRIDOR.independance.volume },
  cameras: CAMERAS.length,
  corridors: SLOWEST.map((corridor) => ({ label: corridor.name, value: corridor.peak, color: speedColor(corridor.peak) })),
  morning: { hours: HOURS, today: TODAY, typical: TYPICAL, typicalPeak: TYPICAL_PEAK },
}

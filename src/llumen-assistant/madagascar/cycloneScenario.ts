/**
 * Mobilize intervention · Cyclone relief. An illustrative reconstruction framed by Intense Tropical Cyclone Gezani,
 * which made landfall near Toamasina on 10 February 2026: Llumen follows emergency funds to deliveries, maps who
 * still waits on Day 3, compares two ways to reach Andevoranto, escalates the one truck two districts need to the
 * Military-Civil Operations Center, and tracks every delivery to its proof. Gezani's landfall and national toll are
 * as OCHA reported them; communities, routes, allocations and outcomes are simulated.
 */
import type { LngLat } from '../realEstate/estateGeo'
import type { EstateLine, EstatePoint } from '../realEstate/estateMapLayers'
import type { EstateWind } from '../realEstate/windField'
import type { TimelineGranularity } from '../story/storyTimeline'
import { MULTI_HUE_PALETTES } from '../../asset-builder/heatmapPalettes'
import {
  PALETTE,
  type EstateAskView,
  type EstateCamera,
  type EstateCard,
  type EstatePlace,
  type EstateScenario,
  type EstateStory,
  type MapDataLayer,
} from '../realEstate/estateTypes'
import { arc, fmt, fundSlices, label, REGION, regionOutlines, RISK, scene, shapeAreas, toned } from './mdgShared'

type Status = 'delivered' | 'enroute' | 'waiting' | 'unverified'

const STATUS_COLOR: Record<Status, string> = {
  delivered: RISK.done,
  enroute: PALETTE.blue[3],
  waiting: RISK.high,
  unverified: 'rgba(236, 240, 255, 0.5)',
}
const STATUS_LABEL: Record<Status, string> = {
  delivered: 'Delivered',
  enroute: 'En route',
  waiting: 'Verified need, no delivery',
  unverified: 'Need not yet verified',
}

type Community = { id: string; name: string; at: LngLat; households: number; needs: string; status: Status; district: string }

const COMMUNITIES: Community[] = [
  { id: 'toamasina', name: 'Toamasina', at: [49.402, -18.149], households: 14500, needs: 'Shelter, water', status: 'delivered', district: 'Toamasina I' },
  { id: 'brickaville', name: 'Brickaville', at: [49.071, -18.818], households: 3900, needs: 'Shelter, food', status: 'delivered', district: 'Brickaville' },
  { id: 'foulpointe', name: 'Foulpointe', at: [49.517, -17.683], households: 2400, needs: 'Food', status: 'delivered', district: 'Toamasina II' },
  { id: 'ivoloina', name: 'Ivoloina', at: [49.36, -18.06], households: 1200, needs: 'Water', status: 'delivered', district: 'Toamasina II' },
  { id: 'anivorano', name: 'Anivorano Est', at: [48.97, -18.77], households: 1600, needs: 'Food', status: 'delivered', district: 'Brickaville' },
  { id: 'ambatondrazaka', name: 'Ambatondrazaka', at: [48.417, -17.833], households: 2800, needs: 'Medical, food', status: 'enroute', district: 'Ambatondrazaka' },
  { id: 'fanandrana', name: 'Fanandrana', at: [49.27, -18.25], households: 1700, needs: 'Food, water', status: 'enroute', district: 'Toamasina II' },
  { id: 'andevoranto', name: 'Andevoranto', at: [49.1, -18.95], households: 2300, needs: 'Food, water, shelter', status: 'waiting', district: 'Brickaville' },
  { id: 'ambila', name: 'Ambila-Lemaitso', at: [49.16, -18.84], households: 900, needs: 'Water', status: 'waiting', district: 'Brickaville' },
  { id: 'mahambo', name: 'Mahambo', at: [49.47, -17.48], households: 800, needs: 'Shelter', status: 'unverified', district: 'Fenoarivo Atsinanana' },
  { id: 'vatomandry', name: 'Vatomandry', at: [48.983, -19.333], households: 1400, needs: 'Food', status: 'unverified', district: 'Vatomandry' },
]
const COMMUNITY = Object.fromEntries(COMMUNITIES.map((community) => [community.id, community])) as Record<string, Community>
const FOCUS = COMMUNITY.andevoranto
const MEDICAL = COMMUNITY.ambatondrazaka

const total = COMMUNITIES.reduce((sum, item) => sum + item.households, 0)
const byStatus = (status: Status) => COMMUNITIES.filter((item) => item.status === status)
const households = (items: Community[]) => items.reduce((sum, item) => sum + item.households, 0)
const waiting = byStatus('waiting')
const reached = households(byStatus('delivered'))

/* —— Emergency funds for the reconstruction area, MGA billions —— */

const FUNDS = { allocated: 24.0, released: 15.5, spent: 9.1 }
const releasedPct = Math.round((FUNDS.released / FUNDS.allocated) * 100)

/* —— Depots, roads and the cyclone —— */

const DEPOT = {
  toamasina: { id: 'depot-toamasina', name: 'Toamasina port depot (BNGRC)', at: [49.385, -18.165] as LngLat, stock: '60 t rice · 3,000 water kits · 900 tarpaulins' },
  moramanga: { id: 'depot-moramanga', name: 'Moramanga depot (WFP)', at: [48.2, -18.95] as LngLat, stock: '140 t rice · 6,000 water kits · 1,500 tarpaulins' },
  ambatondrazaka: { id: 'depot-ambatondrazaka', name: 'Ambatondrazaka depot (BNGRC)', at: [48.43, -17.85] as LngLat, stock: '9 t rice · 600 water kits' },
}

const BRIDGE: LngLat = [49.06, -18.83]
const LANDSLIDE: LngLat = [48.66, -18.93]
const ANTSAMPANANA: LngLat = [48.97, -18.88]

const MEDICAL_ROAD: LngLat[] = [DEPOT.moramanga.at, [48.3, -18.5], [48.38, -18.1], MEDICAL.at]

/* Deliveries arc from their depot to the community; the roads under them carry the blockages. */
const ROUTE_A = arc(DEPOT.toamasina.at, FOCUS.at)
const ROUTE_B = arc(DEPOT.moramanga.at, FOCUS.at)
const MEDICAL_RUN = arc(DEPOT.moramanga.at, MEDICAL.at)

/* —— The storm hour by hour: every 6 hours from Feb 9 to Day 3, landfall at noon on Feb 10 —— */

const STORM_STEP: TimelineGranularity = { id: 'hours-6', label: '6 hours', unit: 'hour', step: 6 }
const STORM_FRAMES = 17
const LANDFALL_FRAME = 6
/** When the eye reaches the end of the track, inland. */
const INLAND_FRAME = 10

/** The storm map's centre: the wind field measures its track in km at this latitude, so the pace here must too. */
const STORM_CENTER: LngLat = [49.0, -18.4]
const legKm = ([lng0, lat0]: LngLat, [lng, lat]: LngLat) =>
  Math.hypot((lng - lng0) * 111.32 * Math.cos((STORM_CENTER[1] * Math.PI) / 180), (lat - lat0) * 110.57)
const pathKm = (path: LngLat[]) => path.slice(1).reduce((sum, point, i) => sum + legKm(path[i], point), 0)

/** Gezani's approximate track from the coast near Toamasina, west-south-west across the island. */
const OVER_LAND: LngLat[] = [[49.4, -18.15], [48.5, -18.7], [47.4, -19.3], [46.2, -19.9]]
/** The eye keeps one pace, 6 hours a frame, from far out at sea to the end of the track. */
const KM_PER_FRAME = pathKm(OVER_LAND) / (INLAND_FRAME - LANDFALL_FRAME)

/**
 * The approach from the east-north-east, run back out to sea as far as the eye travels at that pace
 * before landfall, so it neither races in nor crawls.
 */
const APPROACH: LngLat[] = (() => {
  const near: LngLat[] = [[50.9, -17.4], [50.1, -17.8], OVER_LAND[0]]
  const extra = KM_PER_FRAME * LANDFALL_FRAME - pathKm(near)
  const [[lng1, lat1], [lng0, lat0]] = near
  const scale = extra / legKm(near[1], near[0])
  return [[lng1 + (lng1 - lng0) * scale, lat1 + (lat1 - lat0) * scale], ...near.slice(0, -1)]
})()

const TRACK: LngLat[] = [...APPROACH, ...OVER_LAND]
const TRACK_KM = pathKm(TRACK)

/** The eye, as a share of the track, at each frame: one steady pace in from the sea, across the island and on as it fades. */
const STORM_EYE = Array.from({ length: STORM_FRAMES }, (_, frame) => (KM_PER_FRAME * frame) / TRACK_KM)
/** The frame the eye has run out past the track's end and faded away (see `stormOverrunKm`). */
const GONE_FRAME = Math.ceil(INLAND_FRAME + (0.3 * TRACK_KM) / KM_PER_FRAME)
const STORM_NOTES: Record<number, string> = { [LANDFALL_FRAME]: 'Landfall near Toamasina', [GONE_FRAME - 1]: 'Weakening inland', [STORM_FRAMES - 1]: 'Day 3' }

const STORM_LABELS = Array.from({ length: STORM_FRAMES }, (_, frame) => {
  const at = new Date(2026, 1, 9, frame * 6)
  const date = at.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const time = `${String(at.getHours()).padStart(2, '0')}:00`
  return `${date}, ${time}${STORM_NOTES[frame] ? ` · ${STORM_NOTES[frame]}` : ''}`
})

/**
 * Gezani's strength at each frame, 1 at its peak: building over the sea to landfall, then weakening
 * across the highlands until it dies away.
 */
const STORM_STRENGTH = Array.from({ length: STORM_FRAMES }, (_, frame) => {
  if (frame <= LANDFALL_FRAME) return 0.78 + (0.22 * frame) / LANDFALL_FRAME
  return 1 - (0.55 * Math.min(frame - LANDFALL_FRAME, INLAND_FRAME - LANDFALL_FRAME)) / (INLAND_FRAME - LANDFALL_FRAME)
})

/**
 * The storm's intensity on the asset builder's Turbo palette, the ramp wind maps use: cyan at the outer
 * bands through green and orange to deep red at the eyewall. The heatmap takes four stops.
 */
const TURBO = MULTI_HUE_PALETTES.find((palette) => palette.name === 'Turbo')!.colors
const STORM_RAMP: [string, string, string, string] = [TURBO[1], TURBO[3], TURBO[5], TURBO[6]]

const CYCLONE_WIND: EstateWind = {
  center: STORM_CENTER,
  radiusKm: 260,
  bearing: 0,
  storm: { path: TRACK, widthKm: 55, eye: STORM_EYE, heat: { ramp: STORM_RAMP, strength: STORM_STRENGTH } },
  color: 'rgba(255, 255, 255, 0.9)',
  group: 'cyclone',
}

const TRACK_TIP = {
  title: 'Cyclone Gezani, approximate track',
  rows: [['Landfall', 'Near Toamasina, Feb 10, 2026'], ['Winds', 'Up to 250 km/h'], ['Source', 'OCHA flash updates']] as [string, string][],
}

const ROADS: EstateLine[] = [
  { id: 'track', path: TRACK, color: 'rgba(214, 194, 251, 0.4)', width: 1.5, dashed: true, group: 'cyclone', tip: TRACK_TIP },
  {
    id: 'rn2-west',
    path: [[48.42, -18.93], LANDSLIDE, [48.83, -18.93], ANTSAMPANANA],
    color: RISK.high,
    width: 3,
    dashed: true,
    group: 'roads',
    tip: { title: 'RN2, Andasibe–Antsampanana', rows: [['Status', 'Landslide near Beforona, one lane, 4×4 only'], ['Reported by', 'ARM, Day 3, 08:20']] },
  },
  {
    id: 'rn2-east',
    path: [DEPOT.toamasina.at, [49.3, -18.33], [49.18, -18.55], [49.1, -18.72], BRIDGE],
    color: 'rgba(236, 240, 255, 0.55)',
    width: 2,
    group: 'roads',
    tip: { title: 'RN2, Toamasina–Brickaville', rows: [['Status', 'Open, debris cleared'], ['Rianila bridge', 'Inspection at 14:00']] },
  },
  {
    id: 'rn44',
    path: MEDICAL_ROAD,
    color: 'rgba(236, 240, 255, 0.55)',
    width: 2,
    group: 'roads',
    tip: { title: 'RN44, Moramanga–Ambatondrazaka', rows: [['Status', 'Open, flooding near Ambatondrazaka']] },
  },
]

const communityPoint = (item: Community, dim = false): EstatePoint => ({
  id: item.id,
  at: item.at,
  color: dim ? 'rgba(236, 240, 255, 0.3)' : STATUS_COLOR[item.status],
  radius: Math.round(5 + Math.sqrt(item.households) / 14),
  group: 'communities',
  tip: {
    title: item.name,
    rows: [
      ['Households affected', fmt(item.households)],
      ['Needs', item.needs],
      ['Status', STATUS_LABEL[item.status]],
    ],
  },
})

const depotPoint = (depot: (typeof DEPOT)[keyof typeof DEPOT]): EstatePoint => ({
  id: depot.id,
  at: depot.at,
  color: PALETTE.categorical[1],
  radius: 8,
  group: 'depots',
  tip: { title: depot.name, rows: [['In stock', depot.stock]] },
})

const HAZARDS: EstatePoint[] = [
  { id: 'bridge', at: BRIDGE, color: RISK.watch, radius: 7, group: 'roads', tip: { title: 'Rianila bridge, Brickaville', rows: [['Status', 'Closed to loaded trucks pending inspection'], ['Inspection', 'ARM, today 14:00']] } },
  { id: 'landslide', at: LANDSLIDE, color: RISK.high, radius: 7, group: 'roads', tip: { title: 'Landslide on RN2', rows: [['Cleared', 'One lane'], ['Vehicles', '4×4 only']] } },
]

const LAYER = {
  communities: {
    group: 'communities',
    title: 'Affected communities',
    mark: 'point',
    color: { items: (Object.keys(STATUS_LABEL) as Status[]).map((status) => ({ label: STATUS_LABEL[status], color: STATUS_COLOR[status], count: `${byStatus(status).length}` })) },
  },
  roads: {
    group: 'roads',
    title: 'Roads',
    mark: 'line',
    color: { items: [{ label: 'Blocked', color: RISK.high }, { label: 'Open', color: 'rgba(236, 240, 255, 0.55)' }, { label: 'Bridge awaiting inspection', color: RISK.watch }] },
  },
  depots: { group: 'depots', title: 'Relief depots', mark: 'point', color: { items: [{ label: 'Depots with stock', color: PALETTE.categorical[1], count: '3' }] } },
  cyclone: { group: 'cyclone', title: 'Cyclone Gezani, wind intensity', mark: 'heat', color: { ramp: STORM_RAMP, low: 'Outer bands', high: 'Eyewall, 250 km/h' } },
  deliveries: {
    group: 'deliveries',
    title: 'Deliveries today',
    mark: 'line',
    color: {
      items: [
        { label: 'Delivered, signed list', color: RISK.done },
        { label: 'On the road', color: PALETTE.blue[3] },
        { label: 'Waiting for the bridge', color: RISK.watch },
        { label: 'Reported, no proof', color: RISK.high },
      ],
    },
  },
  routes: {
    group: 'routes',
    title: `Routes to ${FOCUS.name}`,
    mark: 'line',
    color: { items: [{ label: 'A · Toamasina depot', color: PALETTE.teal[2] }, { label: 'B · Moramanga depot', color: PALETTE.purple[2] }] },
  },
} satisfies Record<string, MapDataLayer>

const CAMERA: EstateCamera = { center: [48.85, -18.5], zoom: 7.45, pitch: 40, bearing: 0 }
const CLOSE: EstateCamera = { center: [48.75, -18.75], zoom: 8.2, pitch: 45, bearing: -10 }
/** Looks inland from the sea, so deliveries running along the coast rise across the view instead of toward it. */
const DELIVERY_CAMERA: EstateCamera = { center: [49.0, -18.62], zoom: 8.45, pitch: 52, bearing: -70 }

const areas = () => [
  ...regionOutlines(),
  ...(['atsinanana', 'alaotra-mangoro'] as const).flatMap((id) => shapeAreas(REGION[id], { color: PALETTE.purple[2], opacity: 0.05, outlineWidth: 1.4, group: 'outlines' })),
]

const NEEDS_SCENE = scene({
  areas: areas(),
  lines: ROADS,
  wind: CYCLONE_WIND,
  points: [...COMMUNITIES.map((item) => communityPoint(item)), ...Object.values(DEPOT).map(depotPoint), ...HAZARDS],
  labels: [label('focus', FOCUS.at, FOCUS.name, `${fmt(FOCUS.households)} households, verified, no delivery`, RISK.high)],
})

/* —— Page 1: who still waits, and where the money is —— */

const needsCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: [
      `On Day 3 of the reconstruction, ${fmt(reached)} of ${fmt(total)} affected households have received relief. `,
      { em: [`${waiting.length} communities`] },
      ' have a verified need and no delivery yet; the largest is ',
      { em: [`${FOCUS.name}, ${fmt(FOCUS.households)} households`] },
      `, cut off by a landslide on the RN2 and a bridge awaiting inspection. ${releasedPct}% of emergency funds are released.`,
    ],
  },
  {
    id: 'kpis',
    kind: 'kpis',
    title: 'Response, Day 3',
    span: 'full',
    tiles: [
      { label: 'Households affected', value: fmt(total), note: `${COMMUNITIES.length} communities` },
      { label: 'Reached', value: fmt(reached), note: `${byStatus('delivered').length} communities` },
      { label: 'Waiting, verified', value: fmt(households(waiting)), note: `${waiting.length} communities` },
    ],
  },
  {
    id: 'waiting',
    kind: 'table',
    title: 'Verified needs without a delivery',
    span: 'full',
    columns: ['Community', 'Households', 'Needs'],
    dotColumn: 0,
    rows: waiting.map((item) => ({ cells: [item.name, fmt(item.households), item.needs], color: RISK.high })),
  },
  {
    id: 'funds',
    kind: 'donut',
    title: 'Emergency funds',
    total: `Ar ${fmt(FUNDS.allocated, 0)}B`,
    totalLabel: 'allocated',
    slices: fundSlices(FUNDS),
  },
  {
    id: 'status',
    kind: 'donut',
    title: 'Households by delivery status',
    total: fmt(total),
    totalLabel: 'households',
    slices: (Object.keys(STATUS_LABEL) as Status[]).map((status) => ({ name: STATUS_LABEL[status], value: households(byStatus(status)), color: STATUS_COLOR[status] })),
  },
  {
    id: 'context',
    kind: 'specs',
    title: 'Cyclone Gezani, as reported',
    span: 'full',
    items: [
      ['Landfall', 'Near Toamasina, Feb 10, 2026'],
      ['People affected', '478,000 nationally'],
      ['Homes damaged or destroyed', 'Over 102,000'],
      ['Source', 'OCHA flash update, Feb 26. Communities and figures here are simulated'],
    ],
  },
])

/* —— Page 2: two ways to the focus community —— */

const OPTIONS = [
  {
    id: 'a',
    label: 'A · Toamasina depot, once the bridge is confirmed',
    detail: `125 km · 5 h after 14:00 · all ${fmt(FOCUS.households)} households`,
    route: ROUTE_A,
    color: PALETTE.teal[2],
    eta: '19:00 today',
    etaNote: '5 h drive, leaving after the 14:00 inspection',
    reached: FOCUS.households,
    stock: DEPOT.toamasina.stock,
    constraint: 'ARM confirms the Rianila bridge at 14:00',
    vehicle: '2 BNGRC trucks, at the depot',
    distance: '125 km',
    via: 'RN2 to the Rianila bridge',
  },
  {
    id: 'b',
    label: 'B · Moramanga depot, along the RN2',
    detail: '140 km · 9 h, can leave now · 1,500 households',
    route: ROUTE_B,
    color: PALETTE.purple[2],
    eta: '21:30 today',
    etaNote: '9 h over one lane past the landslide',
    reached: 1500,
    stock: DEPOT.moramanga.stock,
    constraint: 'Needs truck T-04, also requested for Ambatondrazaka',
    vehicle: 'T-04, the only free 4×4 truck',
    distance: '140 km',
    via: 'RN2 past the landslide',
  },
] as const

function routeScenario(option: (typeof OPTIONS)[number]): EstateScenario {
  const other = OPTIONS.find((item) => item.id !== option.id)!
  return {
    id: option.id,
    scene: scene({
      areas: areas(),
      lines: [
        ...ROADS,
        { id: `route-${other.id}`, ...other.route, color: other.color, width: 2, dashed: true, group: 'routes' },
        { id: `route-${option.id}`, ...option.route, color: option.color, width: 4, flow: true, group: 'routes', tip: { title: option.label, rows: [['Arrives', option.eta], ['Depends on', option.constraint]] } },
      ],
      points: [
        ...COMMUNITIES.map((item) => communityPoint(item, item.id !== FOCUS.id && item.status !== 'waiting')),
        depotPoint(DEPOT.toamasina),
        depotPoint(DEPOT.moramanga),
        ...HAZARDS,
      ],
      labels: [label('focus', FOCUS.at, FOCUS.name, `${option.id.toUpperCase()} arrives ${option.eta}`, option.color)],
    }),
    layers: [LAYER.routes, LAYER.roads, LAYER.communities, LAYER.depots],
    cards: toned([
      {
        id: 'summary',
        kind: 'summary',
        title: 'Executive summary',
        parts: [
          'Route A reaches ',
          { em: [`all ${fmt(FOCUS.households)} households by 19:00`] },
          ' if the bridge passes inspection. Route B can leave now but arrives later, carries enough for ',
          { em: ['1,500 households'] },
          ', and takes the truck Ambatondrazaka’s medical run needs.',
        ],
      },
      { id: 'route', kind: 'scenario', title: 'Dispatch options', span: 'full', options: OPTIONS.map(({ id, label, detail }) => ({ id, label, detail })) },
      { id: 'eta', kind: 'cell', title: 'Arrives today', value: option.eta.replace(' today', ''), note: option.etaNote, color: option.color },
      { id: 'reached', kind: 'cell', title: 'Households reached', value: fmt(option.reached), note: `of ${fmt(FOCUS.households)} in ${FOCUS.name}`, status: option.reached >= FOCUS.households ? 'good' : 'moderate' },
      { id: 'distance', kind: 'cell', title: 'Distance', value: option.distance, note: option.via },
      {
        id: 'detail',
        kind: 'specs',
        title: option.label,
        span: 'full',
        items: [
          ['Stock', option.stock],
          ['Vehicle', option.vehicle],
          ['Depends on', option.constraint],
        ],
      },
      {
        id: 'compare',
        kind: 'table',
        title: 'A against B',
        span: 'full',
        columns: ['Route', 'Leaves', 'Arrives', 'Households'],
        dotColumn: 0,
        rows: OPTIONS.map((item) => ({
          cells: [item.id.toUpperCase(), item.id === 'a' ? 'After 14:00' : 'Now', item.eta.replace(' today', ''), fmt(item.reached)],
          color: item.color,
        })),
      },
    ]),
  }
}

const ROUTES = OPTIONS.map(routeScenario)

/* —— Page 3: one truck, two districts —— */

const T04: LngLat = [48.23, -18.9]

const CHOICES = [
  {
    id: 'bridge',
    label: 'Keep T-04 on the medical run; send A after the bridge check',
    detail: `${FOCUS.name} by 19:00 · Ambatondrazaka’s medical run keeps its truck · recommended`,
    focus: '19:00',
    medical: 'On time',
    risk: `If the bridge fails, ${FOCUS.name} waits until T-04 is free, about Day 4, 10:00`,
    lines: ['a', 'medical'],
  },
  {
    id: 't04',
    label: `Send T-04 to ${FOCUS.name} along the RN2 now`,
    detail: `${FOCUS.name} by 21:30 with 1,500 households · the medical run waits 14 h`,
    focus: '21:30',
    medical: 'Delayed 14 h',
    risk: `800 households in ${FOCUS.name} still need a second run`,
    lines: ['b'],
  },
  {
    id: 'hire',
    label: 'Hire a 4×4 truck in Moramanga for route B',
    detail: `${FOCUS.name} by Day 4, 02:00 · no one gives up a truck · Ar 6.4M`,
    focus: 'Day 4, 02:00',
    medical: 'On time',
    risk: 'Contract and loading take 4 h; arrives overnight',
    lines: ['b', 'medical'],
  },
] as const

function escalationScenario(choice: (typeof CHOICES)[number]): EstateScenario {
  const lines: EstateLine[] = []
  const has = (route: string) => (choice.lines as readonly string[]).includes(route)
  if (has('a')) lines.push({ id: 'esc-a', ...ROUTE_A, color: PALETTE.teal[2], width: 4, flow: true, group: 'routes' })
  if (has('b')) lines.push({ id: 'esc-b', ...ROUTE_B, color: PALETTE.purple[2], width: 4, flow: true, group: 'routes' })
  if (has('medical')) lines.push({ id: 'esc-medical', ...MEDICAL_RUN, color: PALETTE.blue[3], width: 3, flow: true, group: 'routes' })
  return {
    id: choice.id,
    scene: scene({
      areas: areas(),
      lines: [...ROADS, ...lines],
      points: [
        ...COMMUNITIES.map((item) => communityPoint(item, item.id !== FOCUS.id && item.id !== MEDICAL.id)),
        depotPoint(DEPOT.toamasina),
        depotPoint(DEPOT.moramanga),
        ...HAZARDS,
        { id: 't04', at: T04, color: RISK.watch, radius: 9, group: 'truck', tip: { title: 'Truck T-04, 4×4, 8 t', rows: [['Requested by', 'Ambatondrazaka and Brickaville'], ['Now', 'At Moramanga, loading']] } },
      ],
      labels: [
        label('t04', T04, 'Truck T-04', 'Requested by two districts', RISK.watch),
        label('focus', FOCUS.at, FOCUS.name, `Relief by ${choice.focus}`, RISK.high),
      ],
    }),
    layers: [{ group: 'truck', title: 'Shared vehicle', mark: 'point', color: { items: [{ label: 'Truck T-04', color: RISK.watch }] } }, LAYER.routes, LAYER.communities, LAYER.roads],
    cards: toned([
      {
        id: 'summary',
        kind: 'summary',
        title: 'Decision escalated to the Military-Civil Operations Center',
        parts: [
          'Ambatondrazaka and Brickaville districts have both asked for ',
          { em: ['truck T-04'] },
          ', the only free 4×4, for the same window. Llumen recommends keeping it on Ambatondrazaka’s medical run and sending ',
          { em: ['route A the moment the bridge is confirmed'] },
          ', with T-04 as the fallback if it fails.',
        ],
      },
      { id: 'choice', kind: 'scenario', title: 'Options for truck T-04', span: 'full', options: CHOICES.map(({ id, label, detail }) => ({ id, label, detail })) },
      { id: 'focus', kind: 'cell', title: `${FOCUS.name} relief`, value: choice.focus, note: 'arrival' },
      { id: 'medical', kind: 'cell', title: 'Ambatondrazaka medical run', value: choice.medical, note: `${fmt(MEDICAL.households)} households`, status: choice.medical === 'On time' ? 'good' : 'critical' },
      { id: 'risk', kind: 'note', title: 'What could go wrong', span: 'cell', text: choice.risk },
      {
        id: 'escalation',
        kind: 'specs',
        title: 'Escalation',
        span: 'full',
        items: [
          ['Raised by', 'Llumen, Day 3, 12:10'],
          ['Decides', 'Military-Civil Operations Center'],
          ['Tracks the funds', 'Delivery Unit'],
          ['Informed', 'Governors of Atsinanana and Alaotra-Mangoro'],
          ['Decision needed by', '13:30'],
        ],
      },
    ]),
  }
}

const ESCALATION = CHOICES.map(escalationScenario)

/* —— Page 4: from funds to needs met —— */

type Delivery = { to: string; from: keyof typeof DEPOT; agency: string; status: string; proof: string; color: string }

const DELIVERIES: Delivery[] = [
  { to: FOCUS.name, from: 'toamasina', agency: 'BNGRC Atsinanana', status: 'Loaded, waiting for bridge', proof: '—', color: RISK.watch },
  { to: 'Ambatondrazaka', from: 'moramanga', agency: 'WFP', status: 'En route, T-04', proof: 'GPS', color: PALETTE.blue[3] },
  { to: 'Fanandrana', from: 'toamasina', agency: 'Malagasy Red Cross', status: 'En route', proof: 'GPS', color: PALETTE.blue[3] },
  { to: 'Anivorano Est', from: 'toamasina', agency: 'CARE', status: 'Reported delivered', proof: 'Missing', color: RISK.high },
  { to: 'Ivoloina', from: 'toamasina', agency: 'Malagasy Red Cross', status: 'Delivered', proof: 'Signed list', color: RISK.done },
  { to: 'Brickaville', from: 'toamasina', agency: 'BNGRC Atsinanana', status: 'Delivered', proof: 'Signed list, photo', color: RISK.done },
  { to: 'Foulpointe', from: 'toamasina', agency: 'WFP', status: 'Delivered', proof: 'Signed list, photo', color: RISK.done },
  { to: 'Toamasina', from: 'toamasina', agency: 'BNGRC Atsinanana', status: 'Delivered', proof: 'Signed list, photo', color: RISK.done },
]

/** Today's deliveries as arcs: moving ones flow, the waiting and unproven ones dash; the depot's own town has none. */
const DELIVERY_ARCS: EstateLine[] = DELIVERIES.flatMap((item) => {
  const to = COMMUNITIES.find((community) => community.name === item.to)!
  const from = DEPOT[item.from].at
  if (Math.hypot(to.at[0] - from[0], to.at[1] - from[1]) < 0.1) return []
  const moving = item.status.startsWith('En route')
  return [
    {
      id: `delivery-${to.id}`,
      ...arc(from, to.at),
      color: item.color,
      width: moving ? 3 : 2,
      flow: moving,
      dashed: item.proof === 'Missing' || item.proof === '—',
      group: 'deliveries',
      tip: { title: `${item.agency} to ${item.to}`, rows: [['Status', item.status], ['Proof', item.proof]] },
    },
  ]
})
const confirmed = DELIVERIES.filter((item) => item.status === 'Delivered').length
const arrived = DELIVERIES.filter((item) => item.status === 'Delivered' || item.status === 'Reported delivered').length

const trackingCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: [
      { em: [`${confirmed} deliveries are confirmed`] },
      ` with a signed distribution list, and 2 are on the road with live GPS. `,
      { em: ['Anivorano Est has no delivery confirmation'] },
      `: CARE reported it delivered, but no signed list has arrived. The ${FOCUS.name} load is on the truck at Toamasina, waiting for the 14:00 bridge inspection.`,
    ],
  },
  {
    id: 'chain',
    kind: 'progress',
    title: 'From funds released to needs met',
    span: 'full',
    rows: [
      { label: 'Funds released', value: `Ar ${fmt(FUNDS.released, 1)}B`, target: `of ${fmt(FUNDS.allocated, 1)}B allocated`, pct: releasedPct, color: PALETTE.blue[3] },
      { label: 'Resources dispatched', value: `${DELIVERIES.length - 1} of ${DELIVERIES.length} loads`, target: 'one waits for the bridge', pct: Math.round(((DELIVERIES.length - 1) / DELIVERIES.length) * 100), color: PALETTE.blue[3] },
      { label: 'Aid received', value: `${arrived} communities`, target: `${confirmed} confirmed, 1 missing proof`, pct: Math.round((arrived / DELIVERIES.length) * 100), color: RISK.watch },
      { label: 'Needs met, confirmed', value: `${confirmed} of ${COMMUNITIES.length - byStatus('unverified').length}`, target: 'verified communities', pct: Math.round((confirmed / (COMMUNITIES.length - byStatus('unverified').length)) * 100), color: RISK.done },
    ],
  },
  {
    id: 'deliveries',
    kind: 'table',
    title: 'Deliveries today',
    span: 'full',
    columns: ['To', 'Agency', 'Status', 'Proof'],
    dotColumn: 0,
    rows: DELIVERIES.map((item) => ({ cells: [item.to, item.agency, item.status, item.proof], color: item.color })),
  },
  {
    id: 'unmet',
    kind: 'specs',
    title: 'Still to close',
    span: 'full',
    items: [
      ['Unmet needs', `${fmt(households(waiting))} households in ${waiting.length} communities`],
      ['Missing confirmation', 'Anivorano Est, CARE, due by 18:00'],
      ['Not yet verified', `${byStatus('unverified').map((item) => item.name).join(' and ')}`],
    ],
  },
])

/* —— The story —— */

export const CYCLONE_STORY: EstateStory = {
  id: 'mdg-cyclone',
  title: 'Cyclone relief',
  description:
    'Where emergency funds and resources have reached people, and where relief is still blocked: an illustrative reconstruction framed by Cyclone Gezani, with two ways to reach a cut-off community, a vehicle two districts need, and every delivery tracked from funds released to needs met.',
  place: 'mdg-cyclone',
  pages: [
    {
      id: 'mdg-cyclone-needs',
      title: 'Who Is Still Waiting',
      finding: `On Day 3 of the Gezani reconstruction, ${waiting.length} communities have a verified need and no delivery. ${FOCUS.name} is the largest, with ${fmt(FOCUS.households)} households cut off by a landslide and a bridge awaiting inspection.`,
      camera: CAMERA,
      scene: NEEDS_SCENE,
      filters: ['Atsinanana and Alaotra-Mangoro', 'Reconstruction · Day 3'],
      cards: needsCards,
      layers: [LAYER.communities, LAYER.roads, LAYER.depots, LAYER.cyclone],
      player: { labels: STORM_LABELS, step: STORM_STEP },
    },
    {
      id: 'mdg-cyclone-routes',
      title: `Two Ways to ${FOCUS.name}`,
      finding:
        'Dispatching from Toamasina reaches every household by 19:00 once the bridge is confirmed. The alternate from Moramanga can leave now but arrives later with less, and needs a truck another district wants.',
      camera: CLOSE,
      scene: ROUTES[0].scene,
      cards: ROUTES[0].cards,
      filters: [FOCUS.name, 'Today'],
      layers: ROUTES[0].layers ?? [],
      scenarios: ROUTES,
    },
    {
      id: 'mdg-cyclone-escalation',
      title: 'One Truck, Two Districts',
      finding: 'Truck T-04 is requested by Ambatondrazaka and Brickaville for the same window, so Llumen escalates the choice to the Military-Civil Operations Center with each option’s consequence.',
      camera: CLOSE,
      scene: ESCALATION[0].scene,
      cards: ESCALATION[0].cards,
      filters: ['Ambatondrazaka and Brickaville', 'Decision by 13:30'],
      layers: ESCALATION[0].layers ?? [],
      scenarios: ESCALATION,
    },
    {
      id: 'mdg-cyclone-tracking',
      title: 'From Funds to Needs Met',
      finding: 'Every delivery has a responsible agency, a dispatch status and proof on arrival, traced back to the funds released. One reported delivery has no confirmation yet.',
      camera: DELIVERY_CAMERA,
      scene: scene({
        ...NEEDS_SCENE,
        wind: undefined,
        lines: [...ROADS, ...DELIVERY_ARCS],
        labels: [
          label('focus', FOCUS.at, FOCUS.name, 'Loaded, waiting for the bridge', RISK.watch),
          label('unconfirmed', COMMUNITY.anivorano.at, 'Anivorano Est', 'Reported delivered, no proof', RISK.high),
        ],
      }),
      filters: ['Atsinanana and Alaotra-Mangoro', 'Live'],
      cards: trackingCards,
      layers: [LAYER.deliveries, LAYER.communities, LAYER.roads, LAYER.depots],
    },
  ],
}

export const CYCLONE_PLACE: EstatePlace = { id: 'mdg-cyclone', camera: CAMERA, scene: NEEDS_SCENE }

/* —— Tell Me More's map views —— */

const PREPOSITION: LngLat[] = [
  [49.0, -18.8],
  [49.41, -17.4],
  [48.98, -19.3],
]

export const CYCLONE_ASK_VIEWS: Record<`mdg-${string}`, EstateAskView> = {
  'mdg-cyclone': {
    camera: CAMERA,
    scene: NEEDS_SCENE,
    layers: [LAYER.communities, LAYER.roads, LAYER.depots, LAYER.cyclone],
    timeline: { labels: STORM_LABELS, step: STORM_STEP },
  },
  'mdg-cyclone-immediate': { camera: CLOSE, scene: ROUTES[0].scene, layers: ROUTES[0].layers ?? [] },
  'mdg-cyclone-intermediate': { camera: CLOSE, scene: ESCALATION[2].scene, layers: ESCALATION[2].layers ?? [] },
  'mdg-cyclone-long': {
    camera: { ...CAMERA, zoom: 7.2 },
    scene: {
      ...NEEDS_SCENE,
      points: [
        ...(NEEDS_SCENE.points ?? []),
        ...PREPOSITION.map((at, index) => ({ id: `stock-${index}`, at, color: PALETTE.purple[3], radius: 9, group: 'actions', tip: { title: 'Pre-positioned stock', rows: [['Holds', 'enough for 3,000 households'], ['Ready by', 'before January']] as [string, string][] } })),
      ],
    },
    layers: [{ group: 'actions', title: 'Response', mark: 'point', color: { items: [{ label: 'New stock points', color: PALETTE.purple[3], count: '3' }] } }, LAYER.communities, LAYER.depots],
  },
}

/** What the Briefing and Tell Me More quote. */
export const CYCLONE_BRIEFING = {
  total,
  reached,
  waiting: waiting.length,
  waitingHouseholds: households(waiting),
  focus: FOCUS.name,
  focusHouseholds: FOCUS.households,
  releasedPct,
  byStatus: (Object.keys(STATUS_LABEL) as Status[]).map((status) => ({ label: STATUS_LABEL[status], households: households(byStatus(status)), color: STATUS_COLOR[status] })),
}

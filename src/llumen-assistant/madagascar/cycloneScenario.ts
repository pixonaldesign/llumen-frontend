/**
 * Mobilize intervention · Cyclone relief. A simulated cyclone, Hary, has crossed the coast at Mananjary: Llumen
 * maps who still waits for relief, compares two ways to reach Kianjavato, escalates the one truck two districts
 * need, and tracks every delivery to its proof. The cyclone and every figure are simulated.
 */
import type { LngLat } from '../realEstate/estateGeo'
import type { EstateLine, EstatePoint } from '../realEstate/estateMapLayers'
import type { EstateWind } from '../realEstate/windField'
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
import { fmt, label, REGION, regionOutlines, RISK, scene, shapeAreas, toned } from './mdgShared'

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
  { id: 'mananjary', name: 'Mananjary', at: [48.35, -21.217], households: 9200, needs: 'Shelter, water', status: 'delivered', district: 'Mananjary' },
  { id: 'nosy-varika', name: 'Nosy Varika', at: [48.533, -20.583], households: 4300, needs: 'Food', status: 'delivered', district: 'Nosy Varika' },
  { id: 'manakara', name: 'Manakara', at: [48.0167, -22.1489], households: 3800, needs: 'Shelter', status: 'delivered', district: 'Manakara' },
  { id: 'irondro', name: 'Irondro', at: [47.967, -21.417], households: 1500, needs: 'Water', status: 'delivered', district: 'Mananjary' },
  { id: 'ifanadiana', name: 'Ifanadiana', at: [47.633, -21.3], households: 2600, needs: 'Medical, food', status: 'enroute', district: 'Ifanadiana' },
  { id: 'ambohitsara', name: 'Ambohitsara Est', at: [48.27, -20.95], households: 2100, needs: 'Food, water', status: 'enroute', district: 'Mananjary' },
  { id: 'vohipeno', name: 'Vohipeno', at: [47.85, -22.35], households: 2200, needs: 'Food', status: 'enroute', district: 'Vohipeno' },
  { id: 'kianjavato', name: 'Kianjavato', at: [47.867, -21.383], households: 1850, needs: 'Food, water, shelter', status: 'waiting', district: 'Mananjary' },
  { id: 'tsaravary', name: 'Tsaravary', at: [48.2, -21.33], households: 1300, needs: 'Water', status: 'waiting', district: 'Mananjary' },
  { id: 'namorona', name: 'Namorona', at: [47.76, -21.26], households: 700, needs: 'Water', status: 'waiting', district: 'Ifanadiana' },
  { id: 'vohilava', name: 'Vohilava', at: [48.05, -21.05], households: 1100, needs: 'Food', status: 'unverified', district: 'Mananjary' },
  { id: 'mahela', name: 'Mahela', at: [48.3, -21.45], households: 900, needs: 'Shelter', status: 'unverified', district: 'Mananjary' },
]
const COMMUNITY = Object.fromEntries(COMMUNITIES.map((community) => [community.id, community])) as Record<string, Community>
const FOCUS = COMMUNITY.kianjavato

const total = COMMUNITIES.reduce((sum, item) => sum + item.households, 0)
const byStatus = (status: Status) => COMMUNITIES.filter((item) => item.status === status)
const households = (items: Community[]) => items.reduce((sum, item) => sum + item.households, 0)
const waiting = byStatus('waiting')
const reached = households(byStatus('delivered'))

/* —— Depots, roads and the cyclone —— */

const DEPOT = {
  mananjary: { id: 'depot-mananjary', name: 'Mananjary depot (BNGRC)', at: [48.32, -21.235] as LngLat, stock: '22 t rice · 1,900 water kits · 400 tarpaulins' },
  fianarantsoa: { id: 'depot-fianarantsoa', name: 'Fianarantsoa depot (WFP)', at: [47.0857, -21.4527] as LngLat, stock: '140 t rice · 6,000 water kits · 1,500 tarpaulins' },
  manakara: { id: 'depot-manakara', name: 'Manakara depot (BNGRC)', at: [48.03, -22.125] as LngLat, stock: '9 t rice · 600 water kits' },
}

const RANOMAFANA: LngLat = [47.433, -21.25]
const BRIDGE: LngLat = [48.0, -21.41]
const LANDSLIDE: LngLat = [47.56, -21.29]

const ROUTE_A: LngLat[] = [DEPOT.mananjary.at, [48.2, -21.3], [48.08, -21.38], BRIDGE, COMMUNITY.irondro.at, FOCUS.at]
const ROUTE_B: LngLat[] = [DEPOT.fianarantsoa.at, [47.25, -21.33], RANOMAFANA, LANDSLIDE, [47.75, -21.36], FOCUS.at]

const TRACK: LngLat[] = [[49.9, -20.95], [49.1, -21.05], [48.35, -21.2], [47.6, -21.55], [46.7, -22.15]]

/** Hary's winds replayed along its track: eyes spiralling clockwise inland, damaging winds about 55 km out. */
const CYCLONE_WIND: EstateWind = {
  center: [48.3, -21.55],
  radiusKm: 260,
  bearing: 0,
  storm: { path: TRACK, widthKm: 55 },
  color: 'rgba(214, 194, 251, 0.95)',
  group: 'cyclone',
}

const TRACK_TIP = {
  title: 'Track of Cyclone Hary',
  rows: [['Landfall', 'Mananjary, Day 1, 04:00'], ['Peak gusts', '190 km/h'], ['Rain, 48 h', 'up to 310 mm']] as [string, string][],
}

/** The track as the storm's path, a shimmer running inland with it. */
const TRACK_FLOW: EstateLine = { id: 'track', path: TRACK, color: PALETTE.purple[3], width: 3, flow: true, group: 'cyclone', tip: TRACK_TIP }

const ROADS: EstateLine[] = [
  { id: 'track', path: TRACK, color: PALETTE.purple[3], width: 2, dashed: true, group: 'cyclone', tip: TRACK_TIP },
  {
    id: 'rn25-west',
    path: [RANOMAFANA, LANDSLIDE, [47.75, -21.36], FOCUS.at],
    color: RISK.high,
    width: 3,
    dashed: true,
    group: 'roads',
    tip: { title: 'RN25, Ranomafana–Kianjavato', rows: [['Status', 'Landslide, one lane, 4×4 only'], ['Reported by', 'ARM, Day 3, 08:20']] },
  },
  {
    id: 'rn12',
    path: [COMMUNITY.irondro.at, [47.97, -21.65], [47.99, -21.9], COMMUNITY.manakara.at],
    color: RISK.high,
    width: 3,
    dashed: true,
    group: 'roads',
    tip: { title: 'RN12, Irondro–Manakara', rows: [['Status', 'Flooded at 3 points'], ['Expected open', 'Day 4, 4×4 only']] },
  },
  {
    id: 'rn25-east',
    path: [DEPOT.mananjary.at, [48.2, -21.3], [48.08, -21.38], BRIDGE, COMMUNITY.irondro.at],
    color: 'rgba(236, 240, 255, 0.55)',
    width: 2,
    group: 'roads',
    tip: { title: 'RN25, Mananjary–Irondro', rows: [['Status', 'Open to Irondro bridge'], ['Bridge', 'Inspection at 14:00']] },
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
  { id: 'bridge', at: BRIDGE, color: RISK.watch, radius: 7, group: 'roads', tip: { title: 'Irondro bridge', rows: [['Status', 'Closed pending inspection'], ['Inspection', 'ARM, today 14:00']] } },
  { id: 'landslide', at: LANDSLIDE, color: RISK.high, radius: 7, group: 'roads', tip: { title: 'Landslide on RN25', rows: [['Cleared', 'One lane'], ['Vehicles', '4×4 only']] } },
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
    color: { items: [{ label: 'Blocked or flooded', color: RISK.high }, { label: 'Open', color: 'rgba(236, 240, 255, 0.55)' }, { label: 'Bridge awaiting inspection', color: RISK.watch }] },
  },
  depots: { group: 'depots', title: 'Relief depots', mark: 'point', color: { items: [{ label: 'Depots with stock', color: PALETTE.categorical[1], count: '3' }] } },
  cyclone: { group: 'cyclone', title: 'Cyclone Hary', mark: 'line', color: { items: [{ label: 'Track and winds, simulated', color: PALETTE.purple[3] }] } },
  routes: {
    group: 'routes',
    title: 'Routes to Kianjavato',
    mark: 'line',
    color: { items: [{ label: 'A · Mananjary depot', color: PALETTE.teal[2] }, { label: 'B · Fianarantsoa depot', color: PALETTE.purple[2] }] },
  },
} satisfies Record<string, MapDataLayer>

const CAMERA: EstateCamera = { center: [47.85, -21.45], zoom: 7.45, pitch: 40, bearing: 0 }
const CLOSE: EstateCamera = { center: [47.72, -21.36], zoom: 8.35, pitch: 45, bearing: -10 }

const areas = () => [
  ...regionOutlines(),
  ...(['vatovavy', 'fitovinany'] as const).flatMap((id) => shapeAreas(REGION[id], { color: PALETTE.purple[2], opacity: 0.05, outlineWidth: 1.4, group: 'outlines' })),
]

const NEEDS_SCENE = scene({
  areas: areas(),
  lines: [TRACK_FLOW, ...ROADS.slice(1)],
  wind: CYCLONE_WIND,
  points: [...COMMUNITIES.map((item) => communityPoint(item)), ...Object.values(DEPOT).map(depotPoint), ...HAZARDS],
  labels: [label('focus', FOCUS.at, FOCUS.name, `${fmt(FOCUS.households)} households, verified, no delivery`, RISK.high)],
})

/* —— Page 1: who still waits —— */

const needsCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: [
      `Three days after Cyclone Hary, ${fmt(reached)} of ${fmt(total)} affected households have received relief. `,
      { em: [`${waiting.length} communities`] },
      ' have a verified need and no delivery yet; the largest is ',
      { em: [`Kianjavato, ${fmt(FOCUS.households)} households`] },
      ', cut off by a landslide on the RN25 and a bridge awaiting inspection.',
    ],
  },
  {
    id: 'kpis',
    kind: 'kpis',
    title: 'Response, Day 3',
    span: 'full',
    tiles: [
      { label: 'Households affected', value: fmt(total), note: '12 communities' },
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
    id: 'status',
    kind: 'donut',
    title: 'Households by delivery status',
    total: fmt(total),
    totalLabel: 'households',
    slices: (Object.keys(STATUS_LABEL) as Status[]).map((status) => ({ name: STATUS_LABEL[status], value: households(byStatus(status)), color: STATUS_COLOR[status] })),
  },
  {
    id: 'stock',
    kind: 'hbars',
    title: 'Rice in depots, tonnes',
    bars: [
      { label: 'Fianarantsoa', value: 140, display: '140 t' },
      { label: 'Mananjary', value: 22, display: '22 t' },
      { label: 'Manakara', value: 9, display: '9 t' },
    ],
  },
])

/* —— Page 2: two ways to Kianjavato —— */

const OPTIONS = [
  {
    id: 'a',
    label: 'A · Mananjary depot, once the bridge is confirmed',
    detail: '62 km · 4 h after 14:00 · all 1,850 households',
    route: ROUTE_A,
    color: PALETTE.teal[2],
    eta: '18:00 today',
    etaNote: '4 h drive, leaving after the 14:00 inspection',
    reached: FOCUS.households,
    stock: DEPOT.mananjary.stock,
    constraint: 'ARM confirms the Irondro bridge at 14:00',
    vehicle: '2 BNGRC trucks, at the depot',
  },
  {
    id: 'b',
    label: 'B · Fianarantsoa depot, through Ranomafana',
    detail: '118 km · 9 h, can leave now · 1,200 households',
    route: ROUTE_B,
    color: PALETTE.purple[2],
    eta: '21:30 today',
    etaNote: '9 h over one lane past the landslide',
    reached: 1200,
    stock: DEPOT.fianarantsoa.stock,
    constraint: 'Needs truck T-04, also requested by Ifanadiana',
    vehicle: 'T-04, the region’s only free 4×4 truck',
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
        { id: `route-${other.id}`, path: [...other.route], color: other.color, width: 2, dashed: true, group: 'routes' },
        { id: `route-${option.id}`, path: [...option.route], color: option.color, width: 4, flow: true, group: 'routes', tip: { title: option.label, rows: [['Arrives', option.eta], ['Depends on', option.constraint]] } },
      ],
      points: [
        ...COMMUNITIES.map((item) => communityPoint(item, item.id !== FOCUS.id && item.status !== 'waiting')),
        depotPoint(DEPOT.mananjary),
        depotPoint(DEPOT.fianarantsoa),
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
          { em: ['all 1,850 households by 18:00'] },
          ' if the bridge passes inspection. Route B can leave now but arrives later, carries enough for ',
          { em: ['1,200 households'] },
          ', and takes the truck Ifanadiana has asked for.',
        ],
      },
      { id: 'route', kind: 'scenario', title: 'Dispatch options', span: 'full', options: OPTIONS.map(({ id, label, detail }) => ({ id, label, detail })) },
      { id: 'eta', kind: 'cell', title: 'Arrives today', value: option.eta.replace(' today', ''), note: option.etaNote, color: option.color },
      { id: 'reached', kind: 'cell', title: 'Households reached', value: fmt(option.reached), note: `of ${fmt(FOCUS.households)} in Kianjavato`, status: option.reached >= FOCUS.households ? 'good' : 'moderate' },
      { id: 'distance', kind: 'cell', title: 'Distance', value: option.id === 'a' ? '62 km' : '118 km', note: option.id === 'a' ? 'RN25 to the Irondro bridge' : 'RN25 past the landslide' },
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

const T04: LngLat = [47.62, -21.27]

const CHOICES = [
  {
    id: 'bridge',
    label: 'Keep T-04 in Ifanadiana; send A after the bridge check',
    detail: 'Kianjavato by 18:00 · Ifanadiana’s medical run keeps its truck · recommended',
    kianjavato: '18:00',
    ifanadiana: 'On time',
    risk: 'If the bridge fails, Kianjavato waits until T-04 is free, about Day 4, 10:00',
    lines: ['a', 'ifanadiana'],
  },
  {
    id: 't04',
    label: 'Send T-04 to Kianjavato through Ranomafana now',
    detail: 'Kianjavato by 21:30 with 1,200 households · Ifanadiana waits 14 h',
    kianjavato: '21:30',
    ifanadiana: 'Delayed 14 h',
    risk: '650 households in Kianjavato still need a second run',
    lines: ['b'],
  },
  {
    id: 'hire',
    label: 'Hire a 4×4 truck in Fianarantsoa for route B',
    detail: 'Kianjavato by Day 4, 02:00 · no one gives up a truck · Ar 6.4M',
    kianjavato: 'Day 4, 02:00',
    ifanadiana: 'On time',
    risk: 'Contract and loading take 4 h; arrives overnight',
    lines: ['b', 'ifanadiana'],
  },
] as const

function escalationScenario(choice: (typeof CHOICES)[number]): EstateScenario {
  const lines: EstateLine[] = []
  const has = (route: string) => (choice.lines as readonly string[]).includes(route)
  if (has('a')) lines.push({ id: 'esc-a', path: ROUTE_A, color: PALETTE.teal[2], width: 4, flow: true, group: 'routes' })
  if (has('b')) lines.push({ id: 'esc-b', path: ROUTE_B, color: PALETTE.purple[2], width: 4, flow: true, group: 'routes' })
  if (has('ifanadiana')) {
    lines.push({ id: 'esc-ifanadiana', path: [DEPOT.fianarantsoa.at, [47.25, -21.33], RANOMAFANA, COMMUNITY.ifanadiana.at], color: PALETTE.blue[3], width: 3, flow: true, group: 'routes' })
  }
  return {
    id: choice.id,
    scene: scene({
      areas: areas(),
      lines: [...ROADS, ...lines],
      points: [
        ...COMMUNITIES.map((item) => communityPoint(item, item.id !== FOCUS.id && item.id !== 'ifanadiana')),
        depotPoint(DEPOT.mananjary),
        depotPoint(DEPOT.fianarantsoa),
        ...HAZARDS,
        { id: 't04', at: T04, color: RISK.watch, radius: 9, group: 'truck', tip: { title: 'Truck T-04, 4×4, 8 t', rows: [['Requested by', 'Ifanadiana and Mananjary'], ['Now', 'At Ifanadiana, loading']] } },
      ],
      labels: [
        label('t04', T04, 'Truck T-04', 'Requested by two districts', RISK.watch),
        label('focus', FOCUS.at, FOCUS.name, `Relief by ${choice.kianjavato}`, RISK.high),
      ],
    }),
    layers: [{ group: 'truck', title: 'Shared vehicle', mark: 'point', color: { items: [{ label: 'Truck T-04', color: RISK.watch }] } }, LAYER.routes, LAYER.communities, LAYER.roads],
    cards: toned([
      {
        id: 'summary',
        kind: 'summary',
        title: 'Decision escalated to BNGRC operations',
        parts: [
          'Ifanadiana and Mananjary districts have both asked for ',
          { em: ['truck T-04'] },
          ', the only free 4×4, for the same window. Llumen recommends keeping it on Ifanadiana’s medical run and sending ',
          { em: ['route A the moment the bridge is confirmed'] },
          ', with T-04 as the fallback if it fails.',
        ],
      },
      { id: 'choice', kind: 'scenario', title: 'Options for truck T-04', span: 'full', options: CHOICES.map(({ id, label, detail }) => ({ id, label, detail })) },
      { id: 'kianjavato', kind: 'cell', title: 'Kianjavato relief', value: choice.kianjavato, note: 'arrival' },
      { id: 'ifanadiana', kind: 'cell', title: 'Ifanadiana medical run', value: choice.ifanadiana, note: '2,600 households', status: choice.ifanadiana === 'On time' ? 'good' : 'critical' },
      { id: 'risk', kind: 'note', title: 'What could go wrong', span: 'cell', text: choice.risk },
      {
        id: 'escalation',
        kind: 'specs',
        title: 'Escalation',
        span: 'full',
        items: [
          ['Raised by', 'Llumen, Day 3, 12:10'],
          ['Decides', 'BNGRC national operations centre'],
          ['Informed', 'Governors of Vatovavy and Fitovinany'],
          ['Decision needed by', '13:30'],
        ],
      },
    ]),
  }
}

const ESCALATION = CHOICES.map(escalationScenario)

/* —— Page 4: tracking —— */

type Delivery = { to: string; agency: string; status: string; updated: string; proof: string; color: string }

const DELIVERIES: Delivery[] = [
  { to: 'Kianjavato', agency: 'BNGRC Vatovavy', status: 'Loaded, waiting for bridge', updated: '13:40', proof: '—', color: RISK.watch },
  { to: 'Ifanadiana', agency: 'WFP', status: 'En route, T-04', updated: '13:15', proof: 'GPS', color: PALETTE.blue[3] },
  { to: 'Ambohitsara Est', agency: 'Malagasy Red Cross', status: 'En route', updated: '12:55', proof: 'GPS', color: PALETTE.blue[3] },
  { to: 'Vohipeno', agency: 'CARE', status: 'En route', updated: '11:50', proof: 'GPS', color: PALETTE.blue[3] },
  { to: 'Irondro', agency: 'Malagasy Red Cross', status: 'Delivered', updated: '09:10', proof: 'Signed list', color: RISK.done },
  { to: 'Mananjary', agency: 'BNGRC Vatovavy', status: 'Delivered', updated: 'Day 2, 17:20', proof: 'Signed list, photo', color: RISK.done },
  { to: 'Nosy Varika', agency: 'WFP', status: 'Delivered', updated: 'Day 2, 15:05', proof: 'Signed list, photo', color: RISK.done },
  { to: 'Manakara', agency: 'BNGRC Fitovinany', status: 'Delivered', updated: 'Day 2, 13:30', proof: 'Signed list, photo', color: RISK.done },
]

const trackingCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: [
      { em: ['4 deliveries are complete'] },
      ', each with a signed distribution list; 3 are on the road with live GPS. The Kianjavato load is ',
      { em: ['on the truck at Mananjary'] },
      ', waiting for the 14:00 bridge inspection, and BNGRC Vatovavy owns it.',
    ],
  },
  {
    id: 'progress',
    kind: 'progress',
    title: 'Kianjavato delivery',
    span: 'full',
    rows: [
      { label: 'Need verified', value: 'Day 2, 18:30', target: 'commune report and drone images', pct: 100, color: RISK.done },
      { label: 'Approved and loaded', value: '13:40', target: '22 t rice, 1,900 water kits', pct: 100, color: RISK.done },
      { label: 'Dispatched', value: 'After 14:00', target: 'bridge inspection', pct: 40, color: RISK.watch },
      { label: 'Delivered with proof', value: 'Due 18:00', target: 'signed list and photo', pct: 0 },
    ],
  },
  {
    id: 'deliveries',
    kind: 'table',
    title: 'Deliveries today',
    span: 'full',
    height: 2,
    columns: ['To', 'Agency', 'Status', 'Proof'],
    dotColumn: 0,
    rows: DELIVERIES.map((item) => ({ cells: [item.to, item.agency, item.status, item.proof], color: item.color })),
  },
])

/* —— The story —— */

export const CYCLONE_STORY: EstateStory = {
  id: 'mdg-cyclone',
  title: 'Cyclone relief',
  description:
    'After a simulated cyclone: who still waits for relief, two ways to reach a community cut off by blocked roads, a vehicle two districts need, and every delivery tracked to its proof.',
  place: 'mdg-cyclone',
  pages: [
    {
      id: 'mdg-cyclone-needs',
      title: 'Who Is Still Waiting',
      finding: `Three days after Cyclone Hary, ${waiting.length} communities have a verified need and no delivery. Kianjavato is the largest, with ${fmt(FOCUS.households)} households cut off by a landslide and a bridge awaiting inspection.`,
      camera: CAMERA,
      scene: NEEDS_SCENE,
      filters: ['Vatovavy and Fitovinany', 'Simulation · Day 3'],
      cards: needsCards,
      layers: [LAYER.communities, LAYER.roads, LAYER.depots, LAYER.cyclone],
    },
    {
      id: 'mdg-cyclone-routes',
      title: 'Two Ways to Kianjavato',
      finding:
        'Dispatching from the nearest depot at Mananjary reaches every household by 18:00 once the bridge is confirmed. The alternate from Fianarantsoa can leave now but arrives later with less, and needs a truck another district wants.',
      camera: CLOSE,
      scene: ROUTES[0].scene,
      cards: ROUTES[0].cards,
      filters: ['Kianjavato', 'Today'],
      layers: ROUTES[0].layers ?? [],
      scenarios: ROUTES,
    },
    {
      id: 'mdg-cyclone-escalation',
      title: 'One Truck, Two Districts',
      finding: 'Truck T-04 is requested by Ifanadiana and Mananjary for the same window, so Llumen escalates the choice to BNGRC operations with each option’s consequence.',
      camera: CLOSE,
      scene: ESCALATION[0].scene,
      cards: ESCALATION[0].cards,
      filters: ['Ifanadiana and Mananjary', 'Decision by 13:30'],
      layers: ESCALATION[0].layers ?? [],
      scenarios: ESCALATION,
    },
    {
      id: 'mdg-cyclone-tracking',
      title: 'Tracking Every Delivery',
      finding: 'Every delivery has a responsible agency, a live dispatch status and proof on arrival. Kianjavato’s load is on the truck, waiting for the bridge.',
      camera: CAMERA,
      scene: scene({
        ...NEEDS_SCENE,
        wind: undefined,
        lines: [...ROADS, { id: 'kianjavato-planned', path: ROUTE_A, color: PALETTE.teal[2], width: 3, flow: true, group: 'routes', tip: { title: 'Planned: route A to Kianjavato', rows: [['Leaves', 'After the 14:00 inspection'], ['Arrives', '18:00']] } }],
      }),
      filters: ['Vatovavy and Fitovinany', 'Live'],
      cards: trackingCards,
      layers: [LAYER.communities, LAYER.roads, LAYER.depots],
    },
  ],
}

export const CYCLONE_PLACE: EstatePlace = { id: 'mdg-cyclone', camera: CAMERA, scene: NEEDS_SCENE }

/* —— Tell Me More's map views —— */

const PREPOSITION: LngLat[] = [
  [48.53, -20.6],
  [47.64, -21.31],
  [47.86, -22.33],
]

export const CYCLONE_ASK_VIEWS: Record<`mdg-${string}`, EstateAskView> = {
  'mdg-cyclone': { camera: CAMERA, scene: NEEDS_SCENE, layers: [LAYER.communities, LAYER.roads, LAYER.depots, LAYER.cyclone] },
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
  byStatus: (Object.keys(STATUS_LABEL) as Status[]).map((status) => ({ label: STATUS_LABEL[status], households: households(byStatus(status)), color: STATUS_COLOR[status] })),
}

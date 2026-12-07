/**
 * Monitor performance · Electricity reliability. The national average of outage hours per connected household
 * is improving, but Atsinanana has slipped: three prolonged unplanned incidents on the Toamasina–Brickaville
 * 63 kV line drive most of its rise, not a wider service problem. Every figure is simulated; the national
 * average is weighted by connected households.
 */
import type { EstateLabel, EstateLine, EstatePoint } from '../realEstate/estateMapLayers'
import {
  PALETTE,
  STATUS,
  type EstateAskView,
  type EstateCamera,
  type EstateCard,
  type EstatePlace,
  type EstateScenario,
  type EstateStory,
  type MapDataLayer,
} from '../realEstate/estateTypes'
import type { LngLat } from '../realEstate/estateGeo'
import type { MdgRegionId } from './mdgGeo'
import {
  cameraOver,
  district,
  fmt,
  ISLAND_CAMERA,
  MONTHS,
  REGION,
  regionOutlines,
  RISK,
  scaled,
  scaleLayer,
  scene,
  shapeAreas,
  toned,
} from './mdgShared'

const TARGET_H = 12
/** Outage hours per connected household; the scale's steps. */
const EDGES = [12, 18, 24, 30] as const
const FOCUS: MdgRegionId = 'atsinanana'

/* —— Regions: connected households (thousands) and outage hours per connected household —— */

type RegionPower = { households: number; start: number; aug: number; oct: number; nov: number }

/** December 2025, August, October and November 2026. Atsinanana's figures come from its districts below. */
const REGIONS: Record<Exclude<MdgRegionId, typeof FOCUS>, RegionPower> = {
  analamanga: { households: 520, start: 19.6, aug: 15.4, oct: 14.9, nov: 14.2 },
  vakinankaratra: { households: 140, start: 23.8, aug: 18.6, oct: 18.0, nov: 17.5 },
  itasy: { households: 38, start: 26.0, aug: 20.4, oct: 19.8, nov: 19.1 },
  bongolava: { households: 22, start: 31.9, aug: 27.6, oct: 27.0, nov: 26.4 },
  'haute-matsiatra': { households: 70, start: 25.1, aug: 19.6, oct: 18.9, nov: 18.3 },
  'amoron-i-mania': { households: 30, start: 28.8, aug: 23.1, oct: 22.6, nov: 22.0 },
  vatovavy: { households: 18, start: 39.4, aug: 32.8, oct: 32.1, nov: 31.5 },
  fitovinany: { households: 20, start: 36.1, aug: 29.9, oct: 29.3, nov: 28.7 },
  'atsimo-atsinanana': { households: 14, start: 41.2, aug: 35.6, oct: 35.2, nov: 34.8 },
  ihorombe: { households: 9, start: 35.0, aug: 30.2, oct: 29.8, nov: 29.4 },
  analanjirofo: { households: 28, start: 31.3, aug: 25.4, oct: 24.8, nov: 24.1 },
  'alaotra-mangoro': { households: 42, start: 27.6, aug: 21.9, oct: 21.2, nov: 20.6 },
  boeny: { households: 78, start: 27.9, aug: 21.6, oct: 20.6, nov: 19.8 },
  sofia: { households: 33, start: 34.1, aug: 28.5, oct: 27.9, nov: 27.3 },
  betsiboka: { households: 8, start: 38.4, aug: 33.9, oct: 33.5, nov: 33.1 },
  melaky: { households: 6, start: 44.6, aug: 39.3, oct: 38.8, nov: 38.2 },
  'atsimo-andrefana': { households: 55, start: 31.0, aug: 25.3, oct: 24.6, nov: 23.9 },
  androy: { households: 7, start: 47.9, aug: 42.2, oct: 41.6, nov: 41.0 },
  anosy: { households: 21, start: 33.2, aug: 27.1, oct: 26.4, nov: 25.7 },
  menabe: { households: 24, start: 33.5, aug: 27.9, oct: 27.3, nov: 26.8 },
  diana: { households: 52, start: 22.1, aug: 17.4, oct: 16.9, nov: 16.4 },
  sava: { households: 36, start: 27.9, aug: 22.4, oct: 21.8, nov: 21.2 },
}

/* —— Atsinanana's districts —— */

type DistrictPower = {
  id: string
  households: number
  aug: number
  nov: number
  /** November's hours split by cause. */
  scheduled: number
  unplanned: number
}

const DISTRICTS: DistrictPower[] = [
  { id: 'toamasina-i', households: 48, aug: 15.2, nov: 24.8, scheduled: 6.1, unplanned: 18.7 },
  { id: 'toamasina-ii', households: 17, aug: 19.4, nov: 41.6, scheduled: 6.4, unplanned: 35.2 },
  { id: 'brickaville', households: 9, aug: 22.0, nov: 44.3, scheduled: 5.8, unplanned: 38.5 },
  { id: 'vatomandry', households: 7, aug: 21.5, nov: 23.4, scheduled: 7.0, unplanned: 16.4 },
  { id: 'mahanoro', households: 6, aug: 24.8, nov: 26.1, scheduled: 7.5, unplanned: 18.6 },
  { id: 'marolambo', households: 2, aug: 31.0, nov: 32.2, scheduled: 8.9, unplanned: 23.3 },
  { id: 'antanambao-manampontsy', households: 1.5, aug: 27.5, nov: 28.4, scheduled: 8.1, unplanned: 20.3 },
]

const weighted = <T>(items: T[], weight: (item: T) => number, value: (item: T) => number) =>
  items.reduce((sum, item) => sum + weight(item) * value(item), 0) / items.reduce((sum, item) => sum + weight(item), 0)

const focusHouseholds = DISTRICTS.reduce((sum, item) => sum + item.households, 0)
const focusAug = weighted(DISTRICTS, (d) => d.households, (d) => d.aug)
const focusNov = weighted(DISTRICTS, (d) => d.households, (d) => d.nov)
const focusScheduled = weighted(DISTRICTS, (d) => d.households, (d) => d.scheduled)
const focusUnplanned = focusNov - focusScheduled
/** August's split, before the incidents. */
const AUG_SCHEDULED = 6.0

/** Atsinanana month by month, December 2025 to November 2026; August and November match its districts. */
const FOCUS_MONTHS = [21.0, 24.5, 26.2, 23.0, 19.6, 18.9, 18.2, 17.8, focusAug, 18.9, 21.4, focusNov]

const SEASON = [1.02, 1.1, 1.14, 1.08, 1.0, 0.98, 0.97, 0.98, 1.0]

/** A region's twelve months: its year-long improvement with the cyclone-season bump, then autumn as recorded. */
function months({ start, aug, oct, nov }: RegionPower): number[] {
  const spring = SEASON.map((season, m) => (start + ((aug - start) * m) / 8) * season)
  return [...spring, (aug + oct) / 2, oct, nov]
}

type RegionRow = { id: MdgRegionId; name: string; households: number; aug: number; oct: number; nov: number; months: number[] }

const ROWS: RegionRow[] = [
  ...Object.entries(REGIONS).map(([id, row]) => ({
    id: id as MdgRegionId,
    name: REGION[id as MdgRegionId].name,
    households: row.households,
    aug: row.aug,
    oct: row.oct,
    nov: row.nov,
    months: months(row),
  })),
  { id: FOCUS, name: REGION[FOCUS].name, households: focusHouseholds, aug: focusAug, oct: FOCUS_MONTHS[10], nov: focusNov, months: FOCUS_MONTHS },
]
const totalHouseholds = ROWS.reduce((sum, row) => sum + row.households, 0)
const NATIONAL = MONTHS.map((_, m) => weighted(ROWS, (row) => row.households, (row) => row.months[m]))
const nationalNov = NATIONAL[11]
const nationalStart = NATIONAL[0]
const FURTHEST = [...ROWS].sort((a, b) => b.nov - a.nov)
const regionsOnTarget = ROWS.filter((row) => row.nov <= TARGET_H).length
const pct = (now: number, then: number) => Math.round((now / then - 1) * 100)
const signed = (value: number) => `${value > 0 ? '+' : ''}${value}%`
const h = (value: number) => `${fmt(value, 1)} h`

/* —— The incidents on the Toamasina–Brickaville line —— */

const TOAMASINA_SUBSTATION: LngLat = [49.392, -18.163]
const BRICKAVILLE_SUBSTATION: LngLat = [49.071, -18.818]
const LINE_63KV: LngLat[] = [TOAMASINA_SUBSTATION, [49.336, -18.312], [49.276, -18.437], [49.19, -18.598], [49.118, -18.716], BRICKAVILLE_SUBSTATION]

type Incident = { id: string; date: string; asset: string; cause: string; hours: number; households: number; at: LngLat }

const INCIDENTS: Incident[] = [
  { id: 'i1', date: 'Nov 4', asset: '63 kV line, Toamasina–Brickaville', cause: 'Conductor broken in a storm', hours: 42, households: 9000, at: [49.276, -18.437] },
  { id: 'i2', date: 'Nov 12', asset: 'Toamasina II substation, transformer T2', cause: 'Transformer tripped on overload', hours: 29, households: 8500, at: [49.355, -18.235] },
  { id: 'i3', date: 'Nov 19', asset: '63 kV line near Brickaville', cause: 'Insulator flashover', hours: 36, households: 6200, at: [49.118, -18.716] },
]
/** Household-hours lost, in thousands. */
const incidentHours = INCIDENTS.reduce((sum, item) => sum + item.hours * item.households, 0) / 1000
const riseHours = (focusNov - focusAug) * focusHouseholds
const incidentShare = Math.round((incidentHours / riseHours) * 100)
const smallUnplanned = 141

/* —— JIRAMA's recovery commitments on these assets —— */

type Commitment = { action: string; owner: string; due: string; released: number; budget: number; status: string; dependency: string; color: string }

/** Funds in MGA billions. */
const COMMITMENTS: Commitment[] = [
  { action: 'Replace Toamasina II transformer T2', owner: 'JIRAMA Toamasina', due: 'Oct 31', released: 2.1, budget: 6.4, status: 'Overdue 5 weeks', dependency: 'Customs clearance, Ministry of Economy and Finance', color: RISK.high },
  { action: 'Standby line crew at Brickaville', owner: 'JIRAMA Toamasina', due: 'Nov 1', released: 0.3, budget: 0.3, status: 'Overdue 5 weeks', dependency: 'Crew transferred from Antananarivo', color: RISK.high },
  { action: 'Re-conductor the worst 22 km of the line', owner: 'JIRAMA Transmission', due: 'Feb 27', released: 0.8, budget: 9.2, status: 'At risk', dependency: 'Right of way, Ministry of Public Works', color: RISK.watch },
  { action: 'Clear vegetation along the line', owner: 'JIRAMA Toamasina', due: 'Sep 30', released: 0.2, budget: 0.2, status: 'Done, photos Sep 28', dependency: '—', color: RISK.done },
]
const overdueCommitments = COMMITMENTS.filter((item) => item.status.startsWith('Overdue')).length
const releasedTotal = COMMITMENTS.reduce((total, item) => total + item.released, 0)
const budgetTotal = COMMITMENTS.reduce((total, item) => total + item.budget, 0)

/* —— Atsinanana's hours out, day by day through August and November —— */

const DAYS = 30
const ripple = (phase: number) => Array.from({ length: DAYS }, (_, d) => 1 + 0.45 * Math.sin(d * 2.3 + phase) * Math.cos(d * 0.7))
const toTotal = (weights: number[], total: number) => {
  const sum = weights.reduce((a, b) => a + b, 0)
  return weights.map((w) => (w / sum) * total)
}
const running = (daily: number[]) => {
  let total = 0
  return daily.map((v) => Math.round((total += v) * 10) / 10)
}
/** Each incident's hours per connected household in the region, spread over the days it lasted. */
const novDaily = (() => {
  const perHousehold = (item: Incident) => (item.hours * item.households) / (focusHouseholds * 1000)
  const daily = toTotal(ripple(0.4), focusNov - INCIDENTS.reduce((sum, item) => sum + perHousehold(item), 0))
  INCIDENTS.forEach((item) => {
    const start = Number(item.date.split(' ')[1]) - 1
    for (let left = item.hours, d = start; left > 0; left -= 24, d += 1) daily[d] += (perHousehold(item) * Math.min(24, left)) / item.hours
  })
  return daily
})()
const AUG_DAYS = running(toTotal(ripple(1.9), focusAug))
const NOV_DAYS = running(novDaily)

/* —— Map pieces —— */

const OK_BLUE = PALETTE.blue[3]
const LINE_GREY = 'rgba(236, 240, 255, 0.7)'

function regionTip(row: RegionRow) {
  return {
    title: row.name,
    rows: [
      ['Without power in November', h(row.nov)],
      ['Since August', signed(pct(row.nov, row.aug))],
      [`Over the ${TARGET_H} h target`, row.nov > TARGET_H ? `+${h(row.nov - TARGET_H)}` : 'On target'],
      ['Connected households', `${fmt(row.households * 1000)}`],
    ] as [string, string][],
  }
}

const regionAreas = (highlight?: MdgRegionId) =>
  ROWS.flatMap((row) =>
    shapeAreas(REGION[row.id], {
      color: scaled(row.nov, EDGES),
      opacity: highlight && row.id !== highlight ? 0.28 : 0.62,
      outlineWidth: row.id === highlight ? 2.4 : 0.8,
      group: 'regions',
      tip: regionTip(row),
    }),
  )

const label = (id: string, at: LngLat, title: string, text: string, note: string, color = '#ffffff'): EstateLabel => ({
  id,
  at,
  heightM: 0,
  color,
  title,
  text,
  note,
  group: 'labels',
})

const NATIONAL_LABELS: EstateLabel[] = [
  label('focus', REGION[FOCUS].center, REGION[FOCUS].name, `${h(focusNov)} without power in November`, `Up ${pct(focusNov, focusAug)}% since August`, STATUS.critical),
  ...FURTHEST.filter((row) => row.id !== FOCUS)
    .slice(0, 2)
    .map((row) =>
      label(row.id, REGION[row.id].center, row.name, `${h(row.nov)} without power in November`, `${fmt(row.nov / TARGET_H, 1)}× the ${TARGET_H} h target`),
    ),
]

function districtAreas(by: 'nov' | 'unplanned' = 'nov', opacity = 0.66) {
  return DISTRICTS.flatMap((item) => {
    const shape = district(item.id)
    const value = by === 'nov' ? item.nov : item.unplanned + TARGET_H / 2
    return shapeAreas(shape, {
      color: scaled(value, EDGES),
      opacity,
      group: 'districts',
      tip: {
        title: shape.name,
        rows: [
          ['Without power in November', h(item.nov)],
          ['Without power in August', h(item.aug)],
          ['Of which scheduled cuts', h(item.scheduled)],
          ['Of which unplanned failures', h(item.unplanned)],
          ['Connected households', fmt(item.households * 1000)],
        ],
      },
    })
  })
}

const LINE_AMBER = '#ffcf6b'

const LINE: EstateLine = {
  id: 'line-63kv',
  path: LINE_63KV,
  color: LINE_AMBER,
  width: 4,
  flow: true,
  group: 'grid',
  tip: { title: '63 kV line, Toamasina–Brickaville', rows: [['Length', '86 km'], ['Trips in November', '5'], ['Hours out, worst trip', '42 h']] },
}

const SUBSTATIONS: EstatePoint[] = [
  { id: 'sub-toamasina', at: TOAMASINA_SUBSTATION, color: LINE_GREY, radius: 7, group: 'grid', tip: { title: 'Toamasina II substation', rows: [['Voltage', '63/20 kV'], ['Feeders', '9']] } },
  { id: 'sub-brickaville', at: BRICKAVILLE_SUBSTATION, color: LINE_GREY, radius: 7, group: 'grid', tip: { title: 'Brickaville substation', rows: [['Voltage', '63/20 kV'], ['Feeders', '4']] } },
]

const INCIDENT_POINTS: EstatePoint[] = INCIDENTS.map((item) => ({
  id: item.id,
  at: item.at,
  color: STATUS.critical,
  radius: 9,
  group: 'incidents',
  tip: {
    title: `${item.date} · ${item.asset}`,
    rows: [
      ['Cause', item.cause],
      ['Hours out', `${item.hours} h`],
      ['Households cut', fmt(item.households)],
    ],
  },
}))

const LAYER = {
  regions: scaleLayer('regions', 'Hours without power per household, November', EDGES, 'h'),
  districts: scaleLayer('districts', 'Atsinanana districts, November', EDGES, 'h'),
  grid: {
    group: 'grid',
    title: 'Transmission',
    mark: 'line',
    color: { items: [{ label: '63 kV line, Toamasina–Brickaville', color: LINE_AMBER }, { label: 'Substations', color: LINE_GREY, count: '2' }] },
  },
  incidents: { group: 'incidents', title: 'Prolonged incidents, November', mark: 'point', color: { items: [{ label: 'Over 24 hours out', color: STATUS.critical, count: '3' }] } },
} satisfies Record<string, MapDataLayer>

/* —— Pages —— */

const regionCamera = cameraOver(REGION[FOCUS], 42)
const LINE_CAMERA: EstateCamera = { center: [49.2, -18.5], zoom: 8.7, pitch: 45, bearing: 0 }
const x = [...MONTHS]
/** The sparks' twelve months, read under them; the dashed line is the service target. */
const SPARK_AXIS: [string, string] = ['Dec 2025', 'Nov 2026']

const nationalCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: [
      'Connected households lost an average of ',
      { em: [h(nationalNov)] },
      ` of power in November, ${Math.abs(pct(nationalNov, nationalStart))}% better than a year ago but still ${fmt(nationalNov / TARGET_H, 1)}× the ${TARGET_H} h target. `,
      { em: [REGION[FOCUS].name] },
      ' is the exception: it has ',
      { em: [`worsened ${pct(focusNov, focusAug)}% since August`] },
      ' while every other region improved.',
    ],
  },
  {
    id: 'national',
    kind: 'cell',
    title: 'National average',
    value: h(nationalNov),
    note: 'per connected household, November',
    spark: NATIONAL.map((v) => Math.round(v * 10) / 10),
    sparkTarget: TARGET_H,
    sparkAxis: SPARK_AXIS,
  },
  {
    id: 'target',
    kind: 'cell',
    title: 'Service target',
    value: `${TARGET_H} h`,
    note: `${regionsOnTarget} of 23 regions meet it`,
    marks: [...ROWS].sort((a, b) => a.nov - b.nov).map((row) => ({ label: `${row.name}, ${h(row.nov)}`, met: row.nov <= TARGET_H })),
  },
  {
    id: 'declining',
    kind: 'cell',
    title: `Declining: ${REGION[FOCUS].name}`,
    value: h(focusNov),
    note: `${signed(pct(focusNov, focusAug))} since August, the only region worse`,
    spark: FOCUS_MONTHS.map((v) => Math.round(v * 10) / 10),
    sparkTarget: TARGET_H,
    sparkAxis: SPARK_AXIS,
    status: 'critical',
  },
  {
    id: 'commitments',
    kind: 'cell',
    title: 'JIRAMA recovery commitments',
    span: 'full',
    value: `${overdueCommitments} overdue`,
    note: `of ${COMMITMENTS.length} in ${REGION[FOCUS].name}, owners named`,
    status: 'critical',
  },
  {
    id: 'trend',
    kind: 'line',
    title: 'National outage hours against the target',
    height: 2,
    kpi: { value: h(nationalNov), unit: `${signed(pct(nationalNov, nationalStart))} in 12 months, weighted by connected households` },
    x,
    yLabels: ['40', '30', '20', '10', '0'],
    yMax: 40,
    series: [
      { name: 'National average', points: NATIONAL.map((v) => Math.round(v * 10) / 10) },
      { name: REGION[FOCUS].name, points: FOCUS_MONTHS.map((v) => Math.round(v * 10) / 10), color: STATUS.critical },
      { name: 'Target', points: MONTHS.map(() => TARGET_H), dashed: true },
    ],
  },
  {
    id: 'furthest',
    kind: 'hbars',
    title: 'Furthest from the target, November',
    height: 2,
    bars: FURTHEST.slice(0, 8).map((row) => ({
      label: row.name,
      value: row.nov,
      display: h(row.nov),
      color: row.id === FOCUS ? STATUS.critical : undefined,
    })),
  },
])

const regionCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: [
      'Atsinanana’s decline is ',
      { em: ['in duration, not frequency'] },
      ': households lost power about as often as in August, but each cut lasted ',
      { em: ['53% longer'] },
      '. Unplanned failures account for all of the rise; scheduled cuts are flat. ',
      { em: ['Toamasina II and Brickaville'] },
      ' more than doubled.',
    ],
  },
  { id: 'frequency', kind: 'cell', title: 'Cuts per household', value: '5.5', note: 'in November, 5.1 in August (+8%)' },
  { id: 'duration', kind: 'cell', title: 'Average cut', value: '5.5 h', note: 'in November, 3.6 h in August (+53%)', status: 'critical' },
  {
    id: 'unplanned',
    kind: 'cell',
    title: 'Unplanned failures',
    value: h(focusUnplanned),
    note: `per household, ${h(focusAug - AUG_SCHEDULED)} in August; scheduled flat`,
    status: 'critical',
  },
  {
    id: 'month',
    kind: 'line',
    title: 'Hours out through the month, per household',
    height: 2,
    span: 'full',
    layered: true,
    kpi: { value: h(focusNov), unit: 'by November 30' },
    caption: `Against ${h(focusAug)} in August. Each step is an incident.`,
    x: ['Day 1', '8', '15', '22', '30'],
    yLabels: ['40', '30', '20', '10', '0'],
    yMax: 40,
    series: [
      { name: 'November', points: NOV_DAYS, color: STATUS.critical },
      { name: 'August', points: AUG_DAYS, color: PALETTE.blue[3] },
    ],
  },
  {
    id: 'districts',
    kind: 'table',
    title: 'Districts, outage hours per household',
    height: 2,
    span: 'full',
    columns: ['District', 'August', 'November', 'Change'],
    dotColumn: 0,
    rows: [...DISTRICTS]
      .sort((a, b) => b.nov - b.aug - (a.nov - a.aug))
      .map((item) => ({
        cells: [district(item.id).name, h(item.aug), h(item.nov), signed(pct(item.nov, item.aug))],
        color: scaled(item.nov, EDGES),
      })),
  },
  {
    id: 'monthly',
    kind: 'line',
    title: 'Atsinanana against the national average',
    height: 2,
    span: 'full',
    kpi: { value: h(focusNov), unit: `in November, against ${h(nationalNov)} nationally` },
    x,
    yLabels: ['40', '30', '20', '10', '0'],
    yMax: 40,
    series: [
      { name: REGION[FOCUS].name, points: FOCUS_MONTHS.map((v) => Math.round(v * 10) / 10), color: STATUS.critical },
      { name: 'National average', points: NATIONAL.map((v) => Math.round(v * 10) / 10), dashed: true },
    ],
  },
])

const incidentCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: [
      { em: ['Three prolonged incidents'] },
      ' on the Toamasina–Brickaville 63 kV line and its Toamasina II substation explain ',
      { em: [`${incidentShare}% of the rise`] },
      ` in Atsinanana’s outage hours. The other ${smallUnplanned} unplanned cuts averaged 3.1 h, close to August. This is a few failed assets, not a wider service problem.`,
    ],
  },
  { id: 'share', kind: 'cell', title: 'Rise from 3 incidents', value: `${incidentShare}%`, note: `${fmt(incidentHours)}k of ${fmt(riseHours)}k household-hours added`, status: 'critical' },
  { id: 'others', kind: 'cell', title: 'Other unplanned cuts', value: `${smallUnplanned}`, note: 'averaging 3.1 h, 2.9 h in August' },
  { id: 'restoration', kind: 'cell', title: 'Median restoration', value: '36 h', note: 'in November, 7 to 9 h earlier in the year', status: 'critical' },
  {
    id: 'incidents',
    kind: 'table',
    title: 'Incidents over 24 hours, November',
    span: 'full',
    columns: ['Date', 'Asset', 'Hours', 'Households'],
    dotColumn: 0,
    rows: INCIDENTS.map((item) => ({ cells: [item.date, item.asset, `${item.hours} h`, fmt(item.households)], color: STATUS.critical })),
  },
  {
    id: 'rise',
    kind: 'donut',
    title: 'Where the added hours came from',
    total: `${fmt(riseHours)}k`,
    totalLabel: 'household-hours',
    slices: [
      { name: 'Three prolonged incidents', value: incidentShare, color: STATUS.critical },
      { name: 'Other unplanned cuts', value: 100 - incidentShare - 2, color: PALETTE.categorical[5] },
      { name: 'Scheduled cuts', value: 2, color: PALETTE.categorical[1] },
    ],
  },
  {
    id: 'causes',
    kind: 'specs',
    title: 'Recorded causes',
    items: [
      ['Line and conductor damage', '2 incidents'],
      ['Substation overload', '1 incident'],
      ['Longest', '42 h, from Nov 4'],
    ],
  },
  {
    id: 'recovery',
    kind: 'table',
    title: 'JIRAMA recovery actions on these assets',
    span: 'full',
    caption: `Ar ${fmt(releasedTotal, 1)}B of ${fmt(budgetTotal, 1)}B released. The transformer waits on customs; the crew was never posted.`,
    columns: ['Action', 'Due', 'Released', 'Status'],
    dotColumn: 0,
    rows: COMMITMENTS.map((item) => ({ cells: [item.action, item.due, `Ar ${fmt(item.released, 1)}B of ${fmt(item.budget, 1)}B`, item.status], color: item.color })),
  },
])

/** The page's what-if: which indicator the next briefing reviews. */
const INDICATORS = [
  {
    id: 'unplanned',
    label: 'Unplanned outage hours, Atsinanana',
    phrase: 'unplanned outage hours in Atsinanana',
    detail: `${h(focusUnplanned)} per household now; aim under 12 h by February`,
    value: h(focusUnplanned),
    note: 'per household in November, unplanned only',
    goal: `${TARGET_H} h`,
    goalNote: 'per household, by February',
    series: FOCUS_MONTHS.map((v, m) => Math.round((v - (m === 11 ? focusScheduled : AUG_SCHEDULED)) * 10) / 10),
  },
  {
    id: 'restoration',
    label: 'Restoration time, Toamasina–Brickaville line',
    phrase: 'restoration time on the Toamasina–Brickaville line',
    detail: 'Median 36 h to restore after a trip; aim for 8 h',
    value: '36 h',
    note: 'median to restore the 63 kV line, November',
    goal: '8 h',
    goalNote: 'median, with standby crews',
    series: [9, 11, 14, 10, 8, 7, 8, 7, 9, 12, 19, 36],
  },
  {
    id: 'long-cuts',
    label: 'Households cut over 24 hours',
    phrase: 'households cut for more than 24 hours',
    detail: '23,700 in November, in Toamasina I, Toamasina II and Brickaville',
    value: '23,700',
    note: 'households with a cut longer than 24 h, November',
    goal: '< 3,000',
    goalNote: 'households a month',
    series: [6.1, 8.8, 9.6, 7.4, 3.2, 2.1, 1.8, 1.6, 2.4, 3.9, 8.2, 23.7],
  },
] as const

const decisionChoice: EstateCard = {
  id: 'indicator',
  kind: 'scenario',
  title: 'Indicator for the next briefing',
  span: 'full',
  options: INDICATORS.map(({ id, label, detail }) => ({ id, label, detail })),
}

function decisionCards(indicator: (typeof INDICATORS)[number]): EstateCard[] {
  const top = [ROWS.find((row) => row.id === FOCUS)!, ...FURTHEST.filter((row) => row.id !== FOCUS).slice(0, 2)]
  return toned([
    {
      id: 'summary',
      kind: 'summary',
      title: 'Recommendation',
      parts: [
        'Ask JIRAMA for a ',
        { em: ['recovery plan for Atsinanana'] },
        ', centred on the Toamasina–Brickaville 63 kV line and the Toamasina II transformer: it is the only region getting worse, and the cause is concentrated in assets that can be fixed. ',
        { em: ['Escalate the customs clearance'] },
        ' holding the transformer, agree dated commitments, and review ',
        { em: [indicator.phrase] },
        ' at the next briefing.',
      ],
    },
    decisionChoice,
    { id: 'indicator-now', kind: 'cell', title: indicator.label, span: 'block', value: indicator.value, note: indicator.note, spark: [...indicator.series], status: 'critical' },
    { id: 'goal', kind: 'cell', title: 'Aim for the plan', value: indicator.goal, note: indicator.goalNote, status: 'good' },
    {
      id: 'candidates',
      kind: 'table',
      title: 'Regions considered for a recovery plan',
      span: 'full',
      columns: ['Region', 'November', 'Since August', 'Households'],
      dotColumn: 0,
      rows: top.map((row) => ({
        cells: [row.name, h(row.nov), signed(pct(row.nov, row.aug)), fmt(row.households * 1000)],
        color: row.id === FOCUS ? STATUS.critical : OK_BLUE,
      })),
    },
    {
      id: 'plan',
      kind: 'specs',
      title: 'What the plan should cover',
      items: [
        ['Owner', 'JIRAMA, Toamasina interregional office'],
        ['Assets', '63 kV line, Toamasina II T2'],
        ['Escalate', 'Transformer customs clearance, to Finance'],
        ['Funds to release', `Ar ${fmt(budgetTotal - releasedTotal, 1)}B`],
        ['Report back', 'Next briefing, December 17'],
      ],
    },
    {
      id: 'follow-up',
      kind: 'progress',
      title: 'Checked at follow-up',
      span: 'full',
      rows: [
        { label: 'Promised improvement', value: indicator.goal, target: indicator.goalNote, pct: 0, color: RISK.watch },
        { label: 'Actions completed with evidence', value: `${COMMITMENTS.length - 3} of ${COMMITMENTS.length}`, target: 'photos, test certificates, handover', pct: Math.round(100 / COMMITMENTS.length), color: RISK.done },
        { label: 'Funds released', value: `Ar ${fmt(releasedTotal, 1)}B`, target: `of ${fmt(budgetTotal, 1)}B`, pct: Math.round((releasedTotal / budgetTotal) * 100), color: PALETTE.blue[3] },
      ],
    },
  ])
}

const decisionScene = (indicator: (typeof INDICATORS)[number]) =>
  scene({
    areas: [...regionOutlines(FOCUS), ...districtAreas(indicator.id === 'unplanned' ? 'unplanned' : 'nov', indicator.id === 'unplanned' ? 0.66 : 0.3)],
    lines: [LINE],
    points: [...SUBSTATIONS, ...(indicator.id === 'unplanned' ? [] : INCIDENT_POINTS)],
  })

const DECISIONS: EstateScenario[] = INDICATORS.map((indicator) => ({
  id: indicator.id,
  scene: decisionScene(indicator),
  cards: decisionCards(indicator),
  layers: [LAYER.districts, LAYER.grid, ...(indicator.id === 'unplanned' ? [] : [LAYER.incidents])],
}))

const NATIONAL_SCENE = scene({ areas: regionAreas(), labels: NATIONAL_LABELS })
const INCIDENT_SCENE = scene({ areas: [...regionOutlines(), ...districtAreas('nov', 0.22)], lines: [LINE], points: [...SUBSTATIONS, ...INCIDENT_POINTS] })

export const POWER_STORY: EstateStory = {
  id: 'mdg-power',
  title: 'Electricity reliability',
  description:
    'Where households are still losing power, even as the national average improves: outage hours per connected household by region and district, split into scheduled cuts and unplanned failures, the incidents behind a decline, and which JIRAMA recovery commitments are overdue.',
  place: 'mdg-power',
  pages: [
    {
      id: 'mdg-power-national',
      title: 'National Reliability Improving',
      finding: `Outage hours per connected household fell ${Math.abs(pct(nationalNov, nationalStart))}% in a year, to ${h(nationalNov)} in November, against a ${TARGET_H} h target. ${REGION[FOCUS].name} is the only region where reliability has declined.`,
      camera: ISLAND_CAMERA,
      scene: NATIONAL_SCENE,
      filters: ['Madagascar', 'November 2026'],
      cards: nationalCards,
      layers: [LAYER.regions],
    },
    {
      id: 'mdg-power-region',
      title: 'Atsinanana Declining',
      finding:
        'Broken down by district, frequency and duration, Atsinanana’s decline comes from longer cuts, not more of them, and from unplanned failures rather than scheduled ones. Toamasina II and Brickaville more than doubled their outage hours.',
      camera: regionCamera,
      scene: scene({ areas: [...regionOutlines(FOCUS), ...districtAreas()] }),
      filters: ['Atsinanana', 'November 2026'],
      cards: regionCards,
      layers: [LAYER.districts],
    },
    {
      id: 'mdg-power-incidents',
      title: 'Three Prolonged Incidents',
      finding: `Three incidents on the Toamasina–Brickaville 63 kV line and the Toamasina II substation, each over 24 hours, explain ${incidentShare}% of the added outage hours. The decline is concentrated in a few assets, not spread across the service.`,
      camera: LINE_CAMERA,
      scene: INCIDENT_SCENE,
      filters: ['Toamasina–Brickaville', 'November 2026'],
      cards: incidentCards,
      layers: [LAYER.grid, LAYER.incidents, LAYER.districts],
    },
    {
      id: 'mdg-power-decision',
      title: 'Recovery Plan for JIRAMA',
      finding:
        'Atsinanana warrants a recovery plan from JIRAMA, the national utility, focused on the 63 kV line and the Toamasina II transformer. Choose the indicator the next briefing reviews.',
      camera: regionCamera,
      scene: DECISIONS[0].scene,
      cards: DECISIONS[0].cards,
      filters: ['Atsinanana', 'Next briefing'],
      layers: DECISIONS[0].layers ?? [],
      scenarios: DECISIONS,
    },
  ],
}

export const POWER_PLACE: EstatePlace = { id: 'mdg-power', camera: ISLAND_CAMERA, scene: NATIONAL_SCENE }

const decision = (id: (typeof INDICATORS)[number]['id']) => DECISIONS.find((item) => item.id === id)!

export const POWER_ASK_VIEWS: Record<`mdg-${string}`, EstateAskView> = {
  'mdg-power': { camera: LINE_CAMERA, scene: INCIDENT_SCENE, layers: [LAYER.grid, LAYER.incidents, LAYER.districts] },
  'mdg-power-immediate': { camera: LINE_CAMERA, scene: decision('restoration').scene, layers: decision('restoration').layers ?? [] },
  'mdg-power-intermediate': { camera: regionCamera, scene: decision('unplanned').scene, layers: decision('unplanned').layers ?? [] },
  'mdg-power-long': { camera: ISLAND_CAMERA, scene: NATIONAL_SCENE, layers: [LAYER.regions] },
}

/** What the Briefing and the board quote. */
export const POWER_BRIEFING = {
  national: h(nationalNov),
  target: `${TARGET_H} h`,
  improvement: `${Math.abs(pct(nationalNov, nationalStart))}%`,
  focus: REGION[FOCUS].name,
  focusNov: h(focusNov),
  focusNovRounded: Math.round(focusNov),
  focusAugRounded: Math.round(focusAug),
  nationalRounded: Math.round(nationalNov),
  focusRise: `${pct(focusNov, focusAug)}%`,
  incidentShare: `${incidentShare}%`,
  national12: NATIONAL.map((v) => Math.round(v * 10) / 10),
  furthest: FURTHEST.slice(0, 6).map((row) => ({ label: row.name, value: Math.round(row.nov * 10) / 10 })),
  totalHouseholds: Math.round(totalHouseholds * 1000),
}

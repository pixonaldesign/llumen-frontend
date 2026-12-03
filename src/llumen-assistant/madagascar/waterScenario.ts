/**
 * Evaluate impact · Rural drinking water. Ten villages in Ambovombe-Androy got water points in May 2026: Llumen
 * follows the round trip to collect water, queuing included, from before construction to six months on, beside
 * comparable villages the programme did not fund. Most kept their short trips; some fell back after
 * breakdowns. Every figure is simulated.
 */
import type { LngLat } from '../realEstate/estateGeo'
import type { SummaryPart } from '../story/StorySummaryText'
import type { EstatePoint } from '../realEstate/estateMapLayers'
import {
  PALETTE,
  type EstateAskView,
  type EstateCamera,
  type EstateCard,
  type EstatePageView,
  type EstatePicker,
  type EstatePlace,
  type EstateScenario,
  type EstateStory,
  type MapDataLayer,
} from '../realEstate/estateTypes'
import { fmt, label, REGION, regionOutlines, RISK, scaled, scaleLayer, scene, shapeAreas, toned } from './mdgShared'

type PointStatus = 'working' | 'intermittent' | 'broken'

type Village = {
  id: string
  name: string
  at: LngLat
  households: number
  funded: boolean
  /** Round-trip collection time, queuing included, in minutes: before construction, opening month, six months on. */
  before: number
  opening: number
  six: number
  status?: PointStatus
  breakdowns?: number
}

const VILLAGES: Village[] = [
  { id: 'ambazoa', name: 'Ambazoa', at: [46.02, -25.07], households: 420, funded: true, before: 165, opening: 24, six: 26, status: 'working', breakdowns: 1 },
  { id: 'imongy', name: 'Imongy', at: [46.2, -25.1], households: 380, funded: true, before: 180, opening: 28, six: 150, status: 'broken', breakdowns: 4 },
  { id: 'erada', name: 'Erada', at: [45.98, -25.22], households: 310, funded: true, before: 140, opening: 22, six: 30, status: 'working', breakdowns: 1 },
  { id: 'maroalopoty', name: 'Maroalopoty', at: [46.14, -25.2], households: 290, funded: true, before: 150, opening: 30, six: 34, status: 'working', breakdowns: 0 },
  { id: 'ambanisarika', name: 'Ambanisarika', at: [46.25, -25.15], households: 350, funded: true, before: 175, opening: 26, six: 95, status: 'intermittent', breakdowns: 3 },
  { id: 'sihanamaro', name: 'Sihanamaro', at: [46.0, -24.98], households: 270, funded: true, before: 130, opening: 25, six: 28, status: 'working', breakdowns: 0 },
  { id: 'ampamata', name: 'Ampamata', at: [46.12, -25.02], households: 240, funded: true, before: 190, opening: 32, six: 140, status: 'broken', breakdowns: 5 },
  { id: 'tsimananada', name: 'Tsimananada', at: [46.04, -25.28], households: 260, funded: true, before: 160, opening: 24, six: 29, status: 'working', breakdowns: 1 },
  { id: 'ambonaivo', name: 'Ambonaivo', at: [45.92, -25.12], households: 230, funded: true, before: 145, opening: 27, six: 31, status: 'working', breakdowns: 0 },
  { id: 'jafaro', name: 'Jafaro', at: [46.23, -25.18], households: 300, funded: true, before: 170, opening: 29, six: 88, status: 'intermittent', breakdowns: 2 },
  { id: 'antanimora', name: 'Antanimora', at: [46.0, -24.85], households: 280, funded: false, before: 155, opening: 160, six: 175 },
  { id: 'marovato', name: 'Marovato', at: [46.1, -24.88], households: 210, funded: false, before: 170, opening: 172, six: 185 },
  { id: 'anjeky', name: 'Anjeky', at: [45.85, -25.25], households: 190, funded: false, before: 150, opening: 155, six: 168 },
  { id: 'beanantara', name: 'Beanantara', at: [45.94, -25.3], households: 240, funded: false, before: 160, opening: 158, six: 172 },
  { id: 'tanandava', name: 'Tanandava', at: [45.78, -25.12], households: 230, funded: false, before: 180, opening: 183, six: 196 },
  { id: 'analamary', name: 'Analamary', at: [45.88, -24.95], households: 200, funded: false, before: 140, opening: 146, six: 160 },
]
const VILLAGE = Object.fromEntries(VILLAGES.map((village) => [village.id, village])) as Record<string, Village>
const FUNDED = VILLAGES.filter((village) => village.funded)
const UNFUNDED = VILLAGES.filter((village) => !village.funded)
const KEPT = VILLAGE.ambazoa
const LOST = VILLAGE.imongy

type PeriodId = 'before' | 'opening' | 'six'
const PERIODS: { id: PeriodId; label: string; short: string }[] = [
  { id: 'before', label: 'Before construction · Oct 2025', short: 'before construction' },
  { id: 'opening', label: 'Opening month · May 2026', short: 'in the opening month' },
  { id: 'six', label: 'Six months later · Nov 2026', short: 'six months on' },
]

const weighted = (items: Village[], period: PeriodId) =>
  Math.round(items.reduce((sum, item) => sum + item[period] * item.households, 0) / items.reduce((sum, item) => sum + item.households, 0))
const households = (items: Village[]) => items.reduce((sum, item) => sum + item.households, 0)
const mins = (value: number) => `${value} min`

/* —— Months, October 2025 to November 2026: construction to April, opening in May —— */

const MONTH_LABELS = ['Oct 25', 'Jan', 'Apr', 'Jul', 'Nov 26']
const OPEN_AT = 7
const LAST = 13

function monthly(village: Village): number[] {
  const drift = (m: number) => Math.round(village.before + Math.sin(m * 1.7 + village.households) * 2)
  return Array.from({ length: LAST + 1 }, (_, m) => {
    if (m < OPEN_AT) return drift(m)
    if (village.id === LOST.id) return [28, 40, 75, 95, 120, 150, 150][m - OPEN_AT]
    return Math.round(village.opening + ((village.six - village.opening) * (m - OPEN_AT)) / (LAST - OPEN_AT))
  })
}

const averageMonthly = (items: Village[]) =>
  Array.from({ length: LAST + 1 }, (_, m) =>
    Math.round(items.reduce((sum, item) => sum + monthly(item)[m] * item.households, 0) / households(items)),
  )
const FUNDED_MONTHLY = averageMonthly(FUNDED)
const UNFUNDED_MONTHLY = averageMonthly(UNFUNDED)

/* —— Map —— */

const EDGES = [30, 60, 90, 120] as const
const COMPARISON_COLOR = 'rgba(236, 240, 255, 0.6)'
const STATUS_COLOR: Record<PointStatus, string> = { working: RISK.done, intermittent: RISK.watch, broken: RISK.high }
const STATUS_LABEL: Record<PointStatus, string> = { working: 'Working', intermittent: 'Breaking down', broken: 'Broken' }
const pointStatus = (village: Village, period: PeriodId): PointStatus | null =>
  !village.funded || period === 'before' ? null : period === 'opening' ? 'working' : village.status!

function villagePoint(village: Village, period: PeriodId, dim = false): EstatePoint {
  const status = pointStatus(village, period)
  return {
    id: village.id,
    at: village.at,
    color: dim ? 'rgba(236, 240, 255, 0.3)' : village.funded ? scaled(village[period], EDGES) : COMPARISON_COLOR,
    radius: village.funded ? Math.round(6 + village.households / 90) : 6,
    group: village.funded ? 'villages' : 'comparison',
    tip: {
      title: `${village.name}${village.funded ? '' : ' · not funded'}`,
      rows: [
        ['Round trip, with queuing', mins(village[period])],
        ['Before construction', mins(village.before)],
        ['Households', fmt(village.households)],
        ...(status ? ([['Water point', STATUS_LABEL[status]]] as [string, string][]) : []),
        ...(village.funded && period === 'six' ? ([['Breakdowns since May', `${village.breakdowns}`]] as [string, string][]) : []),
      ],
    },
  }
}

/** Each funded village's water point, just east of it, once built. */
const waterPoints = (period: PeriodId, villages = FUNDED): EstatePoint[] =>
  villages.flatMap((village) => {
    const status = pointStatus(village, period)
    if (!status) return []
    return [
      {
        id: `wp-${village.id}`,
        at: [village.at[0] + 0.028, village.at[1] + 0.012] as LngLat,
        color: STATUS_COLOR[status],
        radius: 4,
        group: 'points',
        tip: { title: `${village.name} water point`, rows: [['Status', STATUS_LABEL[status]], ['Type', 'Borehole, hand pump']] as [string, string][] },
      },
    ]
  })

const LAYER = {
  time: scaleLayer('villages', 'Round trip to collect water', EDGES, 'min'),
  points: (period: PeriodId): MapDataLayer => ({
    group: 'points',
    title: 'Water points',
    mark: 'point',
    color: {
      items: (Object.keys(STATUS_LABEL) as PointStatus[]).map((status) => ({
        label: STATUS_LABEL[status],
        color: STATUS_COLOR[status],
        count: `${period === 'before' ? 0 : FUNDED.filter((village) => pointStatus(village, period) === status).length}`,
      })),
    },
  }),
  comparison: { group: 'comparison', title: 'Comparison villages, not funded', mark: 'point', color: { items: [{ label: 'Same district, similar size', color: COMPARISON_COLOR, count: `${UNFUNDED.length}` }] } },
} satisfies Record<string, MapDataLayer | ((period: PeriodId) => MapDataLayer)>

const CAMERA: EstateCamera = { center: [46.08, -25.1], zoom: 9.35, pitch: 42, bearing: 0 }
const PAIR_CAMERA: EstateCamera = { center: [46.11, -25.08], zoom: 10.1, pitch: 48, bearing: -12 }

const AREAS = [...regionOutlines(), ...shapeAreas(REGION.androy, { color: PALETTE.blue[3], opacity: 0.04, outlineWidth: 1.4, group: 'outlines' })]

const periodScene = (period: PeriodId) =>
  scene({
    areas: AREAS,
    points: [...VILLAGES.map((village) => villagePoint(village, period)), ...waterPoints(period)],
    labels:
      period === 'six'
        ? [label('kept', KEPT.at, KEPT.name, `${mins(KEPT.six)}, kept`, RISK.done), label('lost', LOST.at, LOST.name, `${mins(LOST.six)}, back to the river`, RISK.high)]
        : [],
  })

/* —— Page 1: the timeline —— */

function periodCards(period: PeriodId): EstateCard[] {
  const funded = weighted(FUNDED, period)
  const unfunded = weighted(UNFUNDED, period)
  const working = period === 'before' ? 0 : FUNDED.filter((village) => pointStatus(village, period) === 'working').length
  const summary: Record<PeriodId, SummaryPart[]> = {
    before: [
      'Before construction, households in the ten villages spent ',
      { em: [`${mins(funded)} a trip`] },
      ' to collect water, queuing included, about the same as the comparison villages at ',
      `${mins(unfunded)}.`,
    ],
    opening: [
      'In the opening month the round trip fell to ',
      { em: [`${mins(funded)}`] },
      ` in the funded villages, an ${Math.round((1 - funded / weighted(FUNDED, 'before')) * 100)}% cut, while the comparison villages stayed at ${mins(unfunded)}.`,
    ],
    six: [
      'Six months on the funded villages average ',
      { em: [`${mins(funded)}`] },
      `, still far below the comparison villages at ${mins(unfunded)}. But `,
      { em: ['4 of 10 water points'] },
      ' are breaking down or broken, and two villages are back near their old trips.',
    ],
  }
  return toned([
    { id: 'summary', kind: 'summary', title: 'Executive summary', parts: summary[period] },
    {
      id: 'kpis',
      kind: 'kpis',
      title: 'Ambovombe-Androy',
      span: 'full',
      tiles: [
        { label: 'Funded villages', value: mins(funded), note: 'round trip, with queuing' },
        { label: 'Comparison villages', value: mins(unfunded), note: 'not funded' },
        { label: 'Water points working', value: period === 'before' ? '—' : `${working} of 10`, note: period === 'before' ? 'not yet built' : 'by field checks' },
      ],
    },
    {
      id: 'trend',
      kind: 'line',
      title: 'Round trip to collect water',
      height: 2,
      kpi: { value: `${FUNDED_MONTHLY[LAST]}`, unit: `min in November, funded villages; ${UNFUNDED_MONTHLY[LAST]} without the programme` },
      x: MONTH_LABELS,
      yLabels: ['200', '150', '100', '50', '0'],
      yMax: 200,
      series: [
        { name: 'Funded villages', points: FUNDED_MONTHLY, color: PALETTE.teal[2] },
        { name: 'Comparison villages', points: UNFUNDED_MONTHLY, dashed: true },
      ],
      bands: [{ name: 'Construction', low: FUNDED_MONTHLY.map((_, m) => (m >= 1 && m < OPEN_AT ? 0 : null)), high: FUNDED_MONTHLY.map((_, m) => (m >= 1 && m < OPEN_AT ? 200 : null)), color: PALETTE.purple[3] }],
    },
    {
      id: 'villages',
      kind: 'hbars',
      title: `Round trip by village, ${PERIODS.find((item) => item.id === period)!.short}`,
      height: 2,
      bars: [...FUNDED]
        .sort((a, b) => b[period] - a[period])
        .map((village) => ({ label: village.name, value: village[period], display: mins(village[period]), color: scaled(village[period], EDGES) })),
    },
  ])
}

const views = new Map<PeriodId, EstatePageView>()
function timelineView(picks: Readonly<Record<string, string>>): EstatePageView {
  const period = (PERIODS.find((item) => item.id === picks.period) ?? PERIODS[0]).id
  let view = views.get(period)
  if (!view) {
    view = { camera: CAMERA, scene: periodScene(period), cards: periodCards(period), layers: [LAYER.time, LAYER.points(period), LAYER.comparison] }
    views.set(period, view)
  }
  return view
}

const PICKERS: EstatePicker[] = [{ id: 'period', icon: 'time', lead: true, options: PERIODS.map(({ id, label }) => ({ id, label })) }]

/* —— Page 2: two villages —— */

/** Imongy's breakdowns and the days each left it without water; the last is still waiting for parts on Dec 1. */
const BREAKDOWNS: [date: string, days: number, open?: boolean][] = [
  ['Jun 14', 9],
  ['Aug 2', 21],
  ['Sep 20', 34],
  ['Oct 28', 34, true],
]

const pairCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: [
      { em: ['Ambazoa'] },
      ` kept its trip at ${mins(KEPT.six)}: its water committee collects Ar 500 per household a month and a trained mechanic fixed its one breakdown in two days. `,
      { em: ['Imongy'] },
      ` broke down four times, waited longer each time, and since October its households walk ${mins(LOST.six)} to the river again.`,
    ],
  },
  {
    id: 'pair',
    kind: 'line',
    title: 'Round trip, the two villages',
    height: 2,
    span: 'full',
    kpi: { value: `${KEPT.six} · ${LOST.six}`, unit: 'min in November, Ambazoa and Imongy' },
    x: MONTH_LABELS,
    yLabels: ['200', '150', '100', '50', '0'],
    yMax: 200,
    series: [
      { name: KEPT.name, points: monthly(KEPT), color: PALETTE.teal[2] },
      { name: LOST.name, points: monthly(LOST), color: RISK.high },
      { name: 'Comparison villages', points: UNFUNDED_MONTHLY, dashed: true },
    ],
  },
  {
    id: 'breakdowns',
    kind: 'hbars',
    title: 'Days without water, each breakdown since May',
    bars: [
      ...BREAKDOWNS.map(([date, days, open]) => ({
        label: `Imongy, ${date}`,
        value: days,
        display: open ? `${days} d, open` : `${days} d`,
        color: open ? RISK.high : RISK.watch,
      })),
      { label: 'Ambazoa, Jul 9', value: 2, display: '2 d', color: PALETTE.teal[2] },
    ],
  },
  {
    id: 'difference',
    kind: 'specs',
    title: 'What differs',
    span: 'full',
    items: [
      ['Water fee', 'Ambazoa Ar 500 a month · Imongy none'],
      ['Mechanic', 'Ambazoa in the village · Imongy 40 km away'],
      ['Spare parts', 'Ambazoa kept a kit · Imongy ordered each time'],
      ['Queue at peak', 'Ambazoa 8 min · Imongy 25 min before failing'],
    ],
  },
])

const PAIR_SCENE = scene({
  areas: AREAS,
  points: [...VILLAGES.map((village) => villagePoint(village, 'six', village.id !== KEPT.id && village.id !== LOST.id)), ...waterPoints('six', [KEPT, LOST])],
  lines: [
    {
      id: 'river',
      path: [LOST.at, [46.26, -25.08], [46.33, -25.06], [46.44, -25.04]],
      color: RISK.high,
      width: 3,
      flow: true,
      group: 'villages',
      tip: { title: 'Imongy’s walk to the Mandrare river bed', rows: [['Round trip', mins(LOST.six)]] },
    },
  ],
  labels: [label('kept', KEPT.at, KEPT.name, `${mins(KEPT.six)}, water point working`, RISK.done), label('lost', LOST.at, LOST.name, `${mins(LOST.six)}, pump broken since Oct 28`, RISK.high)],
})

/* —— Page 3: maintenance or expansion —— */

const FAILING = FUNDED.filter((village) => village.status !== 'working')
const LONGEST = [...UNFUNDED].sort((a, b) => b.six - a.six).slice(0, 4)

const PLANS = [
  {
    id: 'maintain',
    label: 'Maintenance: repair 4 points and fund mechanics',
    detail: `${fmt(households(FAILING))} households back under 35 min · Ar 96M a year`,
    villages: FAILING,
    reached: households(FAILING),
    cost: 'Ar 96M a year',
    perHousehold: Math.round(96_000 / households(FAILING)),
    note: 'Restores trips the programme already paid for, fastest and cheapest per household.',
  },
  {
    id: 'expand',
    label: 'Expansion: build 4 points in unserved villages',
    detail: `${fmt(households(LONGEST))} households reached · Ar 640M once`,
    villages: LONGEST,
    reached: households(LONGEST),
    cost: 'Ar 640M once',
    perHousehold: Math.round(640_000 / households(LONGEST)),
    note: 'Reaches villages that never had a water point, but without maintenance they risk Imongy’s fate.',
  },
  {
    id: 'both',
    label: 'Both: maintenance now, expansion next dry season',
    detail: `${fmt(households(FAILING) + households(LONGEST.slice(0, 2)))} households · Ar 416M over 12 months`,
    villages: [...FAILING, ...LONGEST.slice(0, 2)],
    reached: households(FAILING) + households(LONGEST.slice(0, 2)),
    cost: 'Ar 416M over 12 months',
    perHousehold: Math.round(416_000 / (households(FAILING) + households(LONGEST.slice(0, 2)))),
    note: 'Fixes the failing points first, then builds where trips are longest, with the mechanic contract already in place.',
  },
] as const

const repairs = (plan: (typeof PLANS)[number]) => plan.villages.filter((village) => village.funded).length
const builds = (plan: (typeof PLANS)[number]) => plan.villages.length - repairs(plan)

function planScenario(plan: (typeof PLANS)[number]): EstateScenario {
  const chosen = new Set(plan.villages.map((village) => village.id))
  return {
    id: plan.id,
    scene: scene({
      areas: AREAS,
      points: [
        ...VILLAGES.map((village) => villagePoint(village, 'six', !chosen.has(village.id))),
        ...waterPoints('six', FUNDED.filter((village) => chosen.has(village.id))),
        ...plan.villages
          .filter((village) => !village.funded)
          .map((village) => ({
            id: `new-${village.id}`,
            at: [village.at[0] + 0.028, village.at[1] + 0.012] as LngLat,
            color: PALETTE.purple[3],
            radius: 5,
            group: 'plan',
            tip: { title: `New water point, ${village.name}`, rows: [['Households', fmt(village.households)], ['Trip today', mins(village.six)]] as [string, string][] },
          })),
      ],
      labels: plan.villages.map((village) => label(`plan-${village.id}`, village.at, village.name, village.funded ? 'Repair and maintain' : 'Build a water point', village.funded ? RISK.watch : PALETTE.purple[3])),
    }),
    layers: [
      { group: 'plan', title: 'Plan', mark: 'point', color: { items: [{ label: 'Repair and maintain', color: RISK.watch }, { label: 'New water point', color: PALETTE.purple[3] }] } },
      LAYER.time,
      LAYER.points('six'),
    ],
    cards: toned([
      {
        id: 'summary',
        kind: 'summary',
        title: 'Recommendation',
        parts: [
          'Fund ',
          { em: ['maintenance first'] },
          `: repairing the four failing points and paying for local mechanics brings ${fmt(households(FAILING))} households back to short trips for a seventh of the cost of new points. Then expand to `,
          { em: [LONGEST.slice(0, 2).map((village) => village.name).join(' and ')] },
          ', where trips are longest. ',
          plan.note,
        ],
      },
      { id: 'plan', kind: 'scenario', title: 'Where the next money goes', span: 'full', options: PLANS.map(({ id, label, detail }) => ({ id, label, detail })) },
      { id: 'reached', kind: 'cell', title: 'Households served', value: fmt(plan.reached), note: 'under 35 min a trip' },
      { id: 'cost', kind: 'cell', title: 'Cost per household', value: `Ar ${fmt(plan.perHousehold)}k`, note: plan.cost },
      {
        id: 'count',
        kind: 'cell',
        title: 'Water points',
        value: `${plan.villages.length}`,
        note: [repairs(plan) && `${repairs(plan)} to repair`, builds(plan) && `${builds(plan)} to build`].filter(Boolean).join(', '),
      },
      {
        id: 'villages',
        kind: 'vbars',
        title: 'Round trip today, villages in this plan',
        bars: [...plan.villages]
          .sort((a, b) => b.six - a.six)
          .map((village) => ({ label: village.name, value: village.six, display: mins(village.six), color: village.funded ? RISK.watch : PALETTE.purple[3] })),
      },
    ]),
  }
}

const PLAN_SCENARIOS = PLANS.map(planScenario)

/* —— The story —— */

const firstView = timelineView({})

export const WATER_STORY: EstateStory = {
  id: 'mdg-water',
  title: 'Rural drinking water',
  description:
    'What a rural water investment changed: the round trip to collect water, queuing included, from before construction to six months on, whether each water point still works, and where maintenance or expansion should come next.',
  place: 'mdg-water',
  pages: [
    {
      id: 'mdg-water-timeline',
      title: 'Six Months After Opening',
      finding: `Ten villages in Ambovombe-Androy cut their trip for water from ${mins(weighted(FUNDED, 'before'))} to ${mins(weighted(FUNDED, 'opening'))} when their water points opened in May. Six months on they average ${mins(weighted(FUNDED, 'six'))}, as four points break down.`,
      ...firstView,
      filters: ['Ambovombe-Androy'],
      pickers: PICKERS,
      view: timelineView,
    },
    {
      id: 'mdg-water-pair',
      title: 'Two Villages, Two Outcomes',
      finding: `Ambazoa kept its ${mins(KEPT.six)} trip with a water fee and a local mechanic. Imongy broke down four times and its households are back to a ${mins(LOST.six)} walk to the river.`,
      camera: PAIR_CAMERA,
      scene: PAIR_SCENE,
      filters: ['Ambazoa and Imongy', 'May–Nov 2026'],
      cards: pairCards,
      layers: [LAYER.time, LAYER.points('six')],
    },
    {
      id: 'mdg-water-decision',
      title: 'Maintenance or Expansion',
      finding: `Maintenance restores ${fmt(households(FAILING))} households for a seventh of the cost of new points; expansion reaches villages still walking up to ${mins(LONGEST[0].six)}. Compare them beside the unfunded villages.`,
      camera: CAMERA,
      scene: PLAN_SCENARIOS[0].scene,
      cards: PLAN_SCENARIOS[0].cards,
      filters: ['Ambovombe-Androy', 'Next 12 months'],
      layers: PLAN_SCENARIOS[0].layers ?? [],
      scenarios: PLAN_SCENARIOS,
    },
  ],
}

export const WATER_PLACE: EstatePlace = { id: 'mdg-water', camera: CAMERA, scene: firstView.scene }

export const WATER_ASK_VIEWS: Record<`mdg-${string}`, EstateAskView> = {
  'mdg-water': { camera: CAMERA, scene: firstView.scene, layers: firstView.layers },
  'mdg-water-immediate': { camera: CAMERA, scene: PLAN_SCENARIOS[0].scene, layers: PLAN_SCENARIOS[0].layers ?? [] },
  'mdg-water-intermediate': { camera: CAMERA, scene: PLAN_SCENARIOS[2].scene, layers: PLAN_SCENARIOS[2].layers ?? [] },
  'mdg-water-long': { camera: CAMERA, scene: PLAN_SCENARIOS[1].scene, layers: PLAN_SCENARIOS[1].layers ?? [] },
}

/** What the Briefing and Tell Me More quote. */
export const WATER_BRIEFING = {
  before: weighted(FUNDED, 'before'),
  opening: weighted(FUNDED, 'opening'),
  six: weighted(FUNDED, 'six'),
  unfunded: weighted(UNFUNDED, 'six'),
  unfundedOpening: weighted(UNFUNDED, 'opening'),
  failing: FAILING.length,
  failingHouseholds: households(FAILING),
  expansion: { names: LONGEST.map((village) => village.name), households: households(LONGEST) },
  next: { names: LONGEST.slice(0, 2).map((village) => village.name), households: households(LONGEST.slice(0, 2)) },
  kept: { name: KEPT.name, six: KEPT.six },
  lost: { name: LOST.name, six: LOST.six },
  villages: FUNDED.map((village) => ({ name: village.name, six: village.six })),
}

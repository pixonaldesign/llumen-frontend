/**
 * Anticipate risk · Household purchasing power, with rice as the example. Retail rice in Fianarantsoa still sits inside its seasonal range, but
 * wholesale prices are climbing and deliveries are falling as the lean season starts: Llumen flags the market
 * before shoppers feel it. Every figure is simulated; prices are local rice in ariary per kilogram.
 */
import type { LngLat } from '../realEstate/estateGeo'
import type { EstateLine, EstatePoint } from '../realEstate/estateMapLayers'
import type { EstateAskView, EstateCamera, EstateCard, EstatePlace, EstateScenario, EstateStory, MapDataLayer } from '../realEstate/estateTypes'
import { PALETTE } from '../realEstate/estateTypes'
import type { MdgRegionId } from './mdgGeo'
import { fmt, label, REGION, regionOutlines, RISK, scene, shapeAreas, toned } from './mdgShared'

/* —— Weeks: 16 observed, mid-August to the end of November, then 7 forecast to mid-January —— */

const OBSERVED = 16
const FORECAST = 7
const WEEKS = OBSERVED + FORECAST
const X = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan']
const ramp = (from: number, to: number, length = WEEKS) => Array.from({ length }, (_, i) => Math.round(from + ((to - from) * i) / (length - 1)))
const observed = (values: number[]) => [...values, ...Array<null>(FORECAST).fill(null)]
const ahead = (from: number, to: number) => [...Array<null>(OBSERVED - 1).fill(null), ...ramp(from, to, FORECAST + 1)]

const RETAIL = [2860, 2870, 2880, 2900, 2910, 2920, 2940, 2950, 2970, 2980, 3000, 3010, 3030, 3050, 3060, 3080]
const WHOLESALE = [2300, 2310, 2300, 2320, 2330, 2340, 2350, 2350, 2380, 2420, 2470, 2530, 2590, 2650, 2720, 2780]
const DELIVERIES = [430, 425, 440, 420, 418, 415, 412, 420, 405, 390, 365, 340, 320, 300, 280, 262]
const TYPICAL_DELIVERIES = ramp(410, 385, OBSERVED)

const retailNow = RETAIL[OBSERVED - 1]
const wholesaleNow = WHOLESALE[OBSERVED - 1]
const wholesaleRise = Math.round((wholesaleNow / WHOLESALE[7] - 1) * 100)
const deliveriesDrop = Math.round((1 - DELIVERIES[OBSERVED - 1] / (DELIVERIES.slice(0, 8).reduce((a, b) => a + b, 0) / 8)) * 100)
const FORECAST_LOW = 3380
const FORECAST_HIGH = 3640
const forecastRange = `${Math.round((FORECAST_LOW / retailNow - 1) * 100)}–${Math.round((FORECAST_HIGH / retailNow - 1) * 100)}%`
const SEASONAL_LOW = ramp(2780, 2980)
const SEASONAL_HIGH = ramp(3000, 3260)

const ar = (value: number) => `Ar ${fmt(value)}`

/** A family of five's daily rice, and its share of a low-income household's spending in Haute Matsiatra. */
const DAILY_KG = 1.6
const DAILY_SPEND = 11_800
const dailyNow = Math.round((DAILY_KG * retailNow) / 10) * 10
const dailyForecast = Math.round((DAILY_KG * ((FORECAST_LOW + FORECAST_HIGH) / 2)) / 10) * 10
const shareNow = Math.round((dailyNow / DAILY_SPEND) * 100)
const shareForecast = Math.round((dailyForecast / DAILY_SPEND) * 100)

/* —— Markets —— */

type Market = {
  id: string
  name: string
  region: MdgRegionId
  at: LngLat
  retail: number
  /** Changes over the last 8 weeks, in %. */
  wholesale: number
  deliveries: number
  risk: keyof typeof RISK
  note: string
}

const MARKETS: Market[] = [
  { id: 'fianarantsoa', name: 'Fianarantsoa', region: 'haute-matsiatra', at: [47.0857, -21.4527], retail: retailNow, wholesale: wholesaleRise, deliveries: -deliveriesDrop, risk: 'high', note: 'Wholesale up, deliveries down' },
  { id: 'ambalavao', name: 'Ambalavao', region: 'haute-matsiatra', at: [46.9333, -21.8333], retail: 3020, wholesale: 12, deliveries: -21, risk: 'watch', note: 'Same collection area' },
  { id: 'manakara', name: 'Manakara', region: 'fitovinany', at: [48.0167, -22.1489], retail: 3150, wholesale: 9, deliveries: -15, risk: 'watch', note: 'Supplied from Fianarantsoa by rail' },
  { id: 'ambositra', name: 'Ambositra', region: 'amoron-i-mania', at: [47.2433, -20.5297], retail: 3010, wholesale: 4, deliveries: -6, risk: 'ok', note: 'Within normal range' },
  { id: 'ihosy', name: 'Ihosy', region: 'ihorombe', at: [46.1167, -22.4], retail: 3090, wholesale: 5, deliveries: -8, risk: 'ok', note: 'Within normal range' },
  { id: 'antsirabe', name: 'Antsirabe', region: 'vakinankaratra', at: [47.0333, -19.8667], retail: 2940, wholesale: 2, deliveries: 1, risk: 'ok', note: 'Within normal range' },
]
const MARKET = Object.fromEntries(MARKETS.map((market) => [market.id, market])) as Record<string, Market>
const signed = (value: number) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value)}%`

const RISK_LABEL: Record<keyof typeof RISK, string> = { high: 'Rising risk', watch: 'Watch', ok: 'Stable', done: 'Checked' }

const marketPoint = (market: Market, emphasis = false): EstatePoint => ({
  id: market.id,
  at: market.at,
  color: RISK[market.risk],
  radius: market.risk === 'high' ? 11 : emphasis ? 9 : 7,
  group: 'markets',
  tip: {
    title: `${market.name} market`,
    rows: [
      ['Retail, local rice', `${ar(market.retail)}/kg`],
      ['Wholesale, 8 weeks', signed(market.wholesale)],
      ['Deliveries, 8 weeks', signed(market.deliveries)],
      ['Reading', market.note],
    ],
  },
})

/* —— Routes —— */

const IKALAMAVONY: LngLat = [46.5833, -21.15]
const BRIDGE: LngLat = [46.74, -21.245]

const ROUTES: EstateLine[] = [
  {
    id: 'rn7',
    path: [MARKET.antsirabe.at, [47.17, -20.2], MARKET.ambositra.at, [47.15, -21.0], MARKET.fianarantsoa.at, MARKET.ambalavao.at, [46.6, -22.1], MARKET.ihosy.at],
    color: 'rgba(236, 240, 255, 0.6)',
    width: 2,
    group: 'routes',
    tip: { title: 'RN7', rows: [['Rice trucks a day', '38, as usual']] },
  },
  {
    id: 'fce',
    path: [MARKET.fianarantsoa.at, [47.25, -21.55], [47.45, -21.75], [47.7, -21.95], MARKET.manakara.at],
    color: RISK.watch,
    width: 3,
    flow: true,
    group: 'routes',
    tip: { title: 'FCE railway, Fianarantsoa–Manakara', rows: [['Rice wagons this week', '6, down from 10']] },
  },
  {
    id: 'ikalamavony',
    path: [IKALAMAVONY, BRIDGE, [46.86, -21.33], MARKET.fianarantsoa.at],
    color: RISK.high,
    width: 3,
    dashed: true,
    group: 'routes',
    tip: { title: 'Ikalamavony road', rows: [['Status', 'Bridge closed since Oct 12'], ['Loads a week', '9, down from 24']] },
  },
]

const SUPPLY: EstatePoint[] = [
  { id: 'basin', at: IKALAMAVONY, color: PALETTE.teal[2], radius: 8, group: 'supply', tip: { title: 'Ikalamavony rice basin', rows: [['Harvest stored', 'about 11,000 t'], ['Main buyer', 'Fianarantsoa collectors']] } },
  { id: 'bridge', at: BRIDGE, color: RISK.high, radius: 6, group: 'supply', tip: { title: 'Bridge closed for repairs', rows: [['Since', 'October 12'], ['Expected to reopen', 'late January']] } },
]

const LAYER = {
  markets: {
    group: 'markets',
    title: 'Rice markets',
    mark: 'point',
    color: {
      items: (['high', 'watch', 'ok'] as const).map((risk) => ({ label: RISK_LABEL[risk], color: RISK[risk], count: `${MARKETS.filter((market) => market.risk === risk).length}` })),
    },
  },
  routes: {
    group: 'routes',
    title: 'Supply routes',
    mark: 'line',
    color: {
      items: [
        { label: 'RN7', color: 'rgba(236, 240, 255, 0.6)' },
        { label: 'FCE railway', color: RISK.watch },
        { label: 'Ikalamavony road, bridge closed', color: RISK.high },
      ],
    },
  },
  supply: { group: 'supply', title: 'Supply', mark: 'point', color: { items: [{ label: 'Rice basin', color: PALETTE.teal[2] }, { label: 'Closed bridge', color: RISK.high }] } },
} satisfies Record<string, MapDataLayer>

const CAMERA: EstateCamera = { center: [47.15, -21.35], zoom: 7.05, pitch: 38, bearing: 0 }

const focusRegion = (ids: MdgRegionId[]) =>
  ids.flatMap((id) => shapeAreas(REGION[id], { color: RISK.watch, opacity: 0.07, outlineWidth: 1.4, group: 'outlines' }))

const baseAreas = (highlight: MdgRegionId[] = ['haute-matsiatra']) => [...regionOutlines(), ...focusRegion(highlight)]

const ALERT_SCENE = scene({
  areas: baseAreas(),
  lines: ROUTES,
  points: [...MARKETS.map((market) => marketPoint(market)), ...SUPPLY],
  labels: [label('fianarantsoa', MARKET.fianarantsoa.at, 'Fianarantsoa', `Wholesale +${wholesaleRise}% · deliveries −${deliveriesDrop}%`, RISK.high)],
})

/* —— Pages —— */

const retailCard: EstateCard = {
  id: 'retail',
  kind: 'line',
  title: 'Retail rice, Fianarantsoa',
  height: 2,
  kpi: { value: ar(retailNow), unit: `per kg, inside the seasonal range today; forecast +${forecastRange} by mid-January` },
  x: X,
  yLabels: ['3,800', '3,400', '3,000', '2,600'],
  yMax: 3800,
  yMin: 2600,
  series: [
    { name: 'Observed retail', points: observed(RETAIL), color: PALETTE.blue[3] },
    { name: 'Forecast', points: ahead(retailNow, Math.round((FORECAST_LOW + FORECAST_HIGH) / 2)), dashed: true },
  ],
  bands: [
    { name: 'Seasonal range, 5 years', low: SEASONAL_LOW, high: SEASONAL_HIGH, color: 'rgba(236, 240, 255, 1)' },
    { name: 'Forecast band', low: ahead(retailNow, FORECAST_LOW), high: ahead(retailNow, FORECAST_HIGH), color: RISK.high },
  ],
}

const wholesaleCard: EstateCard = {
  id: 'wholesale',
  kind: 'line',
  title: 'Wholesale rice, Fianarantsoa',
  height: 2,
  kpi: { value: ar(wholesaleNow), unit: `per kg, +${wholesaleRise}% in 8 weeks` },
  caption: 'Above its seasonal range since mid-October.',
  x: X.slice(0, 4),
  yLabels: ['2,900', '2,000'],
  yMax: 2900,
  yMin: 2000,
  series: [{ name: 'Wholesale', points: WHOLESALE, color: RISK.high }],
  bands: [{ name: 'Seasonal range', low: ramp(2200, 2330, OBSERVED), high: ramp(2420, 2560, OBSERVED), color: 'rgba(236, 240, 255, 1)' }],
}

const deliveriesCard: EstateCard = {
  id: 'deliveries',
  kind: 'line',
  title: 'Rice delivered to the market',
  height: 2,
  kpi: { value: `${DELIVERIES[OBSERVED - 1]} t`, unit: `last week, −${deliveriesDrop}% on early autumn` },
  x: X.slice(0, 4),
  yLabels: ['500', '250', '0'],
  yMax: 500,
  series: [
    { name: 'Tonnes a week', points: DELIVERIES, color: RISK.watch },
    { name: 'Typical for the season', points: TYPICAL_DELIVERIES, dashed: true },
  ],
}

/** Fianarantsoa's retail rise from late November to mid-January in past lean seasons, in %. */
const PAST_SEASONS: [season: string, rise: number][] = [
  ['2025–26', 5],
  ['2024–25', 4],
  ['2023–24', 6],
  ['2022–23', 5],
]
const forecastMid = Math.round(((FORECAST_LOW + FORECAST_HIGH) / 2 / retailNow - 1) * 100)

const seasonsCard: EstateCard = {
  id: 'seasons',
  kind: 'hbars',
  title: 'Retail rise into mid-January, by lean season',
  bars: [
    { label: 'This season', value: forecastMid, display: `+${forecastRange}`, color: RISK.high },
    ...PAST_SEASONS.map(([season, rise]) => ({ label: season, value: rise, display: `+${rise}%`, color: 'rgba(236, 240, 255, 0.55)' })),
  ],
}

const alertCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Price alert',
    parts: [
      'Retail rice in Fianarantsoa is still ',
      { em: ['inside its seasonal range'] },
      `, at ${ar(retailNow)}/kg. But wholesale prices are `,
      { em: [`up ${wholesaleRise}% in 8 weeks`] },
      ' and deliveries are ',
      { em: [`down ${deliveriesDrop}%`] },
      `, so retail prices are likely to rise ${forecastRange} by mid-January, above the seasonal norm, as the lean season deepens.`,
    ],
  },
  { id: 'retail-now', kind: 'cell', title: 'Retail, local rice', value: ar(retailNow), note: 'per kg, within the 5-year range' },
  { id: 'wholesale-now', kind: 'cell', title: 'Wholesale, 8 weeks', value: `+${wholesaleRise}%`, note: `${ar(wholesaleNow)}/kg, above its range`, status: 'critical', spark: WHOLESALE },
  { id: 'deliveries-now', kind: 'cell', title: 'Deliveries, 8 weeks', value: `−${deliveriesDrop}%`, note: `${DELIVERIES[OBSERVED - 1]} t last week`, status: 'moderate', spark: DELIVERIES },
  {
    id: 'affordability',
    kind: 'cell',
    title: 'A family’s daily rice',
    value: ar(dailyNow),
    note: `${shareNow}% of a low-income household’s spending; ${shareForecast}% at the forecast`,
    status: 'moderate',
  },
  retailCard,
  seasonsCard,
  wholesaleCard,
  deliveriesCard,
])

const NEIGHBOURS = ['fianarantsoa', 'ambalavao', 'manakara', 'ambositra', 'antsirabe'].map((id) => MARKET[id])

/** A market's sixteen weeks of wholesale prices: steady, then `rise` % over the last eight. */
const neighbourWholesale = (base: number, rise: number) =>
  Array.from({ length: OBSERVED }, (_, week) => {
    const ramp = week < 8 ? 0 : ((week - 7) / 8) ** 1.4
    return Math.round((base * (1 + (rise / 100) * ramp) + 12 * Math.sin(week * 1.9)) / 10) * 10
  })

const spreadCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: [
      'So far the pressure is ',
      { em: ['local to the Fianarantsoa supply area'] },
      ': Ambositra and Antsirabe, supplied up the RN7, are steady. ',
      { em: ['Ambalavao and Manakara'] },
      ' show early signs, because they buy from the same collectors and Manakara’s rice comes from Fianarantsoa by rail.',
    ],
  },
  {
    id: 'wholesale-change',
    kind: 'hbars',
    title: 'Wholesale price, change over 8 weeks',
    bars: NEIGHBOURS.map((market) => ({ label: market.name, value: Math.max(0.5, market.wholesale), display: signed(market.wholesale), color: RISK[market.risk] })),
  },
  {
    id: 'deliveries-change',
    kind: 'hbars',
    title: 'Deliveries, change over 8 weeks',
    bars: NEIGHBOURS.map((market) => ({ label: market.name, value: Math.max(0.5, -market.deliveries), display: signed(market.deliveries), color: RISK[market.risk] })),
  },
  { id: 'local', kind: 'cell', title: 'Reading', value: 'Local', note: 'with two markets to watch', status: 'moderate' },
  { id: 'cause', kind: 'cell', title: 'Ikalamavony loads', value: '9 a week', note: 'down from 24 since the bridge closed', status: 'critical' },
  { id: 'steady', kind: 'cell', title: `Steadiest: ${MARKET.antsirabe.name}`, value: signed(MARKET.antsirabe.wholesale), note: 'wholesale in 8 weeks, supplied up the RN7', status: 'good' },
  {
    id: 'neighbours',
    kind: 'line',
    title: 'Wholesale against the neighbouring markets',
    height: 2,
    kpi: { value: `+${wholesaleRise}%`, unit: `in Fianarantsoa over 8 weeks, against ${signed(MARKET.ambalavao.wholesale)} in Ambalavao and ${signed(MARKET.antsirabe.wholesale)} in Antsirabe` },
    x: X.slice(0, 4),
    yLabels: ['2,900', '2,600', '2,300'],
    yMax: 2900,
    yMin: 2200,
    series: [
      { name: 'Fianarantsoa', points: WHOLESALE, color: RISK.high },
      { name: 'Ambalavao', points: neighbourWholesale(2290, MARKET.ambalavao.wholesale), color: RISK.watch },
      { name: 'Antsirabe', points: neighbourWholesale(2400, MARKET.antsirabe.wholesale), color: PALETTE.blue[3] },
    ],
  },
])

const SOURCES: [signal: string, source: string, updated: string, reading: string, color: string][] = [
  ['Retail price', 'Observatoire du Riz, weekly market survey', 'Nov 27', 'Within range', RISK.ok],
  ['Wholesale price', 'Ministry of Trade, collector prices', 'Nov 28', `+${wholesaleRise}%`, RISK.high],
  ['Deliveries', 'Commune market entry tickets', 'Nov 29', `−${deliveriesDrop}%`, RISK.high],
  ['Rail freight', 'FCE wagon manifests', 'Nov 29', '6 wagons, from 10', RISK.watch],
  ['Road closures', 'Ministry of Public Works', 'Nov 28', 'Ikalamavony bridge', RISK.high],
  ['Lean season', 'Ministry of Agriculture calendar', 'Nov 15', 'Started', RISK.watch],
  ['Rainfall', 'Météo Madagascar', 'Nov 30', 'Normal', RISK.ok],
  ['Household spending', 'INSTAT household survey', '2024', `Rice ${shareNow}% of spending`, RISK.watch],
  ['Forecast', 'Price model', 'Dec 1', `+${forecastRange}`, RISK.high],
]

const sourceCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: [
      'The alert rests on ',
      { em: ['three independent signals'] },
      ', each from its own source and all updated in the last week. Retail prices alone would not have raised it: they lag wholesale prices by ',
      { em: ['4 to 6 weeks'] },
      ' at this point in the lean season.',
    ],
  },
  {
    id: 'sources',
    kind: 'table',
    title: 'Signals behind the alert',
    span: 'full',
    height: 2,
    columns: ['Signal', 'Source', 'Updated', 'Reading'],
    dotColumn: 0,
    rows: SOURCES.map(([signal, source, updated, reading, color]) => ({ cells: [signal, source, updated, reading], color })),
  },
  {
    id: 'model',
    kind: 'specs',
    title: 'How the forecast is made',
    span: 'full',
    items: [
      ['Inputs', 'Prices, deliveries, rail, rainfall'],
      ['History', '6 lean seasons, 41 markets'],
      ['Error, 6 weeks ahead', '±4% on past seasons'],
      ['Next update', 'Monday, Dec 7'],
    ],
  },
])

/** The page's what-if: which markets officials check for stocks and deliveries. */
const CHECKS = [
  {
    id: 'fianarantsoa',
    label: 'Fianarantsoa only',
    detail: '1 team · 31% of the area’s rice flow',
    markets: ['fianarantsoa'],
    teams: 1,
    coverage: 31,
    support: { tonnes: 400, cost: 1.2, days: 6 },
    note: 'Leaves Ambalavao and Manakara unwatched as the pressure spreads.',
  },
  {
    id: 'corridor',
    label: 'Fianarantsoa, Ambalavao and Manakara',
    detail: '3 teams · 64% of the rice flow · recommended',
    markets: ['fianarantsoa', 'ambalavao', 'manakara'],
    teams: 3,
    coverage: 64,
    support: { tonnes: 900, cost: 2.7, days: 8 },
    note: 'Covers the market under pressure and the two that buy from it.',
  },
  {
    id: 'south',
    label: 'All six southern markets',
    detail: '6 teams · 88% of the rice flow',
    markets: MARKETS.map((market) => market.id),
    teams: 6,
    coverage: 88,
    support: { tonnes: 1500, cost: 4.5, days: 12 },
    note: 'Adds three stable markets, at twice the teams.',
  },
] as const

function checkScenario(check: (typeof CHECKS)[number]): EstateScenario {
  const chosen = new Set<string>(check.markets)
  return {
    id: check.id,
    scene: scene({
      areas: baseAreas([...new Set(MARKETS.filter((market) => chosen.has(market.id)).map((market) => market.region))]),
      lines: ROUTES,
      points: [...MARKETS.map((market) => ({ ...marketPoint(market, chosen.has(market.id)), color: chosen.has(market.id) ? RISK[market.risk] : 'rgba(236, 240, 255, 0.35)' })), ...SUPPLY],
      labels: MARKETS.filter((market) => chosen.has(market.id)).map((market) => label(`check-${market.id}`, market.at, market.name, 'Check stocks and deliveries', RISK[market.risk])),
    }),
    layers: [LAYER.markets, LAYER.routes, LAYER.supply],
    cards: toned([
      {
        id: 'summary',
        kind: 'summary',
        title: 'Recommendation',
        parts: [
          'Send teams to ',
          { em: ['Fianarantsoa, Ambalavao and Manakara'] },
          ' this week to check traders’ stocks and incoming deliveries, before retail prices move. ',
          check.note,
        ],
      },
      { id: 'scope', kind: 'scenario', title: 'Markets to check', span: 'full', options: CHECKS.map(({ id, label, detail }) => ({ id, label, detail })) },
      { id: 'teams', kind: 'cell', title: 'Inspection teams', value: `${check.teams}`, note: 'Ministry of Trade, 2 days each' },
      { id: 'coverage', kind: 'cell', title: 'Rice flow covered', value: `${check.coverage}%`, note: 'of the southern highlands’ supply', status: check.coverage >= 60 ? 'good' : 'moderate' },
      { id: 'report', kind: 'cell', title: 'Report back', value: 'Dec 17', note: 'at the next briefing' },
      {
        id: 'checklist',
        kind: 'specs',
        title: 'What each team records',
        span: 'full',
        items: [
          ['Stocks', 'Tonnes held by the 5 largest traders'],
          ['Deliveries', 'Loads in this week, and from where'],
          ['Prices', 'Wholesale and retail, same day'],
          ['Markets', check.markets.length > 3 ? 'All six southern markets' : check.markets.map((id) => MARKET[id].name).join(', ')],
        ],
      },
      {
        id: 'support',
        kind: 'specs',
        title: 'If the teams find stocks short: targeted distribution',
        span: 'full',
        items: [
          ['Rice released', `${fmt(check.support.tonnes)} t from national reserve`],
          ['Funding needed', `Ar ${check.support.cost}B, contingency line`],
          ['Time to reach the markets', `${check.support.days} days after the decision`],
          ['Tracked after', 'Weekly prices, deliveries and stocks against the forecast'],
        ],
      },
    ]),
  }
}

const DECISIONS = CHECKS.map(checkScenario)
const recommended = DECISIONS[1]

export const RICE_STORY: EstateStory = {
  id: 'mdg-rice',
  title: 'Household purchasing power',
  description:
    'An early warning on what essential food costs households, with rice as the example: where retail prices still look normal but wholesale prices and deliveries say otherwise, whether the pressure is spreading, which markets to check, and what distribution support would cost and how fast it could arrive.',
  place: 'mdg-rice',
  pages: [
    {
      id: 'mdg-rice-alert',
      title: 'Rice Price Alert',
      finding: `Retail rice in Fianarantsoa is inside its seasonal range, but wholesale prices are up ${wholesaleRise}% and deliveries down ${deliveriesDrop}%. Forecasts show retail prices ${forecastRange} higher by mid-January.`,
      camera: CAMERA,
      scene: ALERT_SCENE,
      filters: ['Fianarantsoa', 'Week 48, 2026'],
      cards: alertCards,
      layers: [LAYER.markets, LAYER.routes, LAYER.supply],
    },
    {
      id: 'mdg-rice-spread',
      title: 'Local or Spreading?',
      finding:
        'Compared with its neighbours, the pressure is local to Fianarantsoa’s supply area for now. Ambalavao and Manakara, which buy from the same collectors, show the first signs.',
      camera: { ...CAMERA, zoom: 6.85, bearing: -8 },
      scene: scene({
        areas: baseAreas(['haute-matsiatra', 'fitovinany', 'amoron-i-mania', 'vakinankaratra']),
        lines: ROUTES,
        points: [...MARKETS.map((market) => marketPoint(market, true)), ...SUPPLY],
        labels: NEIGHBOURS.map((market) => label(`spread-${market.id}`, market.at, market.name, `Wholesale ${signed(market.wholesale)}`, RISK[market.risk])),
      }),
      filters: ['Southern highlands', 'Last 8 weeks'],
      cards: spreadCards,
      layers: [LAYER.markets, LAYER.routes],
    },
    {
      id: 'mdg-rice-sources',
      title: 'Signals and Sources',
      finding: 'Each signal behind the alert comes with its source and when it was last updated, so officials can see what the forecast rests on.',
      camera: { ...CAMERA, center: [47.0, -21.4], zoom: 7.6, pitch: 45 },
      scene: ALERT_SCENE,
      filters: ['Fianarantsoa', 'Updated Dec 1'],
      cards: sourceCards,
      layers: [LAYER.markets, LAYER.routes, LAYER.supply],
    },
    {
      id: 'mdg-rice-decision',
      title: 'Markets to Check',
      finding: 'Officials should check stocks and deliveries in Fianarantsoa, Ambalavao and Manakara this week. Compare the options before sending teams.',
      camera: CAMERA,
      scene: recommended.scene,
      cards: recommended.cards,
      filters: ['Southern highlands', 'This week'],
      layers: recommended.layers ?? [],
      scenarios: DECISIONS,
    },
  ],
}

export const RICE_PLACE: EstatePlace = { id: 'mdg-rice', camera: CAMERA, scene: ALERT_SCENE }

/* —— Tell Me More's map views —— */

const detour: EstateLine = {
  id: 'detour',
  path: [IKALAMAVONY, [46.62, -21.42], [46.84, -21.6], MARKET.fianarantsoa.at],
  color: PALETTE.teal[2],
  width: 3,
  flow: true,
  group: 'actions',
  tip: { title: 'Detour for rice trucks', rows: [['Adds', '46 km, about 2 hours'], ['Rice loads a week', '9 → 22']] },
}

const monitored: LngLat[] = [
  [46.38, -20.85],
  [47.45, -20.95],
  [47.6, -21.6],
  [46.6, -22.0],
  [47.3, -22.3],
  [46.9, -20.75],
  [47.85, -21.4],
  [46.25, -21.65],
]

export const RICE_ASK_VIEWS: Record<`mdg-${string}`, EstateAskView> = {
  'mdg-rice': { camera: CAMERA, scene: ALERT_SCENE, layers: [LAYER.markets, LAYER.routes, LAYER.supply] },
  'mdg-rice-immediate': { camera: CAMERA, scene: recommended.scene, layers: recommended.layers ?? [] },
  'mdg-rice-intermediate': {
    camera: { ...CAMERA, center: [46.85, -21.35], zoom: 8.1 },
    scene: { ...ALERT_SCENE, lines: [...ROUTES, detour] },
    layers: [{ group: 'actions', title: 'Response', mark: 'line', color: { items: [{ label: 'Detour for rice trucks', color: PALETTE.teal[2] }] } }, LAYER.routes, LAYER.markets],
  },
  'mdg-rice-long': {
    camera: { ...CAMERA, zoom: 6.8 },
    scene: {
      ...ALERT_SCENE,
      points: [
        ...(ALERT_SCENE.points ?? []),
        ...monitored.map((at, index) => ({ id: `monitor-${index}`, at, color: PALETTE.purple[3], radius: 6, group: 'actions', tip: { title: 'New monitored market', rows: [['Reports', 'Weekly, by phone']] as [string, string][] } })),
      ],
    },
    layers: [{ group: 'actions', title: 'Response', mark: 'point', color: { items: [{ label: 'New monitored markets', color: PALETTE.purple[3], count: `${monitored.length}` }] } }, LAYER.markets],
  },
}

/** What the Briefing, the alert and Tell Me More quote. */
export const RICE_BRIEFING = {
  market: 'Fianarantsoa',
  retail: ar(retailNow),
  wholesaleRise: `${wholesaleRise}%`,
  deliveriesDrop: `${deliveriesDrop}%`,
  forecastRange,
  pastRise: `${Math.min(...PAST_SEASONS.map(([, rise]) => rise))}–${Math.max(...PAST_SEASONS.map(([, rise]) => rise))}%`,
  steadiest: { name: MARKET.antsirabe.name, wholesale: signed(MARKET.antsirabe.wholesale) },
  retail16: RETAIL,
  wholesale16: WHOLESALE,
  markets: NEIGHBOURS.map((market) => ({ name: market.name, wholesale: market.wholesale, deliveries: market.deliveries, risk: market.risk })),
}

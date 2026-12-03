/**
 * Ministry performance · the government-wide dashboard. A radar spoke per ministry, its point as far out as the
 * share of its KPI targets realized this year, shaded from on target to conflict; choosing a point lists its KPIs.
 * The map reads the same realization by region. Every figure is simulated.
 */
import type { RadialRow } from '../realEstate/estateTypes'
import { STATUS, type EstateAskView, type EstateCamera, type EstateCard, type EstatePlace, type EstateStory, type MapDataLayer } from '../realEstate/estateTypes'
import type { MdgRegionId } from './mdgGeo'
import { ISLAND_CAMERA, REGION, scene, shapeAreas, toned } from './mdgShared'

type Kpi = [label: string, value: string, target: string, pct: number]
type Ministry = { id: string; label: string; short: string; kpis: Kpi[] }

const MINISTRIES: Ministry[] = [
  { id: 'defence', label: 'Armed Forces', short: 'Defence', kpis: [['Coastal patrol coverage', '82%', '90%', 91], ['Equipment readiness', '71%', '85%', 84], ['Recruits trained', '1,840', '2,000', 92]] },
  { id: 'interior', label: 'Interior and Decentralization', short: 'Interior', kpis: [['Communes with a budget filed', '1,220', '1,695', 72], ['Civil registry digitized', '49%', '80%', 61], ['Local tax collected', 'Ar 36B', 'Ar 52B', 70]] },
  { id: 'security', label: 'Public Security', short: 'Security', kpis: [['Police response under 30 min', '51%', '80%', 64], ['Cases cleared', '46%', '70%', 66], ['Stations staffed to norm', '60%', '85%', 70]] },
  { id: 'gendarmerie', label: 'National Gendarmerie', short: 'Gendarmerie', kpis: [['Rural brigades staffed', '65%', '90%', 72], ['Cattle theft cases solved', '31%', '60%', 52], ['Patrol hours', '182k', '260k', 70]] },
  { id: 'justice', label: 'Justice', short: 'Justice', kpis: [['Pre-trial detainees', '58%', '40% max', 52], ['Cases judged within a year', '49%', '75%', 65], ['Courts online', '22', '42', 52]] },
  { id: 'foreign', label: 'Foreign Affairs', short: 'Foreign', kpis: [['Trade missions held', '18', '20', 90], ['Consular requests in 10 days', '87%', '95%', 92], ['Partnerships signed', '11', '12', 92]] },
  { id: 'finance', label: 'Economy and Finance', short: 'Finance', kpis: [['Tax revenue collected', 'Ar 6.9T', 'Ar 7.6T', 91], ['Budget executed', '83%', '90%', 92], ['Payment delays under 60 days', '78%', '85%', 92]] },
  { id: 'planning', label: 'Economic Planning', short: 'Planning', kpis: [['Investment projects appraised', '56', '80', 70], ['Programme reviews published', '7', '12', 62], ['Donor funds disbursed', '58%', '85%', 68]] },
  { id: 'energy', label: 'Energy and Hydrocarbons', short: 'Energy', kpis: [['Outage hours per household', '17.9 h', '12 h', 52], ['New connections', '61,400', '90,000', 68], ['Solar mini-grids commissioned', '36', '50', 72]] },
  { id: 'water', label: 'Water, Sanitation and Hygiene', short: 'Water', kpis: [['Rural water points working', '71%', '90%', 79], ['Repairs within 7 days', '34%', '80%', 43], ['New water points opened', '148', '220', 67]] },
  { id: 'agriculture', label: 'Agriculture and Livestock', short: 'Agriculture', kpis: [['Rice paddy output', '4.1 Mt', '4.6 Mt', 89], ['Rice retail under Ar 2,800', '6 of 22 regions', '18', 33], ['Seed distributed on time', '64%', '85%', 75]] },
  { id: 'fisheries', label: 'Fisheries and Blue Economy', short: 'Fisheries', kpis: [['Licensed vessels inspected', '72%', '90%', 80], ['Fish exports', '$148M', '$170M', 87], ['Marine areas patrolled', '58%', '75%', 77]] },
  { id: 'health', label: 'Public Health', short: 'Health', kpis: [['Children fully vaccinated', '76%', '85%', 89], ['Births with a skilled attendant', '52%', '65%', 80], ['Clinics stocked with essentials', '67%', '90%', 74]] },
  { id: 'education', label: 'National Education', short: 'Education', kpis: [['Primary completion', '64%', '75%', 85], ['Teachers paid on time', '81%', '95%', 85], ['Classrooms built', '820', '1,200', 68]] },
  { id: 'higher-ed', label: 'Higher Education and Research', short: 'Universities', kpis: [['Graduates on time', '40%', '60%', 66], ['Research grants awarded', '50', '70', 72], ['Campus capacity added', '2,500', '5,000', 50]] },
  { id: 'vocational', label: 'Technical and Vocational Training', short: 'Vocational', kpis: [['Trainees certified', '14,200', '20,000', 71], ['Placed in work in 6 months', '48%', '65%', 74], ['Centres equipped', '27', '40', 68]] },
  { id: 'public-works', label: 'Public Works', short: 'Public Works', kpis: [['National roads in good condition', '41%', '55%', 75], ['Road km rehabilitated', '310 km', '450 km', 69], ['Bridges repaired after cyclones', '12', '20', 60]] },
  { id: 'transport', label: 'Transport and Meteorology', short: 'Transport', kpis: [['Rail freight', '364 kt', '520 kt', 70], ['Port dwell time', '7.7 days', '4 days', 52], ['Weather stations reporting', '53', '80', 66]] },
  { id: 'land', label: 'Land Services and Territorial Planning', short: 'Land', kpis: [['Land certificates issued', '38,400', '60,000', 64], ['Disputes resolved', '52%', '70%', 74], ['Urban plans adopted', '8', '15', 53]] },
  { id: 'mines', label: 'Mines and Strategic Resources', short: 'Mines', kpis: [['Mining royalties', 'Ar 312B', 'Ar 380B', 82], ['Permits audited', '44%', '70%', 63], ['Artisanal sites registered', '1,240', '2,000', 62]] },
  { id: 'trade', label: 'Industrialization and Trade', short: 'Trade', kpis: [['Exports', '$3.1B', '$3.6B', 86], ['New factories licensed', '46', '60', 77], ['Price checks on staples', '61%', '90%', 68]] },
  { id: 'environment', label: 'Environment and Sustainable Development', short: 'Environment', kpis: [['Hectares reforested', '42,000', '75,000', 56], ['Forest fires contained', '58%', '80%', 73], ['Protected areas patrolled', '64%', '85%', 75]] },
  { id: 'tourism', label: 'Tourism', short: 'Tourism', kpis: [['International arrivals', '318k', '350k', 91], ['Tourism receipts', '$742M', '$800M', 93], ['Sites with visitor facilities', '31', '40', 78]] },
  { id: 'digital', label: 'Digital Development and Telecommunications', short: 'Digital', kpis: [['Population with 4G', '62%', '70%', 89], ['Services online', '84', '100', 84], ['Schools connected', '1,150', '1,500', 77]] },
  { id: 'solidarity', label: 'Population and Solidarity', short: 'Solidarity', kpis: [['Cyclone aid delivered in 72 h', '71%', '90%', 79], ['Cash transfers paid on time', '82%', '95%', 86], ['Households registered', '412k', '500k', 82]] },
  { id: 'labour', label: 'Labour, Employment and Civil Service', short: 'Labour', kpis: [['Civil servants on the payroll audit', '80%', '100%', 80], ['Jobseekers placed', '8,100', '15,000', 54], ['Labour inspections', '1,240', '2,000', 62]] },
  { id: 'youth', label: 'Youth and Sports', short: 'Youth', kpis: [['Youth centres open', '70', '110', 64], ['Young people in programmes', '53k', '80k', 66], ['Sports facilities upgraded', '14', '30', 48]] },
  { id: 'culture', label: 'Communication and Culture', short: 'Culture', kpis: [['Public radio coverage', '78%', '90%', 87], ['Heritage sites restored', '6', '10', 60], ['Press accreditations processed', '94%', '95%', 99]] },
  { id: 'crafts', label: 'Handicrafts and Trades', short: 'Crafts', kpis: [['Artisans registered', '18,600', '30,000', 62], ['Craft exports', '$15M', '$25M', 60], ['Training places filled', '56%', '80%', 70]] },
  { id: 'institutions', label: 'Relations with Institutions', short: 'Institutions', kpis: [['Bills passed on schedule', '15', '24', 61], ['Questions answered in 30 days', '54%', '85%', 63], ['Regional councils briefed', '17', '23', 72]] },
]

const realized = (ministry: Ministry) => Math.round(ministry.kpis.reduce((sum, kpi) => sum + kpi[3], 0) / ministry.kpis.length)
const AVERAGE = Math.round(MINISTRIES.reduce((sum, ministry) => sum + realized(ministry), 0) / MINISTRIES.length)

/** On target to conflict, highest first; a ministry or region takes the first step its realization reaches. */
const SCALE = [
  { label: 'On Target', min: 85, color: '#3fb68b' },
  { label: 'On Track', min: 75, color: '#a3d16a' },
  { label: 'Watch', min: 68, color: '#ffcf6b' },
  { label: 'At Risk', min: 60, color: '#f08a4b' },
  { label: 'Conflict', min: 0, color: STATUS.critical },
]
const stepOf = (value: number) => SCALE.find((step) => value >= step.min) ?? SCALE[SCALE.length - 1]

const rowsOf = (ministry: Ministry): RadialRow[] => ministry.kpis.map(([label, value, target, pct]) => ({ label, value, target: `Target ${target}`, pct }))

const RANKED = [...MINISTRIES].sort((a, b) => realized(b) - realized(a))
const BEST = RANKED.slice(0, 3)
const WORST = RANKED.slice(-4).reverse()
const count = (label: string) => MINISTRIES.filter((ministry) => stepOf(realized(ministry)).label === label).length
const MINISTRY = Object.fromEntries(MINISTRIES.map((ministry) => [ministry.id, ministry])) as Record<string, Ministry>

/* —— Regional realization, for the map —— */

const REGIONAL: Record<MdgRegionId, number> = {
  analamanga: 84, vakinankaratra: 78, itasy: 74, bongolava: 66, 'haute-matsiatra': 70, 'amoron-i-mania': 72, vatovavy: 61, fitovinany: 58,
  'atsimo-atsinanana': 57, ihorombe: 63, atsinanana: 66, analanjirofo: 69, 'alaotra-mangoro': 75, boeny: 79, sofia: 71, betsiboka: 64,
  melaky: 56, 'atsimo-andrefana': 62, androy: 54, anosy: 60, menabe: 67, diana: 81, sava: 77,
}

const REGION_AREAS = (Object.keys(REGIONAL) as MdgRegionId[]).flatMap((id) =>
  shapeAreas(REGION[id], {
    color: stepOf(REGIONAL[id]).color,
    opacity: 0.55,
    outlineWidth: 1,
    group: 'regions',
    tip: { title: REGION[id].name, rows: [['KPI realization', `${REGIONAL[id]}%`], ['Status', stepOf(REGIONAL[id]).label]] },
  }),
)

const LAYER: MapDataLayer = {
  group: 'regions',
  title: 'KPI realization by region',
  mark: 'area',
  color: { items: SCALE.map((step) => ({ label: step.label, color: step.color, count: `${(Object.values(REGIONAL) as number[]).filter((value) => stepOf(value) === step).length}` })) },
}

const CAMERA: EstateCamera = { ...ISLAND_CAMERA, center: [48.4, -19.3], pitch: 20 }
const SCENE = scene({ areas: REGION_AREAS })

/* —— The page —— */

const listOf = (items: Ministry[]) => items.map((ministry) => `${ministry.short} ${realized(ministry)}%`).join(', ')

/** The radar's shading, conflict to on target. */
const RAMP: [number, string][] = [
  [50, '#d4615f'],
  [66, '#cf7b3c'],
  [80, '#93b65a'],
  [90, '#4fc8a4'],
]

/* The Grid layout: the summary and this year's figures down the left, the radar over the rest. */
const DASHBOARD_CARDS: EstateCard[] = toned([
    {
      id: 'summary',
      kind: 'summary',
      title: 'Llumen Summary',
      area: '1 / 1 / 3 / 3',
      parts: [
        'Government-wide, ministries have realized ',
        { em: [`${AVERAGE}% of their KPI targets`] },
        ` this year. ${count('On Target')} are on target, led by ${listOf(BEST)}. `,
        { em: [`${count('Conflict') + count('At Risk')} are at risk or in conflict`] },
        `, furthest behind ${listOf(WORST)}. Water (${realized(MINISTRY.water)}%), Energy (${realized(MINISTRY.energy)}%) and Agriculture (${realized(MINISTRY.agriculture)}%) are at risk on the KPIs this briefing covers: water point repairs, outage hours and rice prices.`,
      ],
    },
    {
      id: 'kpis',
      kind: 'kpis',
      title: 'This year',
      area: '3 / 1 / 4 / 3',
      tiles: [
        { label: 'Realized', value: `${AVERAGE}%`, note: `average of ${MINISTRIES.length}` },
        { label: 'On target', value: `${count('On Target')}`, note: '85% or more' },
        { label: 'In conflict', value: `${count('Conflict')}`, note: 'under 60%' },
      ],
    },
    {
      id: 'rose',
      kind: 'radial',
      title: 'Govt. Wide KPI Realization',
      area: '1 / 3 / -1 / -1',
      centre: { value: `${AVERAGE}%`, label: 'Avg' },
      ramp: { title: 'KPI Realization Index', high: 'On Target', low: 'Conflict', stops: RAMP },
      items: RANKED.map((ministry) => ({ id: ministry.id, label: ministry.label, short: ministry.short, value: realized(ministry), rows: rowsOf(ministry) })),
    },
  ])

const LAGGING_CARDS: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Llumen Summary',
    parts: [
      'Four regions in the south and west sit below 60%: ',
      { em: ['Androy, Melaky, Atsimo-Atsinanana and Fitovinany'] },
      '. Their gap comes from the same ministries that lag nationally: water repairs, roads after the cyclone season and rural electricity.',
    ],
  },
  {
    id: 'regions',
    kind: 'hbars',
    title: 'KPI realization by region',
    height: 3,
    bars: (Object.keys(REGIONAL) as MdgRegionId[])
      .sort((a, b) => REGIONAL[a] - REGIONAL[b])
      .slice(0, 10)
      .map((id) => ({ label: REGION[id].name, value: REGIONAL[id], display: `${REGIONAL[id]}%`, color: stepOf(REGIONAL[id]).color })),
  },
  {
    id: 'lagging',
    kind: 'table',
    title: 'Furthest from target',
    height: 2,
    columns: ['Ministry', 'Realized', 'Weakest KPI'],
    dotColumn: 0,
    rows: [...MINISTRIES].sort((a, b) => realized(a) - realized(b)).slice(0, 8).map((ministry) => {
      const weakest = [...ministry.kpis].sort((a, b) => a[3] - b[3])[0]
      return { cells: [ministry.short, `${realized(ministry)}%`, weakest[0]], color: stepOf(realized(ministry)).color }
    }),
  },
])

export const MINISTRIES_STORY: EstateStory = {
  id: 'mdg-ministries',
  title: 'Ministry performance',
  description: `KPI realization across all ${MINISTRIES.length} ministries, from on target to conflict, with each ministry's KPIs and how the regions compare.`,
  place: 'mdg-ministries',
  pages: [
    {
      id: 'mdg-ministries-dashboard',
      title: 'Government-Wide KPI Realization',
      finding: `Ministries have realized ${AVERAGE}% of their KPI targets this year. ${count('On Target')} are on target; ${WORST.map((ministry) => ministry.short).join(', ')} are furthest behind. Choose a point to see a ministry's KPIs.`,
      camera: CAMERA,
      scene: scene({}),
      cards: DASHBOARD_CARDS,
      layout: 'grid',
      filters: ['All ministries', '2026 to date'],
      layers: [],
    },
    {
      id: 'mdg-ministries-regions',
      title: 'Where Realization Lags',
      finding: 'Realization is lowest in the south and west, where water, roads and power KPIs fall furthest short.',
      camera: CAMERA,
      scene: SCENE,
      cards: LAGGING_CARDS,
      filters: ['All ministries', 'By region'],
      layers: [LAYER],
    },
  ],
}

export const MINISTRIES_PLACE: EstatePlace = { id: 'mdg-ministries', camera: CAMERA, scene: SCENE }

/** The south and west, where realization lags, picked out over the rest of the island. */
const LAGGING: MdgRegionId[] = ['androy', 'melaky', 'atsimo-atsinanana', 'fitovinany', 'anosy']
const laggingScene = scene({
  areas: (Object.keys(REGIONAL) as MdgRegionId[]).flatMap((id) =>
    shapeAreas(REGION[id], {
      color: LAGGING.includes(id) ? stepOf(REGIONAL[id]).color : 'rgba(236, 240, 255, 0.8)',
      opacity: LAGGING.includes(id) ? 0.6 : 0.04,
      outlineWidth: 1,
      group: 'regions',
      tip: { title: REGION[id].name, rows: [['KPI realization', `${REGIONAL[id]}%`]] },
    }),
  ),
})
const SOUTH_CAMERA: EstateCamera = { center: [46.6, -23.1], zoom: 6.1, pitch: 30, bearing: 0 }

export const MINISTRIES_ASK_VIEWS: Record<`mdg-${string}`, EstateAskView> = {
  'mdg-ministries': { camera: CAMERA, scene: SCENE, layers: [LAYER] },
  'mdg-ministries-immediate': { camera: CAMERA, scene: SCENE, layers: [LAYER] },
  'mdg-ministries-intermediate': { camera: SOUTH_CAMERA, scene: laggingScene, layers: [LAYER] },
  'mdg-ministries-long': { camera: SOUTH_CAMERA, scene: laggingScene, layers: [LAYER] },
}

/** What the Briefing and Tell Me More quote. */
export const MINISTRIES_BRIEFING = {
  average: AVERAGE,
  count: MINISTRIES.length,
  onTarget: count('On Target'),
  conflict: count('Conflict'),
  best: BEST.map((ministry) => ({ label: ministry.short, value: realized(ministry) })),
  worst: WORST.map((ministry) => ({ label: ministry.short, value: realized(ministry) })),
  ranked: RANKED.map((ministry) => ({ label: ministry.short, value: realized(ministry), color: stepOf(realized(ministry)).color })),
  water: realized(MINISTRY.water),
  energy: realized(MINISTRY.energy),
  agriculture: realized(MINISTRY.agriculture),
}

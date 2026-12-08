/**
 * Ministry performance · the government-wide dashboard. A radar spoke per ministry, its point as far out as the
 * share of its KPI targets realized this year, shaded from on target to conflict; choosing a point lists its KPIs.
 * The map reads the same realization by region. Cabinet delivery then follows the quarter's commitments of four
 * ministries from ministry to minister to project, with what each initiative was allocated, released and spent,
 * down to the two health facilities waiting on Energy. Every figure is simulated.
 */
import type { LngLat } from '../realEstate/estateGeo'
import type { EstateLine, EstatePoint } from '../realEstate/estateMapLayers'
import type { RadialDetail, RadialRow } from '../realEstate/estateTypes'
import {
  PALETTE,
  STATUS,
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
import type { MdgRegionId } from './mdgGeo'
import { fmt, fundSlices, ISLAND_CAMERA, label, REGION, regionOutlines, RISK, scene, shapeAreas, toned } from './mdgShared'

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
  { id: 'energy', label: 'Energy and Hydrocarbons', short: 'Energy', kpis: [['Outage hours per household', '17.9 h', '12 h', 67], ['New connections', '61,400', '90,000', 68], ['Solar mini-grids commissioned', '37', '50', 74]] },
  { id: 'water', label: 'Water, Sanitation and Hygiene', short: 'Water', kpis: [['Rural water points working', '71%', '90%', 79], ['Repairs within 7 days', '34%', '80%', 43], ['New water points opened', '148', '220', 67]] },
  { id: 'agriculture', label: 'Agriculture and Livestock', short: 'Agriculture', kpis: [['Canal sections in service', '6', '8', 75], ['Rice paddy output', '4.1 Mt', '4.6 Mt', 89], ['Regions with rice under Ar 2,800', '11', '18', 61]] },
  { id: 'fisheries', label: 'Fisheries and Blue Economy', short: 'Fisheries', kpis: [['Licensed vessels inspected', '72%', '90%', 80], ['Fish exports', '$148M', '$170M', 87], ['Marine areas patrolled', '58%', '75%', 77]] },
  { id: 'health', label: 'Public Health', short: 'Health', kpis: [['Rural health facilities open', '8', '12', 67], ['Children fully vaccinated', '62%', '85%', 73], ['Clinics stocked with essentials', '55%', '90%', 61]] },
  { id: 'education', label: 'National Education', short: 'Education', kpis: [['Classroom blocks cleared for use', '9', '10', 90], ['Primary completion', '68%', '75%', 91], ['Teachers paid on time', '85%', '95%', 89]] },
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

/* —— Each ministry's deep dive: the President's priority it answers for, and the projects that deliver it —— */

type Project = [name: string, completion: number]
const PRIORITY: Record<string, [priority: string, projects: Project[], note?: string]> = {
  defence: ['Secure the coastline and borders', [['Coastal radar network', 78], ['Northern patrol base', 64]]],
  interior: ['Budgets and services in every commune', [['Commune budget platform', 70], ['Civil registry digitization', 49]]],
  security: ['Faster police response in the cities', [['Emergency line 117, Antananarivo', 66], ['Station staffing plan', 58]]],
  gendarmerie: ['End cattle theft in the south', [['Southern cattle tracking', 44], ['Rural brigade housing', 61]]],
  justice: ['Cut pre-trial detention', [['Court case management system', 52], ['Mobile hearings in prisons', 47]]],
  foreign: ['Open new markets for Malagasy exports', [['Trade mission programme', 90], ['Online consular services', 86]]],
  finance: ['Raise revenue and pay suppliers on time', [['Tax e-filing for small firms', 88], ['Treasury payment system', 82]]],
  planning: ['Turn donor funds into projects faster', [['Project appraisal unit', 60], ['Investment tracking portal', 55]]],
  energy: [
    'Reliable electricity for homes and clinics',
    [['Rural electrification, 10 sites', 70], ['Health centre connections', 20]],
    'Two health centres in Sakaraha and Ankazoabo wait for a line crew before they can open.',
  ],
  water: ['Water points that keep working', [['Rapid repair teams, Androy', 34], ['New water points in the south', 67]]],
  agriculture: ['Lower the price of rice', [['Irrigation rehabilitation, 8 canals', 75], ['Seed and fertilizer support', 68]]],
  fisheries: ['Protect fish stocks and grow exports', [['Vessel monitoring system', 80], ['Cold chain at Mahajanga port', 72]]],
  health: [
    'Care within reach of every family',
    [['Rural health facilities, 12 centres', 67], ['Vaccination catch-up campaign', 73]],
    'Two inspected health centres in Sakaraha and Ankazoabo cannot open until Energy connects them.',
  ],
  education: ['Every child in a safe classroom', [['Classroom rehabilitation, 10 blocks', 90], ['Teacher payroll reform', 89]]],
  'higher-ed': ['Graduates ready for work', [['New campus, Toliara', 50], ['Research grant fund', 72]]],
  vocational: ['Skills for the jobs that exist', [['Training centre equipment', 68], ['Apprenticeship scheme', 74]]],
  'public-works': ['Roads open all year', [['RN7 rehabilitation', 69], ['Cyclone bridge repairs', 60]]],
  transport: ['Move goods faster through the ports', [['Toamasina port expansion', 52], ['Northern rail freight', 70]]],
  land: ['Secure land rights for families', [['Land certificate drive', 64], ['Urban master plans', 53]]],
  mines: ['Fair returns from mining', [['Permit audit programme', 63], ['Artisanal site registry', 62]]],
  trade: ['More made in Madagascar', [['Moramanga industrial zone', 77], ['Staple price checks', 68]]],
  environment: ['Restore the forests', [['National reforestation drive', 56], ['Fire brigades in protected areas', 73]]],
  tourism: ['Grow tourism beyond Nosy Be', [['Visitor facilities in national parks', 78], ['Tourism promotion abroad', 93]]],
  digital: ['Connect schools and public services', [['School connectivity', 77], ['Online government services', 84]]],
  solidarity: ['Support families after cyclones', [['Cash transfer payments', 86], ['Social registry', 82]]],
  labour: ['Jobs for young people', [['Civil service payroll audit', 80], ['Job placement centres', 54]]],
  youth: ['Places for young people to grow', [['Youth centres', 64], ['Sports facility upgrades', 48]]],
  culture: ['Public radio for the whole island', [['Radio transmitter upgrade', 87], ['Heritage restoration', 60]]],
  crafts: ['Grow craft exports', [['Artisan registry', 62], ['Export fair programme', 60]]],
  institutions: ['Pass the government’s bills on time', [['Legislative calendar', 61], ['Regional council briefings', 72]]],
}

/** Who holds each portfolio, by ministry id; the role stands in until a name is set. */
const MINISTER: Record<string, string> = {}

const statusOf = (value: number) => {
  const step = stepOf(value)
  return { label: step.label, color: step.color }
}

/** Six quarters ending at `pct`, climbing with a little noise that is the same on every load. */
function sparkOf(label: string, pct: number) {
  const seed = [...label].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 7)
  const climb = 2 + (seed % 4)
  return Array.from({ length: 6 }, (_, i) => Math.max(0, pct - (5 - i) * climb + (i === 5 ? 0 : ((seed >> i) % 5) - 2)))
}

/** The spark's six quarters, the current one to date. */
const SPARK_PERIODS: [string, string] = ['Q3 2025', 'Q4 2026']

/** A project's stages as shares of its completion: design to 10%, procurement to 30%, delivery to 95%, then handover. */
const STAGES: [label: string, from: number, to: number][] = [
  ['Design', 0, 10],
  ['Procurement', 10, 30],
  ['Delivery', 30, 95],
  ['Handover', 95, 100],
]

/** Design and procurement are behind most projects; delivery and handover land later the less is done. */
function stagesOf(completion: number) {
  const late = completion >= 75 ? 0 : completion >= 50 ? 1 : 2
  const dates = ['Mar 2025', completion >= 30 ? 'Oct 2025' : 'Feb 2027', ['Feb 2027', 'Jun 2027', 'Dec 2027'][late], ['May 2027', 'Sep 2027', 'Mar 2028'][late]]
  return STAGES.map(([label, from, to], index) => ({
    label,
    date: dates[index],
    progress: Math.max(0, Math.min(1, (completion - from) / (to - from))),
  }))
}

const STANDING: Record<string, string> = { 'On Target': 'on target', 'On Track': 'on track', Watch: 'worth watching', 'At Risk': 'at risk', Conflict: 'in conflict' }
const ACTION_DUE = ['Dec 17', 'Jan 15', 'Jan 30']

function detailOf(ministry: Ministry): RadialDetail {
  const [priority, projects, note] = PRIORITY[ministry.id]
  const value = realized(ministry)
  const owner = `Minister of ${ministry.label}`
  const ranked = [...ministry.kpis].sort((a, b) => b[3] - a[3])
  const shared = ministry.id === 'health' || ministry.id === 'energy'
  return {
    minister: { name: MINISTER[ministry.id] ?? owner, role: owner },
    summary: [
      `${ministry.label} has realized ${value}% of its KPI targets this year and is ${STANDING[stepOf(value).label]}.`,
      `${ranked[0][0]} is closest to target at ${ranked[0][3]}%; ${ranked[ranked.length - 1][0].toLowerCase()} is furthest behind at ${ranked[ranked.length - 1][3]}%.`,
      note,
    ]
      .filter(Boolean)
      .join(' '),
    priorities: [
      {
        title: priority,
        value,
        target: 85,
        kpis: ministry.kpis.map(([label, kpiValue, target, pct]) => ({
          label,
          value: kpiValue,
          target,
          status: statusOf(pct),
          spark: sparkOf(label, pct),
          periods: SPARK_PERIODS,
          scope: 'Nationwide',
        })),
        projects: projects.map(([name, completion], index) => ({
          name,
          completion,
          status: statusOf(completion),
          stages: stagesOf(completion),
          note: shared && index === (ministry.id === 'energy' ? 1 : 0) ? note : undefined,
        })),
      },
    ],
    actions: [
      ...(shared
        ? [{ title: 'Power the Sakaraha and Ankazoabo health centres', owner: 'Energy connects, Health opens', due: 'Dec 17', status: statusOf(0) }]
        : []),
      ...ministry.kpis
        .filter(([, , , pct]) => pct < 75)
        .map(([label, kpiValue, target, pct], index) => ({
          title: `${label}: from ${kpiValue} to ${target}`,
          owner,
          due: ACTION_DUE[index % ACTION_DUE.length],
          status: statusOf(pct),
        })),
      { title: 'Quarterly progress report to the Delivery Unit', owner, due: 'Jan 10', status: { label: 'Scheduled', color: 'rgba(236, 240, 255, 0.6)' } },
    ],
  }
}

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
        `, furthest behind ${listOf(WORST)}. Health (${realized(MINISTRY.health)}%) and Energy (${realized(MINISTRY.energy)}%) share the commitment that most needs a decision: two rural health facilities waiting for electricity.`,
      ],
    },
    {
      id: 'kpis',
      kind: 'kpis',
      title: 'Ministry KPIs, 2026 to date',
      area: '3 / 1 / 4 / 3',
      tiles: [
        { label: 'Realized', value: `${AVERAGE}%`, note: `average of ${MINISTRIES.length}` },
        { label: 'On target', value: `${count('On Target')}`, note: '85% or more' },
        { label: 'In conflict', value: `${count('Conflict')}`, note: 'under 60%' },
      ],
      mix: {
        title: `${MINISTRIES.length} ministries by standing`,
        parts: SCALE.map((step) => ({ label: step.label, value: count(step.label), color: step.color })),
      },
    },
    {
      id: 'rose',
      kind: 'radial',
      title: 'Govt. Wide KPI Realization',
      area: '1 / 3 / -1 / -1',
      centre: { value: `${AVERAGE}%`, label: 'Avg' },
      ramp: { title: 'KPI Realization Index', high: 'On Target', low: 'Conflict', stops: RAMP },
      items: RANKED.map((ministry) => ({
        id: ministry.id,
        label: ministry.label,
        short: ministry.short,
        value: realized(ministry),
        rows: rowsOf(ministry),
        detail: detailOf(ministry),
      })),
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

/* —— Cabinet delivery: this quarter's commitments, ministry to project —— */

type SiteStatus = 'delivered' | 'overdue' | 'blocked'
type Site = { name: string; at: LngLat; status: SiteStatus; note: string }
type Initiative = {
  id: string
  ministry: string
  minister: string
  name: string
  /** What a delivered target is, as the Delivery column reads it: "8 / 12 open". */
  output: string
  commitment: string
  evidence: string
  /** MGA billions. */
  allocated: number
  released: number
  spent: number
  cause: string
  action: string
  resolveBy: string
  sites: Site[]
}

const site = (name: string, lng: number, lat: number, status: SiteStatus = 'delivered', note = ''): Site => ({ name, at: [lng, lat], status, note })

const INITIATIVES: Initiative[] = [
  {
    id: 'education',
    ministry: 'Education',
    minister: 'Minister for Education',
    name: 'Classroom rehabilitation',
    output: 'cleared',
    commitment: '10 rehabilitated classroom blocks cleared for use this quarter',
    evidence: 'Handover certificate',
    allocated: 5.0,
    released: 4.5,
    spent: 4.2,
    cause: 'Final inspection is overdue',
    action: 'Confirm inspection and handover dates',
    resolveBy: 'Dec 11',
    sites: [
      site('Ambalavao', 46.93, -21.83),
      site('Morondava', 44.28, -20.28),
      site('Ambatondrazaka', 48.42, -17.83),
      site('Fenoarivo Atsinanana', 49.41, -17.38),
      site('Manakara', 48.02, -22.15),
      site('Ihosy', 46.12, -22.4),
      site('Maevatanana', 46.83, -16.95),
      site('Arivonimamo', 47.18, -19.02),
      site('Vatomandry', 48.98, -19.33),
      site('Ambositra', 47.24, -20.53, 'overdue', 'Final inspection overdue since Nov 30'),
    ],
  },
  {
    id: 'agriculture',
    ministry: 'Agriculture',
    minister: 'Minister for Agriculture',
    name: 'Irrigation rehabilitation',
    output: 'in service',
    commitment: '8 rehabilitated canal sections returned to service this quarter',
    evidence: 'Water release record',
    allocated: 8.0,
    released: 5.0,
    spent: 4.8,
    cause: 'Site access delays one canal section',
    action: 'Assign an owner and resolution date',
    resolveBy: 'Jan 15',
    sites: [
      site('Amparafaravola', 48.21, -17.59),
      site('Andilamena', 48.58, -17.02),
      site('Belo sur Tsiribihina', 44.55, -19.7),
      site('Ifanadiana', 47.63, -21.3),
      site('Ambohibary', 47.12, -19.62),
      site('Ambilobe', 49.05, -13.2),
      site('Marovoay, section 3', 46.65, -16.1, 'blocked', 'No access to the canal site; land dispute unresolved'),
      site('Mahabo, section 2', 44.67, -20.37, 'overdue', 'Gate works two weeks late'),
    ],
  },
  {
    id: 'energy',
    ministry: 'Energy',
    minister: 'Minister for Energy',
    name: 'Rural electrification',
    output: 'energized',
    commitment: '10 planned sites energized this quarter',
    evidence: 'Energization record',
    allocated: 10.0,
    released: 8.0,
    spent: 7.0,
    cause: 'Crew allocation blocks connections',
    action: 'Confirm the crew schedule for both facilities',
    resolveBy: 'Dec 17',
    sites: [
      site('Maintirano', 44.03, -18.07),
      site('Miandrivazo', 45.47, -19.52),
      site('Antsohihy', 47.98, -14.88),
      site('Vohemar', 50.0, -13.37),
      site('Ambanja', 48.45, -13.68),
      site('Farafangana', 47.83, -22.82),
      site('Tsiroanomandidy', 46.03, -18.77),
      site('Mandritsara', 48.83, -15.83, 'overdue', 'Substation works three weeks late'),
      site('Sakaraha health facility connection', 44.58, -22.93, 'blocked', 'No line crew scheduled'),
      site('Ankazoabo health facility connection', 44.57, -22.31, 'blocked', 'No line crew scheduled'),
    ],
  },
  {
    id: 'health',
    ministry: 'Health',
    minister: 'Minister for Health',
    name: 'Rural health facilities',
    output: 'open',
    commitment: '12 rural health facilities receiving patients this quarter',
    evidence: 'First patient register',
    allocated: 12.0,
    released: 10.0,
    spent: 9.6,
    cause: 'Two facilities await electricity',
    action: 'Agree opening dates with Energy',
    resolveBy: 'Dec 17',
    sites: [
      site('Miarinarivo health centre', 46.9, -18.96),
      site('Betafo health centre', 46.85, -19.83),
      site('Fandriana health centre', 47.38, -20.23),
      site('Ikalamavony health centre', 46.58, -21.15),
      site('Mampikony health centre', 47.63, -16.08),
      site('Andapa health centre', 49.65, -14.65),
      site('Vohipeno health centre', 47.85, -22.35),
      site('Mananara health centre', 49.77, -16.17),
      site('Betroka health centre', 46.1, -23.27, 'overdue', 'Awaiting inspection'),
      site('Tsihombe health centre', 45.48, -25.32, 'overdue', 'Awaiting inspection'),
      site('Sakaraha health centre', 44.53, -22.9, 'blocked', 'Staffed and inspected; waiting for electricity'),
      site('Ankazoabo health centre', 44.52, -22.28, 'blocked', 'Staffed and inspected; waiting for electricity'),
    ],
  },
]
const INITIATIVE = Object.fromEntries(INITIATIVES.map((item) => [item.id, item])) as Record<string, Initiative>

const met = (item: Initiative) => item.sites.filter((s) => s.status === 'delivered').length
const due = (item: Initiative) => item.sites.length
const overdue = (item: Initiative) => due(item) - met(item)
const blocked = (item: Initiative) => (item.sites.some((s) => s.status === 'blocked') ? 1 : 0)
const share = (item: Initiative) => Math.round((met(item) / due(item)) * 100)
const sum = (value: (item: Initiative) => number) => INITIATIVES.reduce((total, item) => total + value(item), 0)
const TOTAL = { met: sum(met), due: sum(due), overdue: sum(overdue), blocked: sum(blocked) }
const TOTAL_SHARE = Math.round((TOTAL.met / TOTAL.due) * 100)
const bn = (value: number) => `${fmt(value, 1)}`
const pctOf = (part: number, whole: number) => Math.round((part / whole) * 100)

const SITE_COLOR: Record<SiteStatus, string> = { delivered: RISK.done, overdue: RISK.watch, blocked: RISK.high }
const SITE_LABEL: Record<SiteStatus, string> = { delivered: 'Delivered, verified', overdue: 'Overdue, in progress', blocked: 'Overdue, blocked' }
const shareColor = (value: number) => stepOf(value).color

function sitePoint(item: Initiative, s: Site, dim: boolean): EstatePoint {
  return {
    id: `site-${item.id}-${s.name}`,
    at: s.at,
    color: dim ? 'rgba(236, 240, 255, 0.28)' : SITE_COLOR[s.status],
    radius: s.status === 'blocked' ? 10 : s.status === 'overdue' ? 8 : 6,
    group: 'sites',
    tip: {
      title: s.name,
      actions: true,
      rows: [
        ['Initiative', `${item.name} · ${item.ministry}`],
        ['Status', SITE_LABEL[s.status]],
        [s.status === 'delivered' ? 'Proof' : 'Reason', s.status === 'delivered' ? `${item.evidence}, verified` : s.note],
      ],
    },
  }
}

const SITES_LAYER: MapDataLayer = {
  group: 'sites',
  title: 'Projects due this quarter',
  mark: 'point',
  color: {
    items: (Object.keys(SITE_LABEL) as SiteStatus[]).map((status) => ({
      label: SITE_LABEL[status],
      color: SITE_COLOR[status],
      count: `${INITIATIVES.flatMap((item) => item.sites).filter((s) => s.status === status).length}`,
    })),
  },
}

const SAKARAHA = INITIATIVE.health.sites.find((s) => s.name === 'Sakaraha health centre')!
const ANKAZOABO = INITIATIVE.health.sites.find((s) => s.name === 'Ankazoabo health centre')!

/** Every project due this quarter; `focus` keeps one initiative lit and sets the rest back. */
const cabinetScene = (focus?: string[]) =>
  scene({
    areas: regionOutlines(),
    points: INITIATIVES.flatMap((item) => item.sites.map((s) => sitePoint(item, s, !!focus && !focus.includes(item.id)))),
    labels:
      !focus || focus.includes('health')
        ? [label('blocked-health', [44.53, -22.6], 'Sakaraha and Ankazoabo', 'Inspected, awaiting electricity', RISK.high)]
        : [],
  })

const CABINET_CAMERA: EstateCamera = { ...ISLAND_CAMERA, pitch: 20 }
const CABINET_SCENE = cabinetScene()
const CABINET_FILTERS = ['Quarterly review', 'Q4 2026', 'Illustrative']

const ministryRows = () =>
  INITIATIVES.map((item) => ({
    cells: [item.ministry, `${met(item)} of ${due(item)}`, `${overdue(item)}`, blocked(item) ? 'Yes' : 'No'],
    color: shareColor(share(item)),
  }))

const allMinistriesCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Llumen Summary',
    parts: [
      'Four ministries have met ',
      { em: [`${TOTAL.met} of the ${TOTAL.due} targets due this quarter, ${TOTAL_SHARE}%`] },
      '. Health and Energy share ',
      { em: ['one decision that needs you'] },
      ': two health centres are built, staffed and inspected, but are still waiting for electricity.',
    ],
  },
  {
    id: 'kpis',
    kind: 'kpis',
    title: 'This quarter',
    span: 'full',
    tiles: [
      { label: 'Targets met', value: `${TOTAL_SHARE}%`, note: `${TOTAL.met} of ${TOTAL.due} due` },
      { label: 'Projects overdue', value: `${TOTAL.overdue}`, note: 'across 4 ministries' },
      { label: 'Stuck initiatives', value: `${TOTAL.blocked}`, note: 'one needs your decision' },
    ],
  },
  {
    id: 'ministries',
    kind: 'table',
    title: 'Ministries’ performance',
    span: 'full',
    columns: ['Ministry', 'Targets met', 'Overdue', 'Stuck'],
    dotColumn: 0,
    rows: ministryRows(),
  },
  {
    id: 'decision',
    kind: 'note',
    title: 'Your decision, by Dec 17',
    text: 'How to power the Sakaraha and Ankazoabo health centres. The Delivery Unit recommends moving the Toliara line crew: both open in January, paid from funds Energy already holds.',
  },
])

function ministryCards(item: Initiative): EstateCard[] {
  const outstanding = item.sites.filter((s) => s.status !== 'delivered')
  return toned([
    {
      id: 'summary',
      kind: 'summary',
      title: 'Llumen Summary',
      parts: [
        `${item.ministry} has met `,
        { em: [`${met(item)} of ${due(item)} targets, ${share(item)}%`] },
        `. ${item.cause}. `,
        { em: [item.action] },
        ` by ${item.resolveBy}.`,
      ],
    },
    {
      id: 'kpis',
      kind: 'kpis',
      title: item.name,
      span: 'full',
      tiles: [
        { label: 'Targets met', value: `${met(item)} / ${due(item)}`, note: `${share(item)}%` },
        { label: 'Overdue', value: `${overdue(item)}`, note: 'projects' },
        { label: 'Spent', value: `Ar ${bn(item.spent)}B`, note: `of ${bn(item.released)}B released` },
      ],
    },
    {
      id: 'outstanding',
      kind: 'table',
      title: 'Still to deliver',
      span: 'full',
      columns: ['Project', 'Status', 'Reason'],
      dotColumn: 0,
      rows: outstanding.map((s) => ({ cells: [s.name, SITE_LABEL[s.status], s.note], color: SITE_COLOR[s.status] })),
    },
    {
      id: 'commitment',
      kind: 'specs',
      title: 'Mission-letter commitment',
      span: 'full',
      items: [
        ['Commitment', item.commitment],
        ['Accountable', item.minister],
        ['Proof of delivery', item.evidence],
        ['Next step', `${item.action}, by ${item.resolveBy}`],
      ],
    },
  ])
}

const MINISTRY_PICKER: EstatePicker = {
  id: 'ministry',
  icon: 'place',
  lead: true,
  options: [{ id: 'all', label: 'All ministries' }, ...INITIATIVES.map((item) => ({ id: item.id, label: item.ministry }))],
}

const ministryViews = new Map<string, EstatePageView>()
function ministryView(picks: Readonly<Record<string, string>>): EstatePageView {
  const item = INITIATIVE[picks.ministry ?? 'all']
  const key = item?.id ?? 'all'
  let view = ministryViews.get(key)
  if (!view) {
    view = item
      ? { camera: CABINET_CAMERA, scene: cabinetScene([item.id]), cards: ministryCards(item), layers: [SITES_LAYER] }
      : { camera: CABINET_CAMERA, scene: CABINET_SCENE, cards: allMinistriesCards, layers: [SITES_LAYER] }
    ministryViews.set(key, view)
  }
  return view
}

const ministersCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'Llumen Summary',
    parts: [
      'The Ministers for Health and Energy ',
      { em: ['must act together'] },
      ': Energy schedules a line crew for each health centre and Health sets the opening dates. The Delivery Unit reports back to you on Dec 17.',
    ],
  },
  {
    id: 'ministers',
    kind: 'progress',
    title: 'Commitments delivered',
    span: 'full',
    rows: [...INITIATIVES].reverse().map((item) => ({
      label: item.minister,
      value: `${met(item)} of ${due(item)}`,
      target: `${overdue(item)} overdue`,
      pct: share(item),
      color: shareColor(share(item)),
    })),
  },
  {
    id: 'actions',
    kind: 'specs',
    title: 'Agreed next steps',
    span: 'full',
    items: [...INITIATIVES].reverse().map((item): [string, string] => [`${item.ministry}, by ${item.resolveBy}`, item.action]),
  },
  {
    id: 'register',
    kind: 'specs',
    title: 'Awaiting your decision',
    span: 'full',
    items: [
      ['Decision', 'Power the Sakaraha and Ankazoabo health centres'],
      ['Who acts', 'Energy connects, Health opens'],
      ['Raised by', 'Delivery Unit, Nov 28'],
      ['Decide by', 'Dec 17'],
    ],
  },
])

const healthSpend = pctOf(INITIATIVE.health.spent, INITIATIVE.health.allocated)
const irrigationSpend = pctOf(INITIATIVE.agriculture.spent, INITIATIVE.agriculture.released)

const initiativeCards: EstateCard[] = toned([
  {
    id: 'summary',
    kind: 'summary',
    title: 'What needs attention',
    parts: [
      'Health has ',
      { em: [`spent ${healthSpend}% of its budget but opened ${share(INITIATIVE.health)}% of its health centres`] },
      ': ask why the money is ahead of the results. Irrigation has ',
      { em: [`spent ${irrigationSpend}% of the funds released`] },
      ': the next release should match what is left to build.',
    ],
  },
  {
    id: 'delivery',
    kind: 'table',
    title: 'Money and results, Ar billions',
    span: 'full',
    columns: ['Initiative', 'Delivered', 'Allocated', 'Released', 'Spent'],
    dotColumn: 0,
    rows: INITIATIVES.map((item) => ({
      cells: [`${item.name} · ${item.ministry}`, `${met(item)} of ${due(item)} ${item.output}`, bn(item.allocated), bn(item.released), bn(item.spent)],
      color: shareColor(share(item)),
    })),
  },
  {
    id: 'funds',
    kind: 'donut',
    title: 'Funds across the four initiatives',
    span: 'full',
    total: `Ar ${fmt(sum((item) => item.allocated), 0)}B`,
    totalLabel: 'allocated',
    slices: fundSlices({ allocated: sum((item) => item.allocated), released: sum((item) => item.released), spent: sum((item) => item.spent) }),
  },
  { id: 'health', kind: 'cell', title: 'Health spending', value: `${healthSpend}%`, note: `of its budget spent, with ${share(INITIATIVE.health)}% of health centres open`, status: 'critical' },
  { id: 'irrigation', kind: 'cell', title: 'Irrigation spending', value: `${irrigationSpend}%`, note: `of released funds spent, Ar ${bn(INITIATIVE.agriculture.spent)}B of ${bn(INITIATIVE.agriculture.released)}B`, status: 'moderate' },
])

/* —— The blocked project: two inspected facilities without power —— */

const CREW_BASE: LngLat = [43.67, -23.35]
const BLOCKED_CAMERA: EstateCamera = { center: [44.35, -22.65], zoom: 7.6, pitch: 40, bearing: 0 }

const OPTIONS = [
  {
    id: 'crew',
    label: 'Reassign the Toliara line crew to both connections',
    detail: 'Recommended. Both open in January, Ar 0.4B',
    open: 'Jan 19 · Jan 26',
    connect: 'Jan 12 · Jan 19',
    funding: 'Ar 0.4B, within Energy’s released funds',
    tradeoff: 'Mandritsara’s substation works slip one more week.',
  },
  {
    id: 'solar',
    label: 'Open on interim solar kits, connect to the grid later',
    detail: 'Both open Jan 5, needs Ar 0.6B from Finance',
    open: 'Jan 5 · Jan 5',
    connect: 'March, after the crew rotation',
    funding: 'Ar 0.6B, needs a release from Finance',
    tradeoff: 'Opens soonest, but cold-chain capacity is limited until the grid arrives.',
  },
  {
    id: 'wait',
    label: 'Wait for the next crew rotation',
    detail: 'Both open Mar 16, no extra cost',
    open: 'Mar 16 · Mar 16',
    connect: 'Mar 2',
    funding: 'None beyond the budget',
    tradeoff: 'About 9,400 people wait three more months for care nearby.',
  },
] as const

function blockedScenario(option: (typeof OPTIONS)[number]): EstateScenario {
  const facilities = [SAKARAHA, ANKAZOABO]
  const lines: EstateLine[] = facilities.map((s, index) => ({
    id: `connect-${index}`,
    path: [CREW_BASE, [(CREW_BASE[0] + s.at[0]) / 2 + 0.1, (CREW_BASE[1] + s.at[1]) / 2], s.at],
    color: option.id === 'crew' ? PALETTE.teal[2] : 'rgba(236, 240, 255, 0.5)',
    width: option.id === 'crew' ? 4 : 2,
    dashed: option.id !== 'crew',
    flow: option.id === 'crew',
    group: 'plan',
    tip: { title: `Grid connection, ${s.name}`, rows: [['Connected by', option.connect]] },
  }))
  const points: EstatePoint[] = [
    ...facilities.map((s) => ({
      id: s.name,
      at: s.at,
      color: option.id === 'wait' ? RISK.high : RISK.watch,
      radius: 11,
      group: 'sites',
      tip: { title: s.name, actions: true, rows: [['Status', 'Staffed and inspected'], ['Opens', option.id === 'crew' ? (s === SAKARAHA ? 'Jan 19' : 'Jan 26') : option.open.split(' · ')[0]], ['Power', option.id === 'solar' ? 'Interim solar kit' : 'Grid']] as [string, string][] },
    })),
    { id: 'crew-base', at: CREW_BASE, color: PALETTE.blue[3], radius: 8, group: 'plan', tip: { title: 'Energy line crew, Toliara', rows: [['Crews', '2, both on Mandritsara until Jan'], ['Distance', '190 km to Sakaraha']] } },
  ]
  return {
    id: option.id,
    scene: scene({
      areas: regionOutlines(),
      lines,
      points,
      labels: facilities.map((s, index) => label(`facility-${index}`, s.at, s.name, `Opens ${option.open.split(' · ')[index]}`, option.id === 'wait' ? RISK.high : RISK.watch)),
    }),
    layers: [
      { group: 'sites', title: 'Blocked facilities', mark: 'point', color: { items: [{ label: 'Staffed and inspected, no power', color: option.id === 'wait' ? RISK.high : RISK.watch, count: '2' }] } },
      { group: 'plan', title: 'Connection plan', mark: 'line', color: { items: [{ label: 'Line crew route', color: PALETTE.teal[2] }, { label: 'Crew base', color: PALETTE.blue[3] }] } },
    ],
    cards: toned([
      {
        id: 'summary',
        kind: 'summary',
        title: 'Your decision',
        parts: [
          'Both health centres are ',
          { em: ['staffed and inspected, but have no power'] },
          '. Choose how to connect them; the Delivery Unit will confirm the connections and the first patients at follow-up. ',
          option.tradeoff,
        ],
      },
      { id: 'options', kind: 'scenario', title: 'How to unblock the facilities', span: 'full', options: OPTIONS.map(({ id, label, detail }) => ({ id, label, detail })) },
      { id: 'open', kind: 'cell', title: 'Both open by', value: option.open.split(' · ')[1], note: `Sakaraha first, ${option.open.split(' · ')[0]}`, status: option.id === 'wait' ? 'critical' : 'good' },
      { id: 'funding', kind: 'cell', title: 'Funding', value: option.id === 'wait' ? 'Ar 0' : option.id === 'crew' ? 'Ar 0.4B' : 'Ar 0.6B', note: option.funding, status: option.id === 'solar' ? 'moderate' : 'good' },
      {
        id: 'trace',
        kind: 'progress',
        title: 'From promise to patients',
        span: 'full',
        rows: [
          { label: 'National priority', value: 'Access to care', target: 'done', pct: 100, color: RISK.done },
          { label: 'Health commitment', value: `${met(INITIATIVE.health)} of ${due(INITIATIVE.health)}`, target: 'health centres open', pct: share(INITIATIVE.health), color: RISK.watch },
          { label: 'Both centres', value: 'Built, staffed, inspected', target: 'Nov 24', pct: 100, color: RISK.done },
          { label: 'Waiting on', value: 'Electricity', target: option.connect, pct: option.id === 'crew' ? 40 : 10, color: RISK.high },
          { label: 'Proof of delivery', value: 'First patients', target: 'not yet', pct: 0 },
        ],
      },
      {
        id: 'register',
        kind: 'specs',
        title: 'Decision record',
        span: 'full',
        items: [
          ['Connects', 'Minister for Energy'],
          ['Opens', 'Minister for Health'],
          ['Reports back', 'Delivery Unit'],
          ['Next review', 'Dec 17, then at first patient visit'],
        ],
      },
    ]),
  }
}

const BLOCKED = OPTIONS.map(blockedScenario)
const firstMinistryView = ministryView({})

const CABINET_PAGES: EstateStory['pages'][number][] = [
  {
    id: 'mdg-cabinet-ministries',
    title: 'Ministries’ Performance',
    finding: `Four ministries met ${TOTAL.met} of ${TOTAL.due} targets due this quarter, ${TOTAL_SHARE}%. Health and Energy share one unresolved decision about two health facilities. Pick a ministry to open its commitments.`,
    ...firstMinistryView,
    filters: CABINET_FILTERS,
    pickers: [MINISTRY_PICKER],
    view: ministryView,
  },
  {
    id: 'mdg-cabinet-ministers',
    title: 'Ministers’ Performance',
    finding: 'How each minister is delivering on their commitments, and the next step each has agreed to.',
    camera: CABINET_CAMERA,
    scene: cabinetScene(['health', 'energy']),
    cards: ministersCards,
    filters: CABINET_FILTERS,
    layers: [SITES_LAYER],
  },
  {
    id: 'mdg-cabinet-initiatives',
    title: 'Initiatives & Projects',
    finding: `Delivery against what each initiative was allocated, released and spent. Health has spent ${healthSpend}% of its allocation and opened ${share(INITIATIVE.health)}% of facilities.`,
    camera: CABINET_CAMERA,
    scene: CABINET_SCENE,
    cards: initiativeCards,
    filters: CABINET_FILTERS,
    layers: [SITES_LAYER],
  },
  {
    id: 'mdg-cabinet-blocked',
    title: 'The Blocked Facilities',
    finding: 'The Sakaraha and Ankazoabo health centres are staffed and inspected but have no power. Compare the three ways to connect them.',
    camera: BLOCKED_CAMERA,
    scene: BLOCKED[0].scene,
    cards: BLOCKED[0].cards,
    filters: ['Atsimo-Andrefana', 'Decision by Dec 17'],
    layers: BLOCKED[0].layers ?? [],
    scenarios: BLOCKED,
  },
]

export const MINISTRIES_STORY: EstateStory = {
  id: 'mdg-ministries',
  title: 'Cabinet delivery',
  description: `Which national commitments need presidential intervention: KPI realization across all ${MINISTRIES.length} ministries, then this quarter's commitments traced from ministry to minister to project, with funds allocated, released and spent, and the blocked decisions.`,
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
    ...CABINET_PAGES,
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
  'mdg-ministries': { camera: CABINET_CAMERA, scene: CABINET_SCENE, layers: [SITES_LAYER] },
  'mdg-ministries-immediate': { camera: BLOCKED_CAMERA, scene: BLOCKED[0].scene, layers: BLOCKED[0].layers ?? [] },
  'mdg-ministries-intermediate': { camera: CABINET_CAMERA, scene: cabinetScene(['health', 'agriculture']), layers: [SITES_LAYER] },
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
  health: realized(MINISTRY.health),
  energy: realized(MINISTRY.energy),
  cabinet: {
    met: TOTAL.met,
    due: TOTAL.due,
    share: TOTAL_SHARE,
    overdue: TOTAL.overdue,
    blocked: TOTAL.blocked,
    ministries: INITIATIVES.map((item) => ({ label: item.ministry, met: met(item), due: due(item), share: share(item), color: shareColor(share(item)) })),
    healthOverdue: overdue(INITIATIVE.health),
    energyOverdue: overdue(INITIATIVE.energy),
    healthSpend,
    healthShare: share(INITIATIVE.health),
    irrigationSpend,
  },
}

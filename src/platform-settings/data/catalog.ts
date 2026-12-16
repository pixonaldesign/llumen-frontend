import { DAY, HOUR, NOW } from './time'

/* Filters */
export const FILTER_TYPES: Record<string, readonly { type: string; detail: string }[]> = {
  Categorical: [
    { type: 'Dropdown', detail: 'One choice from a list' },
    { type: 'Multi-select', detail: 'Several choices, shown as chips' },
  ],
  'Time Horizon': [
    { type: 'Range', detail: 'A slider over a date range' },
    { type: 'Dropdown', detail: 'Ready-made date ranges' },
    { type: 'Multi-select', detail: 'Several date ranges at once' },
    { type: 'Calendar', detail: 'Gregorian or Hijri dates' },
  ],
  Seasonal: [{ type: 'Season picker', detail: 'Recurring events, with their dates' }],
  Location: [{ type: 'Hierarchical', detail: 'A tree from country to district' }],
  Text: [
    { type: 'Text input', detail: 'Matches what is typed' },
    { type: 'Autocomplete', detail: 'Suggestions from a source' },
  ],
}

export const FILTER_SCOPES = ['Global', 'Workspace', 'Private'] as const

export type Filter = {
  id: string
  name: string
  description: string
  category: string
  type: string
  scope: (typeof FILTER_SCOPES)[number]
  source: string
  fallback: string
  updated: number
}

const FILTER_ROWS: [string, string, string, string, Filter['scope']][] = [
  ['Reporting period', 'Ready-made ranges for every dashboard', 'Time Horizon', 'Dropdown', 'Global'],
  ['Date range', 'Any span of days', 'Time Horizon', 'Range', 'Global'],
  ['Hijri calendar', 'Dates in the Islamic calendar', 'Time Horizon', 'Calendar', 'Global'],
  ['Compare periods', 'Two or more periods side by side', 'Time Horizon', 'Multi-select', 'Workspace'],
  ['Emirate and district', 'Country down to community', 'Location', 'Hierarchical', 'Global'],
  ['Monitoring station', 'Air quality stations by name', 'Categorical', 'Dropdown', 'Workspace'],
  ['Pollutant', 'PM2.5, PM10, NO₂, O₃ and SO₂', 'Categorical', 'Multi-select', 'Workspace'],
  ['Road class', 'Motorway to local street', 'Categorical', 'Dropdown', 'Workspace'],
  ['Bus route', 'Routes in the current timetable', 'Text', 'Autocomplete', 'Workspace'],
  ['Incident severity', 'Minor, major and critical', 'Categorical', 'Multi-select', 'Global'],
  ['Season', 'Ramadan, school holidays and summer', 'Seasonal', 'Season picker', 'Global'],
  ['Public events', 'Events that close roads', 'Seasonal', 'Season picker', 'Workspace'],
  ['Well ID', 'Groundwater wells by number', 'Text', 'Text input', 'Workspace'],
  ['Request type', 'Service request categories', 'Categorical', 'Dropdown', 'Workspace'],
  ['Department', 'Owning department', 'Categorical', 'Dropdown', 'Global'],
  ['Property type', 'Villa, apartment, office or land', 'Categorical', 'Multi-select', 'Workspace'],
  ['Transaction month', 'Month the sale was registered', 'Time Horizon', 'Dropdown', 'Workspace'],
  ['Power plant', 'Generating stations', 'Categorical', 'Dropdown', 'Workspace'],
  ['Meter number', 'Energy meters', 'Text', 'Autocomplete', 'Private'],
  ['Species group', 'Birds, fish, mammals and plants', 'Categorical', 'Multi-select', 'Workspace'],
  ['Survey site', 'Where a survey took place', 'Location', 'Hierarchical', 'Workspace'],
  ['Policy status', 'Draft, issued or in force', 'Categorical', 'Dropdown', 'Global'],
  ['Free text', 'Search in descriptions', 'Text', 'Text input', 'Global'],
  ['Fiscal quarter', 'Quarters of the fiscal year', 'Time Horizon', 'Dropdown', 'Global'],
  ['Peak hours', 'Morning and evening peaks', 'Categorical', 'Dropdown', 'Workspace'],
  ['My watchlist', 'Stations I follow', 'Categorical', 'Multi-select', 'Private'],
  ['Contractor', 'Companies with open works', 'Text', 'Autocomplete', 'Private'],
  ['Inspection date', 'When a site was last inspected', 'Time Horizon', 'Calendar', 'Workspace'],
]

export const FILTERS: Filter[] = FILTER_ROWS.map(([name, description, category, type, scope], index) => ({
  id: `filter-${index}`,
  name,
  description,
  category,
  type,
  scope,
  source: category === 'Text' && type === 'Text input' ? '' : 'Aimsun',
  fallback: 'None',
  updated: NOW - (index * 31 + 3) * HOUR,
}))

/* Events */
export const RECURRENCES = ['Gregorian', 'Hijri', 'Relative', 'Custom'] as const
export type Recurrence = (typeof RECURRENCES)[number]

export type EventInstance = { id: string; start: string; end: string; notes: string }

export type SeasonalEvent = {
  id: string
  name: string
  nameArabic: string
  description: string
  timezone: string
  active: boolean
  type: Recurrence
  month: number
  day: number
  /** Hijri events run from `day` to this day; the others last `days`. */
  endDay: number
  days: number
  week: number
  weekday: number
  instances: EventInstance[]
}

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const HIJRI_MONTHS = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah']
export const WEEKS = ['1st', '2nd', '3rd', '4th', 'Last']
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const NEW_EVENT: Omit<SeasonalEvent, 'id'> = {
  name: '',
  nameArabic: '',
  description: '',
  timezone: 'UTC',
  active: true,
  type: 'Gregorian',
  month: 0,
  day: 1,
  endDay: 1,
  days: 1,
  week: 0,
  weekday: 0,
  instances: [],
}

const event = (id: string, name: string, nameArabic: string, rest: Partial<SeasonalEvent>): SeasonalEvent => ({ ...NEW_EVENT, id, name, nameArabic, ...rest })

export const EVENTS: SeasonalEvent[] = [
  event('ramadan', 'Ramadan', 'رمضان', { type: 'Hijri', month: 8, day: 1, endDay: 29, description: 'The month of fasting. Working hours change.' }),
  event('eid-fitr', 'Eid al-Fitr', 'عيد الفطر', { type: 'Hijri', month: 9, day: 1, endDay: 3 }),
  event('arafah', 'Day of Arafah', 'يوم عرفة', { type: 'Hijri', month: 11, day: 9, endDay: 9 }),
  event('eid-adha', 'Eid al-Adha', 'عيد الأضحى', { type: 'Hijri', month: 11, day: 10, endDay: 13 }),
  event('islamic-new-year', 'Islamic New Year', 'رأس السنة الهجرية', { type: 'Hijri', month: 0, day: 1, endDay: 1 }),
  event('new-year', "New Year's Day", 'رأس السنة الميلادية', { month: 0, day: 1 }),
  event('national-day', 'National Day', 'اليوم الوطني', { month: 11, day: 2, days: 2 }),
  event('labour-day', 'Labour Day', 'عيد العمال', { month: 4, day: 1, active: false }),
  event('summer', 'Summer heat season', 'موسم الصيف', { month: 5, day: 15, days: 92, description: 'Midday outdoor work is restricted.' }),
  event('marathon', 'City Marathon', '', { type: 'Relative', month: 1, week: 1, weekday: 0, description: 'Closes the coast road until noon.' }),
  event('clean-air', 'Clean Air Week', '', { type: 'Relative', month: 8, week: 0, weekday: 1, days: 7 }),
  event('shopping', 'Shopping Festival', 'مهرجان التسوق', {
    type: 'Custom',
    instances: [{ id: 'shopping-1', start: '2026-12-05', end: '2027-01-11', notes: 'Announced dates' }],
  }),
  event('school-break', 'Winter school break', '', {
    type: 'Custom',
    instances: [{ id: 'break-1', start: '2026-12-14', end: '2027-01-03', notes: '' }],
  }),
]

/* AI models */
export const PROVIDERS = {
  anthropic: 'Anthropic',
  openai: 'OpenAI',
  google: 'Google AI',
  azure: 'Azure OpenAI',
  snowflake: 'Snowflake Cortex',
  custom: 'Custom Base URL',
} as const
export type Provider = keyof typeof PROVIDERS

/** What each provider's key unlocks in the demo. Custom endpoints name their own model. */
export const PROVIDER_MODELS: Partial<Record<Provider, readonly string[]>> = {
  anthropic: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'],
  openai: ['gpt-5.5', 'gpt-5.4', 'text-embedding-3-small', 'text-embedding-3-large'],
  google: ['gemini-3.1-pro', 'gemini-3.1-flash'],
  azure: ['gpt-5.5', 'gpt-5.4'],
  snowflake: ['claude-sonnet-5-5', 'snowflake-arctic-embed-l'],
}

export const MODEL_TYPES = ['Text Generation', 'Embedding', 'Rerank'] as const
export type ModelType = (typeof MODEL_TYPES)[number]

export type AiModel = {
  id: string
  name: string
  provider: Provider
  model: string
  type: ModelType
  description: string
  baseUrl: string
  context: number
  inputPrice: string
  outputPrice: string
  updated: number
}

const model = (id: string, name: string, provider: Provider, modelId: string, type: ModelType, context: number, inputPrice: string, outputPrice: string, days: number): AiModel => ({
  id,
  name,
  provider,
  model: modelId,
  type,
  description: '',
  baseUrl: '',
  context,
  inputPrice,
  outputPrice,
  updated: NOW - days * DAY,
})

export const MODELS: AiModel[] = [
  model('sonnet', 'Claude Sonnet 5.5', 'anthropic', 'claude-sonnet-5-5', 'Text Generation', 200_000, '3', '15', 3),
  model('opus', 'Claude Opus 5.5', 'anthropic', 'claude-opus-5-5', 'Text Generation', 200_000, '5', '25', 3),
  model('haiku', 'Claude Haiku 5.5', 'anthropic', 'claude-haiku-5-5', 'Text Generation', 200_000, '1', '5', 9),
  model('gemini', 'Gemini 3.1 Flash', 'google', 'gemini-3.1-flash', 'Text Generation', 1_000_000, '', '', 14),
  model('gpt', 'GPT-5.5', 'openai', 'gpt-5.5', 'Text Generation', 400_000, '', '', 21),
  model('embed', 'OpenAI Text Embedding 3 Small', 'openai', 'text-embedding-3-small', 'Embedding', 0, '0.02', '', 40),
]

export type Agent = {
  id: string
  name: string
  description: string
  type: ModelType
  optional?: boolean
  model: string
  updated: number
}

export const AGENTS: Agent[] = [
  { id: 'fast', name: 'Agent Fast', type: 'Text Generation', model: 'haiku', updated: NOW - 2 * DAY, description: 'Light tasks that need a quick answer, such as describing a table that has no description.' },
  { id: 'high', name: 'Agent High', type: 'Text Generation', model: 'opus', updated: NOW - 2 * DAY, description: 'Complex planning and reasoning about how data fits together.' },
  { id: 'medium', name: 'Agent Medium', type: 'Text Generation', model: 'sonnet', updated: NOW - 5 * DAY, description: 'Chat, matching assets, writing and running queries, and building apps.' },
  { id: 'embedder', name: 'Embedder', type: 'Embedding', model: 'embed', updated: NOW - 40 * DAY, description: 'Finds the sources, assets and slides that fit a question.' },
  { id: 'reranker', name: 'Reranker', type: 'Rerank', optional: true, model: '', updated: NOW - 40 * DAY, description: 'Puts search results in order of fit. Left empty, Agent Fast does it.' },
]

/* Sources */
export const DATABASE_TYPES = ['PostgreSQL', 'MySQL', 'SQL Server', 'MongoDB', 'SQLite', 'Oracle Database', 'Snowflake', 'BigQuery', 'Redshift', 'Databricks', 'Apache Hive', 'Apache Impala'] as const

export const DEFAULT_PORTS: Partial<Record<(typeof DATABASE_TYPES)[number], number>> = {
  PostgreSQL: 5432,
  MySQL: 3306,
  'SQL Server': 1433,
  MongoDB: 27017,
  'Oracle Database': 1521,
  Redshift: 5439,
  'Apache Hive': 10000,
  'Apache Impala': 21050,
}

export type Source = {
  id: string
  name: string
  description: string
  type: string
  userStatus: string
  agentStatus: string
  /** Milliseconds; null when it was never tested. */
  tested: number | null
}

export type DataFlow = { id: string; name: string; workspace: string; status: 'Published' | 'Draft'; updated: number }

export const DATA_FLOWS: DataFlow[] = [
  { id: 'flow-1', name: 'Hourly traffic by corridor', workspace: 'Transport', status: 'Published', updated: NOW - 5 * HOUR },
  { id: 'flow-2', name: 'Air quality with weather', workspace: 'Environment', status: 'Published', updated: NOW - 2 * DAY },
  { id: 'flow-3', name: 'Wells and abstraction permits', workspace: 'Environment', status: 'Published', updated: NOW - 6 * DAY },
  { id: 'flow-4', name: 'Service requests by district', workspace: 'Operations', status: 'Published', updated: NOW - 9 * DAY },
  { id: 'flow-5', name: 'Bus delays and roadworks', workspace: 'Transport', status: 'Draft', updated: NOW - 11 * DAY },
  { id: 'flow-6', name: 'Energy use per capita', workspace: 'Private Workspace', status: 'Draft', updated: NOW - 24 * DAY },
]

/* Marketplace */
export type MarketplaceProvider = {
  id: string
  name: string
  description: string
  operations: string[]
  docs: string
  credential: string
  onboarded: boolean
  /** Comes with a choice of junctions and routes to watch. */
  hasJunctions: boolean
  agent: string
  tested: number | null
  passed: boolean
}

export const MARKETPLACE: MarketplaceProvider[] = [
  {
    id: 'tomtom',
    name: 'TomTom Traffic API',
    description: 'Road traffic data: live incidents and flow, junction delays and turn ratios, monitored routes, and past congestion by area.',
    operations: ['Live traffic incidents', 'Traffic flow at a point', 'Search junctions', 'Junction live metrics', 'Junction history', 'Search monitored routes', 'Route segment details', 'Area congestion statistics'],
    docs: 'https://developer.tomtom.com',
    credential: 'API key',
    onboarded: true,
    hasJunctions: true,
    agent: 'Active',
    tested: NOW - 3 * DAY,
    passed: true,
  },
  {
    id: 'flightradar24',
    name: 'Flightradar24 API',
    description: 'Aviation data: live and past aircraft positions, flight summaries with take-off and landing times, tracks, and airport and airline details.',
    operations: ['Live flight positions', 'Live flight count', 'Past flight positions', 'Flight summaries', 'Flight tracks', 'Flight events', 'Airport details', 'Airline details'],
    docs: 'https://fr24api.flightradar24.com',
    credential: 'API token',
    onboarded: false,
    hasJunctions: false,
    agent: 'Inactive',
    tested: null,
    passed: false,
  },
]

export const JUNCTIONS = ['Trade Centre Roundabout', 'Defence Interchange', 'Garhoud Bridge approach', 'Al Wasl and Jumeirah junction', 'Hessa Street junction', 'Business Bay Crossing']
export const ROUTES = ['Sheikh Zayed Road, northbound', 'Sheikh Zayed Road, southbound', 'Al Khail Road', 'Airport Road', 'Jumeirah Beach Road']

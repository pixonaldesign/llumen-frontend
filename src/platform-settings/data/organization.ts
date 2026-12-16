import { DAY, NOW, formatDate } from './time'

export const ORGANIZATION_NAME = 'Pixonal'

export type ContextFile = { id: string; name: string; kind: string; added: number; status: 'Ready' | 'Analyzing' }

export const CONTEXT_LIMIT = 2000

export const CONTEXT_TEXT =
  'Pixonal works with city authorities on mobility, environment and public services. Most questions are about traffic, air quality, groundwater and service requests across the emirate. Report distances in kilometres, use 24-hour times, and name districts the way the municipality does.'

export const CONTEXT_FILES: ContextFile[] = [
  { id: 'glossary', name: 'mobility-glossary.pdf', kind: 'PDF', added: NOW - 12 * DAY, status: 'Ready' },
  { id: 'districts', name: 'district-names-and-codes.xlsx', kind: 'XLSX', added: NOW - 30 * DAY, status: 'Ready' },
]

export const MAP_DEFAULTS = {
  hasKey: true,
  key: '',
  latitude: 25.2048,
  longitude: 55.2708,
  zoom: 10.5,
  pitch: 45,
  bearing: -17,
  buildings: 13,
}

export type Basemap = { id: string; name: string; url: string; description: string; builtIn: boolean; isDefault: boolean }

/** Mapbox's own public styles. */
export const BASEMAPS: Basemap[] = [
  { id: 'dark', name: 'Dark', url: 'mapbox://styles/mapbox/dark-v11', description: 'Quiet, for data on top', builtIn: true, isDefault: true },
  { id: 'light', name: 'Light', url: 'mapbox://styles/mapbox/light-v11', description: 'For printing and bright rooms', builtIn: true, isDefault: false },
  { id: 'satellite', name: 'Satellite Streets', url: 'mapbox://styles/mapbox/satellite-streets-v12', description: 'Imagery with roads and names', builtIn: true, isDefault: false },
  { id: 'outdoors', name: 'Outdoors', url: 'mapbox://styles/mapbox/outdoors-v12', description: 'Terrain and trails', builtIn: false, isDefault: false },
  { id: 'night', name: 'Navigation Night', url: 'mapbox://styles/mapbox/navigation-night-v1', description: 'Traffic-first streets', builtIn: false, isDefault: false },
]

export type Country = { id: string; name: string; flag: string; installed: boolean; levels: string; size: string }

export const COUNTRIES: Country[] = [
  { id: 'ae', name: 'United Arab Emirates', flag: '🇦🇪', installed: true, levels: 'Emirates, municipalities, districts', size: '48 MB' },
  { id: 'sa', name: 'Saudi Arabia', flag: '🇸🇦', installed: false, levels: 'Regions, governorates, districts', size: '112 MB' },
  { id: 'eg', name: 'Egypt', flag: '🇪🇬', installed: false, levels: 'Governorates, centres, districts', size: '86 MB' },
]

export const SMTP_DEFAULTS = {
  host: 'smtp.example.com',
  port: 587,
  username: 'notifications@example.com',
  password: '',
  fromEmail: 'notifications@example.com',
  fromName: 'Llumen',
}

export const SNOWFLAKE_DEFAULTS = { account: '', mode: 'Password', username: '', password: '', privateKey: '', warehouse: '', role: '' }

export const PRESET_STEPS = ['1 Second', '1 Minute', '1 Hour', '1 Day', '1 Week', '1 Month', '1 Quarter', '1 Year']

/** The longest custom step in each unit, so any of them stays within a day, a month or a year. */
export const STEP_UNITS = { Minutes: 1440, Hours: 168, Days: 365 } as const
export type StepUnit = keyof typeof STEP_UNITS
export type CustomStep = { id: string; count: number; unit: StepUnit }
export const MAX_CUSTOM_STEPS = 12
export const DEFAULT_STEPS: CustomStep[] = [
  { id: 'step-10m', count: 10, unit: 'Minutes' },
  { id: 'step-6h', count: 6, unit: 'Hours' },
]

export const LICENSE = {
  tier: 'Enterprise',
  details: [
    ['Organization Name', ORGANIZATION_NAME],
    ['Customer ID', 'DEMO-0001'],
    ['Product', 'Llumen Platform'],
    ['Product Shortname', 'llumen'],
    ['License Type', 'Subscription'],
    ['SKU', 'LLM-ENT-DEMO'],
    ['Schema Version', '1.0'],
    ['Issue Date', formatDate(NOW - 120 * DAY)],
    ['Starts At', formatDate(NOW - 119 * DAY)],
    ['Expires At', formatDate(NOW + 246 * DAY)],
  ] as [string, string][],
  features: [
    {
      group: 'Limits & Caps',
      items: [
        ['Sources', 'Unlimited'],
        ['Workspaces', '50'],
        ['Assets', 'Unlimited'],
        ['Filters', 'Unlimited'],
        ['Slides', 'Unlimited'],
        ['Dashboards', 'Unlimited'],
        ['Apps', '100'],
        ['External Users', '25'],
        ['File Upload Size', '1,024 MB'],
        ['Admin Access', '10'],
        ['Data Access', '25'],
        ['Themes', '10'],
      ],
    },
    { group: 'Sources', items: [['Databases', 'Enabled'], ['Files', 'Enabled'], ['APIs', 'Enabled'], ['ML Models', 'Enabled'], ['ETL Flows', 'Enabled'], ['Marketplace', 'Enabled']] },
    { group: 'Product', items: [['Workflows', 'Enabled'], ['Scheduler', 'Enabled'], ['Command Rooms', 'Enabled'], ['Public Sharing', 'Enabled']] },
    { group: 'Logging & Compliance', items: [['Audit Logs', 'Enabled'], ['Access Logs', 'Enabled'], ['Compliance Reports', 'Enabled'], ['Log Retention', 'Enabled']] },
    { group: 'AI', items: [['Assistant', 'Enabled'], ['Custom Models', 'Enabled'], ['Log Analysis', 'Enabled'], ['Guardrail', 'Enabled']] },
    { group: 'Customization', items: [['Themes', 'Enabled'], ['Organization Logo', 'Enabled'], ['Basemaps', 'Enabled']] },
    { group: 'Access & Hosting', items: [['Single Sign-On', 'Enabled'], ['Two-Factor Sign-In', 'Enabled'], ['Self-Hosted', 'Disabled']] },
  ] as { group: string; items: [string, string][] }[],
}

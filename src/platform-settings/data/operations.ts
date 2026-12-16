import { STUDIO_ASSETS } from '../../llumen-assistant/studio/studioData'
import { DATA_FLOWS } from './catalog'
import { WORKFLOW_TITLES } from './logs'
import { DAY, HOUR, NOW, pick, seeded } from './time'

/* Scheduler */
export const JOB_KINDS = [
  'Asset refresh',
  'Workflow',
  'Data Flow refresh',
  'File upload',
  'GraphRAG reanalysis',
  'Maintenance',
  'Audit log rotation',
  'Security anomaly scan',
  'Automated log analysis',
  'AI findings scan',
] as const
export type JobKind = (typeof JOB_KINDS)[number]

export const INTERVAL_UNITS = ['minutes', 'hours', 'days'] as const
export type IntervalUnit = (typeof INTERVAL_UNITS)[number]
export type Cadence = { every: number; unit: IntervalUnit } | { cron: string }

export type Schedule = { id: string; kind: JobKind; target: string; cadence: Cadence; next: number; last: number | null; failures: number; enabled: boolean }

const UNIT_MS: Record<IntervalUnit, number> = { minutes: 60_000, hours: HOUR, days: DAY }

export const describeCadence = (cadence: Cadence) =>
  'cron' in cadence ? `Cron: ${cadence.cron}` : cadence.every === 1 ? `Every ${cadence.unit.slice(0, -1)}` : `Every ${cadence.every} ${cadence.unit}`

/** When an interval next comes round. A cron time is shown as tomorrow: the demo doesn't run jobs. */
export const nextRun = (cadence: Cadence, from: number) => from + ('cron' in cadence ? DAY : cadence.every * UNIT_MS[cadence.unit])

const job = (kind: JobKind, target: string, cadence: Cadence, agoHours: number, failures = 0, enabled = true): Omit<Schedule, 'id'> => {
  let last = NOW - agoHours * HOUR
  while (enabled && nextRun(cadence, last) < NOW) last = nextRun(cadence, last)
  return { kind, target, cadence, last, next: nextRun(cadence, last), failures, enabled }
}

export const SCHEDULES: Schedule[] = [
  ...STUDIO_ASSETS.slice(0, 18).map((asset, index) =>
    job('Asset refresh', asset.title, index % 4 === 0 ? { every: 15, unit: 'minutes' } : index % 4 === 1 ? { every: 1, unit: 'hours' } : { every: 1, unit: 'days' }, 0.2 + index * 0.7, index === 5 ? 4 : 0, index !== 9),
  ),
  ...WORKFLOW_TITLES.slice(0, 5).map((title, index) => job('Workflow', title, index % 2 ? { cron: '0 7 * * 1-5' } : { every: 6, unit: 'hours' }, 2 + index)),
  ...DATA_FLOWS.filter((flow) => flow.status === 'Published').map((flow, index) => job('Data Flow refresh', flow.name, { every: 1, unit: 'days' }, 5 + index)),
  job('File upload', 'Parking occupancy export', { cron: '30 2 * * *' }, 11),
  job('GraphRAG reanalysis', 'Check schema changes', { every: 1, unit: 'days' }, 9),
  job('GraphRAG reanalysis', 'Refresh items', { every: 1, unit: 'days' }, 8),
  job('GraphRAG reanalysis', 'Analyze missing sources', { every: 30, unit: 'minutes' }, 0.3),
  job('Maintenance', 'Clear expired share links', { every: 1, unit: 'days' }, 10),
  job('Audit log rotation', 'Audit, access and permission logs', { cron: '0 3 * * *' }, 12),
  job('Security anomaly scan', 'Sign-ins and access', { every: 1, unit: 'hours' }, 0.6),
  job('Automated log analysis', 'All logs', { every: 1, unit: 'days' }, 13),
  job('AI findings scan', 'Published assets', { every: 12, unit: 'hours' }, 4, 0, false),
].map((schedule, index) => ({ id: `schedule-${index}`, ...schedule }))

export type Execution = { id: string; at: number; kind: JobKind; target: string; trigger: 'Timer' | 'Manual' | 'Retry'; status: 'Success' | 'Failed' | 'Skipped'; seconds: number; detail: string }

const runs = seeded(113)
export const EXECUTIONS: Execution[] = Array.from({ length: 210 }, (_, index) => {
  const schedule = pick(runs, SCHEDULES.filter((item) => item.enabled))
  const roll = runs()
  const status = schedule.failures && roll > 0.3 ? 'Failed' : roll > 0.93 ? 'Skipped' : 'Success'
  return {
    id: `execution-${index}`,
    at: NOW - Math.round((index + runs()) * 0.24 * HOUR),
    kind: schedule.kind,
    target: schedule.target,
    trigger: status === 'Failed' && runs() > 0.5 ? 'Retry' : runs() > 0.92 ? 'Manual' : 'Timer',
    status,
    seconds: status === 'Skipped' ? 0 : Number((0.4 + runs() * 18).toFixed(1)),
    detail: status === 'Failed' ? 'The source did not answer in time' : status === 'Skipped' ? 'Updated within the dedup window' : 'Completed',
  }
})

export const WEEKDAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

export type DowntimeWindow = {
  id: string
  scope: string
  enabled: boolean
  start: string
  end: string
  timezone: string
  days: readonly string[]
  /** How many jobs may still run at once inside the window. */
  concurrent: number
}

export const DOWNTIME_SCOPES = ['All jobs', ...JOB_KINDS]

export const DOWNTIME: DowntimeWindow[] = [
  { id: 'downtime-0', scope: 'All jobs', enabled: true, start: '02:00', end: '04:00', timezone: 'Asia/Dubai', days: ['Fri', 'Sat'], concurrent: 2 },
  { id: 'downtime-1', scope: 'Asset refresh', enabled: true, start: '08:00', end: '10:00', timezone: 'Asia/Dubai', days: ['Mon', 'Tue', 'Wed', 'Thu'], concurrent: 10 },
  { id: 'downtime-2', scope: 'Workflow', enabled: false, start: '23:00', end: '05:00', timezone: 'Europe/London', days: ['Sun'], concurrent: 0 },
]

export const SCHEDULER_LIMITS = { dedup: 60, timeout: 30, retention: 30 }

/* Backups */
export type Backup = { id: string; at: number; size: string; status: 'Completed' | 'Failed' | 'Running'; storage: string }

/** A backup's file is named after the moment it was made, in UTC. */
export function backupName(at: number) {
  const [day, time] = new Date(at).toISOString().split('T')
  return `llumen-backup-${day}-${time.slice(0, 8).replace(/:/g, '')}.llumen-backup`
}

export const BACKUPS: Backup[] = Array.from({ length: 12 }, (_, index) => ({
  id: `backup-${index}`,
  at: NOW - (1 + index * 3) * DAY - index * 1_234_567,
  size: index === 4 ? '—' : `${(42 - index * 0.8).toFixed(1)} MB`,
  status: index === 4 ? 'Failed' : 'Completed',
  storage: index % 3 === 2 ? 'Azure archive' : 'Local Storage',
}))

export type RestoreStrategy = 'keep' | 'overwrite' | 'copy'

export const STRATEGIES: { value: RestoreStrategy; label: string; detail: string }[] = [
  { value: 'keep', label: 'Keep original', detail: 'Leaves what is here and skips the backup’s version' },
  { value: 'overwrite', label: 'Overwrite', detail: 'Replaces what is here with the backup’s version' },
  { value: 'copy', label: 'Restore as copy', detail: 'Adds the backup’s version beside it, with “(restored)” in its name' },
]

export type Restore = { id: string; at: number; file: string; source: string; target: string; strategy: RestoreStrategy; status: 'Completed' | 'Partial' | 'Failed' }

export const RESTORES: Restore[] = [
  { id: 'restore-0', at: NOW - 21 * DAY, file: backupName(NOW - 22 * DAY), source: 'Production', target: 'Production', strategy: 'keep', status: 'Completed' },
  { id: 'restore-1', at: NOW - 48 * DAY, file: backupName(NOW - 49 * DAY), source: 'Production', target: 'Test', strategy: 'overwrite', status: 'Partial' },
  { id: 'restore-2', at: NOW - 80 * DAY, file: backupName(NOW - 81 * DAY), source: 'Test', target: 'Production', strategy: 'copy', status: 'Completed' },
]

export const BACKUP_PARTS = [
  { id: 'organization', label: 'Organization settings', detail: 'Identity, context, maps, email and theme', count: 1 },
  { id: 'users', label: 'Users, groups and teams', detail: 'People and their roles', count: 46 },
  { id: 'workspaces', label: 'Workspaces', detail: 'With their apps, dashboards and slides', count: 12 },
  { id: 'sources', label: 'Sources', detail: 'Connections, with secrets encrypted', count: 24 },
  { id: 'assets', label: 'Assets', detail: 'Charts, maps, tables and cards', count: 64 },
  { id: 'filters', label: 'Filters and events', detail: 'Shared filters and recurring dates', count: 22 },
  { id: 'flows', label: 'Data flows and workflows', detail: 'With their schedules', count: 18 },
  { id: 'models', label: 'AI models and agents', detail: 'With keys encrypted', count: 10 },
]

/* Deployment */
export const CHANNELS = ['stable', 'early', 'canary'] as const
export const DEPLOYMENT = { channel: 'stable' as (typeof CHANNELS)[number], pinned: '' }
export const VERSION = '1.42.0'
export const SCHEMA_CHANGES = [
  { id: 'audit-index', text: 'Add an index to the audit log', destructive: false },
  { id: 'legacy-palettes', text: 'Drop the table of legacy color palettes', destructive: true },
  { id: 'old-tokens', text: 'Drop the column of retired share tokens', destructive: true },
]
export const DEPLOY_LOG = [
  { id: 'deploy-0', at: NOW - 6 * DAY, phase: 'Completed', version: VERSION, detail: 'Updated from 1.41.3' },
  { id: 'deploy-1', at: NOW - 6 * DAY - 9 * 60_000, phase: 'Installing', version: VERSION, detail: 'Restarting services one at a time' },
  { id: 'deploy-2', at: NOW - 27 * DAY, phase: 'Completed', version: '1.41.3', detail: 'Updated from 1.41.0' },
  { id: 'deploy-3', at: NOW - 41 * DAY, phase: 'Failed', version: '1.41.2', detail: 'A service did not become ready; rolled back to 1.41.0' },
]

/* Storage */
export const STORAGE_USES = ['Backups', 'Uploads', 'Logs'] as const
export type StorageUse = (typeof STORAGE_USES)[number]

export type StorageField = { key: string; label: string; required?: boolean; secret?: boolean; long?: boolean; placeholder?: string }

export const STORAGE_TYPES = {
  'Azure Blob Storage': [
    { key: 'container', label: 'Container', required: true },
    { key: 'prefix', label: 'Path Prefix', placeholder: 'llumen/' },
    { key: 'url', label: 'Account URL', required: true, placeholder: 'https://account.blob.core.windows.net' },
    { key: 'connection', label: 'Connection String', secret: true },
    { key: 'sas', label: 'SAS Token', secret: true },
  ],
  'AWS S3': [
    { key: 'region', label: 'Region', required: true, placeholder: 'me-central-1' },
    { key: 'bucket', label: 'Bucket', required: true },
    { key: 'prefix', label: 'Path Prefix', placeholder: 'llumen/' },
    { key: 'access', label: 'Access Key ID', required: true },
    { key: 'secret', label: 'Secret Access Key', required: true, secret: true },
    { key: 'token', label: 'Session Token', secret: true },
  ],
  'Google Cloud Storage': [
    { key: 'bucket', label: 'Bucket', required: true },
    { key: 'prefix', label: 'Path Prefix', placeholder: 'llumen/' },
    { key: 'account', label: 'Service Account JSON', required: true, long: true },
  ],
  'Oracle Object Storage': [
    { key: 'tenancy', label: 'Tenancy OCID', required: true },
    { key: 'user', label: 'User OCID', required: true },
    { key: 'region', label: 'Region', required: true },
    { key: 'namespace', label: 'Namespace', required: true },
    { key: 'bucket', label: 'Bucket', required: true },
    { key: 'prefix', label: 'Path Prefix', placeholder: 'llumen/' },
    { key: 'fingerprint', label: 'Key Fingerprint', required: true },
    { key: 'pem', label: 'Private Key (PEM)', required: true, long: true },
    { key: 'passphrase', label: 'Key Passphrase', secret: true },
  ],
  NFS: [
    { key: 'mount', label: 'Mount Path', required: true, placeholder: '/mnt/llumen' },
    { key: 'prefix', label: 'Path Prefix', placeholder: 'llumen/' },
  ],
} as const satisfies Record<string, readonly StorageField[]>

export type StorageType = keyof typeof STORAGE_TYPES

export type Destination = {
  id: string
  name: string
  type: StorageType | 'Local'
  uses: readonly StorageUse[]
  isDefault: boolean
  enabled: boolean
  builtIn: boolean
  tested: number | null
  passed: boolean
}

export const DESTINATIONS: Destination[] = [
  { id: 'local', name: 'Local Storage', type: 'Local', uses: STORAGE_USES, isDefault: true, enabled: true, builtIn: true, tested: NOW - 3 * DAY, passed: true },
  { id: 'azure', name: 'Azure archive', type: 'Azure Blob Storage', uses: ['Backups', 'Logs'], isDefault: false, enabled: true, builtIn: false, tested: NOW - DAY, passed: true },
  { id: 's3', name: 'S3 uploads', type: 'AWS S3', uses: ['Uploads'], isDefault: false, enabled: true, builtIn: false, tested: NOW - 5 * DAY, passed: true },
  { id: 'nfs', name: 'Office file share', type: 'NFS', uses: ['Backups'], isDefault: false, enabled: false, builtIn: false, tested: NOW - 18 * DAY, passed: false },
]

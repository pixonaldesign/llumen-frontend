import { STUDIO_ASSETS, STUDIO_DATABASES, STUDIO_WORKFLOWS, STUDIO_WORKSPACE_NAMES } from '../../llumen-assistant/studio/studioData'
import { USERS, WORKSPACES } from './people'
import { DAY, HOUR, NOW, pick, seeded } from './time'

/* Every row here is invented. Addresses come from the ranges reserved for documentation. */

const names = USERS.filter((user) => user.status === 'Active').map((user) => user.name)
const assets = STUDIO_ASSETS.map((asset) => asset.title)
/** The Studio holds several copies of some workflows; a log reads better with one of each. */
export const WORKFLOW_TITLES = [...new Set(STUDIO_WORKFLOWS.map((workflow) => workflow.title))]
const sources = STUDIO_DATABASES.map((source) => source.name)

/** Rows from newest to oldest, `gap` apart on average. */
function log<T>(seed: number, count: number, gap: number, row: (random: () => number) => T) {
  const random = seeded(seed)
  let at = NOW - 4 * 60_000
  return Array.from({ length: count }, (_, index) => {
    const entry = { id: `${seed}-${index}`, at, ...row(random) }
    at -= Math.round(gap * (0.3 + random() * 1.4))
    return entry
  })
}

export type AuditEntry = { id: string; at: number; user: string; action: 'Create' | 'Update' | 'Delete'; entity: string; description: string }

const ENTITIES: Record<string, readonly string[]> = {
  Asset: assets,
  Source: sources,
  Workspace: STUDIO_WORKSPACE_NAMES,
  Filter: ['District', 'Reporting period', 'Severity'],
  User: names,
  'AI Model': ['Claude Sonnet', 'GPT', 'Embeddings'],
}

const DONE = { Create: 'Created', Update: 'Updated', Delete: 'Deleted' } as const

export const AUDIT_LOG: AuditEntry[] = log(31, 168, 4.2 * HOUR, (random) => {
  const entity = pick(random, ['Asset', 'Asset', 'Asset', 'Source', 'Workspace', 'Filter', 'User', 'AI Model'])
  const roll = random()
  const action = roll > 0.88 ? 'Delete' : roll > 0.55 ? 'Create' : 'Update'
  return { user: pick(random, names), action, entity, description: `${DONE[action]} ${entity === 'AI Model' ? entity : entity.toLowerCase()} “${pick(random, ENTITIES[entity])}”` }
})

export type AgentEntry = { id: string; at: number; user: string; event: string; description: string }

const AGENT_EVENTS: Record<string, readonly string[]> = {
  'Prompt flagged': ['Asked for personal details of residents', 'Asked the assistant to ignore its instructions'],
  'Response redacted': ['Removed 2 phone numbers from an answer', 'Removed an account number from an answer', 'Removed 4 personal names from a table'],
  'Query blocked': ['The query would have changed data', 'The query read a column marked confidential'],
  'Tool call denied': ['The user has no access to this source', 'The workspace does not include this source'],
}

export const AGENT_LOG: AgentEntry[] = log(47, 46, 15 * HOUR, (random) => {
  const event = pick(random, Object.keys(AGENT_EVENTS))
  return { user: pick(random, names), event, description: pick(random, AGENT_EVENTS[event]) }
})

export type AccessEntry = { id: string; at: number; user: string; entity: string; entityId: string; access: string; status: 'Granted' | 'Denied'; ip: string }

const hex = (random: () => number, length: number) => Array.from({ length }, () => Math.floor(random() * 16).toString(16)).join('')

export const ACCESS_LOG: AccessEntry[] = log(59, 240, 1.4 * HOUR, (random) => {
  const access = pick(random, ['Sign In', 'Sign In', 'View', 'View', 'API Mutation', 'Export'])
  return {
    user: pick(random, names),
    entity: access === 'Sign In' ? 'Session' : pick(random, ['App', 'Asset', 'Source', 'Workspace']),
    entityId: hex(random, 8),
    access,
    status: random() > 0.92 ? 'Denied' : 'Granted',
    ip: `${pick(random, ['192.0.2', '198.51.100', '203.0.113'])}.${1 + Math.floor(random() * 253)}`,
  }
})

export type PermissionEntry = { id: string; at: number; target: string; action: 'Grant' | 'Revoke'; permission: string; entityType: string; entity: string; by: string }

export const PERMISSION_LOG: PermissionEntry[] = log(61, 74, 19 * HOUR, (random) => {
  const entityType = pick(random, ['Workspace', 'App', 'Source'])
  return {
    target: pick(random, names),
    action: random() > 0.28 ? 'Grant' : 'Revoke',
    permission: pick(random, ['Manage', 'Edit', 'View']),
    entityType,
    entity: entityType === 'Source' ? pick(random, sources) : entityType === 'App' ? pick(random, assets) : pick(random, WORKSPACES).name,
    by: pick(random, names.slice(0, 4)),
  }
})

export type WorkflowRun = {
  id: string
  at: number
  workflow: string
  workspace: string
  status: 'Succeeded' | 'Failed' | 'Running'
  trigger: string
  mode: 'Live' | 'Test'
  seconds: number
  by: string
}

export const WORKFLOW_RUNS: WorkflowRun[] = log(73, 96, 5 * HOUR, (random) => {
  const trigger = pick(random, ['Schedule', 'Schedule', 'Manual', 'Webhook'])
  return {
    workflow: pick(random, WORKFLOW_TITLES),
    workspace: pick(random, STUDIO_WORKSPACE_NAMES),
    status: random() > 0.9 ? ('Failed' as const) : ('Succeeded' as const),
    trigger,
    mode: random() > 0.8 ? ('Test' as const) : ('Live' as const),
    seconds: 2 + Math.round(random() * 140),
    by: trigger === 'Manual' ? pick(random, names) : 'System',
  }
}).map((run, index) => (index === 0 ? { ...run, status: 'Running' } : run))

export const REPORT_TYPES = [
  { value: 'Access Review', label: 'Access Review', detail: 'All access attempts, granted and denied, with user, entity and IP details' },
  { value: 'Permission Audit', label: 'Permission Audit', detail: 'Every grant and revocation, with who made it' },
  { value: 'Data Modification', label: 'Data Modification', detail: 'What was created, updated and deleted' },
  { value: 'Security Events', label: 'Security Events', detail: 'Denied access, flagged prompts and anomalies' },
  { value: 'User Activity', label: 'User Activity', detail: 'What each person did, by day' },
] as const

export type ReportType = (typeof REPORT_TYPES)[number]['value']
export type ComplianceReport = { id: string; at: number; type: ReportType; from: string; to: string; status: 'Completed' | 'Running' | 'Failed' }

const day = (daysAgo: number) => new Date(NOW - daysAgo * DAY).toISOString().slice(0, 10)

export const COMPLIANCE_REPORTS: ComplianceReport[] = [
  { id: 'report-0', at: NOW - 2 * DAY, type: 'Access Review', from: day(32), to: day(2), status: 'Completed' },
  { id: 'report-1', at: NOW - 9 * DAY, type: 'Permission Audit', from: day(99), to: day(9), status: 'Completed' },
  { id: 'report-2', at: NOW - 33 * DAY, type: 'Security Events', from: day(63), to: day(33), status: 'Completed' },
]

/** Granted and denied access attempts for each of the last 24 hours, oldest first. */
export const ACCESS_ACTIVITY = (() => {
  const random = seeded(83)
  return Array.from({ length: 24 }, (_, index) => {
    const at = NOW - (23 - index) * HOUR
    const hour = new Date(at).getHours()
    const busy = hour >= 8 && hour <= 18 ? 1 : hour >= 6 && hour <= 21 ? 0.45 : 0.12
    return { at, granted: Math.round((30 + random() * 34) * busy), denied: Math.round(random() * 6 * busy) }
  })
})()

export const LOG_KINDS = ['Audit Log', 'Access Log', 'Permission Changes'] as const
export type LogKind = (typeof LOG_KINDS)[number]

export const RETENTION = {
  rules: {
    'Audit Log': { hot: 90, cold: true, coldDays: 365 },
    'Access Log': { hot: 30, cold: true, coldDays: 180 },
    'Permission Changes': { hot: 180, cold: false, coldDays: 365 },
  } as Record<LogKind, { hot: number; cold: boolean; coldDays: number }>,
  backend: 'Storage destination',
  destination: 'Local Storage',
}

export type RetainedLog = { id: string; at: number; type: LogKind; status: string }

/** The three logs the policy covers, together, newest first. */
export const RETAINED_LOGS: RetainedLog[] = [
  ...AUDIT_LOG.map((row) => ({ id: row.id, at: row.at, type: 'Audit Log' as const, status: row.action })),
  ...ACCESS_LOG.map((row) => ({ id: row.id, at: row.at, type: 'Access Log' as const, status: row.status })),
  ...PERMISSION_LOG.map((row) => ({ id: row.id, at: row.at, type: 'Permission Changes' as const, status: row.action })),
].sort((a, b) => b.at - a.at)

export const SURFACES = ['Service logs', 'Audit', 'Access', 'Agent', 'Permissions', 'Workflow runs', 'Security'] as const

export type Analysis = { id: string; at: number; name: string; surfaces: readonly string[]; size: string; status: 'Completed' | 'Running' | 'Failed'; text: string }

export const ANALYSIS_TEXT = `Summary
Nothing in this period needs urgent action. Two patterns are worth a look.

1. Denied sign-ins rise on Sunday mornings
Most come from people returning after a password expiry. They succeed within three tries.
Suggested: send a reminder two days before passwords expire.

2. One asset refresh fails every night
The source answers more slowly while its own backup runs, so the refresh passes its time limit.
Suggested: move the refresh 45 minutes later.`

export const ANALYSES: Analysis[] = [
  { id: 'analysis-0', at: NOW - DAY, name: 'Daily log analysis', surfaces: SURFACES, size: '14 KB', status: 'Completed', text: ANALYSIS_TEXT },
  { id: 'analysis-1', at: NOW - 2 * DAY, name: 'Daily log analysis', surfaces: SURFACES, size: '—', status: 'Failed', text: '' },
  { id: 'analysis-2', at: NOW - 3 * DAY, name: 'Sign-in review', surfaces: ['Access', 'Security'], size: '9 KB', status: 'Completed', text: ANALYSIS_TEXT },
]

/* Share links */
export type ShareLink = {
  id: string
  /** The shared item's own id, as it shows in the table. */
  entity: string
  title: string
  type: 'App' | 'Dashboard' | 'Slides'
  by: string
  permission: 'View' | 'Manage'
  status: 'Active' | 'Expired' | 'Revoked'
  visits: { at: number; ip: string; agent: string }[]
  created: number
  expires: number | null
}

const BROWSERS = ['Chrome on Windows', 'Safari on iPhone', 'Edge on Windows', 'Chrome on Android', 'Safari on Mac']

export const SHARE_LINKS: ShareLink[] = log(97, 34, 2.4 * DAY, (random) => {
  const status = random() > 0.86 ? ('Revoked' as const) : null
  return { status, title: pick(random, assets), type: pick(random, ['App', 'Dashboard', 'Slides'] as const), by: pick(random, names), permission: random() > 0.85 ? ('Manage' as const) : ('View' as const), days: pick(random, [7, 30, 90, 0]), count: Math.floor(random() * 14), seed: random() }
}).map(({ id, at, title, type, by, permission, status, days, count, seed }) => {
  const random = seeded(Math.floor(seed * 10_000))
  const expires = days ? at + days * DAY : null
  return {
    id,
    entity: hex(random, 8),
    title,
    type,
    by,
    permission,
    status: status ?? (expires !== null && expires < NOW ? 'Expired' : 'Active'),
    visits: Array.from({ length: count }, () => ({
      at: at + random() * (Math.min(NOW, expires ?? NOW) - at),
      ip: `${pick(random, ['192.0.2', '198.51.100', '203.0.113'])}.${1 + Math.floor(random() * 253)}`,
      agent: pick(random, BROWSERS),
    })).sort((a, b) => b.at - a.at),
    created: at,
    expires,
  }
})

/* Service logs */
export const LEVELS = ['DEBUG', 'INFO', 'WARN', 'ERROR'] as const
export type Level = (typeof LEVELS)[number]
export type ServiceLog = { id: string; at: number; level: Level; service: string; message: string; trace: string }

const LINES: readonly [Level, string, string][] = [
  ['INFO', 'runner', 'Query finished in 184 ms, 1,204 rows'],
  ['INFO', 'runner', 'Asset cache refreshed'],
  ['INFO', 'scheduler', 'Job claimed: asset refresh'],
  ['DEBUG', 'scheduler', 'No jobs due'],
  ['INFO', 'content', 'Workspace published'],
  ['DEBUG', 'content', 'Cache hit for workspace list'],
  ['INFO', 'auth', 'Session renewed'],
  ['WARN', 'auth', 'Sign-in refused: wrong password'],
  ['INFO', 'agent', 'Turn completed with 3 tool calls'],
  ['WARN', 'agent', 'Model answered slowly, retrying'],
  ['INFO', 'upload', 'File stored, 4.2 MB'],
  ['WARN', 'runner', 'Query took longer than 5 s'],
  ['ERROR', 'runner', 'Source did not answer within 30 s'],
  ['INFO', 'backup', 'Backup verified'],
  ['DEBUG', 'realtime', 'Client connected'],
  ['ERROR', 'ml-inference', 'Prediction endpoint returned 503'],
]

const line = (random: () => number) => {
  const [level, service, message] = pick(random, LINES)
  return { level, service, message, trace: hex(random, 16) }
}

export const SERVICE_LOGS: ServiceLog[] = log(101, 640, 3 * 60_000, line)

const live = seeded(Math.floor(NOW / 1000))
/** What the services wrote since the last refresh. */
export const newServiceLogs = (): ServiceLog[] =>
  Array.from({ length: 1 + Math.floor(live() * 4) }, (_, index) => ({ id: `live-${Date.now()}-${index}`, at: Date.now() - index * 700, ...line(live) }))

/** Every page of Platform Settings, in sidebar order. Ids are what the URL carries (`section=`). */
export type SettingsGroup = {
  label: string
  icon: SettingsIcon
  /** One page opens straight from the group; more than one nest beneath it. */
  pages: readonly { id: string; label: string }[]
}

export type SettingsIcon =
  | 'organization'
  | 'assets'
  | 'filters'
  | 'events'
  | 'ai'
  | 'sources'
  | 'marketplace'
  | 'workspaces'
  | 'users'
  | 'security'
  | 'reporting'
  | 'scheduler'
  | 'backup'
  | 'deployment'
  | 'storage'
  | 'monitoring'
  | 'theme'

export const SETTINGS_GROUPS = [
  {
    label: 'Organization',
    icon: 'organization',
    pages: [
      { id: 'general', label: 'General' },
      { id: 'featured-slides', label: 'Featured Slides' },
      { id: 'context', label: 'Context' },
      { id: 'mapbox', label: 'Mapbox' },
      { id: 'geography', label: 'Geography' },
      { id: 'email', label: 'Email' },
      { id: 'connections', label: 'Connections' },
      { id: 'feature-settings', label: 'Feature Settings' },
      { id: 'license', label: 'License' },
    ],
  },
  { label: 'Assets', icon: 'assets', pages: [{ id: 'assets', label: 'Assets' }] },
  { label: 'Filters', icon: 'filters', pages: [{ id: 'filters', label: 'Filters' }] },
  { label: 'Events', icon: 'events', pages: [{ id: 'events', label: 'Events' }] },
  {
    label: 'AI Models',
    icon: 'ai',
    pages: [
      { id: 'ai-models', label: 'AI Models' },
      { id: 'ai-agents', label: 'AI Agents' },
    ],
  },
  {
    label: 'Sources',
    icon: 'sources',
    pages: [
      { id: 'databases', label: 'Database' },
      { id: 'files', label: 'Files' },
      { id: 'apis', label: 'APIs' },
      { id: 'data-flows', label: 'Data Flows' },
      { id: 'ml-models', label: 'ML Models' },
    ],
  },
  { label: 'Marketplace', icon: 'marketplace', pages: [{ id: 'marketplace', label: 'Marketplace' }] },
  { label: 'Workspaces', icon: 'workspaces', pages: [{ id: 'workspaces', label: 'Workspaces' }] },
  {
    label: 'Users',
    icon: 'users',
    pages: [
      { id: 'users', label: 'Users' },
      { id: 'groups', label: 'Groups' },
      { id: 'teams', label: 'Teams' },
    ],
  },
  {
    label: 'Security',
    icon: 'security',
    pages: [
      { id: 'authentication', label: 'Authentication' },
      { id: 'sharing', label: 'Sharing' },
      { id: 'file-uploads', label: 'File Uploads' },
    ],
  },
  {
    label: 'Reporting',
    icon: 'reporting',
    pages: [
      { id: 'audit-logs', label: 'Audit Logs' },
      { id: 'agent-logs', label: 'Agent Logs' },
      { id: 'access-logs', label: 'Access Logs' },
      { id: 'permission-changes', label: 'Permission Changes' },
      { id: 'workflow-runs', label: 'Workflow Runs' },
      { id: 'compliance-reports', label: 'Compliance Reports' },
      { id: 'security-monitoring', label: 'Security Monitoring' },
      { id: 'log-retention', label: 'Log Retention' },
      { id: 'ai-analysis', label: 'AI Analysis' },
    ],
  },
  {
    label: 'Scheduler',
    icon: 'scheduler',
    pages: [
      { id: 'schedules', label: 'Schedules' },
      { id: 'job-monitoring', label: 'Monitoring' },
      { id: 'downtime-windows', label: 'Downtime Windows' },
      { id: 'scheduler-settings', label: 'Settings' },
    ],
  },
  {
    label: 'Backup & Restore',
    icon: 'backup',
    pages: [
      { id: 'backups', label: 'Backups' },
      { id: 'restore', label: 'Restore' },
    ],
  },
  { label: 'Deployment', icon: 'deployment', pages: [{ id: 'deployment', label: 'Deployment' }] },
  { label: 'Storage', icon: 'storage', pages: [{ id: 'storage', label: 'Storage' }] },
  {
    label: 'Monitoring',
    icon: 'monitoring',
    pages: [
      { id: 'topology', label: 'Topology' },
      { id: 'service-logs', label: 'Logs' },
      { id: 'usage', label: 'Usage' },
    ],
  },
  {
    label: 'Theme',
    icon: 'theme',
    pages: [
      { id: 'themes', label: 'System' },
      { id: 'data-colors', label: 'Data' },
    ],
  },
] as const satisfies readonly SettingsGroup[]

export type SettingsPageId = (typeof SETTINGS_GROUPS)[number]['pages'][number]['id']

const IDS = new Set<string>(SETTINGS_GROUPS.flatMap((group) => group.pages.map((page) => page.id)))

export function parseSettingsPage(value: string | null): SettingsPageId | null {
  return value !== null && IDS.has(value) ? (value as SettingsPageId) : null
}

export function groupOfPage(id: SettingsPageId): string {
  return SETTINGS_GROUPS.find((group) => group.pages.some((page) => page.id === id))?.label ?? ''
}

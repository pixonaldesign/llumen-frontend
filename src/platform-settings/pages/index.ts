import type { ComponentType } from 'react'
import type { SettingsPageId } from '../settingsPages'
import { AiAgentsPage, AiModelsPage } from './aiPages'
import { AssetsPage, EventsPage, FiltersPage } from './catalogPages'
import { ServiceLogsPage, UsagePage } from './monitoringPages'
import { BackupsPage, DeploymentPage, RestorePage, StoragePage } from './operationsPages'
import {
  ConnectionsPage,
  ContextPage,
  EmailPage,
  FeatureSettingsPage,
  FeaturedSlidesPage,
  GeneralPage,
  GeographyPage,
  LicensePage,
  MapboxPage,
} from './organization'
import { GroupsPage, TeamsPage, UsersPage, WorkspacesPage } from './peoplePages'
import {
  AccessLogsPage,
  AgentLogsPage,
  AiAnalysisPage,
  AuditLogsPage,
  ComplianceReportsPage,
  LogRetentionPage,
  PermissionChangesPage,
  SecurityMonitoringPage,
  WorkflowRunsPage,
} from './reportingPages'
import { DowntimeWindowsPage, JobMonitoringPage, SchedulerSettingsPage, SchedulesPage } from './schedulerPages'
import { AuthenticationPage, FileUploadsPage, SharingPage } from './securityPages'
import { ApisPage, DataFlowsPage, DatabasesPage, FilesPage, MarketplacePage, MlModelsPage } from './sourcePages'
import { DataColorsPage, ThemesPage } from './themePages'
import { TopologyPage } from './TopologyPage'

export const SETTINGS_PAGES: Record<SettingsPageId, ComponentType> = {
  general: GeneralPage,
  'featured-slides': FeaturedSlidesPage,
  context: ContextPage,
  mapbox: MapboxPage,
  geography: GeographyPage,
  email: EmailPage,
  connections: ConnectionsPage,
  'feature-settings': FeatureSettingsPage,
  license: LicensePage,
  assets: AssetsPage,
  filters: FiltersPage,
  events: EventsPage,
  'ai-models': AiModelsPage,
  'ai-agents': AiAgentsPage,
  databases: DatabasesPage,
  files: FilesPage,
  apis: ApisPage,
  'data-flows': DataFlowsPage,
  'ml-models': MlModelsPage,
  marketplace: MarketplacePage,
  workspaces: WorkspacesPage,
  users: UsersPage,
  groups: GroupsPage,
  teams: TeamsPage,
  authentication: AuthenticationPage,
  sharing: SharingPage,
  'file-uploads': FileUploadsPage,
  'audit-logs': AuditLogsPage,
  'agent-logs': AgentLogsPage,
  'access-logs': AccessLogsPage,
  'permission-changes': PermissionChangesPage,
  'workflow-runs': WorkflowRunsPage,
  'compliance-reports': ComplianceReportsPage,
  'security-monitoring': SecurityMonitoringPage,
  'log-retention': LogRetentionPage,
  'ai-analysis': AiAnalysisPage,
  schedules: SchedulesPage,
  'job-monitoring': JobMonitoringPage,
  'downtime-windows': DowntimeWindowsPage,
  'scheduler-settings': SchedulerSettingsPage,
  backups: BackupsPage,
  restore: RestorePage,
  deployment: DeploymentPage,
  storage: StoragePage,
  topology: TopologyPage,
  'service-logs': ServiceLogsPage,
  usage: UsagePage,
  themes: ThemesPage,
  'data-colors': DataColorsPage,
}

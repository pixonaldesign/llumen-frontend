import { useState, type ReactNode } from 'react'
import { CheckCircle, DownloadSimple, Eye, FileText, GearSix, IdentificationCard, Robot, ShieldWarning, Sparkle, Trash, Warning, XCircle, Pulse } from '@phosphor-icons/react'
import {
  ACCESS_ACTIVITY,
  ACCESS_LOG,
  AGENT_LOG,
  ANALYSES,
  ANALYSIS_TEXT,
  AUDIT_LOG,
  COMPLIANCE_REPORTS,
  LOG_KINDS,
  PERMISSION_LOG,
  REPORT_TYPES,
  RETAINED_LOGS,
  RETENTION,
  SURFACES,
  WORKFLOW_RUNS,
  type AccessEntry,
  type AgentEntry,
  type Analysis,
  type AuditEntry,
  type ComplianceReport,
  type PermissionEntry,
  type ReportType,
  type RetainedLog,
  type WorkflowRun,
} from '../data/logs'
import { ANY_DAY, inRange, isoDay, type DateRange } from '../data/calendar'
import { DESTINATIONS } from '../data/operations'
import { DAY, formatDate, formatDateTime } from '../data/time'
import { DateFilter } from '../ui/DateFilter'
import { ConfirmDialog, Dialog, FormDialog } from '../ui/Dialog'
import { DataTable, ListFilters, Mono, SortSelect, type Column as TableColumn } from '../ui/DataTable'
import { StackedColumns } from '../ui/charts'
import { Button, CheckList, Checkbox, Chip, Chips, NumberField, Select, Toggle } from '../ui/controls'
import { newId, useCollection, useDemoState } from '../ui/demoState'
import { downloadText, toCsv } from '../ui/download'
import { Card, Column, Columns, EmptyState, Kpis, Note, Page, Row, SubField } from '../ui/layout'
import { toast } from '../ui/toast'
import { useList, type ListFilter } from '../ui/useList'
import styles from './pages.module.css'

/** A log's column, with the text it has in an exported file. */
type LogColumn<T> = TableColumn<T> & { text: (row: T) => string }

/** Makes the columns of one kind of log. */
const columnsOf = <T extends { at: number }>() => ({
  time: (header = 'Timestamp'): LogColumn<T> => ({
    header,
    width: '200px',
    order: (row) => row.at,
    cell: (row) => formatDateTime(row.at),
    text: (row) => new Date(row.at).toISOString(),
  }),
  plain: (header: string, text: (row: T) => string, width?: string): LogColumn<T> => ({ header, width, text, order: text, cell: text }),
  chip: (header: string, text: (row: T) => string, width = '130px'): LogColumn<T> => ({ header, width, text, cell: (row) => <Chip>{text(row)}</Chip> }),
})

const audit = columnsOf<AuditEntry>()
const agent = columnsOf<AgentEntry>()
const access = columnsOf<AccessEntry>()
const permission = columnsOf<PermissionEntry>()
const runs = columnsOf<WorkflowRun>()

/** A log: searched, filtered, limited to whole days and exported as what the filters show. */
function LogPage<T extends { id: string; at: number }>({
  title,
  rows,
  columns,
  filters,
  placeholder,
  file,
  minWidth = 980,
}: {
  title: string
  rows: readonly T[]
  columns: readonly LogColumn<T>[]
  filters: readonly ListFilter<T>[]
  placeholder: string
  /** Offers the log as a CSV file with this name. */
  file?: string
  minWidth?: number
}) {
  const [dates, setDates] = useState(ANY_DAY)
  const list = useList(
    rows.filter((row) => inRange(row.at, dates)),
    { text: (row) => columns.map((column) => column.text(row)).join(' '), at: (row) => row.at, filters, orders: Object.fromEntries(columns.map((column) => [column.header, column.order])) },
  )
  return (
    <Page
      title={title}
      search={{ value: list.query, onChange: list.setQuery, placeholder }}
      actions={
        file ? (
          <Button
            icon={<DownloadSimple size={20} aria-hidden />}
            disabled={list.total === 0}
            onClick={() =>
              downloadText(
                `${file}-${isoDay(Date.now())}.csv`,
                toCsv(
                  columns.map((column) => column.header),
                  list.matches.map((row) => columns.map((column) => column.text(row))),
                ),
                'text/csv',
              )
            }
          >
            Export CSV
          </Button>
        ) : undefined
      }
      filters={
        <>
          <ListFilters list={list} />
          <DateFilter inline value={dates} onChange={setDates} />
        </>
      }
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable label={title} list={list} rowKey={(row) => row.id} rowName={(row) => formatDateTime(row.at)} columns={columns} minWidth={minWidth} />
    </Page>
  )
}

export const AuditLogsPage = () => (
  <LogPage
    title="Audit Logs"
    rows={AUDIT_LOG}
    file="audit-log"
    placeholder="Search audit logs..."
    filters={[
      { label: 'Action', of: (row) => row.action },
      { label: 'Entity Type', of: (row) => row.entity },
    ]}
    columns={[audit.time(), audit.plain('User', (row) => row.user, '180px'), audit.chip('Action', (row) => row.action), audit.plain('Entity type', (row) => row.entity, '150px'), audit.plain('Description', (row) => row.description)]}
  />
)

/** Red where the assistant was stopped, neutral where something was only noted. */
const EVENT_ICONS: Record<string, ReactNode> = {
  'Prompt flagged': <Robot size={16} aria-hidden />,
  'Response redacted': <IdentificationCard size={16} aria-hidden />,
  'Query blocked': <Robot className={styles.bad} size={16} aria-hidden />,
  'Tool call denied': <Robot className={styles.bad} size={16} aria-hidden />,
}

export const AgentLogsPage = () => (
  <LogPage
    title="Agent Logs"
    rows={AGENT_LOG}
    file="agent-log"
    placeholder="Search agent logs..."
    filters={[{ label: 'Event', of: (row) => row.event }]}
    columns={[agent.time(), agent.plain('User', (row) => row.user, '200px'), { header: 'Event', width: '200px', text: (row) => row.event, order: (row) => row.event, cell: (row) => <Chip icon={EVENT_ICONS[row.event]}>{row.event}</Chip> }, agent.plain('Description', (row) => row.description)]}
  />
)

export const AccessLogsPage = () => (
  <LogPage
    title="Access Logs"
    rows={ACCESS_LOG}
    file="access-log"
    placeholder="Search users, IDs, addresses..."
    minWidth={1000}
    filters={[
      { label: 'Entity Type', of: (row) => row.entity },
      { label: 'Access Type', of: (row) => row.access },
      { label: 'Status', of: (row) => row.status },
    ]}
    columns={[
      access.time(),
      access.plain('User', (row) => row.user),
      access.plain('Entity type', (row) => row.entity, '130px'),
      { header: 'Entity ID', width: '130px', text: (row) => row.entityId, cell: (row) => <Mono>{row.entityId}</Mono> },
      access.plain('Access type', (row) => row.access, '150px'),
      access.chip('Status', (row) => row.status, '124px'),
      { header: 'IP address', width: '160px', text: (row) => row.ip, cell: (row) => <Mono>{row.ip}</Mono> },
    ]}
  />
)

export const PermissionChangesPage = () => (
  <LogPage
    title="Permission Changes"
    rows={PERMISSION_LOG}
    placeholder="Search people and entities..."
    minWidth={1000}
    filters={[
      { label: 'Action', of: (row) => row.action },
      { label: 'Entity Type', of: (row) => row.entityType },
      { label: 'Changed By', of: (row) => row.by },
    ]}
    columns={[
      permission.time(),
      permission.plain('Target user', (row) => row.target),
      permission.chip('Action', (row) => row.action, '120px'),
      permission.plain('Permission', (row) => row.permission, '120px'),
      permission.plain('Entity type', (row) => row.entityType, '130px'),
      permission.plain('Entity', (row) => row.entity),
      permission.plain('Changed by', (row) => row.by),
    ]}
  />
)

const duration = (seconds: number) => (seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`)

export const WorkflowRunsPage = () => (
  <LogPage
    title="Workflow Runs"
    rows={WORKFLOW_RUNS}
    placeholder="Search workflow runs..."
    minWidth={1000}
    filters={[
      { label: 'Workspace', of: (row) => row.workspace },
      { label: 'Workflow', of: (row) => row.workflow },
      { label: 'Status', of: (row) => row.status },
      { label: 'Trigger', of: (row) => row.trigger },
      { label: 'Mode', of: (row) => row.mode },
    ]}
    columns={[
      runs.time('Queued'),
      runs.plain('Workflow', (row) => row.workflow, '19%'),
      runs.plain('Workspace', (row) => row.workspace),
      runs.chip('Status', (row) => row.status, '124px'),
      runs.plain('Trigger', (row) => row.trigger, '96px'),
      runs.plain('Mode', (row) => row.mode, '72px'),
      { header: 'Duration', width: '104px', text: (row) => duration(row.seconds), order: (row) => row.seconds, cell: (row) => (row.status === 'Running' ? '—' : duration(row.seconds)) },
      runs.plain('Requested by', (row) => row.by),
    ]}
  />
)

/* Compliance reports */
const EVIDENCE: Record<ReportType, () => { header: string[]; rows: string[][] }> = {
  'Access Review': () => ({ header: ['Time', 'User', 'Entity', 'Status', 'IP address'], rows: ACCESS_LOG.map((row) => [row.at, row.user, row.entity, row.status, row.ip].map(String)) }),
  'Permission Audit': () => ({ header: ['Time', 'Target user', 'Action', 'Permission', 'Changed by'], rows: PERMISSION_LOG.map((row) => [row.at, row.target, row.action, row.permission, row.by].map(String)) }),
  'Data Modification': () => ({ header: ['Time', 'User', 'Action', 'Entity type', 'Description'], rows: AUDIT_LOG.map((row) => [row.at, row.user, row.action, row.entity, row.description].map(String)) }),
  'Security Events': () => ({
    header: ['Time', 'User', 'Event', 'Detail'],
    rows: [
      ...ACCESS_LOG.filter((row) => row.status === 'Denied').map((row) => [row.at, row.user, 'Access denied', `${row.access} from ${row.ip}`]),
      ...AGENT_LOG.map((row) => [row.at, row.user, row.event, row.description]),
    ].sort((a, b) => Number(b[0]) - Number(a[0])).map((row) => row.map(String)),
  }),
  'User Activity': () => ({ header: ['Time', 'User', 'Activity'], rows: AUDIT_LOG.map((row) => [row.at, row.user, row.description].map(String)) }),
}

/** What a report holds: the log rows of its type within its period, with readable times. */
function evidence({ type, from, to }: ComplianceReport) {
  const { header, rows } = EVIDENCE[type]()
  return { header, rows: rows.filter((row) => inRange(Number(row[0]), { from, to })).map(([at, ...rest]) => [formatDateTime(Number(at)), ...rest]) }
}

export function ComplianceReportsPage() {
  const reports = useCollection<ComplianceReport>('compliance', COMPLIANCE_REPORTS)
  const [generating, setGenerating] = useState(false)
  const [previewing, setPreviewing] = useState<ComplianceReport | null>(null)
  const [removing, setRemoving] = useState<ComplianceReport | null>(null)
  const list = useList(reports.rows, {
    text: (row) => row.type,
    at: (row) => row.at,
    filters: [
      { label: 'Report Type', of: (row) => row.type },
      { label: 'Status', of: (row) => row.status },
    ],
    orders: { 'Generated at': (row) => row.at, 'Report type': (row) => row.type },
  })
  const save = (report: ComplianceReport) => {
    const { header, rows } = evidence(report)
    downloadText(`${report.type.toLowerCase().replace(/ /g, '-')}-${report.from}-to-${report.to}.csv`, toCsv(header, rows), 'text/csv')
  }
  return (
    <Page
      title="Compliance Reports"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search reports...' }}
      actions={
        <Button icon={<FileText size={20} aria-hidden />} onClick={() => setGenerating(true)}>
          Generate Report
        </Button>
      }
      filters={<ListFilters list={list} />}
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label="Generated reports"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.type}
        columns={[
          { header: 'Generated at', width: '220px', order: (row) => row.at, cell: (row) => formatDateTime(row.at) },
          { header: 'Report type', order: (row) => row.type, cell: (row) => row.type },
          { header: 'Period', width: '260px', cell: (row) => `${formatDate(Date.parse(row.from))} to ${formatDate(Date.parse(row.to))}` },
          { header: 'Status', width: '150px', cell: (row) => <Chip>{row.status}</Chip> },
        ]}
        inlineActions={3}
        actions={(row) => [
          { label: 'Preview', icon: <Eye size={20} aria-hidden />, disabled: row.status !== 'Completed', run: () => setPreviewing(row) },
          { label: 'Download CSV', icon: <DownloadSimple size={20} aria-hidden />, disabled: row.status !== 'Completed', run: () => save(row) },
          { label: 'Delete', icon: <Trash size={20} aria-hidden />, danger: true, run: () => setRemoving(row) },
        ]}
      />
      {generating ? (
        <GenerateDialog
          onClose={() => setGenerating(false)}
          onGenerate={(type, { from, to }) => {
            const id = newId('report')
            reports.put({ id, at: Date.now(), type, from, to, status: 'Running' })
            setGenerating(false)
            window.setTimeout(() => {
              reports.patch(id, { status: 'Completed' })
              toast(`${type} is ready`)
            }, 1800)
          }}
        />
      ) : null}
      {previewing ? <PreviewDialog report={previewing} onSave={() => save(previewing)} onClose={() => setPreviewing(null)} /> : null}
      {removing ? (
        <ConfirmDialog title="Delete report" action="Delete" onClose={() => setRemoving(null)} onConfirm={() => reports.remove(removing.id)}>
          The report is deleted. The logs it was made from stay.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

function GenerateDialog({ onClose, onGenerate }: { onClose: () => void; onGenerate: (type: ReportType, dates: DateRange) => void }) {
  const [type, setType] = useState<ReportType>('Access Review')
  const [dates, setDates] = useState<DateRange>(() => ({ from: isoDay(Date.now() - 30 * DAY), to: isoDay(Date.now()) }))
  return (
    <FormDialog title="Generate report" action="Generate Report" onClose={onClose} onSubmit={() => onGenerate(type, dates)}>
      <SubField label="Report Type" help={REPORT_TYPES.find((item) => item.value === type)?.detail}>
        <Select label="Report Type" options={REPORT_TYPES} value={type} onChange={setType} />
      </SubField>
      <SubField label="Period" help="Whole UTC days, both ends included.">
        <DateFilter label="Period" value={dates} onChange={setDates} />
      </SubField>
    </FormDialog>
  )
}

const PREVIEW_ROWS = 50

function PreviewDialog({ report, onSave, onClose }: { report: ComplianceReport; onSave: () => void; onClose: () => void }) {
  const { header, rows } = evidence(report)
  return (
    <Dialog
      title={report.type}
      description={`${formatDate(Date.parse(report.from))} to ${formatDate(Date.parse(report.to))}. ${rows.length} ${rows.length === 1 ? 'entry' : 'entries'}${rows.length > PREVIEW_ROWS ? `, the latest ${PREVIEW_ROWS} shown` : ''}.`}
      width={960}
      onClose={onClose}
      footer={
        <Button variant="solid" icon={<DownloadSimple size={20} aria-hidden />} onClick={onSave}>
          Download CSV
        </Button>
      }
    >
      <DataTable
        framed
        label={report.type}
        minWidth={700}
        rows={rows.slice(0, PREVIEW_ROWS).map((cells, index) => ({ id: String(index), cells }))}
        rowKey={(row) => row.id}
        rowName={(row) => row.cells[0]}
        columns={header.map((name, index) => ({ header: name, cell: (row: { cells: string[] }) => row.cells[index] }))}
      />
    </Dialog>
  )
}

/* Security monitoring */
const hourOf = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })

export function SecurityMonitoringPage() {
  const events = ACCESS_ACTIVITY.reduce((sum, hour) => sum + hour.granted + hour.denied, 0)
  const denied = ACCESS_ACTIVITY.reduce((sum, hour) => sum + hour.denied, 0)
  const tile = (icon: ReactNode, label: string) => (
    <span className={styles.kpiLabel}>
      {icon}
      {label}
    </span>
  )
  return (
    <Page title="Security Monitoring">
      <Column>
        <Card ruled title="Security Activity Overview" description="A summary of recent security activity and potential risks across the platform.">
          <Kpis
            items={[
              { key: 'total', label: tile(<Pulse size={20} aria-hidden />, 'Total events'), value: events.toLocaleString('en-US'), note: 'Last 24 hours' },
              { key: 'failed', label: tile(<XCircle size={20} aria-hidden />, 'Failed access'), value: String(denied), note: 'Last 24 hours' },
              { key: 'anomalies', label: tile(<Warning size={20} aria-hidden />, 'Anomalies detected'), value: '0', note: 'Last 24 hours' },
              { key: 'alerts', label: tile(<ShieldWarning size={20} aria-hidden />, 'Active alerts'), value: '0', note: 'Now' },
            ]}
          />
        </Card>
        <Card ruled title="Recent Active Alerts" description="Unusual patterns found by the scheduled security scan.">
          <EmptyState compact icon={<CheckCircle size={40} aria-hidden />} title="No Recent Alerts">
            No recent security actions require your attention. Your environment is operating normally.
          </EmptyState>
        </Card>
        <Card>
          <StackedColumns
            title="Access Activity"
            description="Track granted and denied access attempts over the past 24 hours."
            tracked
            label="Access attempts by hour"
            series={[
              { name: 'Granted', color: '--data-categorical-green-600' },
              { name: 'Denied', color: '--data-categorical-orange-500' },
            ]}
            points={ACCESS_ACTIVITY.map((hour) => ({ label: hourOf.format(hour.at), values: [hour.granted, hour.denied] }))}
            format={String}
          />
        </Card>
      </Column>
    </Page>
  )
}

/* Log retention */
type Retention = typeof RETENTION

export function LogRetentionPage() {
  const [policy, setPolicy] = useDemoState<Retention>('retention', RETENTION)
  const [editing, setEditing] = useState(false)
  const [browsing, setBrowsing] = useState(false)
  const list = useList<RetainedLog>(RETAINED_LOGS, {
    text: (row) => `${row.type} ${row.status}`,
    at: (row) => row.at,
    filters: [
      { label: 'Log Type', of: (row) => row.type },
      { label: 'Status', of: (row) => row.status },
    ],
    orders: { Timestamp: (row) => row.at, 'Log type': (row) => row.type },
  })
  return (
    <Page
      title="Log Retention"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search logs...' }}
      actions={
        <>
          <Button onClick={() => setBrowsing(true)}>Browse Archives</Button>
          <Button icon={<GearSix size={20} aria-hidden />} onClick={() => setEditing(true)}>
            Retention Policy
          </Button>
        </>
      }
      filters={<ListFilters list={list} />}
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label="Retained logs"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => formatDateTime(row.at)}
        columns={[
          { header: 'Timestamp', width: '30%', order: (row) => row.at, cell: (row) => formatDateTime(row.at) },
          { header: 'Log type', order: (row) => row.type, cell: (row) => row.type },
          { header: 'Status', width: '160px', cell: (row) => <Chip>{row.status}</Chip> },
          {
            header: 'Moves or is deleted',
            width: '220px',
            cell: (row) => {
              const rule = policy.rules[row.type]
              return `${rule.cold ? 'To archive' : 'Deleted'} ${formatDate(row.at + rule.hot * DAY)}`
            },
          },
        ]}
      />
      {editing ? (
        <RetentionDialog
          policy={policy}
          onClose={() => setEditing(false)}
          onSave={(next) => {
            setPolicy(next)
            setEditing(false)
            toast('Retention policy saved')
          }}
        />
      ) : null}
      {browsing ? <ArchiveDialog onClose={() => setBrowsing(false)} /> : null}
    </Page>
  )
}

function RetentionDialog({ policy, onClose, onSave }: { policy: Retention; onClose: () => void; onSave: (policy: Retention) => void }) {
  const [value, setValue] = useState(policy)
  return (
    <FormDialog
      title="Retention Policy"
      description="Entries stay in the main database for the hot period, then move to the archive or are deleted."
      width={700}
      action="Save Configuration"
      ready={JSON.stringify(value) !== JSON.stringify(policy)}
      onClose={onClose}
      onSubmit={() => onSave(value)}
    >
      <div className={styles.rows}>
        {LOG_KINDS.map((kind) => {
          const rule = value.rules[kind]
          const set = (patch: Partial<typeof rule>) => setValue({ ...value, rules: { ...value.rules, [kind]: { ...rule, ...patch } } })
          return (
            <Row key={kind} label={kind}>
              <SubField label="Hot retention">
                <NumberField aria-label={`${kind}, hot retention`} min={1} max={3650} unit="days" value={rule.hot} onChange={(hot) => set({ hot })} />
              </SubField>
              <div className={styles.between}>
                Cold storage
                <Toggle label={`Cold storage for ${kind}`} checked={rule.cold} onChange={(cold) => set({ cold })} />
              </div>
              <SubField label="Cold retention">
                <NumberField aria-label={`${kind}, cold retention`} min={1} max={3650} unit="days" disabled={!rule.cold} value={rule.coldDays} onChange={(coldDays) => set({ coldDays })} />
              </SubField>
            </Row>
          )
        })}
        <Row label="Cold storage backend" help="Where archives are kept.">
          <Select label="Cold storage backend" options={['Storage destination', 'Local Storage', 'Azure Blob Storage', 'AWS S3']} value={value.backend} onChange={(backend) => setValue({ ...value, backend })} />
        </Row>
        {value.backend === 'Storage destination' ? (
          <Row label="Storage destination (Logs)" help="One of those set up under Storage for logs.">
            <Select
              label="Storage destination (Logs)"
              options={DESTINATIONS.filter((item) => item.uses.includes('Logs')).map((item) => item.name)}
              value={value.destination}
              onChange={(destination) => setValue({ ...value, destination })}
            />
          </Row>
        ) : null}
      </div>
    </FormDialog>
  )
}

function ArchiveDialog({ onClose }: { onClose: () => void }) {
  const [kind, setKind] = useState<(typeof LOG_KINDS)[number]>('Audit Log')
  const [dates, setDates] = useState<DateRange>(() => ({ from: isoDay(Date.now() - 30 * DAY), to: isoDay(Date.now()) }))
  return (
    <Dialog title="Archive Browser" description="Logs past their hot period, one file per day." onClose={onClose}>
      <Columns>
        <SubField label="Log Type">
          <Select label="Log Type" options={LOG_KINDS} value={kind} onChange={setKind} />
        </SubField>
        <SubField label="Period">
          <DateFilter label="Period" value={dates} onChange={setDates} />
        </SubField>
      </Columns>
      <Note>No archives found for this date range.</Note>
    </Dialog>
  )
}

/* AI analysis */
export function AiAnalysisPage() {
  const analyses = useCollection<Analysis>('analyses', ANALYSES)
  const [starting, setStarting] = useState(false)
  const [reading, setReading] = useState<Analysis | null>(null)
  const [removing, setRemoving] = useState<Analysis | null>(null)
  const list = useList(analyses.rows, {
    text: (row) => `${row.name} ${row.surfaces.join(' ')}`,
    at: (row) => row.at,
    filters: [
      { label: 'Surface', of: (row) => row.surfaces },
      { label: 'Status', of: (row) => row.status },
    ],
    orders: { Date: (row) => row.at, Report: (row) => row.name },
  })
  const save = (row: Analysis) => downloadText(`log-analysis-${isoDay(row.at)}.txt`, row.text)
  const start = (
    <Button icon={<Sparkle size={20} aria-hidden />} onClick={() => setStarting(true)}>
      Analyze Logs
    </Button>
  )
  return (
    <Page title="AI Analysis" search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search reports...' }} actions={start} filters={<ListFilters list={list} />} filtersEnd={<SortSelect list={list} />}>
      <DataTable
        label="Log analysis reports"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.name}
        empty={
          <EmptyState icon={<Sparkle size={40} aria-hidden />} title="No Analyses Yet" action={start}>
            The assistant reads the platform&rsquo;s logs and points out what is unusual, why, and what to do.
          </EmptyState>
        }
        minWidth={1000}
        columns={[
          { header: 'Date', width: '200px', order: (row) => row.at, cell: (row) => formatDateTime(row.at) },
          { header: 'Report', width: '190px', order: (row) => row.name, cell: (row) => row.name },
          { header: 'Surfaces', cell: (row) => (row.surfaces.length === SURFACES.length ? 'All logs' : <Chips items={row.surfaces} />) },
          { header: 'Size', width: '90px', cell: (row) => row.size },
          { header: 'Status', width: '140px', cell: (row) => <Chip>{row.status}</Chip> },
        ]}
        actions={(row) => [
          { label: 'View', icon: <Eye size={20} aria-hidden />, disabled: row.status !== 'Completed', run: () => setReading(row) },
          { label: 'Download', icon: <DownloadSimple size={20} aria-hidden />, disabled: row.status !== 'Completed', run: () => save(row) },
          { label: 'Delete', icon: <Trash size={20} aria-hidden />, danger: true, run: () => setRemoving(row) },
        ]}
      />
      {starting ? (
        <AnalyzeDialog
          onClose={() => setStarting(false)}
          onStart={(surfaces) => {
            const id = newId('analysis')
            analyses.put({ id, at: Date.now(), name: 'Log analysis', surfaces, size: '—', status: 'Running', text: ANALYSIS_TEXT })
            setStarting(false)
            window.setTimeout(() => {
              analyses.patch(id, { status: 'Completed', size: '11 KB' })
              toast('The log analysis is ready')
            }, 2600)
          }}
        />
      ) : null}
      {reading ? (
        <Dialog
          title={reading.name}
          description={`${formatDateTime(reading.at)} · ${reading.surfaces.join(', ')}`}
          width={720}
          onClose={() => setReading(null)}
          footer={
            <Button variant="solid" icon={<DownloadSimple size={20} aria-hidden />} onClick={() => save(reading)}>
              Download
            </Button>
          }
        >
          <p className={styles.prose}>{reading.text}</p>
        </Dialog>
      ) : null}
      {removing ? (
        <ConfirmDialog title="Delete report" action="Delete" onClose={() => setRemoving(null)} onConfirm={() => analyses.remove(removing.id)}>
          The analysis from {formatDateTime(removing.at)} is deleted. The logs it read stay.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

function AnalyzeDialog({ onClose, onStart }: { onClose: () => void; onStart: (surfaces: readonly string[]) => void }) {
  const [picked, setPicked] = useState<readonly string[]>(SURFACES)
  return (
    <FormDialog
      title="Analyze logs"
      description="Choose what the assistant reads. It covers the last 24 hours."
      action="Analyze"
      ready={picked.length > 0}
      onClose={onClose}
      onSubmit={() => onStart(SURFACES.filter((surface) => picked.includes(surface)))}
    >
      <SubField label="Logs">
        <CheckList>
          {SURFACES.map((surface) => (
            <Checkbox key={surface} checked={picked.includes(surface)} onChange={(on) => setPicked(on ? [...picked, surface] : picked.filter((item) => item !== surface))}>
              {surface}
            </Checkbox>
          ))}
        </CheckList>
      </SubField>
    </FormDialog>
  )
}

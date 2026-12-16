import { useState } from 'react'
import { ArrowsClockwise, CalendarBlank, Globe, PencilSimple, Play, Plus, Power, Stack, Trash } from '@phosphor-icons/react'
import {
  DOWNTIME,
  DOWNTIME_SCOPES,
  EXECUTIONS,
  INTERVAL_UNITS,
  SCHEDULER_LIMITS,
  SCHEDULES,
  WEEKDAYS_SHORT,
  describeCadence,
  nextRun,
  type Cadence,
  type DowntimeWindow,
  type Execution,
  type IntervalUnit,
  type Schedule,
} from '../data/operations'
import { DAY, NOW, formatDateTime } from '../data/time'
import { ConfirmDialog, FormDialog } from '../ui/Dialog'
import { DataTable, ListFilters, NameCell, SortSelect } from '../ui/DataTable'
import { Button, Chip, MultiSelect, NumberField, Select, Tabs, TextField } from '../ui/controls'
import { newId, useBusy, useCollection, useDraft } from '../ui/demoState'
import { Card, Column, Columns, Kpis, Page, Row, SaveButton, SubField } from '../ui/layout'
import { toast } from '../ui/toast'
import { useList } from '../ui/useList'
import { isCron } from '../data/cron'
import styles from './pages.module.css'

const statusOf = (row: Schedule) => (!row.enabled ? 'Disabled' : row.failures ? `Error (${row.failures})` : 'Active')

function RefreshButton({ done }: { done: string }) {
  const { busy, run } = useBusy()
  return (
    <Button icon={<ArrowsClockwise size={20} aria-hidden />} busy={busy !== null} onClick={() => run('refresh', () => toast(done))}>
      Refresh
    </Button>
  )
}

export function SchedulesPage() {
  const schedules = useCollection<Schedule>('schedules', SCHEDULES)
  const executions = useCollection<Execution>('executions', EXECUTIONS)
  const [editing, setEditing] = useState<Schedule | null>(null)
  const [removing, setRemoving] = useState<Schedule | null>(null)
  const list = useList(schedules.rows, {
    text: (row) => `${row.kind} ${row.target}`,
    name: (row) => row.target,
    updated: (row) => row.last ?? 0,
    filters: [
      { label: 'Kind', of: (row) => row.kind },
      { label: 'Status', of: (row) => statusOf(row).replace(/ \(.*/, '') },
    ],
    orders: { Kind: (row) => row.kind, Target: (row) => row.target, 'Next run': (row) => (row.enabled ? row.next : Infinity), 'Last run': (row) => row.last ?? 0 },
  })
  const run = (row: Schedule) => {
    const at = Date.now()
    schedules.patch(row.id, { last: at, next: nextRun(row.cadence, at), failures: 0 })
    executions.put({ id: newId('execution'), at, kind: row.kind, target: row.target, trigger: 'Manual', status: 'Success', seconds: 1.8, detail: 'Completed' })
    toast(`${row.target} ran`)
  }
  return (
    <Page
      title="Schedules"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search schedules...' }}
      actions={<RefreshButton done="Schedules are up to date" />}
      filters={<ListFilters list={list} />}
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label="Schedules"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.target}
        minWidth={1000}
        columns={[
          { header: 'Target', order: (row) => row.target, cell: (row) => <NameCell name={row.target} /> },
          { header: 'Kind', width: '130px', order: (row) => row.kind, cell: (row) => row.kind },
          { header: 'Cadence', width: '150px', cell: (row) => describeCadence(row.cadence) },
          { header: 'Next run', width: '180px', order: (row) => row.next, cell: (row) => (row.enabled ? formatDateTime(row.next) : '—') },
          { header: 'Status', width: '130px', cell: (row) => <Chip>{statusOf(row)}</Chip> },
          { header: 'Last run', width: '180px', order: (row) => row.last ?? 0, cell: (row) => (row.last === null ? 'Never' : formatDateTime(row.last)) },
        ]}
        actions={(row) => [
          { label: 'Edit schedule', icon: <PencilSimple size={20} aria-hidden />, run: () => setEditing(row) },
          { label: 'Run now', icon: <Play size={20} aria-hidden />, disabled: !row.enabled, run: () => run(row) },
          {
            label: row.enabled ? 'Disable' : 'Enable',
            icon: <Power size={20} aria-hidden />,
            run: () => schedules.patch(row.id, { enabled: !row.enabled, failures: 0, next: nextRun(row.cadence, Date.now()) }),
          },
          { label: 'Delete', icon: <Trash size={20} aria-hidden />, danger: true, run: () => setRemoving(row) },
        ]}
      />
      {editing ? (
        <ScheduleDialog
          schedule={editing}
          onClose={() => setEditing(null)}
          onSave={(cadence) => {
            schedules.patch(editing.id, { cadence, next: nextRun(cadence, Date.now()) })
            setEditing(null)
            toast('Schedule saved')
          }}
        />
      ) : null}
      {removing ? (
        <ConfirmDialog title="Delete schedule" action="Delete" onClose={() => setRemoving(null)} onConfirm={() => schedules.remove(removing.id)}>
          {removing.target} no longer runs on a timer. What it runs is not deleted.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

function ScheduleDialog({ schedule, onClose, onSave }: { schedule: Schedule; onClose: () => void; onSave: (cadence: Cadence) => void }) {
  const [mode, setMode] = useState<'Interval' | 'Cron'>('cron' in schedule.cadence ? 'Cron' : 'Interval')
  const [every, setEvery] = useState('cron' in schedule.cadence ? 1 : schedule.cadence.every)
  const [unit, setUnit] = useState<IntervalUnit>('cron' in schedule.cadence ? 'days' : schedule.cadence.unit)
  const [cron, setCron] = useState('cron' in schedule.cadence ? schedule.cadence.cron : '0 3 * * *')
  const cadence: Cadence = mode === 'Cron' ? { cron: cron.trim().replace(/\s+/g, ' ') } : { every, unit }
  const bad = mode === 'Cron' && !isCron(cron)
  return (
    <FormDialog
      title="Edit schedule"
      description={`${schedule.kind}: ${schedule.target}`}
      action="Save"
      ready={!bad && describeCadence(cadence) !== describeCadence(schedule.cadence)}
      onClose={onClose}
      onSubmit={() => onSave(cadence)}
    >
      <Tabs label="Kind of schedule" tabs={[{ value: 'Interval', label: 'Interval' }, { value: 'Cron', label: 'Cron' }]} value={mode} onChange={setMode} />
      {mode === 'Interval' ? (
        <SubField label="Run every">
          <Columns>
            <NumberField aria-label="Run every" min={1} max={999} value={every} onChange={setEvery} />
            <Select label="Unit" options={INTERVAL_UNITS} value={unit} onChange={setUnit} />
          </Columns>
        </SubField>
      ) : (
        <SubField label="Cron expression" help="Minute, hour, day of month, month, day of week, in UTC." error={bad ? 'Use five valid fields, like 0 3 * * 1-5.' : null}>
          <TextField aria-label="Cron expression" value={cron} invalid={bad} onChange={setCron} />
        </SubField>
      )}
    </FormDialog>
  )
}

/* Monitoring */
export function JobMonitoringPage() {
  const schedules = useCollection<Schedule>('schedules', SCHEDULES)
  const executions = useCollection<Execution>('executions', EXECUTIONS)
  const list = useList(executions.rows, {
    text: (row) => `${row.kind} ${row.target} ${row.detail}`,
    at: (row) => row.at,
    filters: [
      { label: 'Kind', of: (row) => row.kind },
      { label: 'Trigger', of: (row) => row.trigger },
      { label: 'Status', of: (row) => row.status },
    ],
    orders: { Time: (row) => row.at, Kind: (row) => row.kind, Target: (row) => row.target, 'Duration (s)': (row) => row.seconds },
  })
  const recent = executions.rows.filter((row) => row.at > NOW - DAY)
  const ran = recent.filter((row) => row.status !== 'Skipped')
  const failed = recent.filter((row) => row.status === 'Failed').length
  const average = ran.length ? ran.reduce((sum, row) => sum + row.seconds, 0) / ran.length : 0
  return (
    <Page
      title="Monitoring"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search runs...' }}
      actions={<RefreshButton done="Runs are up to date" />}
      above={
        <Kpis
          items={[
            ['Total jobs', String(schedules.rows.length)],
            ['Active jobs', String(schedules.rows.filter((row) => row.enabled).length)],
            ['24h success rate', ran.length ? `${Math.round(((ran.length - failed) / ran.length) * 100)}%` : '—'],
            ['24h executions', String(recent.length)],
            ['24h failed', String(failed)],
            ['24h avg duration', `${average.toFixed(1)}s`],
          ].map(([label, value]) => ({ key: label, label: <span className={styles.caps}>{label}</span>, value }))}
        />
      }
      filters={<ListFilters list={list} />}
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label="Recent runs"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.target}
        minWidth={1000}
        columns={[
          { header: 'Time', width: '200px', order: (row) => row.at, cell: (row) => formatDateTime(row.at) },
          { header: 'Kind', width: '144px', order: (row) => row.kind, cell: (row) => row.kind },
          { header: 'Target', order: (row) => row.target, cell: (row) => <NameCell name={row.target} /> },
          { header: 'Trigger', width: '84px', cell: (row) => row.trigger },
          { header: 'Status', width: '130px', cell: (row) => <Chip>{row.status}</Chip> },
          { header: 'Duration (s)', width: '112px', order: (row) => row.seconds, cell: (row) => (row.status === 'Skipped' ? '—' : row.seconds.toFixed(1)) },
          { header: 'Detail', width: '20%', cell: (row) => row.detail },
        ]}
      />
    </Page>
  )
}

/* Downtime windows */
const ZONES = ['Asia/Dubai', 'Asia/Riyadh', 'Africa/Cairo', 'Europe/London', 'America/New_York', 'UTC']

const MY_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone

const timeIn = (timeZone: string) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(Date.now())

/** Minutes the zone is ahead of UTC today. */
function offset(timeZone: string) {
  const now = new Date()
  const read = (zone: string) => Date.parse(`${now.toLocaleString('en-US', { timeZone: zone })} UTC`)
  return (read(timeZone) - read('UTC')) / 60_000
}

/** A window's times as they fall where the reader is. */
function localTimes({ start, end, timezone }: DowntimeWindow) {
  const shift = -new Date().getTimezoneOffset() - offset(timezone)
  const move = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number)
    const at = (((hours * 60 + minutes + shift) % 1440) + 1440) % 1440
    return `${String(Math.floor(at / 60)).padStart(2, '0')}:${String(at % 60).padStart(2, '0')}`
  }
  return `${move(start)}–${move(end)}`
}

const NEW_WINDOW: Omit<DowntimeWindow, 'id'> = { scope: 'All jobs', enabled: true, start: '02:00', end: '04:00', timezone: 'Asia/Dubai', days: [], concurrent: 0 }

export function DowntimeWindowsPage() {
  const windows = useCollection<DowntimeWindow>('downtime', DOWNTIME)
  const [editing, setEditing] = useState<DowntimeWindow | null>(null)
  const [removing, setRemoving] = useState<DowntimeWindow | null>(null)
  const list = useList(windows.rows, {
    text: (row) => `${row.scope} ${row.timezone} ${row.days.join(' ')}`,
    name: (row) => row.scope,
    filters: [
      { label: 'Scope', of: (row) => row.scope },
      { label: 'Status', of: (row) => (row.enabled ? 'Active' : 'Inactive') },
    ],
  })
  return (
    <Page
      title="Downtime Windows"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search windows...' }}
      actions={
        <Button icon={<Plus size={20} aria-hidden />} onClick={() => setEditing({ ...NEW_WINDOW, id: newId('downtime') })}>
          Create Window
        </Button>
      }
      filters={<ListFilters list={list} />}
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label="Downtime windows"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => `${row.scope}, ${row.start} to ${row.end}`}
        minWidth={1000}
        columns={[
          { header: 'Scope', cell: (row) => row.scope },
          { header: 'Status', width: '130px', cell: (row) => <Chip>{row.enabled ? 'Active' : 'Inactive'}</Chip> },
          { header: 'Start time', width: '100px', cell: (row) => row.start },
          { header: 'End time', width: '96px', cell: (row) => row.end },
          { header: 'Timezone', width: '130px', cell: (row) => row.timezone },
          { header: 'Downtime days', cell: (row) => row.days.join(', ') },
          { header: 'Max concurrent', width: '136px', cell: (row) => row.concurrent || 'None' },
          { header: 'Local time', width: '124px', cell: (row) => localTimes(row) },
        ]}
        actions={(row) => [
          { label: 'Edit window', icon: <PencilSimple size={20} aria-hidden />, run: () => setEditing(row) },
          { label: row.enabled ? 'Disable' : 'Enable', icon: <Power size={20} aria-hidden />, run: () => windows.patch(row.id, { enabled: !row.enabled }) },
          { label: 'Delete', icon: <Trash size={20} aria-hidden />, danger: true, run: () => setRemoving(row) },
        ]}
      />
      {editing ? (
        <DowntimeDialog
          window={editing}
          isNew={!windows.rows.some((row) => row.id === editing.id)}
          onClose={() => setEditing(null)}
          onSave={(next) => {
            windows.put(next)
            setEditing(null)
            toast('Downtime window saved')
          }}
        />
      ) : null}
      {removing ? (
        <ConfirmDialog title="Delete downtime window" action="Delete" onClose={() => setRemoving(null)} onConfirm={() => windows.remove(removing.id)}>
          Jobs run as usual between {removing.start} and {removing.end} again.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

function DowntimeDialog({ window: initial, isNew, onClose, onSave }: { window: DowntimeWindow; isNew: boolean; onClose: () => void; onSave: (window: DowntimeWindow) => void }) {
  const [value, setValue] = useState(initial)
  const set = (patch: Partial<DowntimeWindow>) => setValue({ ...value, ...patch })
  const empty = value.start !== '' && value.start === value.end
  return (
    <FormDialog
      title={isNew ? 'Create downtime window' : 'Edit downtime window'}
      description="Jobs due inside the window wait until it ends. One that ends before it starts runs past midnight."
      action={isNew ? 'Create' : 'Save'}
      ready={value.days.length > 0 && value.start !== '' && value.end !== '' && !empty && (isNew || JSON.stringify(value) !== JSON.stringify(initial))}
      onClose={onClose}
      onSubmit={() => onSave(value)}
    >
      <SubField label="Scope">
        <Select label="Scope" options={DOWNTIME_SCOPES} value={value.scope} onChange={(scope) => set({ scope })} />
      </SubField>
      <Columns>
        <SubField label="Start Time" required>
          <TextField type="time" aria-label="Start Time" value={value.start} onChange={(start) => set({ start })} />
        </SubField>
        <SubField label="End Time" required error={empty ? 'Pick a different end time.' : null}>
          <TextField type="time" aria-label="End Time" value={value.end} invalid={empty} onChange={(end) => set({ end })} />
        </SubField>
      </Columns>
      <SubField label="Timezone" help={`Current time in ${value.timezone}: ${timeIn(value.timezone)}`}>
        <div className={styles.beside}>
          <Select label="Timezone" icon={<Globe size={20} aria-hidden />} options={[...new Set([...ZONES, MY_ZONE])]} value={value.timezone} onChange={(timezone) => set({ timezone })} />
          <Button disabled={value.timezone === MY_ZONE} onClick={() => set({ timezone: MY_ZONE })}>
            Use mine
          </Button>
        </div>
      </SubField>
      <SubField label="Downtime Days" required>
        <MultiSelect label="Downtime Days" placeholder="Select days" icon={<CalendarBlank size={20} aria-hidden />} options={WEEKDAYS_SHORT} value={value.days} onChange={(days) => set({ days: WEEKDAYS_SHORT.filter((day) => days.includes(day)) })} />
      </SubField>
      <SubField label="Max Concurrent" help="How many jobs may still run at once. 0 stops them all.">
        <NumberField lead={<Stack size={20} aria-hidden />} aria-label="Max Concurrent" min={0} max={100} value={value.concurrent} onChange={(concurrent) => set({ concurrent })} />
      </SubField>
    </FormDialog>
  )
}

/* Settings */
export function SchedulerSettingsPage() {
  const form = useDraft('scheduler-limits', SCHEDULER_LIMITS)
  return (
    <Page title="Settings">
      <Column>
        <Card
          title="Scheduled Refresh Limits"
          description="These apply from the next scheduled refresh. Nothing needs a restart."
          footer={
            <SaveButton
              dirty={form.dirty}
              onSave={() => {
                form.save()
                toast('Scheduler settings saved')
              }}
            />
          }
        >
          <Row label="Refresh Dedup Window" help="A scheduled refresh is skipped when its asset was updated within this time.">
            <NumberField aria-label="Refresh Dedup Window" min={0} max={86_400} unit="seconds" value={form.value.dedup} onChange={(dedup) => form.set({ dedup })} />
          </Row>
          <Row label="Scheduled Query Timeout" help="A query that takes longer is stopped and counts as a failure.">
            <NumberField aria-label="Scheduled Query Timeout" min={1} max={3600} unit="seconds" value={form.value.timeout} onChange={(timeout) => form.set({ timeout })} />
          </Row>
          <Row label="Execution Log Retention" help="How long past runs stay in Monitoring.">
            <NumberField aria-label="Execution Log Retention" min={1} max={365} unit="days" value={form.value.retention} onChange={(retention) => form.set({ retention })} />
          </Row>
        </Card>
      </Column>
    </Page>
  )
}

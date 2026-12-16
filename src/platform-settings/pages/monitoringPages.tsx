import { useEffect, useState, type ReactNode } from 'react'
import { ArrowsClockwise, Bug, ChartBar, CopySimple, Info, MagnifyingGlass, Warning, WarningCircle, X } from '@phosphor-icons/react'
import { LEVELS, SERVICE_LOGS, newServiceLogs, type Level, type ServiceLog } from '../data/logs'
import { usageRows, type UsageRow } from '../data/monitoring'
import { DAY, HOUR, NOW } from '../data/time'
import { DataTable, Mono } from '../ui/DataTable'
import { Bars, StackedColumns } from '../ui/charts'
import type { Tone } from '../ui/chips'
import { Button, Chip, IconButton, MultiSelect, Select, Tabs, TextField, Toggle } from '../ui/controls'
import controls from '../ui/controls.module.css'
import { useBusy } from '../ui/demoState'
import { Card, Column, EmptyState, Kpis, Page } from '../ui/layout'
import { toast } from '../ui/toast'
import { bucketDays, sumBy } from './usage'
import styles from './pages.module.css'

/* Logs */
const LEVEL_LOOKS: Record<Level, { label: string; tone: Tone; icon: ReactNode }> = {
  DEBUG: { label: 'Debug', tone: 'neutral', icon: <Bug size={16} aria-hidden /> },
  INFO: { label: 'Info', tone: 'brand', icon: <Info size={16} aria-hidden /> },
  WARN: { label: 'Warn', tone: 'warning', icon: <Warning size={16} aria-hidden /> },
  ERROR: { label: 'Error', tone: 'negative', icon: <WarningCircle size={16} aria-hidden /> },
}
const levelLabel = (level: Level) => LEVEL_LOOKS[level].label

const AGES = [
  { value: 'any', label: 'Any time', ms: Infinity },
  { value: '15m', label: 'Last 15 minutes', ms: HOUR / 4 },
  { value: '1h', label: 'Last hour', ms: HOUR },
  { value: '6h', label: 'Last 6 hours', ms: 6 * HOUR },
  { value: '24h', label: 'Last 24 hours', ms: DAY },
] as const

const SERVICES = [...new Set(SERVICE_LOGS.map((row) => row.service))].sort()
const BATCH = 200
const AUTO_MS = 10_000

const utc = (at: number) => new Date(at).toISOString().replace('T', ' ').slice(0, 23)

export function ServiceLogsPage() {
  const [rows, setRows] = useState<readonly ServiceLog[]>(SERVICE_LOGS)
  const [now, setNow] = useState(() => Date.now())
  const [query, setQuery] = useState('')
  const [trace, setTrace] = useState('')
  const [levels, setLevels] = useState<readonly string[]>([])
  const [services, setServices] = useState<readonly string[]>([])
  const [age, setAge] = useState<(typeof AGES)[number]['value']>('any')
  const [auto, setAuto] = useState(false)
  const [limit, setLimit] = useState(BATCH)
  const { busy, run } = useBusy()

  const load = () => {
    setRows((prev) => [...newServiceLogs(), ...prev])
    setNow(Date.now())
  }
  useEffect(() => {
    if (!auto) return
    const timer = window.setInterval(() => {
      if (!document.hidden) load()
    }, AUTO_MS)
    return () => window.clearInterval(timer)
  }, [auto])

  const within = AGES.find((item) => item.value === age)?.ms ?? Infinity
  const needle = query.trim().toLowerCase()
  const matches = rows.filter(
    (row) =>
      row.at >= now - within &&
      (!levels.length || levels.includes(levelLabel(row.level))) &&
      (!services.length || services.includes(row.service)) &&
      (!needle || row.message.toLowerCase().includes(needle)) &&
      (!trace.trim() || row.trace.startsWith(trace.trim().toLowerCase())),
  )
  const shown = matches.slice(0, limit)
  const narrowed = Boolean(needle || trace.trim() || levels.length || services.length || age !== 'any')
  const clear = () => {
    setQuery('')
    setTrace('')
    setLevels([])
    setServices([])
    setAge('any')
  }
  return (
    <Page
      title="Logs"
      search={{ value: query, onChange: setQuery, placeholder: 'Search messages...' }}
      actions={
        <span className={styles.trace}>
          <TextField
            aria-label="Trace ID"
            placeholder="Search trace ID..."
            lead={<MagnifyingGlass size={16} aria-hidden />}
            value={trace}
            onChange={setTrace}
            tail={
              trace ? (
                <IconButton label="Clear trace ID" onClick={() => setTrace('')}>
                  <X size={14} aria-hidden />
                </IconButton>
              ) : undefined
            }
          />
        </span>
      }
      filters={
        <>
          <Select inline label="Time" options={AGES} value={age} onChange={setAge} />
          <MultiSelect inline label="Level" options={LEVELS.map(levelLabel)} value={levels} onChange={setLevels} />
          <MultiSelect inline label="Service" options={SERVICES} value={services} onChange={setServices} />
          {narrowed ? (
            <Button variant="flat" onClick={clear}>
              Clear filters
            </Button>
          ) : null}
        </>
      }
      status={
        <>
          <span role="status">
            Showing {shown.length} of {matches.length} {matches.length === 1 ? 'match' : 'matches'} · Updated {utc(now).slice(11, 19)} UTC
          </span>
          <span className={styles.push}>
            Auto Refresh
            <Toggle label="Auto refresh every 10 seconds" checked={auto} onChange={setAuto} />
            <Button size="sm" icon={<ArrowsClockwise size={16} aria-hidden />} busy={busy !== null} onClick={() => run('load', load, 500)}>
              Refresh
            </Button>
          </span>
        </>
      }
    >
      <DataTable
        label="Service logs"
        rows={shown}
        rowKey={(row) => row.id}
        rowName={(row) => row.message}
        minWidth={980}
        empty={
          <EmptyState title="No log lines match" action={<Button onClick={clear}>Clear filters</Button>}>
            Try a longer time or fewer filters.
          </EmptyState>
        }
        columns={[
          { header: 'Time (UTC)', width: '220px', cell: (row) => <Mono>{utc(row.at)}</Mono> },
          { header: 'Level', width: '100px', cell: (row) => <Chip tone={LEVEL_LOOKS[row.level].tone} icon={LEVEL_LOOKS[row.level].icon}>{levelLabel(row.level)}</Chip> },
          { header: 'Service', width: '140px', cell: (row) => row.service },
          { header: 'Message', cell: (row) => row.message },
          {
            header: 'Trace',
            width: '210px',
            cell: (row) => (
              <span className={controls.inline}>
                <button type="button" className={styles.traceLink} title="Show only this trace" onClick={() => setTrace(row.trace)}>
                  <Mono>{row.trace}</Mono>
                </button>
                <IconButton
                  label="Copy trace ID"
                  onClick={() =>
                    void navigator.clipboard.writeText(row.trace).then(
                      () => toast('Trace ID copied'),
                      () => toast('This browser refused to copy', 'negative'),
                    )
                  }
                >
                  <CopySimple size={16} aria-hidden />
                </IconButton>
              </span>
            ),
          },
        ]}
      />
      {matches.length > shown.length ? (
        <div className={styles.more}>
          <Button onClick={() => setLimit(limit + BATCH)}>Load older records</Button>
        </div>
      ) : null}
    </Page>
  )
}

/* Usage */
const PERIODS = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: '365', label: 'Last 12 months' },
] as const

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })
const tokens = (value: number) => compact.format(value)
const dollars = (value: number) => (value >= 100 ? `$${Math.round(value).toLocaleString('en-US')}` : `$${value.toFixed(2)}`)

const tokensOf = (row: UsageRow) => row.uncached + row.cached + row.output

export function UsagePage() {
  const rows = usageRows()
  const [period, setPeriod] = useState<(typeof PERIODS)[number]['value']>('30')
  const [models, setModels] = useState<readonly string[]>([])
  const [agents, setAgents] = useState<readonly string[]>([])
  const [users, setUsers] = useState<readonly string[]>([])
  const [metric, setMetric] = useState<'Tokens' | 'Cost'>('Tokens')
  const { busy, run } = useBusy()
  const days = Number(period)
  const names = (of: (row: UsageRow) => string) => [...new Set(rows.map(of))].sort()
  const used = rows.filter(
    (row) =>
      row.at > NOW - days * DAY && (!models.length || models.includes(row.model)) && (!agents.length || agents.includes(row.agent)) && (!users.length || users.includes(row.user)),
  )
  const sum = (of: (row: UsageRow) => number) => used.reduce((total, row) => total + of(row), 0)
  const uncached = sum((row) => row.uncached)
  const cached = sum((row) => row.cached)
  const output = sum((row) => row.output)
  const cost = sum((row) => row.cost)
  const inTokens = metric === 'Tokens'
  const measure = inTokens ? tokensOf : (row: UsageRow) => row.cost
  const format = inTokens ? tokens : dollars
  const people = sumBy(used, (row) => row.user, { tokens: tokensOf, calls: (row) => row.calls, cost: (row) => row.cost }).sort((a, b) => (inTokens ? b.tokens - a.tokens : b.cost - a.cost))
  return (
    <Page
      title="Usage"
      actions={
        <Button icon={<ArrowsClockwise size={20} aria-hidden />} busy={busy !== null} onClick={() => run('load', () => toast('Usage is up to date'))}>
          Refresh
        </Button>
      }
      filters={
        <>
          <Select inline label="Period" options={PERIODS} value={period} onChange={setPeriod} />
          <MultiSelect inline label="Models" options={names((row) => row.model)} value={models} onChange={setModels} />
          <MultiSelect inline label="Agents" options={names((row) => row.agent)} value={agents} onChange={setAgents} />
          <MultiSelect inline label="Users" options={names((row) => row.user)} value={users} onChange={setUsers} />
        </>
      }
      filtersEnd={<Tabs label="Metric" tabs={[{ value: 'Tokens', label: 'Tokens' }, { value: 'Cost', label: 'Cost' }]} value={metric} onChange={setMetric} />}
    >
      {used.length ? (
        <Column wide>
          <Kpis
            items={[
              { key: 'total', label: 'Total tokens', value: tokens(uncached + cached + output) },
              { key: 'input', label: 'Input', value: tokens(uncached + cached), note: `${Math.round((cached / Math.max(1, uncached + cached)) * 100)}% served from cache` },
              { key: 'output', label: 'Output', value: tokens(output) },
              { key: 'calls', label: 'Model calls', value: sum((row) => row.calls).toLocaleString('en-US') },
              { key: 'cost', label: 'Cost', value: dollars(cost), note: 'Models without a price not counted' },
            ]}
          />
          <Card title="Usage Over Time" description={inTokens ? 'Cached tokens are part of the input, not extra to it.' : 'What the priced models cost, in US dollars.'}>
            <StackedColumns
              label={`${metric} over time`}
              series={
                inTokens
                  ? [
                      { name: 'Uncached input', color: '--data-categorical-blue-600' },
                      { name: 'Cached input', color: '--data-categorical-yellow-600' },
                      { name: 'Output', color: '--data-categorical-pink-600' },
                    ]
                  : [{ name: 'Cost', color: '--data-categorical-blue-600' }]
              }
              points={bucketDays(used, days, NOW).map(({ label, rows: inBucket }) => {
                const total = (of: (row: UsageRow) => number) => inBucket.reduce((all, row) => all + of(row), 0)
                return { label, values: inTokens ? [total((row) => row.uncached), total((row) => row.cached), total((row) => row.output)] : [total((row) => row.cost)] }
              })}
              format={format}
            />
          </Card>
          <div className={styles.pair}>
            <Card title={`${metric} by Model`}>
              <Bars label={`${metric} by model`} format={format} items={sumBy(used, (row) => row.model, { value: measure })} />
            </Card>
            <Card title={`${metric} by Agent`}>
              <Bars label={`${metric} by agent`} format={format} items={sumBy(used, (row) => row.agent, { value: measure })} />
            </Card>
          </div>
          <Card title="Leaderboard" description="Who used the assistant most in this period.">
            <DataTable
              framed
              label="Leaderboard"
              minWidth={560}
              rows={people.slice(0, 10)}
              rowKey={(row) => row.name}
              rowName={(row) => row.name}
              columns={[
                { header: '#', width: '64px', cell: (row) => people.indexOf(row) + 1 },
                { header: 'User', cell: (row) => row.name },
                { header: 'Tokens', width: '120px', cell: (row) => tokens(row.tokens) },
                { header: 'Calls', width: '120px', cell: (row) => row.calls.toLocaleString('en-US') },
                { header: 'Cost', width: '120px', cell: (row) => dollars(row.cost) },
              ]}
            />
          </Card>
        </Column>
      ) : (
        <EmptyState
          icon={<ChartBar size={40} aria-hidden />}
          title="No Usage in This Range"
          action={
            <Button
              onClick={() => {
                setModels([])
                setAgents([])
                setUsers([])
              }}
            >
              Clear filters
            </Button>
          }
        >
          Usage appears once the assistant has answered a chat.
        </EmptyState>
      )}
    </Page>
  )
}

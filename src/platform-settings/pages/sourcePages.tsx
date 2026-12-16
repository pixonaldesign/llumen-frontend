import { useState, type ReactNode } from 'react'
import {
  ArrowSquareOut,
  ArrowsClockwise,
  CheckCircle,
  ClockClockwise,
  DiamondsFour,
  Key,
  ListChecks,
  MapPinLine,
  PencilSimple,
  Plug,
  Plus,
  SignOut,
  Sparkle,
  Storefront,
  Table,
  Trash,
  UploadSimple,
  XCircle,
} from '@phosphor-icons/react'
import { STUDIO_APIS, STUDIO_DATABASES, STUDIO_FILES, STUDIO_WORKSPACE_NAMES, ageMinutes } from '../../llumen-assistant/studio/studioData'
import { DATABASE_TYPES, DATA_FLOWS, DEFAULT_PORTS, JUNCTIONS, MARKETPLACE, ROUTES, type DataFlow, type MarketplaceProvider, type Source } from '../data/catalog'
import { NOW, formatAgo, formatDateTime } from '../data/time'
import { ConfirmDialog, Dialog, FormDialog } from '../ui/Dialog'
import { DataTable, ListFilters, NameCell, SortSelect } from '../ui/DataTable'
import { RowMenu, type RowAction } from '../ui/RowMenu'
import { Upload } from '../ui/Upload'
import { Button, CheckList, Checkbox, Chip, Chips, NumberField, RadioGroup, SecretField, Select, TextField } from '../ui/controls'
import controls from '../ui/controls.module.css'
import { newId, useBusy, useCollection, useDemoState } from '../ui/demoState'
import { CardGrid, Columns, EmptyState, Note, Page, SubField, Tile } from '../ui/layout'
import { toast } from '../ui/toast'
import { useList } from '../ui/useList'
import styles from './pages.module.css'

const ago = (label: string) => NOW - ageMinutes(label) * 60_000

const DATABASES: Source[] = STUDIO_DATABASES.map((row) => ({ ...row, tested: ago(row.updated) }))
const APIS: Source[] = STUDIO_APIS.map((row) => ({ ...row, type: row.auth, tested: ago(row.updated) }))
const FILES: Source[] = STUDIO_FILES.map((row) => ({ ...row, description: row.detail, tested: ago(row.tested) }))

/** A list of sources: the same table for databases, APIs and files, each with its own ways in and row actions. */
function SourcesPage({
  title,
  store,
  initial,
  placeholder,
  create,
  typeHeader = 'Type',
  kind,
}: {
  title: string
  store: string
  initial: Source[]
  placeholder: string
  create: { label: string; icon: ReactNode; dialog: (close: () => void, save: (source: Source) => void, source?: Source) => ReactNode }
  typeHeader?: string
  kind: 'database' | 'api' | 'file'
}) {
  const sources = useCollection<Source>(store, initial)
  const [editing, setEditing] = useState<Source | 'new' | null>(null)
  const [removing, setRemoving] = useState<Source | null>(null)
  const [browsing, setBrowsing] = useState<Source | null>(null)
  const [refreshing, setRefreshing] = useState<Source | null>(null)
  const list = useList(sources.rows, {
    text: (row) => `${row.name} ${row.description} ${row.type}`,
    name: (row) => row.name,
    updated: (row) => row.tested ?? 0,
    filters: [
      { label: typeHeader, of: (row) => row.type },
      { label: 'User Status', of: (row) => row.userStatus },
      { label: 'Agent Status', of: (row) => row.agentStatus },
    ],
    orders: { Name: (row) => row.name, [typeHeader]: (row) => row.type, 'Last tested': (row) => row.tested ?? 0 },
  })
  const test = (row: Source) => {
    sources.patch(row.id, { userStatus: 'Pending' })
    window.setTimeout(() => {
      sources.patch(row.id, { userStatus: 'Active', tested: Date.now() })
      toast(`Connected to ${row.name}`)
    }, 1200)
  }
  const analyze = (row: Source) => {
    sources.patch(row.id, { agentStatus: 'Analyzing' })
    window.setTimeout(() => sources.patch(row.id, { agentStatus: 'Active' }), 2400)
  }
  const actions = (row: Source): RowAction[] => [
    ...(kind === 'api' ? [] : [{ label: 'Browse schema', icon: <Table size={20} aria-hidden />, run: () => setBrowsing(row) }]),
    ...(kind === 'file'
      ? [{ label: 'Upload new version', icon: <UploadSimple size={20} aria-hidden />, run: () => setEditing(row) }]
      : [
          { label: 'Edit connection', icon: <PencilSimple size={20} aria-hidden />, run: () => setEditing(row) },
          { label: 'Test connection', icon: <Plug size={20} aria-hidden />, run: () => test(row) },
          { label: 'Refresh cached results', icon: <ClockClockwise size={20} aria-hidden />, run: () => setRefreshing(row) },
        ]),
    { label: 'Reanalyze source', icon: <Sparkle size={20} aria-hidden />, run: () => analyze(row) },
    { label: kind === 'file' ? 'Delete file' : 'Delete connection', icon: <Trash size={20} aria-hidden />, danger: true, run: () => setRemoving(row) },
  ]
  return (
    <Page
      title={title}
      search={{ value: list.query, onChange: list.setQuery, placeholder }}
      actions={
        <Button icon={create.icon} onClick={() => setEditing('new')}>
          {create.label}
        </Button>
      }
      filters={<ListFilters list={list} />}
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label={title}
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.name}
        minWidth={980}
        columns={[
          { header: 'Name', width: '42%', order: (row) => row.name, cell: (row) => <NameCell name={row.name} detail={row.description} /> },
          { header: typeHeader, order: (row) => row.type, cell: (row) => row.type },
          { header: 'User status', width: '130px', cell: (row) => <Chip>{row.userStatus}</Chip> },
          { header: 'Agent status', width: '130px', cell: (row) => <Chip>{row.agentStatus}</Chip> },
          { header: 'Last tested', width: '140px', order: (row) => row.tested ?? 0, cell: (row) => formatAgo(row.tested) },
        ]}
        actions={actions}
      />
      {editing
        ? create.dialog(
            () => setEditing(null),
            (next) => {
              sources.put(next)
              setEditing(null)
              if (next.agentStatus === 'Analyzing') window.setTimeout(() => sources.patch(next.id, { agentStatus: 'Active' }), 2400)
              toast(`${next.name} saved`)
            },
            editing === 'new' ? undefined : editing,
          )
        : null}
      {browsing ? <SchemaDialog source={browsing} onClose={() => setBrowsing(null)} /> : null}
      {refreshing ? (
        <ConfirmDialog
          title="Refresh cached results"
          action="Refresh"
          danger={false}
          onClose={() => setRefreshing(null)}
          onConfirm={() => toast(`Assets on ${refreshing.name} will query it again`)}
        >
          Every asset built on {refreshing.name} queries it again the next time someone views it. Nothing is deleted.
        </ConfirmDialog>
      ) : null}
      {removing ? (
        <ConfirmDialog
          title={kind === 'file' ? 'Delete file' : 'Delete connection'}
          action="Delete"
          onClose={() => setRemoving(null)}
          onConfirm={() => sources.remove(removing.id)}
        >
          Assets and filters that read from {removing.name} stop updating. This can&rsquo;t be undone.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

const SCHEMA: [table: string, columns: [name: string, type: string][]][] = [
  ['sites', [['id', 'integer'], ['name', 'text'], ['district', 'text'], ['location', 'geometry']]],
  ['readings', [['site_id', 'integer'], ['recorded_at', 'timestamp'], ['value', 'numeric'], ['quality', 'text']]],
  ['events', [['id', 'integer'], ['site_id', 'integer'], ['started_at', 'timestamp'], ['severity', 'text']]],
]

function SchemaDialog({ source, onClose }: { source: Source; onClose: () => void }) {
  const [searchable, setSearchable] = useDemoState<readonly string[]>(`schema:${source.id}`, ['sites.name', 'sites.district'])
  return (
    <Dialog
      title={`${source.name} schema`}
      description="Tick the columns whose values the assistant can search, such as place names."
      onClose={onClose}
      footer={
        <Button variant="solid" onClick={onClose}>
          Done
        </Button>
      }
    >
      {SCHEMA.map(([table, columns]) => (
        <SubField key={table} label={table}>
          <CheckList>
            {columns.map(([name, type]) => {
              const key = `${table}.${name}`
              return (
                <Checkbox
                  key={key}
                  help={type}
                  checked={searchable.includes(key)}
                  disabled={type !== 'text'}
                  onChange={(on) => setSearchable(on ? [...searchable, key] : searchable.filter((item) => item !== key))}
                >
                  {name}
                </Checkbox>
              )
            })}
          </CheckList>
        </SubField>
      ))}
    </Dialog>
  )
}

type SourceDialogProps = { source?: Source; onClose: () => void; onSave: (source: Source) => void }

type DatabaseType = (typeof DATABASE_TYPES)[number]

function DatabaseDialog({ source, onClose, onSave }: SourceDialogProps) {
  const [type, setType] = useState<DatabaseType>((source?.type as DatabaseType | undefined) ?? 'PostgreSQL')
  const [name, setName] = useState(source?.name ?? '')
  const [description, setDescription] = useState(source?.description ?? '')
  const [host, setHost] = useState(source ? 'db.example.com' : '')
  const [port, setPort] = useState(DEFAULT_PORTS[type] ?? 443)
  const [database, setDatabase] = useState(source ? 'city' : '')
  const [username, setUsername] = useState(source ? 'llumen_reader' : '')
  const [password, setPassword] = useState('')
  const [file, setFile] = useState('')
  const { busy, run } = useBusy()
  const isFile = type === 'SQLite'
  const filled = isFile ? Boolean(source || file) : host !== '' && database !== '' && username !== '' && (source || password !== '')
  return (
    <FormDialog
      title={source ? 'Edit database connection' : 'Create database connection'}
      description="Use an account that can only read. Passwords are encrypted when saved."
      width={700}
      action={source ? 'Save & Test' : 'Create & Test Connection'}
      ready={name.trim() !== '' && Boolean(filled)}
      busy={busy !== null}
      onClose={onClose}
      onSubmit={() =>
        run('test', () =>
          onSave({ id: source?.id ?? newId('db'), name: name.trim(), description, type, userStatus: 'Active', agentStatus: source?.agentStatus ?? 'Analyzing', tested: Date.now() }),
        )
      }
    >
      <SubField label="Database type" help={source ? 'The type is fixed once a connection exists.' : undefined}>
        <Select
          label="Database type"
          options={DATABASE_TYPES}
          value={type}
          disabled={Boolean(source)}
          onChange={(next) => {
            setType(next)
            setPort(DEFAULT_PORTS[next] ?? 443)
          }}
        />
      </SubField>
      <Columns>
        <SubField label="Name" required>
          <TextField aria-label="Name" value={name} onChange={setName} />
        </SubField>
        <SubField label="Description">
          <TextField aria-label="Description" value={description} onChange={setDescription} />
        </SubField>
      </Columns>
      {isFile ? (
        <Upload title={file || 'SQLite file'} hint=".db, .sqlite or .sqlite3" accept=".db,.sqlite,.sqlite3" onFiles={([picked]) => setFile(picked.name)} />
      ) : (
        <>
          <Columns>
            <SubField label="Host" required>
              <TextField aria-label="Host" placeholder="db.example.com" value={host} onChange={setHost} />
            </SubField>
            <SubField label="Port" required>
              <NumberField aria-label="Port" min={1} max={65535} value={port} onChange={setPort} />
            </SubField>
          </Columns>
          <SubField label="Database name" required>
            <TextField aria-label="Database name" value={database} onChange={setDatabase} />
          </SubField>
          <Columns>
            <SubField label="Username" required>
              <TextField aria-label="Username" value={username} onChange={setUsername} />
            </SubField>
            <SubField label="Password" required={!source}>
              <SecretField aria-label="Password" stored={Boolean(source)} value={password} onChange={setPassword} />
            </SubField>
          </Columns>
        </>
      )}
    </FormDialog>
  )
}

const AUTH_TYPES = ['No Auth', 'API Key', 'Bearer Token', 'Basic Auth', 'Client Credentials'] as const

function ApiDialog({ source, onClose, onSave }: SourceDialogProps) {
  const [name, setName] = useState(source?.name ?? '')
  const [description, setDescription] = useState(source?.description ?? '')
  const [url, setUrl] = useState(source ? 'https://api.example.com' : '')
  const [auth, setAuth] = useState<(typeof AUTH_TYPES)[number]>((source?.type as (typeof AUTH_TYPES)[number] | undefined) ?? 'No Auth')
  const [secret, setSecret] = useState('')
  const [user, setUser] = useState('')
  const [scope, setScope] = useState<'Global' | 'Workspace' | 'Private'>('Global')
  const [skipTls, setSkipTls] = useState(false)
  const badUrl = url !== '' && !/^https?:\/\/.+/.test(url)
  const named = auth === 'Basic Auth' ? 'Username' : auth === 'Client Credentials' ? 'Client ID' : null
  const secretName = { 'No Auth': '', 'API Key': 'Key', 'Bearer Token': 'Token', 'Basic Auth': 'Password', 'Client Credentials': 'Client secret' }[auth]
  return (
    <FormDialog
      title={source ? 'Edit API collection' : 'Create API collection'}
      description="A collection holds requests that share an address and a sign-in."
      width={700}
      action={source ? 'Save' : 'Create Collection'}
      ready={name.trim() !== '' && url !== '' && !badUrl}
      onClose={onClose}
      onSubmit={() => onSave({ id: source?.id ?? newId('api'), name: name.trim(), description, type: auth, userStatus: 'Active', agentStatus: source?.agentStatus ?? 'Analyzing', tested: Date.now() })}
    >
      {source ? null : (
        <SubField label="Visibility">
          <RadioGroup
            label="Visibility"
            options={[
              { value: 'Global', label: 'Global', detail: 'Every workspace and user' },
              { value: 'Workspace', label: 'Workspace', detail: 'Only the current workspace' },
              { value: 'Private', label: 'Private', detail: 'Only you' },
            ]}
            value={scope}
            onChange={setScope}
          />
        </SubField>
      )}
      <Columns>
        <SubField label="Collection name" required>
          <TextField aria-label="Collection name" value={name} onChange={setName} />
        </SubField>
        <SubField label="Description">
          <TextField aria-label="Description" value={description} onChange={setDescription} />
        </SubField>
      </Columns>
      <SubField label="Base URL" required error={badUrl ? 'Start with https:// or http://.' : null}>
        <TextField aria-label="Base URL" placeholder="https://api.example.com" value={url} invalid={badUrl} onChange={setUrl} />
      </SubField>
      <SubField label="Authorization">
        <Select label="Authorization" options={AUTH_TYPES} value={auth} onChange={setAuth} />
      </SubField>
      {secretName ? (
        <Columns>
          {named ? (
            <SubField label={named}>
              <TextField aria-label={named} value={user} onChange={setUser} />
            </SubField>
          ) : null}
          <SubField label={secretName}>
            <SecretField aria-label={secretName} stored={Boolean(source)} value={secret} onChange={setSecret} />
          </SubField>
        </Columns>
      ) : null}
      <Checkbox checked={skipTls} onChange={setSkipTls} help="Only for self-signed certificates on a network you trust">
        Skip TLS certificate verification
      </Checkbox>
    </FormDialog>
  )
}

const FILE_TYPES = ['csv', 'xlsx', 'json', 'geojson', 'parquet', 'zip']

function FileDialog({ source, onClose, onSave }: SourceDialogProps) {
  const [file, setFile] = useState<File | null>(null)
  const [name, setName] = useState(source?.name ?? '')
  const [error, setError] = useState<string | null>(null)
  const [duplicates, setDuplicates] = useState('Keep the last one')
  const { busy, run } = useBusy()
  const type = file?.name.split('.').pop() ?? ''
  return (
    <FormDialog
      title={source ? `Upload a new version of ${source.name}` : 'Upload data file'}
      description="Each file becomes a table the assistant and your assets can query."
      action="Start import"
      ready={file !== null && name.trim() !== ''}
      busy={busy !== null}
      onClose={onClose}
      onSubmit={() =>
        run('import', () =>
          onSave({
            id: source?.id ?? newId('file'),
            name: name.trim(),
            description: `Table from ${file?.name}`,
            type: type.charAt(0).toUpperCase() + type.slice(1).toLowerCase(),
            userStatus: 'Active',
            agentStatus: 'Analyzing',
            tested: Date.now(),
          }),
        )
      }
    >
      <Upload
        title={file?.name ?? 'Drop a file here'}
        hint="CSV, XLSX, JSON, GeoJSON, Parquet, ZIP • Max size: 100MB"
        accept={FILE_TYPES.map((item) => `.${item}`).join(',')}
        action={file ? 'Choose another' : 'Browse files'}
        onFiles={([picked]) => {
          const kind = picked.name.split('.').pop()?.toLowerCase() ?? ''
          const problem = !FILE_TYPES.includes(kind)
            ? `${picked.name} is not a supported format.`
            : picked.size > 100 * 1024 * 1024
              ? `${picked.name} is larger than 100 MB.`
              : null
          setError(problem)
          if (problem) return
          setFile(picked)
          if (!name) setName(picked.name.replace(/\.[^.]+$/, ''))
        }}
      />
      {error ? <SubField label="File" error={error}>{null}</SubField> : null}
      <SubField label="Source name" required>
        <TextField aria-label="Source name" value={name} onChange={setName} />
      </SubField>
      <SubField label="If the same row appears twice">
        <Select label="If the same row appears twice" options={['Keep the last one', 'Keep the first one', 'Keep both']} value={duplicates} onChange={setDuplicates} />
      </SubField>
    </FormDialog>
  )
}

const plus = <Plus size={20} aria-hidden />

export const DatabasesPage = () => (
  <SourcesPage
    title="Database"
    store="databases"
    initial={DATABASES}
    kind="database"
    placeholder="Search databases..."
    create={{ label: 'Create Connection', icon: plus, dialog: (close, save, source) => <DatabaseDialog source={source} onClose={close} onSave={save} /> }}
  />
)

export const ApisPage = () => (
  <SourcesPage
    title="APIs"
    store="apis"
    initial={APIS}
    kind="api"
    typeHeader="Authorization"
    placeholder="Search APIs..."
    create={{ label: 'Create Connection', icon: plus, dialog: (close, save, source) => <ApiDialog source={source} onClose={close} onSave={save} /> }}
  />
)

export const FilesPage = () => (
  <SourcesPage
    title="Files"
    store="files"
    initial={FILES}
    kind="file"
    placeholder="Search files..."
    create={{
      label: 'Upload File',
      icon: <UploadSimple size={20} aria-hidden />,
      dialog: (close, save, source) => <FileDialog source={source} onClose={close} onSave={save} />,
    }}
  />
)

/* Data flows */
const FLOW_HOMES = ['Private Workspace', ...STUDIO_WORKSPACE_NAMES]

export function DataFlowsPage() {
  const flows = useCollection<DataFlow>('flows', DATA_FLOWS)
  const [editing, setEditing] = useState<DataFlow | null>(null)
  const [removing, setRemoving] = useState<DataFlow | null>(null)
  const list = useList(flows.rows, {
    text: (row) => `${row.name} ${row.workspace}`,
    name: (row) => row.name,
    updated: (row) => row.updated,
    filters: [
      { label: 'Status', of: (row) => row.status },
      { label: 'Workspace', of: (row) => row.workspace },
    ],
    orders: { Name: (row) => row.name, Workspace: (row) => row.workspace, Updated: (row) => row.updated },
  })
  return (
    <Page
      title="Data Flows"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search data flows...' }}
      actions={
        <Button icon={plus} onClick={() => setEditing({ id: newId('flow'), name: '', workspace: FLOW_HOMES[0], status: 'Draft', updated: 0 })}>
          Create Data Flow
        </Button>
      }
      filters={<ListFilters list={list} />}
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label="Data flows"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.name}
        columns={[
          { header: 'Name', width: '44%', order: (row) => row.name, cell: (row) => <NameCell name={row.name} /> },
          { header: 'Workspace', order: (row) => row.workspace, cell: (row) => row.workspace },
          { header: 'Status', width: '140px', cell: (row) => <Chip>{row.status}</Chip> },
          { header: 'Updated', width: '200px', order: (row) => row.updated, cell: (row) => formatDateTime(row.updated) },
        ]}
        actions={(row) => [
          { label: 'Edit flow', icon: <PencilSimple size={20} aria-hidden />, run: () => setEditing(row) },
          {
            label: row.status === 'Draft' ? 'Publish' : 'Unpublish',
            icon: row.status === 'Draft' ? <CheckCircle size={20} aria-hidden /> : <XCircle size={20} aria-hidden />,
            run: () => flows.patch(row.id, { status: row.status === 'Draft' ? 'Published' : 'Draft', updated: Date.now() }),
          },
          { label: 'Delete', icon: <Trash size={20} aria-hidden />, danger: true, run: () => setRemoving(row) },
        ]}
      />
      {editing ? (
        <FlowDialog
          flow={editing}
          isNew={!flows.rows.some((row) => row.id === editing.id)}
          onClose={() => setEditing(null)}
          onSave={(next) => {
            flows.put({ ...next, updated: Date.now() })
            setEditing(null)
            toast('Data flow saved')
          }}
        />
      ) : null}
      {removing ? (
        <ConfirmDialog title="Delete data flow" action="Delete" onClose={() => setRemoving(null)} onConfirm={() => flows.remove(removing.id)}>
          {removing.name} stops feeding the assets and filters that use it. This can&rsquo;t be undone.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

function FlowDialog({ flow, isNew, onClose, onSave }: { flow: DataFlow; isNew: boolean; onClose: () => void; onSave: (flow: DataFlow) => void }) {
  const [value, setValue] = useState(flow)
  return (
    <FormDialog
      title={isNew ? 'Create data flow' : 'Edit data flow'}
      description="A data flow joins and reshapes sources. Others can use it once it is published."
      action={isNew ? 'Create' : 'Save'}
      ready={value.name.trim() !== ''}
      onClose={onClose}
      onSubmit={() => onSave(value)}
    >
      <SubField label="Name" required>
        <TextField aria-label="Name" value={value.name} onChange={(name) => setValue({ ...value, name })} />
      </SubField>
      <SubField label="Workspace" help={isNew ? 'A private workspace is only for you.' : 'A flow stays in the workspace it was made in.'}>
        <Select label="Workspace" options={FLOW_HOMES} value={value.workspace} disabled={!isNew} onChange={(workspace) => setValue({ ...value, workspace })} />
      </SubField>
    </FormDialog>
  )
}

/* ML models */
const ML_SOURCES = ['Cloud endpoint', 'Upload model file', 'Snowflake ML', 'Databricks ML'] as const

export function MlModelsPage() {
  const models = useCollection<Source>('ml-models', [])
  const [editing, setEditing] = useState(false)
  const [removing, setRemoving] = useState<Source | null>(null)
  const list = useList(models.rows, {
    text: (row) => `${row.name} ${row.description}`,
    name: (row) => row.name,
    updated: (row) => row.tested ?? 0,
    filters: [{ label: 'Type', of: (row) => row.type }],
  })
  return (
    <Page
      title="ML Models"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search models...' }}
      actions={
        <Button icon={plus} onClick={() => setEditing(true)}>
          Create Connection
        </Button>
      }
      filters={models.rows.length ? <ListFilters list={list} /> : undefined}
      filtersEnd={models.rows.length ? <SortSelect list={list} /> : undefined}
    >
      <DataTable
        label="ML models"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.name}
        empty={
          <EmptyState
            fill
            icon={<DiamondsFour size={32} aria-hidden />}
            title="No Models Registered"
            action={
              <Button variant="solid" onClick={() => setEditing(true)}>
                Create Connection
              </Button>
            }
          >
            Create your first deployed model connection to enable predictions across your workspace.
          </EmptyState>
        }
        columns={[
          { header: 'Name', width: '44%', cell: (row) => <NameCell name={row.name} detail={row.description} /> },
          { header: 'Type', cell: (row) => row.type },
          { header: 'Status', width: '130px', cell: (row) => <Chip>{row.userStatus}</Chip> },
          { header: 'Last tested', width: '160px', cell: (row) => formatAgo(row.tested) },
        ]}
        actions={(row) => [{ label: 'Delete connection', icon: <Trash size={20} aria-hidden />, danger: true, run: () => setRemoving(row) }]}
      />
      {editing ? (
        <MlModelDialog
          onClose={() => setEditing(false)}
          onSave={(next) => {
            models.put(next)
            setEditing(false)
            toast(`${next.name} registered`)
          }}
        />
      ) : null}
      {removing ? (
        <ConfirmDialog title="Delete connection" action="Delete" onClose={() => setRemoving(null)} onConfirm={() => models.remove(removing.id)}>
          Assets that use predictions from {removing.name} stop updating.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

function MlModelDialog({ onClose, onSave }: { onClose: () => void; onSave: (source: Source) => void }) {
  const [from, setFrom] = useState<(typeof ML_SOURCES)[number]>('Cloud endpoint')
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [token, setToken] = useState('')
  const [file, setFile] = useState('')
  const [row, setRow] = useState('{ "temperature": 41, "humidity": 62 }')
  const [result, setResult] = useState<{ text: string; ok: boolean } | null>(null)
  const { busy, run } = useBusy()
  const endpoint = from === 'Cloud endpoint' || from === 'Databricks ML'
  const filled = name.trim() !== '' && (endpoint ? /^https?:\/\/.+/.test(url) : from === 'Upload model file' ? file !== '' : true)
  const tryIt = () => {
    try {
      JSON.parse(row)
    } catch {
      setResult({ text: 'The row is not valid JSON.', ok: false })
      return
    }
    run('test', () => setResult({ text: 'Prediction: 0.82', ok: true }))
  }
  const change = <T,>(set: (value: T) => void) => (value: T) => {
    set(value)
    setResult(null)
  }
  return (
    <FormDialog
      title="Create model connection"
      description="Connect a deployed model so assets and flows can use its predictions."
      width={700}
      action="Save"
      ready={filled && (!endpoint || result?.ok === true)}
      onClose={onClose}
      onSubmit={() => onSave({ id: newId('ml'), name: name.trim(), description: file || url || from, type: from, userStatus: 'Active', agentStatus: 'Active', tested: Date.now() })}
    >
      <SubField label="Source">
        <Select label="Source" options={ML_SOURCES} value={from} onChange={change(setFrom)} />
      </SubField>
      <SubField label="Model name" required>
        <TextField aria-label="Model name" value={name} onChange={setName} />
      </SubField>
      {endpoint ? (
        <>
          <SubField label="Prediction URL" required>
            <TextField aria-label="Prediction URL" placeholder="https://…" value={url} onChange={change(setUrl)} />
          </SubField>
          <SubField label="Access token">
            <SecretField aria-label="Access token" value={token} onChange={change(setToken)} />
          </SubField>
          <SubField label="Test the connection" help="One row of features as JSON. The model is saved only if the test returns a prediction." error={result && !result.ok ? result.text : null}>
            <textarea className={controls.textarea} data-code aria-label="Features" value={row} onChange={(event) => change(setRow)(event.target.value)} />
            <span className={controls.inline}>
              <Button size="sm" busy={busy !== null} disabled={!filled} onClick={tryIt}>
                Run test
              </Button>
              {result?.ok ? <Chip tone="positive">{result.text}</Chip> : null}
            </span>
          </SubField>
        </>
      ) : from === 'Upload model file' ? (
        <Upload title={file || 'Model file'} hint=".joblib, .pkl, .onnx, .pt, .h5, .xgb or .lgb • Max size: 500MB" accept=".joblib,.pkl,.onnx,.pt,.h5,.xgb,.lgb" onFiles={([picked]) => setFile(picked.name)} />
      ) : (
        <Note>Uses the service account set under Organization, Connections.</Note>
      )}
    </FormDialog>
  )
}

/* Marketplace */
export function MarketplacePage() {
  const providers = useCollection<MarketplaceProvider>('marketplace', MARKETPLACE)
  const [connecting, setConnecting] = useState<MarketplaceProvider | null>(null)
  const [choosing, setChoosing] = useState<MarketplaceProvider | null>(null)
  const [leaving, setLeaving] = useState<MarketplaceProvider | null>(null)
  const { busy, run } = useBusy()
  const [query, setQuery] = useState('')
  const shown = providers.rows.filter((row) => `${row.name} ${row.description} ${row.operations.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase()))
  const analyze = (id: string) => {
    providers.patch(id, { agent: 'Analyzing' })
    window.setTimeout(() => providers.patch(id, { agent: 'Active' }), 2400)
  }
  return (
    <Page title="Marketplace" search={{ value: query, onChange: setQuery, placeholder: 'Search providers...' }}>
      <p className={styles.intro}>
        Data providers you can turn on for the whole organization. Once one is onboarded, the assistant and the chat context picker can use it. It is managed here, not
        under Sources.
      </p>
      {shown.length ? (
        ([['Connected providers', true], ['Available providers', false]] as const).map(([title, onboarded]) => {
          const group = shown.filter((row) => row.onboarded === onboarded)
          return group.length ? (
            <section key={title} aria-label={title}>
              <h2 className={styles.groupTitle}>{title} ({group.length})</h2>
              <CardGrid>
                {group.map((row) => (
                  <Tile key={row.id}>
                    <div className={styles.modelHead}>
                      <Storefront size={32} aria-hidden />
                      <div className={styles.modelText}>
                        <h2 className={styles.tileTitle}>{row.name}</h2>
                        <Chip>{row.onboarded ? 'Onboarded' : 'Available'}</Chip>
                      </div>
                      {row.onboarded ? (
                        <RowMenu
                          label={row.name}
                          actions={[
                            {
                              label: 'Test',
                              icon: <ListChecks size={20} aria-hidden />,
                              run: () =>
                                run(row.id, () => {
                                  providers.patch(row.id, { tested: Date.now(), passed: true })
                                  toast(`${row.name} answered`)
                                }),
                            },
                            { label: 'Update credential', icon: <Key size={20} aria-hidden />, run: () => setConnecting(row) },
                            ...(row.hasJunctions ? [{ label: 'Manage junctions & routes', icon: <MapPinLine size={20} aria-hidden />, run: () => setChoosing(row) }] : []),
                            { label: 'Reanalyze', icon: <ArrowsClockwise size={20} aria-hidden />, run: () => analyze(row.id) },
                            { label: 'Offboard', icon: <SignOut size={20} aria-hidden />, danger: true, run: () => setLeaving(row) },
                          ]}
                        />
                      ) : null}
                    </div>
                    <p className={styles.tileBody}>{row.description}</p>
                    <Chips items={row.operations} />
                    <a className={styles.docs} href={row.docs} target="_blank" rel="noreferrer">
                      Provider documentation
                      <ArrowSquareOut size={16} aria-hidden />
                    </a>
                    <div className={styles.tileFoot}>
                      {row.onboarded ? (
                        <>
                          <span className={controls.inline}>
                            <ListChecks size={16} aria-hidden />
                            {busy === row.id ? 'Testing...' : formatAgo(row.tested)}
                            {row.passed ? <CheckCircle className={styles.good} size={16} aria-label="Passed" /> : <XCircle className={styles.bad} size={16} aria-label="Failed" />}
                          </span>
                          <span className={controls.inline}>
                            Agent: <Chip>{row.agent}</Chip>
                          </span>
                        </>
                      ) : (
                        <Button onClick={() => setConnecting(row)}>Onboard</Button>
                      )}
                    </div>
                  </Tile>
                ))}
              </CardGrid>
            </section>
          ) : null
        })
      ) : (
        <EmptyState title="No providers match" action={<Button onClick={() => setQuery('')}>Clear search</Button>}>
          Try another name or kind of data.
        </EmptyState>
      )}
      {connecting ? (
        <CredentialDialog
          provider={connecting}
          onClose={() => setConnecting(null)}
          onSave={() => {
            const first = !connecting.onboarded
            providers.patch(connecting.id, { onboarded: true, tested: Date.now(), passed: true })
            setConnecting(null)
            if (first) analyze(connecting.id)
            toast(first ? `${connecting.name} onboarded. The agent is indexing it.` : 'Credential updated')
          }}
        />
      ) : null}
      {choosing ? <JunctionsDialog provider={choosing} onClose={() => setChoosing(null)} /> : null}
      {leaving ? (
        <ConfirmDialog
          title={`Offboard ${leaving.name}`}
          action="Offboard"
          onClose={() => setLeaving(null)}
          onConfirm={() => providers.patch(leaving.id, { onboarded: false, agent: 'Inactive', tested: null, passed: false })}
        >
          Its credential is removed, along with the ready-made assets and filters that came with it.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

function CredentialDialog({ provider, onClose, onSave }: { provider: MarketplaceProvider; onClose: () => void; onSave: () => void }) {
  const [value, setValue] = useState('')
  const { busy, run } = useBusy()
  return (
    <FormDialog
      title={provider.onboarded ? `Update ${provider.name}` : `Onboard ${provider.name}`}
      description="The credential is encrypted when saved and never shown again."
      action={provider.onboarded ? 'Update' : 'Onboard'}
      ready={value.trim() !== ''}
      busy={busy !== null}
      onClose={onClose}
      onSubmit={() => run('save', onSave)}
    >
      <SubField label={provider.credential} required help="What it can reach depends on your plan with the provider.">
        <SecretField aria-label={provider.credential} stored={provider.onboarded} value={value} onChange={setValue} />
      </SubField>
    </FormDialog>
  )
}

const WATCHED = [...JUNCTIONS.slice(0, 3), ...ROUTES.slice(0, 2)]

function JunctionsDialog({ provider, onClose }: { provider: MarketplaceProvider; onClose: () => void }) {
  const [saved, setSaved] = useDemoState<readonly string[]>(`junctions:${provider.id}`, WATCHED)
  const [picked, setPicked] = useState(saved)
  const group = (label: string, items: readonly string[]) => (
    <SubField label={label} help={`${items.filter((item) => picked.includes(item)).length} of ${items.length} watched`}>
      <CheckList>
        {items.map((item) => (
          <Checkbox key={item} checked={picked.includes(item)} onChange={(on) => setPicked(on ? [...picked, item] : picked.filter((other) => other !== item))}>
            {item}
          </Checkbox>
        ))}
      </CheckList>
    </SubField>
  )
  return (
    <FormDialog
      title="Junctions & routes"
      description={`What ${provider.name} collects live and past figures for.`}
      action="Save"
      onClose={onClose}
      onSubmit={() => {
        setSaved(picked)
        onClose()
        toast('Junctions and routes saved')
      }}
    >
      {group('Junctions', JUNCTIONS)}
      {group('Routes', ROUTES)}
    </FormDialog>
  )
}

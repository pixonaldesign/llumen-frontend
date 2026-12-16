import { useState, type ReactNode } from 'react'
import { CloudArrowUp, HardDrives, OpenAiLogo, PencilSimple, Plus, Snowflake, Trash } from '@phosphor-icons/react'
import { AGENTS, MODELS, MODEL_TYPES, PROVIDERS, PROVIDER_MODELS, type Agent, type AiModel, type ModelType, type Provider } from '../data/catalog'
import claude from '../assets/claude.svg'
import gemini from '../assets/gemini.svg'
import { formatDateTime } from '../data/time'
import { ConfirmDialog, FormDialog } from '../ui/Dialog'
import { DataTable, ListFilters, NameCell, SortSelect } from '../ui/DataTable'
import { RowMenu } from '../ui/RowMenu'
import { Button, Chip, NumberField, SecretField, Select, TextField } from '../ui/controls'
import controls from '../ui/controls.module.css'
import { newId, useBusy, useCollection } from '../ui/demoState'
import { CardGrid, Columns, EmptyState, Page, SubField, Tile } from '../ui/layout'
import { toast } from '../ui/toast'
import { useList } from '../ui/useList'
import styles from './pages.module.css'

const PROVIDER_ICONS: Record<Provider, ReactNode> = {
  anthropic: <img src={claude} width={40} height={40} alt="" />,
  openai: <OpenAiLogo size={40} aria-hidden />,
  google: <img src={gemini} width={40} height={40} alt="" />,
  azure: <CloudArrowUp size={40} aria-hidden />,
  snowflake: <Snowflake size={40} aria-hidden />,
  custom: <HardDrives size={40} aria-hidden />,
}

const PROVIDER_OPTIONS = (Object.keys(PROVIDERS) as Provider[]).map((value) => ({ value, label: PROVIDERS[value] }))

const NEW_MODEL: Omit<AiModel, 'id'> = {
  name: '',
  provider: 'anthropic',
  model: '',
  type: 'Text Generation',
  description: '',
  baseUrl: '',
  context: 128_000,
  inputPrice: '',
  outputPrice: '',
  updated: 0,
}

export function AiModelsPage() {
  const models = useCollection<AiModel>('models', MODELS)
  const agents = useCollection<Agent>('agents', AGENTS)
  const [editing, setEditing] = useState<AiModel | null>(null)
  const [removing, setRemoving] = useState<AiModel | null>(null)
  const list = useList(models.rows, {
    text: (row) => `${row.name} ${row.model} ${PROVIDERS[row.provider]}`,
    name: (row) => row.name,
    updated: (row) => row.updated,
  })
  const users = removing ? agents.rows.filter((agent) => agent.model === removing.id) : []
  const add = (
    <Button icon={<Plus size={20} aria-hidden />} onClick={() => setEditing({ ...NEW_MODEL, id: newId('model') })}>
      Add New Model
    </Button>
  )
  return (
    <Page
      title="AI Models"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search models...' }}
      actions={add}
      filtersEnd={<SortSelect list={list} />}
    >
      {list.matches.length ? (
        <CardGrid>
          {list.matches.map((row) => (
            <Tile key={row.id} variant="model">
              <div className={styles.modelHead}>
                {PROVIDER_ICONS[row.provider]}
                <div className={styles.modelText}>
                  <h2 className={styles.tileTitle}>{row.name}</h2>
                  <span>
                    {row.provider} · {row.model}
                  </span>
                  <span className={controls.chips}>
                    <Chip icon={null}>Available</Chip>
                    {row.type === 'Text Generation' ? null : <Chip>{row.type}</Chip>}
                  </span>
                </div>
                <RowMenu
                  label={row.name}
                  actions={[
                    { label: 'Update', icon: <PencilSimple size={20} aria-hidden />, run: () => setEditing(row) },
                    { label: 'Delete', icon: <Trash size={20} aria-hidden />, danger: true, run: () => setRemoving(row) },
                  ]}
                />
              </div>
            </Tile>
          ))}
        </CardGrid>
      ) : (
        <EmptyState title={list.narrowed ? 'No models match' : 'No models yet'} action={list.narrowed ? <Button onClick={list.clear}>Clear search</Button> : add}>
          {list.narrowed ? 'Try another name or provider.' : 'Add a model so the assistant and its agents can work.'}
        </EmptyState>
      )}
      {editing ? (
        <ModelDialog
          model={editing}
          isNew={!models.rows.some((row) => row.id === editing.id)}
          onClose={() => setEditing(null)}
          onSave={(next) => {
            models.put({ ...next, updated: Date.now() })
            setEditing(null)
            toast(`${next.name} is available`)
          }}
        />
      ) : null}
      {removing ? (
        <ConfirmDialog
          title="Delete model"
          action="Delete"
          onClose={() => setRemoving(null)}
          onConfirm={() => {
            models.remove(removing.id)
            agents.setRows((prev) => prev.map((agent) => (agent.model === removing.id ? { ...agent, model: '' } : agent)))
          }}
        >
          {users.length
            ? `${users.map((agent) => agent.name).join(', ')} ${users.length === 1 ? 'uses' : 'use'} ${removing.name} and will stop working until you assign another model.`
            : `${removing.name} will no longer be available to any agent.`}
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

function ModelDialog({ model, isNew, onSave, onClose }: { model: AiModel; isNew: boolean; onSave: (model: AiModel) => void; onClose: () => void }) {
  const [value, setValue] = useState(model)
  const [key, setKey] = useState('')
  const { busy, run } = useBusy()
  const set = (patch: Partial<AiModel>) => setValue((prev) => ({ ...prev, ...patch }))
  const offered = PROVIDER_MODELS[value.provider]
  const needsUrl = value.provider === 'azure' || value.provider === 'custom'
  const needsKey = value.provider !== 'snowflake'
  const halfPriced = value.type === 'Text Generation' && (value.inputPrice === '') !== (value.outputPrice === '')
  const badUrl = value.baseUrl !== '' && !/^https?:\/\/.+/.test(value.baseUrl)
  return (
    <FormDialog
      title={isNew ? 'Create new AI model' : 'Update AI model'}
      description="Keys are encrypted when saved and never shown again."
      action={busy ? 'Testing...' : isNew ? 'Create' : 'Save'}
      busy={busy !== null}
      ready={value.model !== '' && (!needsUrl || (value.baseUrl !== '' && !badUrl)) && (!isNew || !needsKey || key !== '') && !halfPriced}
      onClose={onClose}
      onSubmit={() => run('test', () => onSave({ ...value, name: value.name.trim() || value.model }))}
    >
      <SubField label="Provider" required>
        <Select label="Provider" options={PROVIDER_OPTIONS} value={value.provider} disabled={!isNew} onChange={(provider) => set({ provider, model: '' })} />
      </SubField>
      {needsKey ? (
        <SubField label="API Key" required={isNew}>
          <SecretField aria-label="API Key" stored={!isNew} value={key} onChange={setKey} />
        </SubField>
      ) : null}
      {needsUrl ? (
        <SubField label="Base URL" required error={badUrl ? 'Start with https:// or http://.' : null}>
          <TextField aria-label="Base URL" placeholder="https://…" value={value.baseUrl} invalid={badUrl} onChange={(baseUrl) => set({ baseUrl })} />
        </SubField>
      ) : null}
      <SubField label="Model" required help={offered && needsKey && isNew && key === '' ? 'Enter a key to load this provider’s models.' : undefined}>
        {offered ? (
          <Select
            label="Model"
            placeholder="Choose a model"
            options={offered}
            value={value.model}
            disabled={isNew && needsKey && key === ''}
            onChange={(next) => set({ model: next, type: next.includes('embed') ? 'Embedding' : 'Text Generation' })}
          />
        ) : (
          <TextField aria-label="Model" placeholder="Exactly as the endpoint names it" value={value.model} onChange={(next) => set({ model: next })} />
        )}
      </SubField>
      <Columns>
        <SubField label="Model Type">
          <Select<ModelType> label="Model Type" options={MODEL_TYPES} value={value.type} disabled={Boolean(offered)} onChange={(type) => set({ type })} />
        </SubField>
        {value.type === 'Text Generation' ? (
          <SubField label="Context Window">
            <NumberField aria-label="Context Window" min={1000} max={10_000_000} value={value.context} unit="tokens" onChange={(context) => set({ context })} />
          </SubField>
        ) : null}
      </Columns>
      <SubField label="Display Name">
        <TextField aria-label="Display Name" placeholder={value.model || 'Optional'} value={value.name} onChange={(name) => set({ name })} />
      </SubField>
      <SubField
        label="Pricing"
        help="US dollars per million tokens. Leave empty to show usage without a cost."
        error={halfPriced ? 'Fill in both prices, or neither.' : null}
      >
        <Columns>
          <TextField inputMode="decimal" aria-label="Input price" placeholder="Input" value={value.inputPrice} onChange={(inputPrice) => set({ inputPrice: inputPrice.replace(/[^\d.]/g, '') })} />
          {value.type === 'Text Generation' ? (
            <TextField inputMode="decimal" aria-label="Output price" placeholder="Output" value={value.outputPrice} onChange={(outputPrice) => set({ outputPrice: outputPrice.replace(/[^\d.]/g, '') })} />
          ) : null}
        </Columns>
      </SubField>
    </FormDialog>
  )
}

const NONE = 'none'

export function AiAgentsPage() {
  const agents = useCollection<Agent>('agents', AGENTS)
  const models = useCollection<AiModel>('models', MODELS)
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set())
  const [bulk, setBulk] = useState('')
  const [editing, setEditing] = useState<Agent | null>(null)
  const modelName = (agent: Agent) => models.rows.find((model) => model.id === agent.model)?.name
  const list = useList(agents.rows, {
    text: (row) => `${row.name} ${row.description}`,
    name: (row) => row.name,
    updated: (row) => row.updated,
    filters: [
      { label: 'AI Model', of: (row) => modelName(row) ?? 'None' },
      { label: 'Status', of: (row) => (modelName(row) ? 'Active' : 'Inactive') },
    ],
  })
  const optionsFor = (agent: Agent) => [
    ...(agent.optional ? [{ value: NONE, label: 'None' }] : []),
    ...models.rows.filter((model) => model.type === agent.type).map((model) => ({ value: model.id, label: model.name, detail: model.model })),
  ]
  const chosen = agents.rows.filter((agent) => ticked.has(agent.id))
  /** Only a model every ticked agent can use. */
  const shared = chosen.length && chosen.every((agent) => agent.type === chosen[0].type) ? models.rows.filter((model) => model.type === chosen[0].type) : []
  const assign = (ids: readonly string[], model: string) =>
    agents.setRows((prev) => prev.map((agent) => (ids.includes(agent.id) ? { ...agent, model: model === NONE ? '' : model, updated: Date.now() } : agent)))
  return (
    <Page
      title="AI Agents"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search agents...' }}
      filters={
        chosen.length ? (
          <>
            <Select
              inline
              label="Select model"
              placeholder={shared.length ? `Select model (${chosen.length} selected)` : 'No model suits all of these'}
              options={shared.map((model) => ({ value: model.id, label: model.name }))}
              value={bulk}
              disabled={shared.length === 0}
              onChange={setBulk}
            />
            <Button
              disabled={!shared.some((model) => model.id === bulk)}
              onClick={() => {
                assign([...ticked], bulk)
                toast(`Model assigned to ${chosen.length} ${chosen.length === 1 ? 'agent' : 'agents'}`)
                setTicked(new Set())
                setBulk('')
              }}
            >
              Apply to {chosen.length} {chosen.length === 1 ? 'agent' : 'agents'}
            </Button>
            <Button variant="flat" onClick={() => setTicked(new Set())}>
              Cancel
            </Button>
          </>
        ) : (
          <ListFilters list={list} />
        )
      }
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label="AI agents"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.name}
        selection={{ keys: ticked, onChange: setTicked }}
        minWidth={980}
        columns={[
          {
            header: 'Display name',
            width: '40%',
            cell: (row) => <NameCell name={row.name} detail={row.description} onOpen={() => setEditing(row)} />,
          },
          {
            header: 'AI model',
            width: '260px',
            cell: (row) => {
              const options = optionsFor(row)
              return options.length ? (
                <Select label={`Model for ${row.name}`} placeholder="None" options={options} value={row.model} onChange={(model) => assign([row.id], model)} />
              ) : (
                'No compatible models'
              )
            },
          },
          {
            header: 'Status',
            width: '130px',
            cell: (row) => (
              <span title={!modelName(row) && row.optional ? 'Optional. While empty, Agent Fast ranks results.' : undefined}>
                <Chip>{modelName(row) ? 'Active' : 'Inactive'}</Chip>
              </span>
            ),
          },
          { header: 'Last updated', width: '190px', cell: (row) => formatDateTime(row.updated) },
        ]}
        actions={(row) => [{ label: 'Details', icon: <PencilSimple size={20} aria-hidden />, run: () => setEditing(row) }]}
      />
      {editing ? (
        <AgentDialog
          agent={editing}
          options={optionsFor(editing)}
          onClose={() => setEditing(null)}
          onSave={(next) => {
            agents.put({ ...next, updated: Date.now() })
            setEditing(null)
            toast(`${next.name} saved`)
          }}
        />
      ) : null}
    </Page>
  )
}

function AgentDialog({
  agent,
  options,
  onSave,
  onClose,
}: {
  agent: Agent
  options: { value: string; label: string; detail?: string }[]
  onSave: (agent: Agent) => void
  onClose: () => void
}) {
  const [name, setName] = useState(agent.name)
  const [model, setModel] = useState(agent.model)
  const changed = name !== agent.name || model !== agent.model
  return (
    <FormDialog
      title={agent.name}
      description={agent.description}
      action="Save Changes"
      ready={changed && name.trim() !== ''}
      onClose={onClose}
      onSubmit={() => onSave({ ...agent, name: name.trim(), model })}
    >
      <SubField label="Display Name" help="Only the name in this table changes.">
        <TextField aria-label="Display Name" value={name} onChange={setName} />
      </SubField>
      <SubField label="AI Model" help={`Needs a ${agent.type} model`}>
        <Select label="AI Model" placeholder={options.length ? 'None' : 'No compatible models'} options={options} value={model} disabled={options.length === 0} onChange={(next) => setModel(next === NONE ? '' : next)} />
      </SubField>
    </FormDialog>
  )
}

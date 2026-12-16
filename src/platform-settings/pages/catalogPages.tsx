import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react'
import {
  Archive,
  ArrowsClockwise,
  CalendarBlank,
  CaretCircleDown,
  CheckCircle,
  CopySimple,
  ImageSquare,
  ListBullets,
  ListChecks,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Prohibit,
  SlidersHorizontal,
  SquaresFour,
  SunHorizon,
  TextT,
  Trash,
  TreeStructure,
} from '@phosphor-icons/react'
import { STUDIO_ASSETS, STUDIO_DATABASES, assetAgentStatus, assetSource, ageMinutes, type StudioAsset } from '../../llumen-assistant/studio/studioData'
import { AssetThumb } from '../../llumen-assistant/studio/StudioAssetVisual'
import { StudioTypeIcon } from '../../llumen-assistant/studio/StudioTypeIcon'
import {
  EVENTS,
  FILTERS,
  FILTER_SCOPES,
  FILTER_TYPES,
  HIJRI_MONTHS,
  MONTHS,
  NEW_EVENT,
  RECURRENCES,
  WEEKDAYS,
  WEEKS,
  type Filter,
  type Recurrence,
  type SeasonalEvent,
} from '../data/catalog'
import { computedRanges, eventRule } from '../data/eventDates'
import { NOW, formatDate } from '../data/time'
import { ConfirmDialog, FormDialog, WizardDialog } from '../ui/Dialog'
import { DataTable, ListFilters, NameCell, SortSelect } from '../ui/DataTable'
import { RowMenu, type RowAction } from '../ui/RowMenu'
import { Button, Checkbox, Chip, IconButton, NumberField, RadioGroup, Select, Tabs, TextField } from '../ui/controls'
import controls from '../ui/controls.module.css'
import { newId, useCollection, useDemoState } from '../ui/demoState'
import { CardGrid, Columns, List, Note, Page, SubField, Tile } from '../ui/layout'
import { toast } from '../ui/toast'
import { useList } from '../ui/useList'
import styles from './pages.module.css'

const AssetBuilder = lazy(() => import('../../asset-builder/AssetBuilder'))

/* Assets */
type Asset = StudioAsset & { agent: string; archived?: boolean }

const ASSETS: Asset[] = STUDIO_ASSETS.map((asset) => ({ ...asset, agent: assetAgentStatus(asset) }))

const updatedAt = (label: string) => NOW - ageMinutes(label) * 60_000

type Layout = 'list' | 'cards'

export function AssetsPage() {
  const assets = useCollection<Asset>('assets', ASSETS)
  const [layout, setLayout] = useDemoState<Layout>('assets:layout', 'list')
  const [building, setBuilding] = useState(false)
  const [asking, setAsking] = useState<'all' | Asset | null>(null)
  const list = useList(assets.rows, {
    text: (row) => `${row.title} ${row.description} ${row.category} ${row.type}`,
    name: (row) => row.title,
    updated: (row) => updatedAt(row.updated),
    filters: [
      { label: 'Tags', of: (row) => row.category },
      { label: 'Type', of: (row) => row.type },
      { label: 'Source', of: assetSource },
      { label: 'User Status', of: (row) => (row.archived ? 'Archived' : row.status) },
      { label: 'Agent Status', of: (row) => row.agent },
    ],
    orders: {
      Asset: (row) => row.title,
      Category: (row) => row.category,
      Type: (row) => row.type,
      Source: assetSource,
      'Last updated': (row) => -ageMinutes(row.updated),
    },
  })
  const analyze = (ids: readonly string[]) => {
    const set = new Set(ids)
    const to = (agent: string) => assets.setRows((prev) => prev.map((row) => (set.has(row.id) ? { ...row, agent } : row)))
    to('Analyzing')
    window.setTimeout(() => to('Active'), 2200)
  }
  const missing = assets.rows.filter((row) => row.agent === 'Inactive' && !row.archived)
  const actions = (row: Asset): RowAction[] => [
    { label: 'Edit asset', icon: <PencilSimple size={20} aria-hidden />, run: () => setBuilding(true) },
    {
      label: 'Duplicate asset',
      icon: <CopySimple size={20} aria-hidden />,
      run: () => assets.put({ ...row, id: newId('asset'), title: `${row.title} (copy)`, updated: '1 min ago' }),
    },
    { label: 'Reanalyze', icon: <ArrowsClockwise size={20} aria-hidden />, disabled: row.archived, run: () => analyze([row.id]) },
    { label: 'Regenerate thumbnail', icon: <ImageSquare size={20} aria-hidden />, run: () => toast(`New preview made for ${row.title}`) },
    {
      label: row.archived ? 'Unarchive asset' : 'Archive asset',
      icon: <Archive size={20} aria-hidden />,
      run: () => assets.patch(row.id, { archived: !row.archived, agent: 'Inactive' }),
    },
    { label: 'Delete asset', icon: <Trash size={20} aria-hidden />, danger: true, run: () => setAsking(row) },
  ]
  return (
    <Page
      title="Assets"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search assets...' }}
      actions={
        <>
          <Button
            icon={<ListChecks size={20} aria-hidden />}
            disabled={missing.length === 0}
            onClick={() => {
              analyze(missing.map((row) => row.id))
              toast(`Analyzing ${missing.length} assets the agent hasn't seen`)
            }}
          >
            Analyze Missing
          </Button>
          <Button icon={<ArrowsClockwise size={20} aria-hidden />} onClick={() => setAsking('all')}>
            Reanalyze All
          </Button>
          <Button icon={<Plus size={20} aria-hidden />} onClick={() => setBuilding(true)}>
            Create Asset
          </Button>
        </>
      }
      filters={<ListFilters list={list} />}
      filtersEnd={
        <>
          <Tabs<Layout>
            label="Layout"
            tabs={[
              { value: 'list', label: 'List view', icon: <ListBullets size={20} aria-hidden /> },
              { value: 'cards', label: 'Card view', icon: <SquaresFour size={20} aria-hidden /> },
            ]}
            value={layout}
            onChange={setLayout}
          />
          <SortSelect list={list} />
        </>
      }
    >
      {layout === 'cards' && list.rows.length > 0 ? (
        <CardGrid>
          {list.matches.map((row) => (
            <Tile key={row.id} variant="asset">
              <AssetThumb asset={row} className={styles.cardThumb} />
              <div className={styles.tileHead}>
                <h2 className={styles.tileTitle}>{row.title}</h2>
                <RowMenu label={row.title} actions={actions(row)} />
              </div>
              <span className={controls.chips}>
                <Chip>{row.archived ? 'Archived' : row.status}</Chip>
                <Chip icon={null}>{row.type}</Chip>
              </span>
            </Tile>
          ))}
        </CardGrid>
      ) : (
        <DataTable
          label="Assets"
          list={list}
          rowKey={(row) => row.id}
          rowName={(row) => row.title}
          minWidth={1000}
          columns={[
            {
              header: 'Asset',
              order: (row) => row.title,
              cell: (row) => <NameCell lead={<AssetThumb asset={row} className={styles.rowThumb} />} name={row.title} />,
            },
            { header: 'Category', width: '108px', order: (row) => row.category, cell: (row) => row.category },
            {
              header: 'Type',
              width: '132px',
              order: (row) => row.type,
              cell: (row) => (
                <span className={controls.inline}>
                  <StudioTypeIcon type={row.type} />
                  {row.type}
                </span>
              ),
            },
            { header: 'Source', width: '112px', order: assetSource, cell: assetSource },
            { header: 'User status', width: '128px', cell: (row) => <Chip>{row.archived ? 'Archived' : row.status}</Chip> },
            { header: 'Agent status', width: '112px', cell: (row) => <Chip>{row.agent}</Chip> },
            { header: 'Last updated', width: '112px', order: (row) => row.updated, cell: (row) => row.updated },
          ]}
          actions={actions}
        />
      )}
      {building ? (
        <Suspense fallback={null}>
          <AssetBuilder onClose={() => setBuilding(false)} />
        </Suspense>
      ) : null}
      {asking === 'all' ? (
        <ConfirmDialog
          title="Reanalyze all assets"
          action="Reanalyze"
          danger={false}
          onClose={() => setAsking(null)}
          onConfirm={() => analyze(assets.rows.filter((row) => !row.archived).map((row) => row.id))}
        >
          The agent reads every asset again. It can't use an asset while that asset is being analyzed.
        </ConfirmDialog>
      ) : asking ? (
        <ConfirmDialog title="Delete asset" action="Delete" onClose={() => setAsking(null)} onConfirm={() => assets.remove(asking.id)}>
          {asking.title} is removed for everyone. This can&rsquo;t be undone. To keep apps that use it working, archive it instead.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

/* Filters */
const FILTER_ICONS: Record<string, ReactNode> = {
  Dropdown: <CaretCircleDown size={20} aria-hidden />,
  'Multi-select': <ListChecks size={20} aria-hidden />,
  Range: <SlidersHorizontal size={20} aria-hidden />,
  Calendar: <CalendarBlank size={20} aria-hidden />,
  'Season picker': <SunHorizon size={20} aria-hidden />,
  Hierarchical: <TreeStructure size={20} aria-hidden />,
  'Text input': <TextT size={20} aria-hidden />,
  Autocomplete: <MagnifyingGlass size={20} aria-hidden />,
}

const NEEDS_SOURCE = (filter: Filter) => filter.category === 'Categorical' || filter.category === 'Time Horizon' || filter.type === 'Autocomplete'

export function FiltersPage() {
  const filters = useCollection<Filter>('filters', FILTERS)
  const [editing, setEditing] = useState<Filter | null>(null)
  const [removing, setRemoving] = useState<Filter | null>(null)
  const list = useList(filters.rows, {
    text: (row) => `${row.name} ${row.description} ${row.type}`,
    name: (row) => row.name,
    updated: (row) => row.updated,
    filters: [
      { label: 'Category', of: (row) => row.category },
      { label: 'Type', of: (row) => row.type },
      { label: 'Scope', of: (row) => row.scope },
    ],
    orders: {
      Filter: (row) => row.name,
      Category: (row) => row.category,
      Type: (row) => row.type,
      Scope: (row) => row.scope,
      'Last updated': (row) => row.updated,
    },
  })
  return (
    <Page
      title="Filters"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search filters...' }}
      actions={
        <Button
          icon={<Plus size={20} aria-hidden />}
          onClick={() =>
            setEditing({ id: newId('filter'), name: '', description: '', category: 'Categorical', type: 'Dropdown', scope: 'Global', source: '', fallback: 'None', updated: 0 })
          }
        >
          Create Filter
        </Button>
      }
      filters={<ListFilters list={list} />}
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label="Filters"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.name}
        onOpen={setEditing}
        columns={[
          {
            header: 'Filter',
            width: '36%',
            order: (row) => row.name,
            cell: (row) => <NameCell lead={FILTER_ICONS[row.type]} name={row.name} detail={row.description} onOpen={() => setEditing(row)} />,
          },
          { header: 'Category', order: (row) => row.category, cell: (row) => row.category },
          { header: 'Type', order: (row) => row.type, cell: (row) => row.type },
          { header: 'Scope', order: (row) => row.scope, cell: (row) => <Chip>{row.scope}</Chip> },
          { header: 'Last updated', order: (row) => row.updated, cell: (row) => formatDate(row.updated) },
        ]}
        actions={(row) => [
          { label: 'Edit filter', icon: <PencilSimple size={20} aria-hidden />, run: () => setEditing(row) },
          {
            label: 'Duplicate filter',
            icon: <CopySimple size={20} aria-hidden />,
            run: () => filters.put({ ...row, id: newId('filter'), name: `${row.name} (copy)`, updated: Date.now() }),
          },
          { label: 'Delete filter', icon: <Trash size={20} aria-hidden />, danger: true, run: () => setRemoving(row) },
        ]}
      />
      {editing ? (
        <FilterWizard
          filter={editing}
          isNew={!filters.rows.some((row) => row.id === editing.id)}
          onClose={() => setEditing(null)}
          onSave={(next) => {
            filters.put({ ...next, updated: Date.now() })
            setEditing(null)
            toast('Filter saved')
          }}
        />
      ) : null}
      {removing ? (
        <ConfirmDialog title="Delete filter" action="Delete" onClose={() => setRemoving(null)} onConfirm={() => filters.remove(removing.id)}>
          {removing.name} is removed from every slide and asset that uses it. This can&rsquo;t be undone.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

const SOURCE_NAMES = STUDIO_DATABASES.map((source) => source.name)

function FilterWizard({ filter, isNew, onSave, onClose }: { filter: Filter; isNew: boolean; onSave: (filter: Filter) => void; onClose: () => void }) {
  const [value, setValue] = useState(filter)
  const set = (patch: Partial<Filter>) => setValue((prev) => ({ ...prev, ...patch }))
  const types = FILTER_TYPES[value.category]
  const steps: { label: string; ready?: boolean; content: ReactNode }[] = [
    {
      label: 'Filter type',
      content: (
        <>
          <SubField label="Category" help={isNew ? undefined : 'The category is fixed once a filter exists.'}>
            <RadioGroup
              label="Category"
              options={Object.keys(FILTER_TYPES).map((category) => ({ value: category, label: category, disabled: !isNew && category !== value.category }))}
              value={value.category}
              onChange={(category) => set({ category, type: FILTER_TYPES[category][0].type })}
              inline
            />
          </SubField>
          <SubField label="Type">
            <RadioGroup
              label="Type"
              options={types.map((option) => ({ value: option.type, label: option.type, detail: option.detail }))}
              value={value.type}
              onChange={(type) => set({ type })}
            />
          </SubField>
        </>
      ),
    },
  ]
  if (NEEDS_SOURCE(value)) {
    steps.push({
      label: 'Source',
      ready: value.source !== '',
      content: (
        <>
          <SubField label="Source" required help="Where the filter reads its values each time a page opens.">
            <Select label="Source" options={SOURCE_NAMES} value={value.source} placeholder="Choose a source" onChange={(source) => set({ source })} />
          </SubField>
          <SubField label="Default value" help="What the filter starts with, and returns to when cleared.">
            <Select
              label="Default value"
              options={['None', 'First value', 'Last value', ...(value.type === 'Multi-select' ? ['All values'] : [])]}
              value={value.fallback}
              onChange={(fallback) => set({ fallback })}
            />
          </SubField>
        </>
      ),
    })
  }
  steps.push(
    {
      label: 'Scope',
      content: (
        <RadioGroup
          label="Scope"
          options={[
            { value: FILTER_SCOPES[0], label: 'Global', detail: 'Everyone in the organization' },
            { value: FILTER_SCOPES[1], label: 'Workspace', detail: 'Only the current workspace' },
            { value: FILTER_SCOPES[2], label: 'Private', detail: 'Only you' },
          ]}
          value={value.scope}
          onChange={(scope) => set({ scope })}
        />
      ),
    },
    {
      label: 'General information',
      ready: value.name.trim() !== '',
      content: (
        <>
          <SubField label="Filter title" required>
            <TextField aria-label="Filter title" value={value.name} onChange={(name) => set({ name })} />
          </SubField>
          <SubField label="Description">
            <textarea className={controls.textarea} aria-label="Description" value={value.description} onChange={(event) => set({ description: event.target.value })} />
          </SubField>
        </>
      ),
    },
  )
  return <WizardDialog title={isNew ? 'Create filter' : 'Edit filter'} steps={steps} action={isNew ? 'Create Filter' : 'Save'} onFinish={() => onSave(value)} onClose={onClose} />
}

/* Events */
export function EventsPage() {
  const events = useCollection<SeasonalEvent>('events', EVENTS)
  const [editing, setEditing] = useState<SeasonalEvent | null>(null)
  const [asking, setAsking] = useState<{ event: SeasonalEvent; what: 'deactivate' | 'delete' } | null>(null)
  const list = useList(events.rows, {
    text: (row) => `${row.name} ${row.nameArabic} ${row.description}`,
    name: (row) => row.name,
    filters: [
      { label: 'Type', of: (row) => row.type },
      { label: 'Status', of: (row) => (row.active ? 'Active' : 'Inactive') },
    ],
    orders: { Name: (row) => row.name, Type: (row) => row.type },
  })
  return (
    <Page
      title="Events"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search events...' }}
      actions={
        <Button icon={<Plus size={20} aria-hidden />} onClick={() => setEditing({ ...NEW_EVENT, id: newId('event') })}>
          Create Event
        </Button>
      }
      filters={<ListFilters list={list} />}
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label="Events"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.name}
        onOpen={setEditing}
        minWidth={720}
        columns={[
          {
            header: 'Name',
            width: '40%',
            order: (row) => row.name,
            cell: (row) => <NameCell name={row.name} detail={eventRule(row)} onOpen={() => setEditing(row)} />,
          },
          { header: 'Type', width: '130px', order: (row) => row.type, cell: (row) => row.type },
          { header: 'Next dates', cell: (row) => computedRanges(row, 1)[0] ?? '—' },
          { header: 'Status', width: '130px', cell: (row) => <Chip>{row.active ? 'Active' : 'Inactive'}</Chip> },
        ]}
        actions={(row) => [
          { label: 'Edit event', icon: <PencilSimple size={20} aria-hidden />, run: () => setEditing(row) },
          row.active
            ? { label: 'Deactivate', icon: <Prohibit size={20} aria-hidden />, run: () => setAsking({ event: row, what: 'deactivate' }) }
            : { label: 'Activate', icon: <CheckCircle size={20} aria-hidden />, run: () => events.patch(row.id, { active: true }) },
          { label: 'Delete permanently', icon: <Trash size={20} aria-hidden />, danger: true, run: () => setAsking({ event: row, what: 'delete' }) },
        ]}
      />
      {editing ? (
        <EventDialog
          event={editing}
          isNew={!events.rows.some((row) => row.id === editing.id)}
          onClose={() => setEditing(null)}
          onSave={(next) => {
            events.put(next)
            setEditing(null)
            toast('Event saved')
          }}
        />
      ) : null}
      {asking?.what === 'deactivate' ? (
        <ConfirmDialog
          title="Deactivate event"
          action="Deactivate"
          danger={false}
          onClose={() => setAsking(null)}
          onConfirm={() => events.patch(asking.event.id, { active: false })}
        >
          {asking.event.name} is hidden from filters until you activate it again. Filters that offer only this event stop working.
        </ConfirmDialog>
      ) : asking ? (
        <ConfirmDialog title="Delete event" action="Delete" onClose={() => setAsking(null)} onConfirm={() => events.remove(asking.event.id)}>
          {asking.event.name} and all its dates are removed. This can&rsquo;t be undone.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

const TIMEZONES = ['UTC', 'Asia/Dubai', 'Asia/Riyadh', 'Africa/Cairo', 'Europe/London']
const indexed = (names: readonly string[]) => names.map((label, index) => ({ value: String(index), label }))

function EventDialog({ event, isNew, onSave, onClose }: { event: SeasonalEvent; isNew: boolean; onSave: (event: SeasonalEvent) => void; onClose: () => void }) {
  const [value, setValue] = useState(event)
  const set = (patch: Partial<SeasonalEvent>) => setValue((prev) => ({ ...prev, ...patch }))
  const ranges = useMemo(() => computedRanges(value, 4), [value])
  const badDates = value.instances.some((item) => !item.start || !item.end || item.end < item.start)
  return (
    <FormDialog
      title={isNew ? 'Create event' : 'Edit event'}
      description="Seasonal filters offer these events by name and fill in their dates."
      width={700}
      action="Save"
      ready={value.name.trim() !== '' && !(value.type === 'Custom' && badDates)}
      onClose={onClose}
      onSubmit={() => onSave(value)}
    >
      <Columns>
        <SubField label="Name (English)" required>
          <TextField aria-label="Name (English)" value={value.name} onChange={(name) => set({ name })} />
        </SubField>
        <SubField label="Name (Arabic)">
          <TextField aria-label="Name (Arabic)" dir="rtl" lang="ar" value={value.nameArabic} onChange={(nameArabic) => set({ nameArabic })} />
        </SubField>
      </Columns>
      <SubField label="Description">
        <TextField aria-label="Description" value={value.description} onChange={(description) => set({ description })} />
      </SubField>
      <Columns>
        <SubField label="Timezone">
          <Select label="Timezone" options={TIMEZONES} value={value.timezone} onChange={(timezone) => set({ timezone })} />
        </SubField>
        <SubField label="Status">
          <Checkbox checked={value.active} onChange={(active) => set({ active })} help="An inactive event is hidden from filters">
            Active
          </Checkbox>
        </SubField>
      </Columns>
      <SubField label="Recurrence">
        <Tabs<Recurrence> label="Recurrence" tabs={RECURRENCES.map((type) => ({ value: type, label: type }))} value={value.type} onChange={(type) => set({ type })} />
      </SubField>
      {value.type === 'Custom' ? (
        <SubField label="Dates" error={badDates ? 'Each set of dates needs a start and an end, in that order.' : null}>
          {value.instances.map((item) => {
            const patch = (change: Partial<typeof item>) =>
              set({ instances: value.instances.map((other) => (other.id === item.id ? { ...other, ...change } : other)) })
            return (
              <div key={item.id} className={styles.instance}>
                <TextField type="date" aria-label="Start date" value={item.start} onChange={(start) => patch({ start })} />
                <TextField type="date" aria-label="End date" value={item.end} onChange={(end) => patch({ end })} />
                <TextField aria-label="Notes" placeholder="Notes" value={item.notes} onChange={(notes) => patch({ notes })} />
                <IconButton label="Remove dates" onClick={() => set({ instances: value.instances.filter((other) => other.id !== item.id) })}>
                  <Trash size={16} aria-hidden />
                </IconButton>
              </div>
            )
          })}
          <div>
            <Button size="sm" icon={<Plus size={16} aria-hidden />} onClick={() => set({ instances: [...value.instances, { id: newId('dates'), start: '', end: '', notes: '' }] })}>
              Add dates
            </Button>
          </div>
        </SubField>
      ) : (
        <Columns>
          <SubField label="Month">
            <Select label="Month" options={indexed(value.type === 'Hijri' ? HIJRI_MONTHS : MONTHS)} value={String(value.month)} onChange={(month) => set({ month: Number(month) })} />
          </SubField>
          {value.type === 'Relative' ? (
            <>
              <SubField label="Week">
                <Select label="Week" options={indexed(WEEKS)} value={String(value.week)} onChange={(week) => set({ week: Number(week) })} />
              </SubField>
              <SubField label="Day of week">
                <Select label="Day of week" options={indexed(WEEKDAYS)} value={String(value.weekday)} onChange={(weekday) => set({ weekday: Number(weekday) })} />
              </SubField>
            </>
          ) : (
            <SubField label={value.type === 'Hijri' ? 'Start day' : 'Day'}>
              <NumberField
                aria-label={value.type === 'Hijri' ? 'Start day' : 'Day'}
                min={1}
                max={value.type === 'Hijri' ? 30 : 31}
                value={value.day}
                onChange={(day) => set({ day, endDay: Math.max(day, value.endDay) })}
              />
            </SubField>
          )}
          {value.type === 'Hijri' ? (
            <SubField label="End day">
              <NumberField aria-label="End day" min={value.day} max={30} value={value.endDay} onChange={(endDay) => set({ endDay })} />
            </SubField>
          ) : (
            <SubField label="Duration (days)">
              <NumberField aria-label="Duration (days)" min={1} max={366} value={value.days} onChange={(days) => set({ days })} />
            </SubField>
          )}
        </Columns>
      )}
      <SubField label="Computed ranges" help={eventRule(value)}>
        {ranges.length ? (
          <List>
            {ranges.map((range) => (
              <li key={range} className={styles.range}>
                {range}
              </li>
            ))}
          </List>
        ) : (
          <Note>No upcoming dates yet.</Note>
        )}
      </SubField>
    </FormDialog>
  )
}


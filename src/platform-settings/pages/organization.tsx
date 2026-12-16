import { useState } from 'react'
import { ArrowsClockwise, FilePdf, FileText, MapTrifold, PencilSimple, Plus, Star, Trash, X } from '@phosphor-icons/react'
import { STUDIO_SLIDES } from '../../llumen-assistant/studio/studioData'
import { saveOrganizationLogo, useOrganizationLogo, type OrganizationLogo } from '../../organization-logo/logoStore'
import { ResizableTextarea } from '../../ui/ResizableTextarea'
import {
  BASEMAPS,
  CONTEXT_FILES,
  CONTEXT_LIMIT,
  CONTEXT_TEXT,
  COUNTRIES,
  DEFAULT_STEPS,
  LICENSE,
  MAP_DEFAULTS,
  MAX_CUSTOM_STEPS,
  ORGANIZATION_NAME,
  PRESET_STEPS,
  SMTP_DEFAULTS,
  SNOWFLAKE_DEFAULTS,
  STEP_UNITS,
  type Basemap,
  type ContextFile,
  type CustomStep,
  type StepUnit,
} from '../data/organization'
import { formatDate } from '../data/time'
import { COUNTRY_DOTS, WORLD_DOTS, dotPath } from '../data/worldMap'
import { LogoField } from '../logo/LogoField'
import { ConfirmDialog, FormDialog } from '../ui/Dialog'
import { DataTable, Mono, NameCell } from '../ui/DataTable'

import { Upload } from '../ui/Upload'
import {
  Button,
  Checkbox,
  Chip,
  NumberField,
  SearchField,
  SecretField,
  Select,
  Slider,
  Tabs,
  TextField,
  Toggle,
  IconButton,
} from '../ui/controls'
import controls from '../ui/controls.module.css'
import { newId, useBusy, useCollection, useDemoState, useDraft } from '../ui/demoState'
import { Banner, Card, CollapsibleCard, Column, Columns, Facts, List, ListRow, Note, Overline, Page, Row, SaveButton, SubField } from '../ui/layout'
import { toast } from '../ui/toast'
import { useList } from '../ui/useList'
import { DefaultViewMap } from './DefaultViewMap'
import styles from './pages.module.css'

const GENERAL = { name: ORGANIZATION_NAME }

export function GeneralPage() {
  const form = useDraft('general', GENERAL)
  const savedLogo = useOrganizationLogo()
  /** Undefined while the logo is as saved; null once it is removed but not yet saved. */
  const [draftLogo, setDraftLogo] = useDemoState<OrganizationLogo | null | undefined>('general:logo', undefined)
  const logo = draftLogo === undefined ? savedLogo : draftLogo
  const logoChanged = draftLogo !== undefined && draftLogo !== savedLogo
  const save = async () => {
    form.save()
    if (logoChanged) {
      setDraftLogo(undefined)
      if (!(await saveOrganizationLogo(draftLogo ?? null))) {
        toast("This browser couldn't store the logo, so it will last until you reload.", 'negative')
        return
      }
    }
    toast('Organization saved')
  }
  return (
    <Page
      title="General"
      actions={<SaveButton dirty={form.dirty || logoChanged} ready={form.value.name.trim() !== ''} onSave={() => void save()} />}
    >
      <Column>
        <Card title="Organization Identity" description="Basic information about your organization">
          <Row label="Organization Name">
            <TextField
              aria-label="Organization Name"
              placeholder="Enter organization name"
              value={form.value.name}
              invalid={form.value.name.trim() === ''}
              onChange={(name) => form.set({ name })}
            />
          </Row>
          <Row label="Organization Logo" help="Shown in the top bar beside the Llumen mark. Edit it at any time to change how it is cropped and placed.">
            <LogoField value={logo} onChange={(next) => setDraftLogo(next === null && savedLogo === null ? undefined : next)} />
          </Row>
        </Card>
      </Column>
    </Page>
  )
}

const AUTO = 'auto'
const FEATURED = { slide: AUTO }

export function FeaturedSlidesPage() {
  const form = useDraft('featured-slides', FEATURED)
  return (
    <Page
      title="Featured Slides"
      actions={
        <SaveButton
          dirty={form.dirty}
          onSave={() => {
            form.save()
            toast('Featured slides saved')
          }}
        />
      }
    >
      <Column>
        <Card
          title="Featured Slides"
          description="Pin specific slides to show on the Workspaces landing page, or leave on Auto-Select to show the most recently updated ones."
        >
          <Row label="Slides to Feature" help="Only published slides can be pinned.">
            <Select
              label="Slides to Feature"
              options={[
                { value: AUTO, label: 'Auto-Select', detail: 'The most recently updated' },
                ...STUDIO_SLIDES.filter((slide) => slide.status === 'Published').map((slide) => ({ value: slide.id, label: slide.title })),
              ]}
              value={form.value.slide}
              onChange={(slide) => form.set({ slide })}
            />
          </Row>
        </Card>
      </Column>
    </Page>
  )
}

const CONTEXT = { text: CONTEXT_TEXT }
const CONTEXT_TYPES = ['pdf', 'docx', 'pptx', 'xlsx', 'csv', 'html', 'json', 'xml', 'md', 'txt']
const CONTEXT_MAX_BYTES = 5 * 1024 * 1024

export function ContextPage() {
  const form = useDraft('context', CONTEXT)
  const files = useCollection<ContextFile>('context:files', CONTEXT_FILES)
  const [removing, setRemoving] = useState<ContextFile | null>(null)
  const add = (picked: File[]) => {
    for (const file of picked) {
      const kind = file.name.split('.').pop()?.toLowerCase() ?? ''
      if (!CONTEXT_TYPES.includes(kind)) toast(`${file.name} is not a supported format.`, 'negative')
      else if (file.size > CONTEXT_MAX_BYTES) toast(`${file.name} is larger than 5 MB.`, 'negative')
      else {
        const id = newId('context')
        files.put({ id, name: file.name, kind: kind.toUpperCase(), added: Date.now(), status: 'Analyzing' })
        window.setTimeout(() => files.patch(id, { status: 'Ready' }), 2600)
      }
    }
  }
  return (
    <Page
      title="Context"
      actions={
        <SaveButton
          dirty={form.dirty}
          onSave={() => {
            form.save()
            toast('Context saved. The assistant uses it from the next message.')
          }}
        />
      }
    >
      <Column>
        <Card
          title="Organizational Context"
          description="Standing instructions and documents the assistant receives in every conversation in this organization: your industry, your terms, and the kind of data you work with."
        >
          <Row label="Context" help="Describe your organization in your own words." wide>
            <ResizableTextarea
              className={controls.textarea}
              data-tall
              aria-label="Context"
              maxLength={CONTEXT_LIMIT}
              placeholder={'Describe your organization here. For example:\n•  What does your company do?\n•  What type of data will you be analyzing?\n•  Any terminology or acronyms the assistant should know'}
              value={form.value.text}
              onChange={(event) => form.set({ text: event.target.value })}
            />
            <p className={styles.counter}>
              {form.value.text.length}/{CONTEXT_LIMIT} characters
            </p>
          </Row>
          <Row label="Upload supporting documents" help="Documents that help the assistant understand your business, data and terminology." wide>
            <Upload
              title="Give Your Organization More Context"
              help="Upload documents to give Llumen deeper context about your organization and projects."
              hint="PDF, DOCX, PPTX, XLSX, CSV, HTML, JSON, XML, MD, TXT • Max size: 5MB"
              accept={CONTEXT_TYPES.map((type) => `.${type}`).join(',')}
              multiple
              onFiles={add}
            />
            <List>
              {files.rows.map((file) => (
                <ListRow
                  key={file.id}
                  lead={file.kind === 'PDF' ? <FilePdf size={24} aria-hidden /> : <FileText size={24} aria-hidden />}
                  title={file.name}
                  detail={`${file.kind} · ${formatDate(file.added)}`}
                >
                  {file.status === 'Analyzing' ? <Chip>Analyzing</Chip> : null}
                  <IconButton label={`Remove ${file.name}`} onClick={() => setRemoving(file)}>
                    <Trash size={16} aria-hidden />
                  </IconButton>
                </ListRow>
              ))}
            </List>
          </Row>
        </Card>
      </Column>
      {removing ? (
        <ConfirmDialog title="Remove document" action="Remove" onClose={() => setRemoving(null)} onConfirm={() => files.remove(removing.id)}>
          The assistant will no longer use {removing.name}.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

type MapTab = 'configuration' | 'basemaps'

export function MapboxPage() {
  const [tab, setTab] = useDemoState<MapTab>('mapbox:tab', 'configuration')
  const form = useDraft('mapbox', MAP_DEFAULTS)
  const basemaps = useCollection<Basemap>('basemaps', BASEMAPS)
  const [editing, setEditing] = useState<Basemap | null>(null)
  const { value, set } = form
  const tabs = (
    <Tabs<MapTab>
      label="Mapbox"
      tabs={[
        { value: 'configuration', label: 'Configuration' },
        { value: 'basemaps', label: 'Basemaps' },
      ]}
      value={tab}
      onChange={setTab}
    />
  )
  if (tab === 'basemaps') return <BasemapsTab tabs={tabs} basemaps={basemaps} editing={editing} setEditing={setEditing} />
  const style = basemaps.rows.find((basemap) => basemap.isDefault)?.url ?? BASEMAPS[0].url
  return (
    <Page
      title="Mapbox"
      filters={tabs}
      actions={
        <SaveButton
          dirty={form.dirty}
          onSave={() => {
            form.save({ hasKey: value.hasKey || value.key !== '', key: '' })
            toast('Map settings saved')
          }}
        />
      }
    >
      <Column>
        <Card title="Mapbox Configuration" description="Configure map display settings and API credentials">
          <Row
            label="Mapbox API Key"
            help="Your Mapbox public access token (pk.*). Required for maps to draw. Create one from your Mapbox account dashboard."
          >
            <SecretField
              aria-label="Mapbox API Key"
              stored={value.hasKey}
              placeholder={value.hasKey ? 'Key stored. Leave blank to keep it' : 'pk.…'}
              value={value.key}
              invalid={value.key !== '' && !value.key.startsWith('pk.')}
              onChange={(key) => set({ key })}
            />
          </Row>
          <Row
            label="Default View"
            help="The view new maps open with. Drag to move, scroll to zoom, and right-drag or use the compass to tilt and rotate. The fields below follow the map, and editing them moves it."
            wide
          >
            <DefaultViewMap view={value} style={style} onChange={set} />
          </Row>
          <Row label="Map Center" help="Where new maps are centered, and how close.">
            <SubField label="Default Latitude">
              <NumberField aria-label="Default Latitude" min={-90} max={90} step={0.0001} value={value.latitude} onChange={(latitude) => set({ latitude })} />
            </SubField>
            <SubField label="Default Longitude">
              <NumberField aria-label="Default Longitude" min={-180} max={180} step={0.0001} value={value.longitude} onChange={(longitude) => set({ longitude })} />
            </SubField>
            <SubField label="Default Zoom" help="Higher is closer">
              <NumberField aria-label="Default Zoom" min={0} max={22} step={0.1} value={value.zoom} onChange={(zoom) => set({ zoom })} />
            </SubField>
          </Row>
          <Row label="Map Orientation" help="How new maps are tilted and turned.">
            <SubField label="Default Pitch" help="Map tilt angle">
              <Slider label="Default Pitch" min={0} max={85} value={value.pitch} onChange={(pitch) => set({ pitch })} />
            </SubField>
            <SubField label="Default Bearing" help="Map rotation (0 = north)">
              <Slider label="Default Bearing" min={-180} max={180} value={value.bearing} onChange={(bearing) => set({ bearing })} />
            </SubField>
          </Row>
          <Row label="3D Buildings" help="The zoom buildings start rendering at.">
            <SubField label="Buildings Min Zoom">
              <Slider label="Buildings Min Zoom" min={10} max={20} step={0.5} value={value.buildings} onChange={(buildings) => set({ buildings })} />
            </SubField>
          </Row>
        </Card>
      </Column>
    </Page>
  )
}

function BasemapsTab({
  tabs,
  basemaps,
  editing,
  setEditing,
}: {
  tabs: React.ReactNode
  basemaps: ReturnType<typeof useCollection<Basemap>>
  editing: Basemap | null
  setEditing: (basemap: Basemap | null) => void
}) {
  const [removing, setRemoving] = useState<Basemap | null>(null)
  const list = useList(basemaps.rows, {
    text: (row) => `${row.name} ${row.url} ${row.description}`,
    name: (row) => row.name,
    orders: { Name: (row) => row.name },
  })
  const makeDefault = (id: string) => {
    basemaps.setRows((prev) => prev.map((row) => ({ ...row, isDefault: row.id === id })))
    toast('Default basemap changed')
  }
  return (
    <Page
      title="Mapbox"
      filters={tabs}
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search basemaps...' }}
      actions={
        <Button
          icon={<Plus size={20} aria-hidden />}
          onClick={() => setEditing({ id: newId('basemap'), name: '', url: '', description: '', builtIn: false, isDefault: false })}
        >
          Add basemap
        </Button>
      }
    >
      <DataTable
        label="Basemaps"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.name}
        minWidth={720}
        columns={[
          {
            header: 'Name',
            width: '40%',
            order: (row) => row.name,
            cell: (row) => <NameCell lead={<MapTrifold size={20} aria-hidden />} name={row.name} detail={row.description} />,
          },
          { header: 'Style URL', cell: (row) => <Mono>{row.url}</Mono> },
          { header: 'Default', width: '130px', cell: (row) => (row.isDefault ? <Chip tone="brand">Default</Chip> : null) },
        ]}
        actions={(row) => [
          { label: 'Set as default', icon: <Star size={20} aria-hidden />, disabled: row.isDefault, run: () => makeDefault(row.id) },
          ...(row.builtIn
            ? []
            : [
                { label: 'Edit basemap', icon: <PencilSimple size={20} aria-hidden />, run: () => setEditing(row) },
                { label: 'Delete basemap', icon: <Trash size={20} aria-hidden />, danger: true, disabled: row.isDefault, run: () => setRemoving(row) },
              ]),
        ]}
      />
      {editing ? (
        <BasemapDialog
          basemap={editing}
          isNew={!basemaps.rows.some((row) => row.id === editing.id)}
          onClose={() => setEditing(null)}
          onSave={(next) => {
            basemaps.put(next)
            setEditing(null)
            toast('Basemap saved')
          }}
        />
      ) : null}
      {removing ? (
        <ConfirmDialog title="Delete basemap" action="Delete" onClose={() => setRemoving(null)} onConfirm={() => basemaps.remove(removing.id)}>
          {removing.name} will no longer be offered in map style pickers. Maps that use it switch to the default.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

function BasemapDialog({ basemap, isNew, onSave, onClose }: { basemap: Basemap; isNew: boolean; onSave: (basemap: Basemap) => void; onClose: () => void }) {
  const [value, setValue] = useState(basemap)
  const badUrl = value.url !== '' && !/^(mapbox:\/\/styles\/|https:\/\/).+/.test(value.url)
  return (
    <FormDialog
      title={isNew ? 'Add basemap' : 'Edit basemap'}
      description="Map style pickers offer every basemap in this list."
      action="Save"
      ready={value.name.trim() !== '' && value.url !== '' && !badUrl}
      onClose={onClose}
      onSubmit={() => onSave(value)}
    >
      <SubField label="Name" required>
        <TextField aria-label="Name" value={value.name} onChange={(name) => setValue({ ...value, name })} />
      </SubField>
      <SubField label="Style URL" required error={badUrl ? 'Use a mapbox://styles/ or https:// address.' : null}>
        <TextField aria-label="Style URL" placeholder="mapbox://styles/…" value={value.url} invalid={badUrl} onChange={(url) => setValue({ ...value, url })} />
      </SubField>
      <SubField label="Description">
        <TextField aria-label="Description" value={value.description} onChange={(description) => setValue({ ...value, description })} />
      </SubField>
    </FormDialog>
  )
}

const WORLD = dotPath(WORLD_DOTS)

export function GeographyPage() {
  const countries = useCollection('geography', COUNTRIES)
  const installed = countries.rows.filter((country) => country.installed)
  const [picked, setPicked] = useState<readonly string[]>(() => installed.map((country) => country.id))
  const [query, setQuery] = useState('')
  const [removing, setRemoving] = useState(false)
  const { busy, run } = useBusy()
  const leaving = installed.filter((country) => !picked.includes(country.id))
  const joining = countries.rows.filter((country) => !country.installed && picked.includes(country.id))
  const found = countries.rows.filter((country) => country.name.toLowerCase().includes(query.trim().toLowerCase()))
  const apply = () => {
    countries.setRows((prev) => prev.map((country) => ({ ...country, installed: picked.includes(country.id) })))
    toast('Map data is up to date')
  }
  return (
    <Page title="Geography" actions={<SaveButton dirty={leaving.length + joining.length > 0} onSave={() => (leaving.length ? setRemoving(true) : apply())} />}>
      <Column>
        <Card title="Geographic Data" description="Choose the countries whose boundaries and place names are installed. Location filters and choropleth maps use them.">
          <Row label="Countries">
            <SearchField value={query} onChange={setQuery} placeholder="Search..." />
            <div className={styles.picks}>
              {found.map((country) => (
                <span key={country.id} className={styles.pick}>
                  <Checkbox
                    checked={picked.includes(country.id)}
                    onChange={(on) => setPicked(on ? [...picked, country.id] : picked.filter((id) => id !== country.id))}
                  >
                    {country.name}
                  </Checkbox>
                </span>
              ))}
              {found.length ? null : <Note>No country matches.</Note>}
            </div>
          </Row>
          {installed.length ? (
            <Row label="Installed data" help="Updates bring new boundaries and place names." wide>
              <List>
                {installed.map((country) => (
                  <ListRow key={country.id} title={country.name} detail={`${country.levels} · ${country.size}`}>
                    <Button
                      variant="flat"
                      icon={<ArrowsClockwise size={20} aria-hidden />}
                      busy={busy === country.id}
                      onClick={() => run(country.id, () => toast(`${country.name} map data is up to date`))}
                    >
                      Check for updates
                    </Button>
                  </ListRow>
                ))}
              </List>
            </Row>
          ) : null}
        </Card>
        <svg className={styles.world} viewBox="0 0 86 47" role="img" aria-label={`World map. Chosen: ${countries.rows.filter((country) => picked.includes(country.id)).map((country) => country.name).join(', ') || 'none'}`}>
          <path d={WORLD} />
          {picked.map((id) => (
            <path key={id} data-picked d={dotPath(COUNTRY_DOTS[id] ?? [])} />
          ))}
        </svg>
      </Column>
      {removing ? (
        <ConfirmDialog title="Remove map data" action="Remove" onClose={() => setRemoving(false)} onConfirm={apply}>
          Location filters for {leaving.map((country) => country.name).join(' and ')} stop offering places until the map data is installed again.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function EmailPage() {
  const form = useDraft('email', SMTP_DEFAULTS)
  const { value, set } = form
  const badFrom = !EMAIL.test(value.fromEmail)
  return (
    <Page
      title="Email"
      actions={
        <SaveButton
          dirty={form.dirty}
          ready={value.host !== '' && !badFrom}
          onSave={() => {
            form.save({ password: '' })
            toast('Email settings saved')
          }}
        />
      }
    >
      <Column>
        <Card title="SMTP Configuration" description="The mail server Llumen sends invitations, reports and alerts through">
          <Row label="SMTP Host" help="Your mail server's address">
            <TextField aria-label="SMTP Host" placeholder="smtp.example.com" value={value.host} onChange={(host) => set({ host })} />
          </Row>
          <Row label="SMTP Port" help="Usually 587 for TLS or 465 for SSL">
            <NumberField aria-label="SMTP Port" min={1} max={65535} value={value.port} onChange={(port) => set({ port })} />
          </Row>
          <Row label="SMTP Username">
            <TextField aria-label="SMTP Username" value={value.username} onChange={(username) => set({ username })} />
          </Row>
          <Row label="SMTP Password">
            <SecretField stored aria-label="SMTP Password" value={value.password} onChange={(password) => set({ password })} />
          </Row>
          <Row label="From Email" help="The address messages come from">
            <TextField type="email" aria-label="From Email" value={value.fromEmail} invalid={badFrom} onChange={(fromEmail) => set({ fromEmail })} />
          </Row>
          <Row label="From Name" help="The name people see beside it">
            <TextField aria-label="From Name" value={value.fromName} onChange={(fromName) => set({ fromName })} />
          </Row>
        </Card>
        <Banner title="Sign-in emails are set separately">
          <p>These settings cover messages Llumen sends itself, such as invitations and shared reports.</p>
          <p>Password resets and sign-in codes go through the sign-in service, which is configured with the deployment.</p>
        </Banner>
      </Column>
    </Page>
  )
}

const SNOWFLAKE_MODES = ['Password', 'Key pair'] as const

export function ConnectionsPage() {
  const form = useDraft('connections', SNOWFLAKE_DEFAULTS)
  const [open, setOpen] = useState(true)
  const { value, set } = form
  const ready = value.account.trim() !== '' && value.username.trim() !== ''
  return (
    <Page title="Connections">
      <Column>
        <CollapsibleCard
          title="Snowflake"
          description="Shared service-account credentials for all Snowflake sources"
          open={open}
          onOpenChange={setOpen}
          footer={
            <SaveButton
              dirty={form.dirty}
              ready={ready}
              onSave={() => {
                form.save()
                toast('Snowflake connection saved')
              }}
            />
          }
        >
          <Row label="Account Identifier" required>
            <TextField aria-label="Account Identifier" placeholder="e.g. xy12345.eu-west-1.aws" value={value.account} onChange={(account) => set({ account })} />
          </Row>
          <Row label="Authentication Mode">
            <Select label="Authentication Mode" options={SNOWFLAKE_MODES} value={value.mode as (typeof SNOWFLAKE_MODES)[number]} onChange={(mode) => set({ mode })} />
          </Row>
          <Row label="Username" required>
            <TextField aria-label="Username" placeholder="service-account username" value={value.username} onChange={(username) => set({ username })} />
          </Row>
          {value.mode === 'Password' ? (
            <Row label="Password">
              <SecretField aria-label="Password" value={value.password} onChange={(password) => set({ password })} />
            </Row>
          ) : (
            <Row label="Private Key" help="In PEM format">
              <ResizableTextarea
                className={controls.textarea}
                data-code
                aria-label="Private Key"
                value={value.privateKey}
                onChange={(event) => set({ privateKey: event.target.value })}
              />
            </Row>
          )}
          <Row label="Default Warehouse" optional help="Filled in for you when creating a Snowflake source.">
            <TextField aria-label="Default Warehouse" placeholder="e.g. COMPUTE_WH" value={value.warehouse} onChange={(warehouse) => set({ warehouse })} />
          </Row>
          <Row label="Default Role" optional>
            <TextField aria-label="Default Role" placeholder="e.g. ANALYST_RO" value={value.role} onChange={(role) => set({ role })} />
          </Row>
        </CollapsibleCard>
      </Column>
    </Page>
  )
}

const FEATURES = { advanced: false, steps: DEFAULT_STEPS as readonly CustomStep[] }
const unitLabel = ({ count, unit }: Pick<CustomStep, 'count' | 'unit'>) => `${count} ${count === 1 ? unit.slice(0, -1) : unit}`
const UNITS = Object.keys(STEP_UNITS) as StepUnit[]

export function FeatureSettingsPage() {
  const form = useDraft('features', FEATURES)
  const { value, set } = form
  const [count, setCount] = useState(15)
  const [unit, setUnit] = useState<StepUnit>('Minutes')
  /** The step being changed in place of adding one. */
  const [editing, setEditing] = useState<string | null>(null)
  const label = unitLabel({ count, unit })
  const taken = PRESET_STEPS.includes(label) || value.steps.some((step) => step.id !== editing && unitLabel(step) === label)
  const full = editing === null && value.steps.length >= MAX_CUSTOM_STEPS
  const commit = () => {
    const steps = editing
      ? value.steps.map((step) => (step.id === editing ? { ...step, count, unit } : step))
      : [...value.steps, { id: newId('step'), count, unit }]
    const minutes = { Minutes: 1, Hours: 60, Days: 1440 }
    set({ steps: steps.sort((a, b) => a.count * minutes[a.unit] - b.count * minutes[b.unit]) })
    setEditing(null)
  }
  return (
    <Page
      title="Feature Settings"
      actions={
        <SaveButton
          dirty={form.dirty}
          onSave={() => {
            form.save()
            toast('Feature settings saved')
          }}
        />
      }
    >
      <Column>
        <Card
          title="Advanced Settings"
          description="Fine-tuning controls for editors. When off they are hidden, and anything already set with them still applies."
        >
          <Row label="Show advanced settings" help="For every editor in the organization.">
            <Toggle label="Show advanced settings" checked={value.advanced} onChange={(advanced) => set({ advanced })} />
          </Row>
        </Card>
        <Card
          title="Granularity Options"
          description="The time steps the timeline offers when a map plays. Viewers see the ones that suit the selected date range and the data on the map."
        >
          <Row label="Presets" help="Always offered. They can't be changed or removed." wide>
            <div className={controls.chips}>
              {PRESET_STEPS.map((step) => (
                <Chip key={step}>{step}</Chip>
              ))}
            </div>
          </Row>
          <Row label="Custom steps" help={`${value.steps.length} of ${MAX_CUSTOM_STEPS} used. Pick a step to change it.`} wide>
            {value.steps.length ? (
              <div className={controls.chips}>
                {value.steps.map((step) => (
                  <span key={step.id} className={styles.stepChip} data-editing={editing === step.id || undefined}>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(step.id)
                        setCount(step.count)
                        setUnit(step.unit)
                      }}
                    >
                      {unitLabel(step)}
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${unitLabel(step)}`}
                      onClick={() => {
                        set({ steps: value.steps.filter((item) => item.id !== step.id) })
                        if (editing === step.id) setEditing(null)
                      }}
                    >
                      <X size={12} aria-hidden />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <Note>No custom steps yet.</Note>
            )}
            <SubField
              label={editing ? 'Change step' : 'Add a custom step'}
              help={`1 to ${STEP_UNITS[unit].toLocaleString()} ${unit.toLowerCase()}`}
              error={taken ? `${label} is already offered.` : null}
            >
              <div className={styles.stepForm}>
                <NumberField aria-label="Step length" min={1} max={STEP_UNITS[unit]} value={count} onChange={setCount} />
                <Select
                  label="Step unit"
                  options={UNITS}
                  value={unit}
                  onChange={(next) => {
                    setUnit(next)
                    setCount(Math.min(count, STEP_UNITS[next]))
                  }}
                />
                <Button disabled={taken || full} onClick={commit}>
                  {editing ? 'Update step' : 'Add step'}
                </Button>
                {editing ? (
                  <Button variant="flat" onClick={() => setEditing(null)}>
                    Cancel
                  </Button>
                ) : (
                  <Button variant="flat" onClick={() => set({ steps: DEFAULT_STEPS })}>
                    Restore defaults
                  </Button>
                )}
              </div>
            </SubField>
          </Row>
        </Card>
      </Column>
    </Page>
  )
}

export function LicensePage() {
  const [changing, setChanging] = useState(false)
  return (
    <Page
      title="License"
      actions={
        <Button icon={<PencilSimple size={20} aria-hidden />} onClick={() => setChanging(true)}>
          Modify License
        </Button>
      }
    >
      <Column>
        <Card
          title="License Information"
          description="The license that unlocks features on this deployment. Commercial changes are handled with Pixonal."
          end={
            <span className={controls.chips}>
              <Chip tone="brand">{LICENSE.tier}</Chip>
              <Chip>Active</Chip>
            </span>
          }
        >
          <div className={styles.ruled}>
            <Facts items={LICENSE.details} />
          </div>
        </Card>
        <Card title="Features" description="What this license allows">
          {LICENSE.features.map(({ group, items }) => (
            <div key={group} className={styles.ruled}>
              <Overline>{group}</Overline>
              <dl className={styles.allowances}>
                {items.map(([name, allowance]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{allowance === 'Enabled' || allowance === 'Disabled' ? <Chip>{allowance}</Chip> : allowance}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </Card>
      </Column>
      {changing ? <LicenseDialog onClose={() => setChanging(false)} /> : null}
    </Page>
  )
}

const BASE64 = /^[A-Za-z0-9+/=\s]+$/

function LicenseDialog({ onClose }: { onClose: () => void }) {
  const [file, setFile] = useState('')
  const [key, setKey] = useState('')
  const [signature, setSignature] = useState('')
  const { busy, run } = useBusy()
  const pasted = BASE64.test(key) && BASE64.test(signature)
  return (
    <FormDialog
      title="Modify License"
      description="Choose the license file you were sent, or paste its key and signature."
      action="Save License"
      ready={file !== '' || pasted}
      busy={busy !== null}
      onClose={onClose}
      onSubmit={() =>
        run('license', () => {
          onClose()
          toast("This demo can't check a license, so the current one stays in place.", 'negative')
        })
      }
    >
      <Upload
        title={file || 'License file'}
        hint="TXT or PEM"
        accept=".txt,.pem"
        action={file ? 'Choose another' : 'Choose file'}
        onFiles={([picked]) => {
          if (/\.(txt|pem)$/i.test(picked.name)) setFile(picked.name)
          else toast(`${picked.name} is not a .txt or .pem file.`, 'negative')
        }}
      />
      <Columns>
        <SubField label="License Key (Base64)">
          <textarea className={controls.textarea} data-code aria-label="License Key (Base64)" value={key} onChange={(event) => setKey(event.target.value)} />
        </SubField>
        <SubField label="Signature (Base64)">
          <textarea className={controls.textarea} data-code aria-label="Signature (Base64)" value={signature} onChange={(event) => setSignature(event.target.value)} />
        </SubField>
      </Columns>
    </FormDialog>
  )
}


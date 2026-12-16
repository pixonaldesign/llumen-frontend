import { useState } from 'react'
import { ArrowCounterClockwise, ArrowsClockwise, CheckCircle, DownloadSimple, FolderOpen, HardDrives, ListChecks, Pause, PencilSimple, Play, Plus, Star, Trash, XCircle } from '@phosphor-icons/react'
import {
  BACKUPS,
  BACKUP_PARTS,
  CHANNELS,
  DEPLOYMENT,
  DEPLOY_LOG,
  DESTINATIONS,
  RESTORES,
  SCHEMA_CHANGES,
  STORAGE_TYPES,
  STORAGE_USES,
  STRATEGIES,
  VERSION,
  backupName,
  type Backup,
  type Destination,
  type Restore,
  type RestoreStrategy,
  type StorageField,
  type StorageType,
  type StorageUse,
} from '../data/operations'
import { DAY, NOW, formatAgo, formatDateTime } from '../data/time'
import { ConfirmDialog, Dialog, FormDialog, WizardDialog } from '../ui/Dialog'
import { DataTable, ListFilters, Mono } from '../ui/DataTable'
import { PickList } from '../ui/PickList'
import { RowMenu } from '../ui/RowMenu'
import { Upload } from '../ui/Upload'
import { Button, CheckList, Checkbox, Chip, Chips, RadioGroup, SecretField, Select, TextField, Toggle } from '../ui/controls'
import controls from '../ui/controls.module.css'
import { newId, useBusy, useCollection, useDemoState, useDraft } from '../ui/demoState'
import { downloadText } from '../ui/download'
import { Banner, Card, CardGrid, Column, Columns, EmptyState, Facts, List, ListRow, Note, Page, Row, SubField, Tile } from '../ui/layout'
import { toast } from '../ui/toast'
import { useList } from '../ui/useList'
import styles from './pages.module.css'

const add = <Plus size={20} aria-hidden />
const bin = <Trash size={20} aria-hidden />
const download = <DownloadSimple size={20} aria-hidden />

/* Backups */
/** Stands in for the encrypted file, which only a server can make. */
const saveBackup = (name: string) => downloadText(name, 'This is a placeholder. The demo has no server, so it makes no real backups.\n')

export function BackupsPage() {
  const backups = useCollection<Backup>('backups', BACKUPS)
  const [creating, setCreating] = useState(false)
  const [restoring, setRestoring] = useState<Backup | null>(null)
  const [removing, setRemoving] = useState<Backup | null>(null)
  const list = useList(backups.rows, {
    text: (row) => `${backupName(row.at)} ${row.storage}`,
    filters: [
      { label: 'Status', of: (row) => row.status },
      { label: 'Storage', of: (row) => row.storage },
    ],
    orders: { Date: (row) => row.at, Size: (row) => parseFloat(row.size) || 0 },
  })
  return (
    <Page
      title="Backups"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search backups...' }}
      actions={
        <Button icon={add} onClick={() => setCreating(true)}>
          Create New Backup
        </Button>
      }
      filters={<ListFilters list={list} />}
    >
      <DataTable
        label="Backups"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => backupName(row.at)}
        columns={[
          { header: 'Date', width: '200px', order: (row) => row.at, cell: (row) => formatDateTime(row.at) },
          { header: 'Filename', cell: (row) => backupName(row.at) },
          { header: 'Size', width: '110px', order: (row) => parseFloat(row.size) || 0, cell: (row) => row.size },
          { header: 'Status', width: '140px', cell: (row) => <Chip>{row.status}</Chip> },
          { header: 'Storage', width: '130px', cell: (row) => row.storage },
        ]}
        actions={(row) => [
          { label: 'Download', icon: download, disabled: row.status !== 'Completed', run: () => saveBackup(backupName(row.at)) },
          { label: 'Restore', icon: <ArrowCounterClockwise size={20} aria-hidden />, disabled: row.status !== 'Completed', run: () => setRestoring(row) },
          { label: 'Delete', icon: bin, danger: true, run: () => setRemoving(row) },
        ]}
      />
      {creating ? <BackupWizard onClose={() => setCreating(false)} onCreated={backups.put} /> : null}
      {restoring ? <RestoreWizard backup={restoring} onClose={() => setRestoring(null)} /> : null}
      {removing ? (
        <ConfirmDialog title="Delete backup" action="Delete" onClose={() => setRemoving(null)} onConfirm={() => backups.remove(removing.id)}>
          {backupName(removing.at)} is deleted from {removing.storage}. This can&rsquo;t be undone.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

const ALL_PARTS = BACKUP_PARTS.map((part) => part.id)

function PartsPicker({ picked, onChange }: { picked: readonly string[]; onChange: (ids: string[]) => void }) {
  const all = picked.length === ALL_PARTS.length
  return (
    <PickList
      label="Contents"
      placeholder="Search contents..."
      items={BACKUP_PARTS}
      picked={picked}
      onChange={onChange}
      end={
        <Button variant="flat" onClick={() => onChange(all ? [] : ALL_PARTS)}>
          {all ? 'Clear all' : 'Select all'}
        </Button>
      }
    />
  )
}

function BackupWizard({ onClose, onCreated }: { onClose: () => void; onCreated: (backup: Backup) => void }) {
  const [parts, setParts] = useState<string[]>(ALL_PARTS)
  const [password, setPassword] = useState('')
  const [again, setAgain] = useState('')
  const [hint, setHint] = useState('')
  const [made, setMade] = useState<Backup | null>(null)
  const left = BACKUP_PARTS.filter((part) => !parts.includes(part.id))
  const differs = again !== '' && again !== password
  if (made) {
    return (
      <Dialog
        title="Backup created"
        description={backupName(made.at)}
        onClose={onClose}
        footer={
          <>
            <Button icon={download} onClick={() => saveBackup(backupName(made.at))}>
              Download
            </Button>
            <Button variant="solid" onClick={onClose}>
              Done
            </Button>
          </>
        }
      >
        <Facts
          items={[
            ['Size', made.size],
            ['Storage', made.storage],
            ...BACKUP_PARTS.filter((part) => parts.includes(part.id)).map((part) => [part.label, String(part.count)] as const),
          ]}
        />
      </Dialog>
    )
  }
  return (
    <WizardDialog
      title="Create new backup"
      action="Create Backup"
      onClose={onClose}
      onFinish={() => {
        const backup: Backup = { id: newId('backup'), at: Date.now(), size: `${(5 * parts.length + 1.4).toFixed(1)} MB`, status: 'Completed', storage: 'Local Storage' }
        onCreated(backup)
        setMade(backup)
      }}
      steps={[
        {
          label: 'Select Contents',
          ready: parts.length > 0,
          content: (
            <>
              <PartsPicker picked={parts} onChange={setParts} />
              {left.length && parts.length ? <Note>Not in this backup: {left.map((part) => part.label.toLowerCase()).join(', ')}.</Note> : null}
            </>
          ),
        },
        {
          label: 'Encryption Password',
          ready: password.length >= 8 && password === again,
          content: (
            <>
              <Banner title="Keep this password safe" tone="warning">
                You need it to restore. Llumen can&rsquo;t recover it.
              </Banner>
              <Columns>
                <SubField label="Encryption Password" help="At least 8 characters" required>
                  <SecretField aria-label="Encryption Password" value={password} onChange={setPassword} />
                </SubField>
                <SubField label="Confirm Password" help="Type it again" required error={differs ? 'The passwords don’t match.' : null}>
                  <SecretField aria-label="Confirm Password" value={again} invalid={differs} onChange={setAgain} />
                </SubField>
              </Columns>
              <SubField label="Password Hint" help="Optional. Anyone with the file can read it.">
                <TextField aria-label="Password Hint" value={hint} onChange={setHint} />
              </SubField>
            </>
          ),
        },
      ]}
    />
  )
}

const SOURCES = ['Upload file', 'From URL', 'From destination'] as const

function RestoreWizard({ backup, onClose }: { backup?: Backup; onClose: () => void }) {
  const restores = useCollection<Restore>('restores', RESTORES)
  const backups = useCollection<Backup>('backups', BACKUPS)
  const usable = backups.rows.filter((row) => row.status === 'Completed')
  const [from, setFrom] = useState<(typeof SOURCES)[number]>(backup ? 'From destination' : 'Upload file')
  const [file, setFile] = useState('')
  const [url, setUrl] = useState('')
  const [stored, setStored] = useState(backup?.id ?? '')
  const [password, setPassword] = useState('')
  const [parts, setParts] = useState<string[]>(ALL_PARTS)
  const [strategy, setStrategy] = useState<RestoreStrategy>('keep')
  const [state, setState] = useState<'asking' | 'running' | 'done'>('asking')
  const chosen = usable.find((row) => row.id === stored)
  const name = from === 'Upload file' ? file : from === 'From URL' ? (url.split('/').pop() ?? '') : chosen ? backupName(chosen.at) : ''
  const badFile = from === 'Upload file' && file !== '' && !file.endsWith('.llumen-backup')
  const restored = BACKUP_PARTS.filter((part) => parts.includes(part.id))
  if (state !== 'asking') {
    return (
      <Dialog
        title={state === 'running' ? 'Restoring' : 'Restore complete'}
        description={name}
        onClose={onClose}
        footer={
          <Button variant="solid" busy={state === 'running'} onClick={onClose}>
            {state === 'running' ? 'Restoring...' : 'Done'}
          </Button>
        }
      >
        {state === 'running' ? (
          <Note>A safety backup is made first. You can close this; the restore carries on.</Note>
        ) : (
          <List>
            {restored.map((part) => (
              <ListRow key={part.id} title={part.label} detail={strategy === 'keep' ? `${part.count} already here, skipped` : strategy === 'copy' ? `${part.count} created` : `${part.count} updated`}>
                <Chip>Completed</Chip>
              </ListRow>
            ))}
          </List>
        )}
      </Dialog>
    )
  }
  return (
    <WizardDialog
      title="Restore from backup"
      action="Restore"
      onClose={onClose}
      onFinish={() => {
        setState('running')
        window.setTimeout(() => {
          restores.put({ id: newId('restore'), at: Date.now(), file: name, source: 'Production', target: 'Production', strategy, status: 'Completed' })
          setState('done')
          toast('Restore complete')
        }, 2000)
      }}
      steps={[
        {
          label: 'Backup',
          ready: name !== '' && !badFile && password !== '' && (from !== 'From URL' || /^https?:\/\/.+/.test(url)),
          content: (
            <>
              <SubField label="Backup Source">
                <RadioGroup inline label="Backup Source" options={SOURCES} value={from} onChange={setFrom} />
              </SubField>
              {from === 'Upload file' ? (
                <>
                  <Upload title={file || 'Backup file'} hint=".llumen-backup • Max size: 1GB" accept=".llumen-backup" onFiles={([picked]) => setFile(picked.name)} />
                  {badFile ? <SubField label="File" error="Choose a .llumen-backup file.">{null}</SubField> : null}
                </>
              ) : from === 'From URL' ? (
                <SubField label="URL" required>
                  <TextField aria-label="URL" placeholder="https://…/name.llumen-backup" value={url} onChange={setUrl} />
                </SubField>
              ) : (
                <SubField label="Stored Backup" required>
                  <Select label="Stored Backup" placeholder="Choose a backup" options={usable.map((row) => ({ value: row.id, label: backupName(row.at), detail: `${row.storage} · ${row.size}` }))} value={stored} onChange={setStored} />
                </SubField>
              )}
              <SubField label="Backup Password" required help="The one set when the backup was made. The demo accepts any.">
                <SecretField aria-label="Backup Password" value={password} onChange={setPassword} />
              </SubField>
            </>
          ),
        },
        { label: 'Contents', ready: parts.length > 0, content: <PartsPicker picked={parts} onChange={setParts} /> },
        {
          label: 'Strategy',
          content: (
            <SubField label="When something already exists">
              <RadioGroup label="When something already exists" options={STRATEGIES} value={strategy} onChange={setStrategy} />
            </SubField>
          ),
        },
        {
          label: 'Confirm',
          content: (
            <>
              <Facts
                items={[
                  ['Backup', name],
                  ['Strategy', STRATEGIES.find((item) => item.value === strategy)?.label],
                  ['Contents', restored.map((part) => part.label).join(', ')],
                ]}
              />
              {strategy === 'overwrite' ? (
                <Banner title="This replaces what is here" tone="warning">
                  Matching items are overwritten. A safety backup is made first.
                </Banner>
              ) : null}
            </>
          ),
        },
      ]}
    />
  )
}

export function RestorePage() {
  const restores = useCollection<Restore>('restores', RESTORES)
  const [restoring, setRestoring] = useState(false)
  const label = (strategy: RestoreStrategy) => STRATEGIES.find((item) => item.value === strategy)?.label ?? ''
  const list = useList(restores.rows, {
    text: (row) => `${row.file} ${row.source} ${row.target}`,
    filters: [
      { label: 'Strategy', of: (row) => label(row.strategy) },
      { label: 'Status', of: (row) => row.status },
    ],
    orders: { Date: (row) => row.at },
  })
  return (
    <Page
      title="Restore"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search restores...' }}
      actions={
        <Button icon={<ArrowCounterClockwise size={20} aria-hidden />} onClick={() => setRestoring(true)}>
          Restore from File
        </Button>
      }
      filters={<ListFilters list={list} />}
    >
      <DataTable
        label="Restore history"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.file}
        minWidth={1000}
        columns={[
          { header: 'Date', width: '200px', order: (row) => row.at, cell: (row) => formatDateTime(row.at) },
          { header: 'Backup file', cell: (row) => row.file },
          { header: 'Source', width: '112px', cell: (row) => row.source },
          { header: 'Target', width: '112px', cell: (row) => row.target },
          { header: 'Strategy', width: '140px', cell: (row) => label(row.strategy) },
          { header: 'Status', width: '140px', cell: (row) => (row.status === 'Partial' ? <Chip tone="warning">Partial</Chip> : <Chip>{row.status}</Chip>) },
        ]}
      />
      {restoring ? <RestoreWizard onClose={() => setRestoring(false)} /> : null}
    </Page>
  )
}

/* Deployment */
const NEXT_VERSION = '1.43.0'

export function DeploymentPage() {
  const form = useDraft('deployment', DEPLOYMENT)
  const [paused, setPaused] = useDemoState('deployment:paused', false)
  const [approved, setApproved] = useDemoState('deployment:approved', false)
  const [checked, setChecked] = useDemoState('deployment:checked', NOW - 4 * 60_000)
  const [approving, setApproving] = useState(false)
  const { busy, run } = useBusy()
  const destructive = SCHEMA_CHANGES.filter((change) => change.destructive).length
  const pinned = form.value.pinned.trim()
  const badPin = pinned !== '' && !/^\d+\.\d+\.\d+$/.test(pinned)
  const target = form.saved.pinned || NEXT_VERSION
  return (
    <Page title="Deployment">
      <Column wide>
        <Card
          title="Overview"
          description="The version this deployment runs, and the one it is moving to."
          end={<Chip>{paused ? 'Paused' : approved ? 'Ready' : 'Awaiting approval'}</Chip>}
          footer={
            <>
              <Button icon={paused ? <Play size={20} aria-hidden /> : <Pause size={20} aria-hidden />} onClick={() => setPaused(!paused)}>
                {paused ? 'Resume' : 'Pause'}
              </Button>
              <Button
                icon={<ArrowsClockwise size={20} aria-hidden />}
                busy={busy !== null}
                disabled={paused}
                onClick={() =>
                  run('check', () => {
                    setChecked(Date.now())
                    toast('Checked for changes')
                  })
                }
              >
                Reconcile Now
              </Button>
            </>
          }
        >
          <Facts
            items={[
              ['Installed', VERSION],
              ['Target', target],
              ['Platform', 'Kubernetes'],
              ['Reconciler', '0.9.4'],
              ['Last reconcile', formatAgo(checked)],
              ['Rollback floor', '1.40.0'],
            ]}
          />
        </Card>
        <Card
          title="Pending Schema Changes"
          description={`Database changes that come with ${target}. Ones that delete data wait for you.`}
          footer={
            approved ? null : (
              <Button variant="danger" onClick={() => setApproving(true)}>
                Approve {destructive} destructive changes
              </Button>
            )
          }
        >
          <List>
            {SCHEMA_CHANGES.map((change) => (
              <ListRow key={change.id} title={change.text}>
                {change.destructive ? (
                  <Chip tone={approved ? 'positive' : 'negative'} icon={null}>
                    {approved ? 'Approved' : 'Deletes data'}
                  </Chip>
                ) : (
                  <Chip>Automatic</Chip>
                )}
              </ListRow>
            ))}
          </List>
        </Card>
        <Card
          title="Update Settings"
          description="Where new versions come from."
          footer={
            <Button
              variant="solid"
              disabled={!form.dirty || badPin}
              onClick={() => {
                form.save({ pinned })
                toast('Update settings saved')
              }}
            >
              Save
            </Button>
          }
        >
          <Row label="Channel" help="Stable gets a release last, canary first.">
            <Select label="Channel" options={CHANNELS.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))} value={form.value.channel} disabled={pinned !== ''} onChange={(channel) => form.set({ channel })} />
          </Row>
          <Row label="Pinned Version" help="A pin overrides the channel entirely. Clear it to follow the channel again.">
            <SubField label="Version" error={badPin ? 'Use a full version, like 1.42.0.' : null}>
              <TextField aria-label="Pinned Version" placeholder="None, follow the channel" value={form.value.pinned} invalid={badPin} onChange={(next) => form.set({ pinned: next })} />
            </SubField>
          </Row>
        </Card>
        <Card title="Recent Activity" description="Updates that changed something or failed.">
          <DataTable
            framed
            label="Recent activity"
            minWidth={640}
            rows={DEPLOY_LOG}
            rowKey={(row) => row.id}
            rowName={(row) => row.detail}
            columns={[
              { header: 'When', width: '200px', cell: (row) => formatDateTime(row.at) },
              { header: 'Phase', width: '140px', cell: (row) => <Chip>{row.phase}</Chip> },
              { header: 'Version', width: '110px', cell: (row) => <Mono>{row.version}</Mono> },
              { header: 'Detail', cell: (row) => row.detail },
            ]}
          />
        </Card>
      </Column>
      {approving ? (
        <ConfirmDialog
          title="Approve destructive changes"
          action="Approve"
          confirmText={String(destructive)}
          onClose={() => setApproving(false)}
          onConfirm={() => {
            setApproved(true)
            toast('Changes approved')
          }}
        >
          {destructive} changes delete data for good when {target} installs. Your last backup is from the past 24 hours, so the update can go ahead.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

/* Storage */
export function StoragePage() {
  const destinations = useCollection<Destination>('storage', DESTINATIONS)
  const [use, setUse] = useState<'All' | StorageUse>('All')
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<Destination | null>(null)
  const [browsing, setBrowsing] = useState<Destination | null>(null)
  const [removing, setRemoving] = useState<Destination | null>(null)
  const { busy, run } = useBusy()
  const shown = destinations.rows.filter((row) => (use === 'All' || row.uses.includes(use)) && `${row.name} ${row.type}`.toLowerCase().includes(query.trim().toLowerCase()))
  /** One destination is the default at a time. */
  const save = (next: Destination) =>
    destinations.setRows((prev) => {
      const others = next.isDefault ? prev.map((row) => ({ ...row, isDefault: false })) : prev
      return others.some((row) => row.id === next.id) ? others.map((row) => (row.id === next.id ? next : row)) : [...others, next]
    })
  return (
    <Page
      title="Storage"
      search={{ value: query, onChange: setQuery, placeholder: 'Search destinations...' }}
      actions={
        <Button icon={add} onClick={() => setAdding(true)}>
          Add Destination
        </Button>
      }
      filters={<Select inline label="Used for" options={[{ value: 'All' as const, label: 'All uses' }, ...STORAGE_USES.map((value) => ({ value, label: value }))]} value={use} onChange={setUse} />}
    >
      {shown.length ? (
        <CardGrid>
          {shown.map((row) => (
            <Tile key={row.id}>
              <div className={styles.split}>
                <Chip icon={<HardDrives size={16} aria-hidden />}>{row.type}</Chip>
                {row.isDefault ? (
                  <Chip tone="brand" icon={<Star size={16} aria-hidden />}>
                    Default
                  </Chip>
                ) : null}
                <span className={styles.push}>
                  <RowMenu
                    label={row.name}
                    actions={[
                      {
                        label: 'Test',
                        icon: <ListChecks size={20} aria-hidden />,
                        run: () =>
                          run(row.id, () => {
                            destinations.patch(row.id, { tested: Date.now(), passed: true })
                            toast(`${row.name} can be written to`)
                          }),
                      },
                      { label: 'Browse', icon: <FolderOpen size={20} aria-hidden />, run: () => setBrowsing(row) },
                      ...(row.isDefault ? [] : [{ label: 'Make default', icon: <Star size={20} aria-hidden />, disabled: !row.enabled, run: () => save({ ...row, isDefault: true }) }]),
                      ...(row.builtIn
                        ? []
                        : [
                            { label: 'Edit', icon: <PencilSimple size={20} aria-hidden />, run: () => setEditing(row) },
                            { label: 'Remove', icon: bin, danger: true, disabled: row.isDefault, run: () => setRemoving(row) },
                          ]),
                    ]}
                  />
                </span>
              </div>
              <h2 className={styles.tileTitle}>{row.name}</h2>
              <Chips items={row.uses} tone="brand" />
              <span className={controls.inline}>
                <ListChecks size={16} aria-hidden />
                {busy === row.id ? 'Testing...' : `Tested ${formatAgo(row.tested).toLowerCase()}`}
                {row.passed ? <CheckCircle className={styles.good} size={16} aria-label="Passed" /> : <XCircle className={styles.bad} size={16} aria-label="Failed" />}
              </span>
              <div className={styles.tileFoot}>
                Enable
                <Toggle
                  label={`Enable ${row.name}`}
                  title={row.isDefault ? 'The default destination stays on' : undefined}
                  checked={row.enabled}
                  disabled={row.isDefault}
                  onChange={(enabled) => destinations.patch(row.id, { enabled })}
                />
              </div>
            </Tile>
          ))}
        </CardGrid>
      ) : (
        <EmptyState
          title="No destinations match"
          action={
            <Button
              onClick={() => {
                setUse('All')
                setQuery('')
              }}
            >
              Clear all
            </Button>
          }
        >
          Try another name or use.
        </EmptyState>
      )}
      {adding || editing ? (
        <DestinationDialog
          destination={editing}
          onClose={() => {
            setAdding(false)
            setEditing(null)
          }}
          onSave={(next) => {
            save(next)
            setAdding(false)
            setEditing(null)
            toast(`${next.name} saved`)
          }}
        />
      ) : null}
      {browsing ? <BrowseDialog destination={browsing} onClose={() => setBrowsing(null)} /> : null}
      {removing ? (
        <ConfirmDialog title="Remove destination" action="Remove" onClose={() => setRemoving(null)} onConfirm={() => destinations.remove(removing.id)}>
          Llumen stops using {removing.name}. Files already there stay where they are.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

const TYPES = Object.keys(STORAGE_TYPES) as StorageType[]

function DestinationDialog({ destination, onClose, onSave }: { destination: Destination | null; onClose: () => void; onSave: (destination: Destination) => void }) {
  const [type, setType] = useState<StorageType>('Azure Blob Storage')
  const [name, setName] = useState(destination?.name ?? '')
  const [uses, setUses] = useState<readonly StorageUse[]>(destination?.uses ?? ['Backups'])
  const [isDefault, setIsDefault] = useState(destination?.isDefault ?? false)
  const [values, setValues] = useState<Readonly<Record<string, string>>>({})
  const fields: readonly StorageField[] = destination ? [] : STORAGE_TYPES[type]
  const { busy, run } = useBusy()
  const result: Destination = {
    id: destination?.id ?? newId('storage'),
    type: destination?.type ?? type,
    name: name.trim(),
    uses,
    isDefault,
    enabled: destination?.enabled ?? true,
    builtIn: false,
    tested: destination?.tested ?? NOW,
    passed: destination?.passed ?? true,
  }
  return (
    <FormDialog
      title={destination ? 'Edit destination' : 'Add storage destination'}
      description={destination ? 'To change its address or keys, add a new destination.' : 'The connection is tested before it is saved.'}
      width={700}
      action={destination ? 'Save' : 'Test & Add'}
      ready={name.trim() !== '' && uses.length > 0 && fields.every((field) => !field.required || values[field.key]?.trim())}
      busy={busy !== null}
      onClose={onClose}
      onSubmit={() => (destination ? onSave(result) : run('test', () => onSave(result)))}
    >
      <Columns>
        <SubField label="Name" required>
          <TextField aria-label="Name" value={name} onChange={setName} />
        </SubField>
        <SubField label="Type">
          <Select label="Type" options={destination ? [destination.type] : TYPES} value={destination?.type ?? type} disabled={destination !== null} onChange={(next) => setType(next as StorageType)} />
        </SubField>
      </Columns>
      {fields.length ? (
        <div className={styles.fieldGrid}>
          {fields.map((field) => {
            const props = { 'aria-label': field.label, placeholder: field.placeholder, value: values[field.key] ?? '' }
            const set = (value: string) => setValues({ ...values, [field.key]: value })
            return (
              <div key={`${type}-${field.key}`} data-long={field.long || undefined}>
                <SubField label={field.label} required={field.required}>
                  {field.long ? (
                    <textarea className={controls.textarea} data-code {...props} onChange={(event) => set(event.target.value)} />
                  ) : field.secret ? (
                    <SecretField {...props} onChange={set} />
                  ) : (
                    <TextField {...props} onChange={set} />
                  )}
                </SubField>
              </div>
            )
          })}
        </div>
      ) : null}
      <SubField label="Allowed Uses" required error={uses.length ? null : 'Pick at least one.'}>
        <CheckList inline>
          {STORAGE_USES.map((item) => (
            <Checkbox key={item} checked={uses.includes(item)} onChange={(on) => setUses(STORAGE_USES.filter((other) => (other === item ? on : uses.includes(other))))}>
              {item}
            </Checkbox>
          ))}
        </CheckList>
      </SubField>
      <Checkbox checked={isDefault} disabled={destination?.isDefault} help="Used when nothing else is chosen" onChange={setIsDefault}>
        Make default
      </Checkbox>
    </FormDialog>
  )
}

function BrowseDialog({ destination, onClose }: { destination: Destination; onClose: () => void }) {
  const files = [
    ...(destination.uses.includes('Backups') ? BACKUPS.filter((row) => row.storage === destination.name && row.status === 'Completed').map((row) => ({ name: `backups/${backupName(row.at)}`, size: row.size, at: row.at })) : []),
    ...(destination.uses.includes('Uploads') ? ['parking-occupancy.csv', 'district-boundaries.geojson'].map((name, index) => ({ name: `uploads/${name}`, size: `${(3.1 + index * 5).toFixed(1)} MB`, at: BACKUPS[index].at - DAY })) : []),
  ]
  return (
    <Dialog title={destination.name} description="Files Llumen has written here." width={800} onClose={onClose}>
      {files.length ? (
        <DataTable
          framed
          label="Files"
          minWidth={560}
          rows={files}
          rowKey={(row) => row.name}
          rowName={(row) => row.name}
          columns={[
            { header: 'Name', width: '58%', cell: (row) => row.name },
            { header: 'Size', cell: (row) => row.size },
            { header: 'Modified', width: '190px', cell: (row) => formatDateTime(row.at) },
          ]}
        />
      ) : (
        <Note>Nothing has been written here yet.</Note>
      )}
    </Dialog>
  )
}

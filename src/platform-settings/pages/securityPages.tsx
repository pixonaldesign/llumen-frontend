import { useState } from 'react'
import { ArrowsClockwise, Eye, Plus, Prohibit, Trash, X } from '@phosphor-icons/react'
import { SHARE_LINKS, type ShareLink } from '../data/logs'
import { PROVIDER_TYPES, SIGN_IN_PROVIDERS, type ProviderType, type SignInProvider } from '../data/security'
import { ANY_DAY, inRange } from '../data/calendar'
import { formatDate, formatDateTime } from '../data/time'
import { DateFilter } from '../ui/DateFilter'
import { ConfirmDialog, Dialog, FormDialog } from '../ui/Dialog'
import { DataTable, ListFilters, Mono, NameCell, SortSelect } from '../ui/DataTable'
import { Upload } from '../ui/Upload'
import { Button, CheckList, Checkbox, Chip, ColorField, CopyField, IconButton, NumberField, SecretField, Select, Slider, Tabs, TextField, Toggle } from '../ui/controls'
import { newId, useBusy, useCollection, useDraft } from '../ui/demoState'
import { Card, CollapsibleCard, Column, Columns, Note, Page, Row, SaveButton, SubField } from '../ui/layout'
import { toast } from '../ui/toast'
import { useList } from '../ui/useList'
import styles from './pages.module.css'

const callbackUrl = (slug: string) => `${window.location.origin}/auth/${slug || '<slug>'}/callback`

/* Authentication */
const missing = (provider: SignInProvider) => {
  if (provider.type === 'Email') return null
  if (!provider.clientId.trim()) return provider.type === 'Google' ? 'Add at least one client ID first' : 'Add the client ID first'
  if (provider.type === 'OpenID Connect' && !provider.url.trim()) return 'Add the provider URL first'
  return null
}

export function AuthenticationPage() {
  const providers = useCollection<SignInProvider>('sign-in', SIGN_IN_PROVIDERS)
  const [open, setOpen] = useState<string | null>('email')
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<SignInProvider | null>(null)
  return (
    <Page
      title="Authentication"
      actions={
        <Button icon={<Plus size={20} aria-hidden />} onClick={() => setAdding(true)}>
          Add Provider
        </Button>
      }
    >
      <Column>
        {providers.rows.map((provider) => (
          <ProviderCard
            key={provider.id}
            provider={provider}
            open={open === provider.id}
            onOpenChange={(next) => setOpen(next ? provider.id : null)}
            onSave={providers.put}
            onDelete={() => setRemoving(provider)}
          />
        ))}
        {providers.rows.some((provider) => provider.enabled) ? null : <Note>No sign-in method is on, so no one can sign in. Turn on at least one.</Note>}
      </Column>
      {adding ? (
        <AddProviderDialog
          taken={providers.rows.map((provider) => provider.slug)}
          onClose={() => setAdding(false)}
          onAdd={(provider) => {
            providers.setRows((prev) => [...prev, provider])
            setAdding(false)
            setOpen(provider.id)
          }}
        />
      ) : null}
      {removing ? (
        <ConfirmDialog title="Delete sign-in provider" action="Delete" onClose={() => setRemoving(null)} onConfirm={() => providers.remove(removing.id)}>
          People who sign in with {removing.name} can no longer use it. Their Llumen accounts stay.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

function ProviderCard({
  provider,
  open,
  onOpenChange,
  onSave,
  onDelete,
}: {
  provider: SignInProvider
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (provider: SignInProvider) => void
  onDelete: () => void
}) {
  const form = useDraft(`sign-in:${provider.id}`, provider)
  const value = form.value
  const [confirming, setConfirming] = useState(false)
  const blocked = provider.enabled ? null : missing(provider)
  const email = provider.type === 'Email'
  return (
    <>
      <CollapsibleCard
        title={provider.name}
        description={email ? 'Sign in with an email address and a password' : `${provider.type} · ${provider.slug}`}
        open={open}
        onOpenChange={onOpenChange}
        end={
          <>
            <Chip>{provider.enabled ? 'Enabled' : 'Disabled'}</Chip>
            <span title={blocked ?? undefined}>
              <Toggle
                label={blocked ? `${provider.name}. ${blocked}` : provider.name}
                checked={provider.enabled}
                disabled={blocked !== null}
                onChange={(enabled) => onSave({ ...provider, enabled })}
              />
            </span>
          </>
        }
        footer={
          <>
            {email ? null : (
              <Button variant="danger" icon={<Trash size={20} aria-hidden />} onClick={onDelete}>
                Delete
              </Button>
            )}
            <Button
              disabled={!form.dirty || value.name.trim() === ''}
              onClick={() => {
                const next = { ...value, enabled: provider.enabled, secretStored: value.secretStored || value.secret !== '', secret: '' }
                onSave({ ...next, enabled: next.enabled && missing(next) === null })
                form.save({ secret: '', secretStored: next.secretStored })
                toast(`${next.name} saved`)
              }}
            >
              Save
            </Button>
          </>
        }
      >
        {email ? (
          <>
            <Row label="Minimum Password Length" help="Between 8 and 72 characters">
              <NumberField aria-label="Minimum Password Length" min={8} max={72} unit="characters" value={value.minLength} onChange={(minLength) => form.set({ minLength })} />
            </Row>
            <Row label="Password Requirements">
              <CheckList>
                {(['uppercase letter', 'lowercase letter', 'number', 'special character'] as const).map((rule) => (
                  <Checkbox key={rule} checked={value.rules.includes(rule)} onChange={(on) => form.set({ rules: on ? [...value.rules, rule] : value.rules.filter((item) => item !== rule) })}>
                    Require {rule}
                  </Checkbox>
                ))}
              </CheckList>
            </Row>
            <Row label="Two-Factor Sign-In" help="Everyone who signs in with a password also enters a code from an authenticator app. Single sign-on isn’t affected.">
              <div className={styles.split}>
                Require for password users
                <span className={styles.push}>
                  <Toggle label="Require two-factor sign-in" checked={value.twoFactor} onChange={(on) => (on ? setConfirming(true) : form.set({ twoFactor: false }))} />
                </span>
              </div>
            </Row>
          </>
        ) : (
          <>
            <Row label="Connection" help="From the app you registered with the provider.">
              <SubField label="Display Name" required>
                <TextField aria-label="Display Name" value={value.name} onChange={(name) => form.set({ name })} />
              </SubField>
              <SubField
                label={provider.type === 'Google' ? 'Client IDs' : provider.type === 'Microsoft Entra ID' ? 'Application (Client) ID' : 'Client ID'}
                help={provider.type === 'Google' ? 'Separate several with commas.' : undefined}
                required
              >
                <TextField aria-label="Client ID" value={value.clientId} onChange={(clientId) => form.set({ clientId })} />
              </SubField>
              <SubField label="Client Secret">
                <SecretField aria-label="Client Secret" stored={value.secretStored} value={value.secret} onChange={(secret) => form.set({ secret })} />
              </SubField>
              {provider.type === 'Google' ? null : (
                <SubField label={provider.type === 'OpenID Connect' ? 'Provider URL' : 'Tenant URL'} required={provider.type === 'OpenID Connect'}>
                  <TextField
                    aria-label={provider.type === 'OpenID Connect' ? 'Provider URL' : 'Tenant URL'}
                    placeholder={provider.type === 'OpenID Connect' ? 'https://login.example.com' : 'https://login.microsoftonline.com/{tenant-id}/v2.0'}
                    value={value.url}
                    onChange={(url) => form.set({ url })}
                  />
                </SubField>
              )}
              <SubField label="Callback URL" help="Register this address with the provider.">
                <CopyField label="Callback URL" value={callbackUrl(provider.slug)} />
              </SubField>
            </Row>
            <Row label="Button Appearance" help="How its button looks on the sign-in page.">
              <SubField label="Button Label">
                <TextField aria-label="Button Label" placeholder={`Sign in with ${value.name}`} value={value.buttonLabel} onChange={(buttonLabel) => form.set({ buttonLabel })} />
              </SubField>
              <SubField label="Button Background Color">
                <ColorField label="Button Background Color" value={value.buttonColor} onChange={(buttonColor) => form.set({ buttonColor })} />
              </SubField>
              <ButtonLogo value={value.buttonLogo} onChange={(buttonLogo) => form.set({ buttonLogo })} />
              <SubField label="Preview">
                <div className={styles.split}>
                  <span className={styles.signIn} style={{ background: value.buttonColor }}>
                    {value.buttonLogo ? <img src={value.buttonLogo} alt="" /> : null}
                    {value.buttonLabel || `Sign in with ${value.name}`}
                  </span>
                  <Button size="sm" variant="flat" onClick={() => form.set({ buttonLabel: '', buttonLogo: '', buttonColor: PROVIDER_TYPES[provider.type as ProviderType].color })}>
                    Reset to default
                  </Button>
                </div>
              </SubField>
            </Row>
          </>
        )}
      </CollapsibleCard>
      {confirming ? (
        <ConfirmDialog title="Require two-factor sign-in" action="Turn on" danger={false} onClose={() => setConfirming(false)} onConfirm={() => form.set({ twoFactor: true })}>
          Everyone who signs in with a password, including you, needs an authenticator app. People without one set it up at their next sign-in. It starts when you save.
        </ConfirmDialog>
      ) : null}
    </>
  )
}

const BUTTON_LOGO_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp']

/** A small picture for a sign-in button. Not the organization logo: nothing to crop at 20 pixels high. */
function ButtonLogo({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const [error, setError] = useState<string | null>(null)
  return (
    <SubField label="Button Logo" error={error}>
      {value ? (
        <div className={styles.split}>
          <img className={styles.buttonLogo} src={value} alt="Button logo" />
          <IconButton label="Remove button logo" onClick={() => onChange('')}>
            <X size={16} aria-hidden />
          </IconButton>
        </div>
      ) : (
        <Upload
          title="Upload logo"
          hint="JPEG, PNG, SVG or WebP • Max size: 2MB"
          accept={BUTTON_LOGO_TYPES.join(',')}
          onFiles={([file]) => {
            const problem = !BUTTON_LOGO_TYPES.includes(file.type) ? 'Use a JPEG, PNG, SVG or WebP image.' : file.size > 2 * 1024 * 1024 ? 'Use an image up to 2 MB.' : null
            setError(problem)
            if (problem) return
            const reader = new FileReader()
            reader.onload = () => onChange(String(reader.result))
            reader.readAsDataURL(file)
          }}
        />
      )}
    </SubField>
  )
}

const SLUG = /^[a-z][a-z0-9-]{1,30}$/
const ADDABLE = Object.keys(PROVIDER_TYPES) as ProviderType[]

function AddProviderDialog({ taken, onClose, onAdd }: { taken: readonly string[]; onClose: () => void; onAdd: (provider: SignInProvider) => void }) {
  const [type, setType] = useState<ProviderType>('OpenID Connect')
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const error = slug === '' ? null : taken.includes(slug) ? 'Another provider uses this slug.' : SLUG.test(slug) ? null : 'Use 2 to 31 lowercase letters, digits and hyphens, starting with a letter.'
  return (
    <FormDialog
      title="Add sign-in provider"
      description="It starts switched off. Fill in its settings, then turn it on."
      action="Add"
      ready={name.trim() !== '' && SLUG.test(slug) && !taken.includes(slug)}
      onClose={onClose}
      onSubmit={() => onAdd({ ...SIGN_IN_PROVIDERS[1], id: newId('provider'), type, name: name.trim(), slug, enabled: false, clientId: '', url: '', secretStored: false, buttonColor: PROVIDER_TYPES[type].color })}
    >
      <SubField label="Type">
        <Select label="Type" options={ADDABLE} value={type} onChange={setType} />
      </SubField>
      <Columns>
        <SubField label="Display Name" required>
          <TextField aria-label="Display Name" placeholder="Contractors" value={name} onChange={setName} />
        </SubField>
        <SubField label="Slug" required error={error}>
          <TextField aria-label="Slug" placeholder="contractors" value={slug} invalid={error !== null} onChange={(next) => setSlug(next.toLowerCase())} />
        </SubField>
      </Columns>
      <SubField label="Callback URL" help="The slug is part of this address, so it can’t change later.">
        <CopyField label="Callback URL" value={callbackUrl(slug)} />
      </SubField>
    </FormDialog>
  )
}

/* Sharing */
const STATES = ['Active', 'Expired', 'Revoked'] as const

export function SharingPage() {
  const links = useCollection<ShareLink>('share-links', SHARE_LINKS)
  const [state, setState] = useState<'All' | (typeof STATES)[number]>('All')
  const [dates, setDates] = useState(ANY_DAY)
  const [viewing, setViewing] = useState<ShareLink | null>(null)
  const [revoking, setRevoking] = useState<ShareLink | null>(null)
  const { busy, run } = useBusy()
  const within = links.rows.filter(
    (row) => (state === 'All' || row.status === state) && inRange(row.created, dates),
  )
  const list = useList(within, {
    text: (row) => `${row.title} ${row.by}`,
    at: (row) => row.created,
    filters: [
      { label: 'Type', of: (row) => row.type },
      { label: 'Permission', of: (row) => row.permission },
    ],
    orders: {
      Entity: (row) => row.title,
      'Created by': (row) => row.by,
      Accessed: (row) => row.visits.length,
      'Created at': (row) => row.created,
      'Expires at': (row) => row.expires ?? Infinity,
    },
  })
  return (
    <Page
      title="Sharing"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search title or creator...' }}
      actions={
        <Button icon={<ArrowsClockwise size={20} aria-hidden />} busy={busy !== null} onClick={() => run('refresh', () => toast('Share links are up to date'))}>
          Refresh
        </Button>
      }
      filters={
        <>
          <Tabs
            label="Link status"
            tabs={[
              { value: 'All' as const, label: 'All', count: links.rows.length },
              ...STATES.map((value) => ({ value, label: value, count: links.rows.filter((row) => row.status === value).length })),
            ]}
            value={state}
            onChange={setState}
          />
          <ListFilters list={list} />
          <DateFilter inline value={dates} onChange={setDates} />
        </>
      }
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label="Share links"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.title}
        minWidth={1000}
        columns={[
          { header: 'Entity', order: (row) => row.title, cell: (row) => <NameCell name={row.title} detail={`${row.type} · ${row.entity}`} /> },
          { header: 'Created by', width: '140px', order: (row) => row.by, cell: (row) => row.by },
          { header: 'Permission', width: '112px', cell: (row) => row.permission },
          { header: 'Status', width: '120px', cell: (row) => <Chip>{row.status}</Chip> },
          {
            header: 'Accessed',
            width: '104px',
            order: (row) => row.visits.length,
            cell: (row) =>
              row.visits.length ? (
                <button type="button" className={styles.visits} aria-label={`${row.visits.length} visits to ${row.title}`} onClick={() => setViewing(row)}>
                  <Eye size={16} aria-hidden />
                  {row.visits.length}
                </button>
              ) : (
                'Never'
              ),
          },
          { header: 'Created at', width: '128px', order: (row) => row.created, cell: (row) => <span title={formatDateTime(row.created)}>{formatDate(row.created)}</span> },
          {
            header: 'Expires at',
            width: '128px',
            order: (row) => row.expires ?? Infinity,
            cell: (row) => (row.expires === null ? 'Never' : <span title={formatDateTime(row.expires)}>{formatDate(row.expires)}</span>),
          },
        ]}
        actions={(row) => [
          { label: 'View visits', icon: <Eye size={20} aria-hidden />, disabled: row.visits.length === 0, run: () => setViewing(row) },
          { label: 'Revoke', icon: <Prohibit size={20} aria-hidden />, danger: true, disabled: row.status !== 'Active', run: () => setRevoking(row) },
        ]}
      />
      {viewing ? (
        <Dialog title={`Visits to ${viewing.title}`} width={720} onClose={() => setViewing(null)}>
          <DataTable
            framed
            label="Visits"
            minWidth={480}
            rows={viewing.visits}
            rowKey={(row) => String(row.at)}
            rowName={(row) => row.ip}
            columns={[
              { header: 'Time', cell: (row) => formatDateTime(row.at) },
              { header: 'IP address', cell: (row) => <Mono>{row.ip}</Mono> },
              { header: 'Browser', cell: (row) => row.agent },
            ]}
          />
        </Dialog>
      ) : null}
      {revoking ? (
        <ConfirmDialog
          title="Revoke link"
          action="Revoke"
          onClose={() => setRevoking(null)}
          onConfirm={() => {
            links.patch(revoking.id, { status: 'Revoked' })
            toast('Link revoked')
          }}
        >
          The link to {revoking.title} stops working at once for everyone who has it. You can&rsquo;t turn it back on, only share again.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

/* File uploads */
const DEFAULT_LIMIT = 100
const UPLOADS = { large: false, limit: 512 }

export function FileUploadsPage() {
  const form = useDraft('file-uploads', UPLOADS)
  const { large, limit } = form.value
  return (
    <Page title="File Uploads">
      <Column>
        <Card
          title="Source file uploads"
          description="The largest file people can add as a source or attach in chat."
          footer={
            <SaveButton
              dirty={form.dirty}
              onSave={() => {
                form.save()
                toast('Upload limit saved')
              }}
            />
          }
        >
          <Row label="Allow large file uploads" help={`Files can be up to ${DEFAULT_LIMIT} MB unless you turn this on.`}>
            <div className={styles.split}>
              Effective limit
              <Chip>{`${large ? limit.toLocaleString('en-US') : DEFAULT_LIMIT} MB`}</Chip>
              <span className={styles.push}>
                <Toggle label="Allow large file uploads" checked={large} onChange={(next) => form.set({ large: next })} />
              </span>
            </div>
          </Row>
          {large ? (
            <Row label="Maximum upload size" help="In MB, from 100 to 1,024">
              <Slider label="Maximum upload size" min={DEFAULT_LIMIT} max={1024} value={limit} onChange={(next) => form.set({ limit: next })} />
            </Row>
          ) : null}
        </Card>
      </Column>
    </Page>
  )
}

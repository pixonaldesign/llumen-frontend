import { useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, Archive, EnvelopeSimple, Key, PencilSimple, Plus, ShieldCheck, Trash, UserCheck, UserMinus, UserPlus, Users as UsersIcon } from '@phosphor-icons/react'
import { STUDIO_APIS, STUDIO_DATABASES, STUDIO_FILES } from '../../llumen-assistant/studio/studioData'
import {
  CURRENT_USER,
  GLOBAL_ROLES,
  GROUPS,
  ROLE_HELP,
  TEAMS,
  USERS,
  WORKSPACES,
  WORKSPACE_ROLES,
  initials,
  type GlobalRole,
  type Team,
  type User,
  type Workspace,
  type WorkspaceRole,
} from '../data/people'
import { formatAgo, formatDate } from '../data/time'
import { ConfirmDialog, FormDialog, WizardDialog } from '../ui/Dialog'
import { DataTable, ListFilters, SortSelect, NameCell } from '../ui/DataTable'
import { Button, Chip, IconButton, Select, Tabs, TextField, Toggle } from '../ui/controls'
import controls from '../ui/controls.module.css'
import { newId, useCollection } from '../ui/demoState'
import { Columns, List, ListRow, Note, Page, SubField } from '../ui/layout'
import { PickList } from '../ui/PickList'
import { toast } from '../ui/toast'
import { useList } from '../ui/useList'
import styles from './pages.module.css'

const add = <Plus size={20} aria-hidden />
const edit = <PencilSimple size={20} aria-hidden />
const bin = <Trash size={20} aria-hidden />
const people = <UsersIcon size={20} aria-hidden />

const Avatar = ({ name }: { name: string }) => (
  <span className={styles.avatar} aria-hidden>
    {initials(name)}
  </span>
)

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const ROLE_OPTIONS = GLOBAL_ROLES.map((role) => ({ value: role, label: role, detail: ROLE_HELP[role] }))

/* Users */
export function UsersPage() {
  const users = useCollection<User>('users', USERS)
  const [inviting, setInviting] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [asking, setAsking] = useState<{ user: User; what: 'password' | 'two-factor' | 'deactivate' | 'delete' } | null>(null)
  const list = useList(users.rows, {
    text: (row) => `${row.name} ${row.email}`,
    name: (row) => row.name,
    filters: [
      { label: 'Global Roles', of: (row) => row.role },
      { label: 'Status', of: (row) => row.status },
    ],
    orders: { User: (row) => row.name, 'Global roles': (row) => row.role, 'Last active': (row) => row.lastActive ?? 0 },
  })
  return (
    <Page
      title="Users"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search users...' }}
      actions={
        <Button icon={<UserPlus size={20} aria-hidden />} onClick={() => setInviting(true)}>
          Invite User
        </Button>
      }
      filters={<ListFilters list={list} />}
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label="Users"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.name}
        columns={[
          { header: 'User', width: '44%', order: (row) => row.name, cell: (row) => <NameCell name={row.name} detail={row.email} /> },
          { header: 'Global roles', order: (row) => row.role, cell: (row) => row.role },
          { header: 'Status', width: '150px', cell: (row) => <Chip>{row.status}</Chip> },
          { header: 'Last active', width: '160px', order: (row) => row.lastActive ?? 0, cell: (row) => formatAgo(row.lastActive) },
        ]}
        actions={(row) => {
          const self = row.id === CURRENT_USER
          return [
            { label: 'Edit user', icon: edit, run: () => setEditing(row) },
            ...(row.status === 'Pending'
              ? [{ label: 'Resend invitation', icon: <EnvelopeSimple size={20} aria-hidden />, run: () => toast(`Invitation sent to ${row.email}`) }]
              : [
                  { label: 'Reset password', icon: <Key size={20} aria-hidden />, run: () => setAsking({ user: row, what: 'password' }) },
                  { label: 'Reset two-factor sign-in', icon: <ShieldCheck size={20} aria-hidden />, run: () => setAsking({ user: row, what: 'two-factor' }) },
                  row.status === 'Active'
                    ? { label: 'Deactivate', icon: <UserMinus size={20} aria-hidden />, disabled: self, run: () => setAsking({ user: row, what: 'deactivate' }) }
                    : {
                        label: 'Activate',
                        icon: <UserCheck size={20} aria-hidden />,
                        run: () => {
                          users.patch(row.id, { status: 'Active' })
                          toast(`${row.name} can sign in again`)
                        },
                      },
                ]),
            { label: 'Delete', icon: bin, danger: true, disabled: self, run: () => setAsking({ user: row, what: 'delete' }) },
          ]
        }}
      />
      {inviting ? (
        <InviteDialog
          taken={users.rows.map((user) => user.email)}
          onClose={() => setInviting(false)}
          onInvite={(email, role) => {
            users.put({ id: newId('user'), name: email.split('@')[0], email, role, status: 'Pending', timezone: 'Asia/Dubai', lastActive: null })
            setInviting(false)
            toast(`Invitation sent to ${email}`)
          }}
        />
      ) : null}
      {editing ? (
        <UserDialog
          user={editing}
          onClose={() => setEditing(null)}
          onSave={(next) => {
            users.put(next)
            setEditing(null)
            toast(`${next.name} saved`)
          }}
        />
      ) : null}
      {asking?.what === 'password' ? (
        <ConfirmDialog title="Reset password" action="Send reset link" danger={false} onClose={() => setAsking(null)} onConfirm={() => toast(`Reset link sent to ${asking.user.email}`)}>
          {asking.user.name} gets an email with a link to choose a new password. The current one works until then.
        </ConfirmDialog>
      ) : null}
      {asking?.what === 'two-factor' ? (
        <ConfirmDialog title="Reset two-factor sign-in" action="Reset" onClose={() => setAsking(null)} onConfirm={() => toast(`${asking.user.name} sets up two-factor again at next sign-in`)}>
          The authenticator and recovery codes of {asking.user.name} stop working. They set up two-factor again the next time they sign in.
        </ConfirmDialog>
      ) : null}
      {asking?.what === 'deactivate' ? (
        <ConfirmDialog title="Deactivate user" action="Deactivate" onClose={() => setAsking(null)} onConfirm={() => users.patch(asking.user.id, { status: 'Inactive' })}>
          {asking.user.name} is signed out and can&rsquo;t sign in until you activate them again. Their work stays.
        </ConfirmDialog>
      ) : null}
      {asking?.what === 'delete' ? (
        <ConfirmDialog title="Delete user" action="Delete" onClose={() => setAsking(null)} onConfirm={() => users.remove(asking.user.id)}>
          {asking.user.name} loses access and leaves every group and workspace. This can&rsquo;t be undone.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

function InviteDialog({ taken, onClose, onInvite }: { taken: readonly string[]; onClose: () => void; onInvite: (email: string, role: GlobalRole) => void }) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<GlobalRole>('User')
  const [left, setLeft] = useState(false)
  const clean = email.trim().toLowerCase()
  const error = taken.includes(clean) ? 'Someone with this email is already a user.' : left && clean && !EMAIL.test(clean) ? 'Enter an email address, like name@example.com.' : null
  return (
    <FormDialog
      title="Invite user"
      description="They get an email with a link to join. The link works for 7 days."
      action="Send Invitation"
      ready={EMAIL.test(clean) && !taken.includes(clean)}
      onClose={onClose}
      onSubmit={() => onInvite(clean, role)}
    >
      <SubField label="Email" required error={error}>
        <TextField type="email" aria-label="Email" placeholder="name@example.com" value={email} invalid={error !== null} onChange={setEmail} onBlur={() => setLeft(true)} />
      </SubField>
      <SubField label="Role">
        <Select label="Role" options={ROLE_OPTIONS} value={role} onChange={setRole} />
      </SubField>
    </FormDialog>
  )
}

const TIMEZONES = ['Asia/Dubai', 'Asia/Riyadh', 'Africa/Cairo', 'Europe/London', 'Europe/Berlin', 'America/New_York', 'Asia/Singapore', 'UTC']

function UserDialog({ user, onClose, onSave }: { user: User; onClose: () => void; onSave: (user: User) => void }) {
  const [value, setValue] = useState(user)
  const changed = JSON.stringify(value) !== JSON.stringify(user)
  const self = user.id === CURRENT_USER
  return (
    <FormDialog
      title="Edit user"
      action="Save"
      ready={changed && value.name.trim() !== '' && EMAIL.test(value.email)}
      onClose={onClose}
      onSubmit={() => onSave({ ...value, name: value.name.trim() })}
    >
      <SubField label="Display Name" required>
        <TextField aria-label="Display Name" value={value.name} onChange={(name) => setValue({ ...value, name })} />
      </SubField>
      <SubField label="Email" required>
        <TextField type="email" aria-label="Email" value={value.email} invalid={!EMAIL.test(value.email)} onChange={(email) => setValue({ ...value, email })} />
      </SubField>
      <Columns>
        <SubField label="Timezone">
          <Select label="Timezone" options={TIMEZONES} value={value.timezone} onChange={(timezone) => setValue({ ...value, timezone })} />
        </SubField>
        <SubField label="Global Role" help={self ? 'You can’t change your own role.' : undefined}>
          <Select label="Global Role" options={ROLE_OPTIONS} value={value.role} disabled={self} onChange={(role) => setValue({ ...value, role })} />
        </SubField>
      </Columns>
    </FormDialog>
  )
}

/** Ticks people from everyone who can sign in. */
function PeoplePicker({ picked, onChange }: { picked: readonly string[]; onChange: (ids: string[]) => void }) {
  const { rows } = useCollection<User>('users', USERS)
  const items = rows.filter((user) => user.status !== 'Inactive' || picked.includes(user.id)).map((user) => ({ id: user.id, label: user.name, detail: user.email }))
  return <PickList label="Members" placeholder="Search people..." items={items} picked={picked} onChange={onChange} />
}

/* Groups and teams: the same table and forms. Teams end by being archived, groups by being deleted. */
function TeamsTable({ title, one, store, initial, ending }: { title: string; one: string; store: string; initial: Team[]; ending: 'Delete' | 'Archive' }) {
  const teams = useCollection<Team>(store, initial)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<{ team: Team; what: 'details' | 'members' } | null>(null)
  const [removing, setRemoving] = useState<Team | null>(null)
  const list = useList(teams.rows, {
    text: (row) => `${row.name} ${row.description}`,
    name: (row) => row.name,
    updated: (row) => row.activity,
    filters: [{ label: 'Status', of: (row) => row.status }],
    orders: {
      [`${one} name`]: (row) => row.name,
      Members: (row) => row.members.length,
      Created: (row) => row.created,
      'Last activity': (row) => row.activity,
    },
  })
  return (
    <Page
      title={title}
      search={{ value: list.query, onChange: list.setQuery, placeholder: `Search ${title.toLowerCase()}...` }}
      actions={
        <Button icon={add} onClick={() => setCreating(true)}>
          Create {one}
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
        columns={[
          { header: `${one} name`, order: (row) => row.name, cell: (row) => <NameCell name={row.name} detail={row.description} /> },
          { header: 'Status', width: '140px', cell: (row) => <Chip>{row.status}</Chip> },
          { header: 'Members', width: '120px', order: (row) => row.members.length, cell: (row) => row.members.length },
          { header: 'Created', width: '150px', order: (row) => row.created, cell: (row) => formatDate(row.created) },
          { header: 'Last activity', width: '150px', order: (row) => row.activity, cell: (row) => formatAgo(row.activity) },
        ]}
        actions={(row) => [
          { label: 'Edit', icon: edit, run: () => setEditing({ team: row, what: 'details' }) },
          { label: 'Manage members', icon: people, run: () => setEditing({ team: row, what: 'members' }) },
          ...(row.status === 'Archived'
            ? [{ label: 'Restore', icon: <Archive size={20} aria-hidden />, run: () => teams.patch(row.id, { status: 'Active' }) }]
            : [{ label: ending, icon: ending === 'Archive' ? <Archive size={20} aria-hidden /> : bin, danger: true, run: () => setRemoving(row) }]),
        ]}
      />
      {creating ? (
        <TeamWizard
          one={one}
          onClose={() => setCreating(false)}
          onCreate={(team) => {
            teams.put(team)
            setCreating(false)
            toast(`${team.name} created`)
          }}
        />
      ) : null}
      {editing ? (
        <TeamDialog
          key={editing.what}
          {...editing}
          one={one}
          onClose={() => setEditing(null)}
          onSave={(team) => {
            teams.put({ ...team, activity: Date.now() })
            setEditing(null)
            toast(`${team.name} saved`)
          }}
        />
      ) : null}
      {removing ? (
        <ConfirmDialog
          title={`${ending} ${one.toLowerCase()}`}
          action={ending}
          onClose={() => setRemoving(null)}
          onConfirm={() => (ending === 'Archive' ? teams.patch(removing.id, { status: 'Archived' }) : teams.remove(removing.id))}
        >
          {ending === 'Archive'
            ? `${removing.name} is hidden and gives its members no access. You can restore it later.`
            : `Members of ${removing.name} lose the access it gave them. This can’t be undone.`}
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

function TeamWizard({ one, onClose, onCreate }: { one: string; onClose: () => void; onCreate: (team: Team) => void }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [members, setMembers] = useState<string[]>([])
  return (
    <WizardDialog
      title={`Create ${one.toLowerCase()}`}
      action={`Create ${one}`}
      onClose={onClose}
      onFinish={() => onCreate({ id: newId('team'), name: name.trim(), description, members, status: 'Active', created: Date.now(), activity: Date.now() })}
      steps={[
        { label: 'Basic Info', ready: name.trim() !== '', content: <TeamFields one={one} {...{ name, setName, description, setDescription }} /> },
        { label: 'Add Members', content: <PeoplePicker picked={members} onChange={setMembers} /> },
      ]}
    />
  )
}

function TeamFields({
  one,
  name,
  setName,
  description,
  setDescription,
}: {
  one: string
  name: string
  setName: (name: string) => void
  description: string
  setDescription: (description: string) => void
}) {
  return (
    <>
      <SubField label={`${one} Name`} required>
        <TextField aria-label={`${one} Name`} value={name} onChange={setName} />
      </SubField>
      <SubField label="Description">
        <textarea className={controls.textarea} aria-label="Description" value={description} onChange={(event) => setDescription(event.target.value)} />
      </SubField>
    </>
  )
}

function TeamDialog({ team, what, one, onClose, onSave }: { team: Team; what: 'details' | 'members'; one: string; onClose: () => void; onSave: (team: Team) => void }) {
  const [name, setName] = useState(team.name)
  const [description, setDescription] = useState(team.description)
  const [members, setMembers] = useState<string[]>(team.members)
  const changed = name !== team.name || description !== team.description || members.join() !== team.members.join()
  return (
    <FormDialog
      title={what === 'details' ? `Edit ${one.toLowerCase()}` : `${team.name} members`}
      action="Save"
      ready={changed && name.trim() !== ''}
      onClose={onClose}
      onSubmit={() => onSave({ ...team, name: name.trim(), description, members })}
    >
      {what === 'details' ? <TeamFields one={one} {...{ name, setName, description, setDescription }} /> : <PeoplePicker picked={members} onChange={setMembers} />}
    </FormDialog>
  )
}

export const GroupsPage = () => <TeamsTable title="Groups" one="Group" store="groups" initial={GROUPS} ending="Delete" />
export const TeamsPage = () => <TeamsTable title="Teams" one="Team" store="teams" initial={TEAMS} ending="Archive" />

/* Workspaces */
const SOURCES = [...STUDIO_DATABASES, ...STUDIO_APIS, ...STUDIO_FILES].map(({ name }) => ({ id: name, label: name }))

const SourcesPicker = ({ picked, onChange }: { picked: readonly string[]; onChange: (names: string[]) => void }) => (
  <PickList label="Sources" placeholder="Search sources..." items={SOURCES} picked={picked} onChange={onChange} />
)

const NAME_LIMIT = 100

function WorkspaceFields({ value, onChange }: { value: Workspace; onChange: (value: Workspace) => void }) {
  return (
    <>
      <SubField label="Workspace Name" required>
        <TextField aria-label="Workspace Name" maxLength={NAME_LIMIT} value={value.name} onChange={(name) => onChange({ ...value, name })} />
        <p className={styles.counter}>
          {value.name.length}/{NAME_LIMIT}
        </p>
      </SubField>
      <SubField label="Description">
        <textarea className={controls.textarea} aria-label="Description" value={value.description} onChange={(event) => onChange({ ...value, description: event.target.value })} />
      </SubField>
      <div className={styles.split}>
        Make this workspace public
        <span className={styles.push}>
          <Toggle label="Make this workspace public" checked={value.isPublic} onChange={(isPublic) => onChange({ ...value, isPublic })} />
        </span>
      </div>
      <Note>Everyone in the organization can open a public workspace. A private one is only for its members.</Note>
    </>
  )
}

const NEW_WORKSPACE: Omit<Workspace, 'id'> = { name: '', description: '', isPublic: false, members: [{ user: CURRENT_USER, role: 'Admin' }], sources: [], created: 0, activity: 0 }

export function WorkspacesPage() {
  const workspaces = useCollection<Workspace>('workspaces', WORKSPACES)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<{ workspace: Workspace; tab: 'General' | 'Members' | 'Sources' } | null>(null)
  const [removing, setRemoving] = useState<Workspace | null>(null)
  const list = useList(workspaces.rows, {
    text: (row) => row.name,
    name: (row) => row.name,
    updated: (row) => row.activity,
    filters: [{ label: 'Status', of: (row) => (row.isPublic ? 'Public' : 'Private') }],
    orders: {
      'Workspace name': (row) => row.name,
      Members: (row) => row.members.length,
      Created: (row) => row.created,
      'Last activity': (row) => row.activity,
    },
  })
  /** The order here is the order people see in the workspace menu. */
  const move = (id: string, step: number) =>
    workspaces.setRows((prev) => {
      const from = prev.findIndex((row) => row.id === id)
      const next = [...prev]
      next.splice(from + step, 0, ...next.splice(from, 1))
      return next
    })
  /** Moving means nothing while the rows shown aren't in their own order. */
  const ordered = !list.narrowed && !list.order && list.sort === 'Default'
  return (
    <Page
      title="Workspaces"
      search={{ value: list.query, onChange: list.setQuery, placeholder: 'Search workspaces...' }}
      actions={
        <Button icon={add} onClick={() => setCreating(true)}>
          Create Workspace
        </Button>
      }
      filters={<ListFilters list={list} />}
      filtersEnd={<SortSelect list={list} />}
    >
      <DataTable
        label="Workspaces"
        list={list}
        rowKey={(row) => row.id}
        rowName={(row) => row.name}
        columns={[
          {
            header: 'Workspace name',
            width: '36%',
            order: (row) => row.name,
            cell: (row) => <NameCell name={row.name} detail={row.description} onOpen={() => setEditing({ workspace: row, tab: 'General' })} />,
          },
          { header: 'Status', width: '130px', cell: (row) => <Chip>{row.isPublic ? 'Public' : 'Private'}</Chip> },
          { header: 'Members', width: '120px', order: (row) => row.members.length, cell: (row) => row.members.length },
          { header: 'Created', width: '150px', order: (row) => row.created, cell: (row) => formatDate(row.created) },
          { header: 'Last activity', width: '150px', order: (row) => row.activity, cell: (row) => formatAgo(row.activity) },
        ]}
        actions={(row) => {
          const at = workspaces.rows.indexOf(row)
          return [
            { label: 'Edit workspace', icon: edit, run: () => setEditing({ workspace: row, tab: 'General' }) },
            { label: 'Manage members', icon: people, run: () => setEditing({ workspace: row, tab: 'Members' }) },
            { label: 'Move up', icon: <ArrowUp size={20} aria-hidden />, disabled: !ordered || at === 0, run: () => move(row.id, -1) },
            { label: 'Move down', icon: <ArrowDown size={20} aria-hidden />, disabled: !ordered || at === workspaces.rows.length - 1, run: () => move(row.id, 1) },
            { label: 'Delete', icon: bin, danger: true, run: () => setRemoving(row) },
          ]
        }}
      />
      {creating ? (
        <WorkspaceWizard
          onClose={() => setCreating(false)}
          onCreate={(workspace) => {
            workspaces.put(workspace)
            setCreating(false)
            toast(`${workspace.name} created`)
          }}
        />
      ) : null}
      {editing ? (
        <WorkspaceDialog
          {...editing}
          onClose={() => setEditing(null)}
          onSave={(workspace) => {
            workspaces.put({ ...workspace, activity: Date.now() })
            setEditing(null)
            toast(`${workspace.name} saved`)
          }}
        />
      ) : null}
      {removing ? (
        <ConfirmDialog title="Delete workspace" action="Delete workspace" confirmText={removing.name} onClose={() => setRemoving(null)} onConfirm={() => workspaces.remove(removing.id)}>
          Everything in {removing.name} is deleted for all of its members: apps, dashboards, slides, data flows and workflows. This can&rsquo;t be undone.
        </ConfirmDialog>
      ) : null}
    </Page>
  )
}

/** Keeps the roles people already have; anyone newly picked starts as a viewer. */
const withMembers = (workspace: Workspace, ids: readonly string[]): Workspace => ({
  ...workspace,
  members: ids.map((user) => workspace.members.find((member) => member.user === user) ?? { user, role: 'Viewer' as const }),
})

function WorkspaceWizard({ onClose, onCreate }: { onClose: () => void; onCreate: (workspace: Workspace) => void }) {
  const [value, setValue] = useState<Workspace>({ ...NEW_WORKSPACE, id: newId('workspace') })
  return (
    <WizardDialog
      title="Create workspace"
      action="Create Workspace"
      onClose={onClose}
      onFinish={() => onCreate({ ...value, name: value.name.trim(), created: Date.now(), activity: Date.now() })}
      steps={[
        { label: 'Basic Info', ready: value.name.trim() !== '', content: <WorkspaceFields value={value} onChange={setValue} /> },
        { label: 'Team', content: <PeoplePicker picked={value.members.map((member) => member.user)} onChange={(ids) => setValue(withMembers(value, ids))} /> },
        { label: 'Sources', content: <SourcesPicker picked={value.sources} onChange={(sources) => setValue({ ...value, sources })} /> },
      ]}
    />
  )
}

function WorkspaceDialog({
  workspace,
  tab: startTab,
  onClose,
  onSave,
}: {
  workspace: Workspace
  tab: 'General' | 'Members' | 'Sources'
  onClose: () => void
  onSave: (workspace: Workspace) => void
}) {
  const users = useCollection<User>('users', USERS)
  const [value, setValue] = useState(workspace)
  const [tab, setTab] = useState(startTab)
  const [adding, setAdding] = useState(false)
  const admins = value.members.filter((member) => member.role === 'Admin').length
  const body: Record<typeof tab, ReactNode> = {
    General: <WorkspaceFields value={value} onChange={setValue} />,
    Members: adding ? (
      <PeoplePicker picked={value.members.map((member) => member.user)} onChange={(ids) => setValue(withMembers(value, ids))} />
    ) : (
      <List>
        {value.members.map((member) => {
          const user = users.rows.find((item) => item.id === member.user)
          if (!user) return null
          const only = member.role === 'Admin' && admins === 1
          return (
            <ListRow key={member.user} lead={<Avatar name={user.name} />} title={user.name} detail={user.email}>
              <Select<WorkspaceRole>
                inline
                label={`Role of ${user.name}`}
                options={WORKSPACE_ROLES}
                value={member.role}
                disabled={only}
                onChange={(role) => setValue({ ...value, members: value.members.map((item) => (item === member ? { ...member, role } : item)) })}
              />
              <IconButton
                label={only ? 'A workspace needs an admin' : `Remove ${user.name}`}
                disabled={only}
                onClick={() => setValue({ ...value, members: value.members.filter((item) => item !== member) })}
              >
                <Trash size={16} aria-hidden />
              </IconButton>
            </ListRow>
          )
        })}
      </List>
    ),
    Sources: <SourcesPicker picked={value.sources} onChange={(sources) => setValue({ ...value, sources })} />,
  }
  return (
    <FormDialog
      title={workspace.name}
      action="Save"
      width={700}
      ready={value.name.trim() !== '' && JSON.stringify(value) !== JSON.stringify(workspace)}
      onClose={onClose}
      onSubmit={() => onSave({ ...value, name: value.name.trim() })}
    >
      <div className={styles.split}>
        <Tabs
          label="Workspace settings"
          tabs={[
            { value: 'General', label: 'General' },
            { value: 'Members', label: 'Members', count: value.members.length },
            { value: 'Sources', label: 'Sources', count: value.sources.length },
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === 'Members' ? (
          <span className={styles.push}>
            <Button size="sm" icon={adding ? undefined : <Plus size={16} aria-hidden />} onClick={() => setAdding(!adding)}>
              {adding ? 'Set roles' : 'Add members'}
            </Button>
          </span>
        ) : null}
      </div>
      {body[tab]}
    </FormDialog>
  )
}

import { STUDIO_MEMBERS, STUDIO_WORKSPACE_NAMES } from '../../llumen-assistant/studio/studioData'
import { DAY, HOUR, NOW, pick, seeded } from './time'

export const GLOBAL_ROLES = ['System Admin', 'Security Admin', 'Data Admin', 'User'] as const
export type GlobalRole = (typeof GLOBAL_ROLES)[number]

export const ROLE_HELP: Record<GlobalRole, string> = {
  'System Admin': 'Every section of Platform Settings',
  'Security Admin': 'Security, users and reporting',
  'Data Admin': 'Assets, filters and sources',
  User: 'No role across the organization',
}

export type User = {
  id: string
  name: string
  email: string
  role: GlobalRole
  status: 'Active' | 'Inactive' | 'Pending'
  timezone: string
  lastActive: number | null
}

const FIRST = ['Layla', 'Noah', 'Aisha', 'Marco', 'Sofia', 'Yousef', 'Hannah', 'Ravi', 'Mei', 'Daniel', 'Fatima', 'Lucas', 'Nadia', 'Tomas', 'Amara', 'Khalid', 'Elena', 'Samir', 'Grace', 'Idris']
const LAST = ['Haddad', 'Bennett', 'Rahman', 'Rossi', 'Petrov', 'Saleh', 'Fischer', 'Iyer', 'Lin', 'Okafor']

const random = seeded(7)
const ROLES: GlobalRole[] = ['System Admin', 'Security Admin', 'Data Admin', 'User']

const emailOf = (name: string) => `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`

export const USERS: User[] = [
  ...STUDIO_MEMBERS.map((member, index) => ({ name: member.name, role: ROLES[index] ?? ('User' as const), hours: index * 5 + 1 })),
  ...Array.from({ length: 34 }, (_, index) => ({
    name: `${FIRST[index % FIRST.length]} ${LAST[(index * 3 + Math.floor(index / FIRST.length)) % LAST.length]}`,
    role: random() > 0.9 ? ('Data Admin' as const) : ('User' as const),
    hours: Math.floor(random() * 2400),
  })),
].map(({ name, role, hours }, index) => {
  const status = index === 12 || index === 27 ? 'Inactive' : index === 15 || index === 30 ? 'Pending' : 'Active'
  return {
    id: `user-${index}`,
    name,
    email: emailOf(name),
    role,
    status,
    timezone: 'Asia/Dubai',
    lastActive: status === 'Pending' ? null : NOW - hours * HOUR,
  }
})

/** Who the demo is signed in as: their own row can't be deactivated or deleted. */
export const CURRENT_USER = USERS[0].id

export type Team = { id: string; name: string; description: string; members: string[]; status: 'Active' | 'Archived'; created: number; activity: number }

const someone = seeded(21)
const members = (count: number) => {
  const start = Math.floor(someone() * USERS.length)
  return Array.from({ length: count }, (_, index) => USERS[(start + index * 3) % USERS.length].id).filter((id, index, all) => all.indexOf(id) === index)
}

export const GROUPS: Team[] = [
  { id: 'group-analysts', name: 'Analysts', description: 'People who build assets and dashboards', members: members(9), status: 'Active', created: NOW - 210 * DAY, activity: NOW - 3 * HOUR },
  { id: 'group-executives', name: 'Executives', description: 'Read-only access to published apps', members: members(5), status: 'Active', created: NOW - 190 * DAY, activity: NOW - DAY },
  { id: 'group-contractors', name: 'Contractors', description: 'External specialists on fixed terms', members: members(4), status: 'Active', created: NOW - 96 * DAY, activity: NOW - 12 * DAY },
  { id: 'group-field', name: 'Field inspectors', description: '', members: members(7), status: 'Active', created: NOW - 61 * DAY, activity: NOW - 4 * DAY },
]

export type Workspace = {
  id: string
  name: string
  description: string
  isPublic: boolean
  members: { user: string; role: WorkspaceRole }[]
  sources: string[]
  created: number
  activity: number
}

export const WORKSPACE_ROLES = ['Admin', 'Editor', 'Viewer'] as const
export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number]

const places = seeded(5)
export const WORKSPACES: Workspace[] = [...STUDIO_WORKSPACE_NAMES, 'Public Safety', 'Water Resources', 'Real Estate'].map((name, index) => ({
  id: `workspace-${index}`,
  name,
  description: '',
  isPublic: index % 3 === 1,
  members: members(2 + Math.floor(places() * 7)).map((user, at) => ({ user, role: at === 0 ? 'Admin' : pick(places, WORKSPACE_ROLES) })),
  sources: [],
  created: NOW - (40 + index * 23) * DAY,
  activity: NOW - Math.floor(places() * 600) * HOUR,
}))

/** Each shared workspace has a team of the same name. */
export const TEAMS: Team[] = WORKSPACES.map((workspace) => ({
  id: `team-${workspace.id}`,
  name: workspace.name,
  description: workspace.description,
  members: workspace.members.map((member) => member.user),
  status: 'Active',
  created: workspace.created,
  activity: workspace.activity,
}))

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

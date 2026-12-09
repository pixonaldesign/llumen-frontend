export type WorkspaceIcon = 'all' | 'private' | 'shared'

export type WorkspaceOption = {
  label: string
  icon: WorkspaceIcon
}

/** Workspace choices shared by the filter rail and the studio top-bar menu. */
export const STUDIO_WORKSPACES: readonly WorkspaceOption[] = [
  { label: 'All', icon: 'all' },
  { label: 'Private', icon: 'private' },
  { label: 'Shared With Me', icon: 'shared' },
]

/** Category choices shared by the filter rail and the studio top-bar menu. */
export const STUDIO_CATEGORIES = [
  'Finance',
  'Operations',
  'HR',
  'Sales',
  'Marketing',
  'IT',
  'Product',
  'Engineering',
  'Customer Success',
] as const

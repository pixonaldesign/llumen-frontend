/** On its own so the app shell can route to the GITEX story without loading the story's data. */
export const GITEX_STORY_ID = 'gitex-urban'
export const GITEX_STORY_TITLE = 'Liveability in Emirati Communities'

export function isGitexStory(id: string | null | undefined): id is string {
  return id === GITEX_STORY_ID
}

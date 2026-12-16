/** `?story=` opens the app straight on a story, so it can be linked to; leaving the story drops it. */
import { isEstateStory } from './realEstate/estateScenario'

const STORY_PARAM = 'story'

export function readStoryParam(): string | null {
  const id = new URLSearchParams(window.location.search).get(STORY_PARAM)
  return isEstateStory(id) ? id : null
}

export function clearStoryParam() {
  const url = new URL(window.location.href)
  if (!url.searchParams.has(STORY_PARAM)) return
  url.searchParams.delete(STORY_PARAM)
  window.history.replaceState(window.history.state, '', url)
}

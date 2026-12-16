/**
 * The map stories: Dubai Municipality's, and Madagascar's in its own space. The stories the Briefing's
 * findings open, the places their maps start on, and the views Tell Me More opens (each story's problem,
 * then one per impact horizon).
 */
import { SECURITY_PLACE, SECURITY_STORY } from '../markers/securityScenario'
import { MDG } from '../madagascar/mdgLoad'
import { FACILITIES_ASK_VIEWS, FACILITIES_PLACE, FACILITIES_STORY } from '../municipality/facilitiesScenario'
import { FLOOD_ASK_VIEWS } from '../municipality/floodScenario'
import { INFRASTRUCTURE_ASK_VIEWS, INFRASTRUCTURE_PLACE, INFRASTRUCTURE_STORY } from '../municipality/infrastructureScenario'
import { ODOR_ASK_VIEWS, ODOR_PLACE, ODOR_STORY } from '../municipality/odorScenario'
import type { EstateAskView, EstatePlace, EstatePlaceId, EstateStory } from './estateTypes'

export const ESTATE_STORIES: Record<string, EstateStory> = Object.fromEntries(
  [ODOR_STORY, FACILITIES_STORY, INFRASTRUCTURE_STORY, SECURITY_STORY, ...(MDG?.MDG_STORIES ?? [])].map((story) => [story.id, story]),
)

export function isEstateStory(id: string | null | undefined): id is string {
  return id != null && id in ESTATE_STORIES
}

/** Madagascar's places are only here in its own space, where only its stories reach them. */
export const ESTATE_PLACES = Object.fromEntries(
  [ODOR_PLACE, FACILITIES_PLACE, INFRASTRUCTURE_PLACE, SECURITY_PLACE, ...(MDG?.MDG_PLACES ?? [])].map((place) => [place.id, place]),
) as Record<EstatePlaceId, EstatePlace>

const DM_ASK_VIEWS = {
  ...ODOR_ASK_VIEWS,
  ...FACILITIES_ASK_VIEWS,
  ...INFRASTRUCTURE_ASK_VIEWS,
  ...FLOOD_ASK_VIEWS,
} satisfies Record<
  string,
  EstateAskView
>

/** Madagascar's views are only here in its own space, named `mdg-…`. */
export type EstateAskViewId = keyof typeof DM_ASK_VIEWS | `mdg-${string}`

export const ESTATE_ASK_VIEWS = { ...DM_ASK_VIEWS, ...MDG?.MDG_ASK_VIEWS } as Record<EstateAskViewId, EstateAskView>

export function isAskView(id: string | null | undefined): id is EstateAskViewId {
  return id != null && id in ESTATE_ASK_VIEWS
}

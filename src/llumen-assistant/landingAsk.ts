/** What an ask from the landing page replies with, and the map state it annotates. */
import type { LandingContextChip } from './landing/LandingChatbox'
import type { LandingTellMeMorePayload } from './landing/LandingHomeDefault'
import { findingReply } from './landing/landingAskReplies'
import { findingExperience } from './landing/landingFindingExperiences'
import { estateFindingExperience } from './municipality/dmFindingExperiences'
import type { StoryAiSnapshot } from './story/storyAiScenarios'
import { topSchoolsReply, withMapState } from './story/storySelectionReplies'
import { MUSSAFAH_LOCATION, locationAnnotation, locationPrompt, locationRegion, schoolMarkersAnnotation, topSchoolsAnnotation, type StoryLocation } from './story/storyAnnotations'
import type { LandingStory } from './story/storyDemoData'
import type { AssistantReplyPayload } from './assistantReplyTypes'
import type { ChatMessage } from './assistantDemoMessages'

export type StoryApplyStage = { visualId: string | null; snapshot: StoryAiSnapshot }

/** Map screenshot for the reply's map-state card, taken once the last change has animated in. */
export type StoryMapCaptureRequest = { stateId: string; delay: number }

export type PendingStoryApply = {
  messageId: string
  storyId: string | null
  conversationId: string
  stages: StoryApplyStage[]
  applied: number
  capture: StoryMapCaptureRequest | null
}

/** Period re-plots leave the map as is; annotations fly the camera, and Mussafah also grows its region. */
export const PERIOD_CAPTURE_DELAY_MS = 700

export const ANNOTATION_CAPTURE_DELAY_MS = 3400

export const REGION_ANNOTATION_CAPTURE_DELAY_MS = 4900

export type LandingAskMapState = {
  open: boolean
  snapshot: StoryAiSnapshot | null
  capture: StoryMapCaptureRequest | null
}

export const LANDING_MAP_CLOSED: LandingAskMapState = { open: false, snapshot: null, capture: null }

export type LandingAskSubject = { finding: LandingTellMeMorePayload } | { location: StoryLocation } | null

export type LandingAskPlan = {
  /** The question the user is shown asking, when the subject words it its own way. */
  prompt?: string
  reply: AssistantReplyPayload
  stateId: string
  /** `open` puts the map up with the stage, before the reply, instead of sliding it in alongside. */
  map: { snapshot: StoryAiSnapshot; captureDelay: number; revealWith?: string; open?: boolean } | null
}

/**
 * The reply to a schools prompt (city-wide, or in a location as the story builder asks it) or a finding's
 * Tell Me More, and what it annotates on the map that joins it.
 */
export function planLandingAsk(subject: LandingAskSubject): LandingAskPlan {
  const slide = 0
  const finding = subject && 'finding' in subject ? subject.finding : null
  const location = subject && 'location' in subject ? subject.location : null
  const stateId = `map-state-${Date.now()}`
  const estate = finding ? estateFindingExperience(finding.id, (place) => `${stateId}-${place}`) : null
  if (estate) {
    return {
      prompt: estate.prompt,
      stateId: estate.map?.stateId ?? stateId,
      reply: estate.reply,
      map: estate.map
        ? {
            snapshot: estate.map.snapshot,
            captureDelay: REGION_ANNOTATION_CAPTURE_DELAY_MS,
            revealWith: estate.map.revealWith,
            open: estate.map.open,
          }
        : null,
    }
  }
  const experience = finding ? findingExperience(finding.id) : null
  if (experience) {
    const snapshot: StoryAiSnapshot | null = experience.map
      ? {
          cards: null,
          region: false,
          areaEffect: null,
          filterLabels: {},
          findingPlace: experience.map.place,
          findingAreas: experience.map.areas,
          findingAffected: experience.map.affected,
        }
      : null
    return {
      stateId,
      reply:
        experience.map && snapshot
          ? withMapState(experience.reply, { stateId, snapshot, ...experience.map })
          : experience.reply,
      map: snapshot ? { snapshot, captureDelay: REGION_ANNOTATION_CAPTURE_DELAY_MS } : null,
    }
  }
  const region = location ? locationRegion(location) : null
  const annotation = location
    ? locationAnnotation(slide, location)
    : finding
      ? schoolMarkersAnnotation(slide)
      : topSchoolsAnnotation(slide)
  const place = location?.name ?? 'Abu Dhabi'
  const snapshot: StoryAiSnapshot = {
    cards: null,
    region: region !== null,
    areaEffect: null,
    filterLabels: region ? { loc: region.label } : {},
    annotation: location ? { slide, location } : finding ? { slide, kind: 'markers' } : { slide },
  }
  return {
    stateId,
    reply: withMapState(finding ? findingReply(finding, annotation) : topSchoolsReply(annotation), {
      stateId,
      snapshot,
      title: finding
        ? `${finding.title} · on the map`
        : location
          ? `Schools exposed to factory emissions · ${place}`
          : `Top ${annotation.schools.length} schools by traffic · ${place}`,
      tag: place,
      meta: finding
        ? `${annotation.schools.length + annotation.junctions.length} places marked`
        : `${annotation.schools.length} schools annotated`,
    }),
    map: { snapshot, captureDelay: region ? REGION_ANNOTATION_CAPTURE_DELAY_MS : ANNOTATION_CAPTURE_DELAY_MS },
  }
}

/** Typed into the landing AI bar on the first keystroke: the story builder's location prompt, already set to Mussafah. */
export const LANDING_DEMO_PROMPT = locationPrompt(MUSSAFAH_LOCATION)

export function lastMapState(messages: ChatMessage[]): { stateId: string; snapshot: StoryAiSnapshot } | undefined {
  return messages
    .flatMap((message) => (message.role === 'assistant' ? (message.reply?.createdComponents ?? []) : []))
    .flatMap((component) => (component.preview?.kind === 'story-map-state' ? [component.preview] : []))
    .at(-1)
}

/** The map card a reply attached for this state, with the reply's opening paragraph as its insight. */
export function mapStateAsset(messages: ChatMessage[], stateId: string | null) {
  if (!stateId) return null
  for (const message of messages) {
    if (message.role !== 'assistant') continue
    const component = message.reply?.createdComponents?.find((item) => item.id === stateId)
    if (component?.preview?.kind !== 'story-map-state') continue
    const opening = message.reply?.blocks?.find((block) => block.type === 'text')
    return {
      stateId,
      title: component.title,
      place: component.preview.tag,
      caption: component.preview.meta,
      analysis: component.analysis ?? (opening?.type === 'text' ? opening.content : undefined),
    }
  }
  return null
}

/** The story itself as context: the pill its chat opens with. */
export function storyContextChip(story: LandingStory): LandingContextChip {
  return { id: `story-${story.id}`, label: story.storyTitle, categoryId: 'slides' }
}

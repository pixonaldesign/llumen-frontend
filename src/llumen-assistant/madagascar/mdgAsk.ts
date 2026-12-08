/**
 * Madagascar client branch: every prompt typed to the assistant is answered with the Madagascar briefing
 * finding it is closest to, so no answer from another space can come up.
 */
import type { FindingToastItem } from '../landing/findingDemoData'
import type { LandingTellMeMorePayload } from '../landing/LandingHomeDefault'
import { MDG } from './mdgLoad'

/** Each finding's words, strongest first. A prompt goes to the finding with the most matches. */
const TOPICS: { id: string; words: RegExp }[] = [
  {
    id: 'mdg-cyclone',
    words: /\b(cyclones?|gezani|relief|disasters?|bngrc|storms?|landslides?|bridges?|aid|andevoranto|emergenc\w*|reconstruction|households? waiting)\b/g,
  },
  {
    id: 'mdg-power',
    words: /\b(power|electric\w*|outages?|blackouts?|cuts?|jirama|grid|energy|substations?|kv|lines?|toamasina|atsinanana|brickaville|reliability)\b/g,
  },
  {
    id: 'mdg-rice',
    words: /\b(rice|food|prices?|markets?|wholesale|retail|inflation|purchasing|lean season|fianarantsoa|cost of living|famil(y|ies)|afford\w*)\b/g,
  },
  {
    id: 'mdg-water',
    words: /\b(water|wells?|boreholes?|drought|sanitation|ambovombe|androy|pumps?|water points?|trips? for water)\b/g,
  },
  {
    id: 'mdg-traffic',
    words: /\b(traffic|roads?|congestion|bus(es)?|taxi(-be)?|commut\w*|antananarivo|tana|capital|mobility|transport|corridors?|analakely|digue|soarano|peak|parking)\b/g,
  },
  {
    id: 'mdg-ministries',
    words: /\b(ministr\w*|cabinet|ministers?|targets?|kpis?|delivery|government|commitments?|projects?|initiatives?|budget|funds?|health|facilit(y|ies)|decisions?)\b/g,
  },
]

/** With no topic in the prompt, the briefing's lead finding answers. */
const DEFAULT_TOPIC = 'mdg-ministries'

const STOPS = MDG?.MDG_STOPS ?? []

function topicFor(text: string): string {
  const lower = text.toLowerCase()
  let best = DEFAULT_TOPIC
  let bestScore = 0
  for (const topic of TOPICS) {
    const score = lower.match(topic.words)?.length ?? 0
    if (score > bestScore) {
      best = topic.id
      bestScore = score
    }
  }
  return best
}

/** The Madagascar finding that answers `text`, as a Tell Me More subject. */
export function mdgFindingFor(text: string): LandingTellMeMorePayload {
  const id = topicFor(text)
  const stop = STOPS.find((item) => item.id === id)
  return {
    id,
    title: stop?.title ?? '',
    domain: stop?.domain ?? '',
    finding: stop ? `${stop.before}${stop.highlight}${stop.after}` : '',
  }
}

/** The briefing's findings as notices, for the finding toasts. */
export const MDG_NOTICE_POOL: FindingToastItem[] = STOPS.map((stop) => ({
  id: stop.id,
  type: 'ai',
  title: stop.title,
  domain: stop.domain,
  before: stop.before,
  highlight: stop.highlight,
  after: stop.after,
  storyId: stop.storyId,
}))

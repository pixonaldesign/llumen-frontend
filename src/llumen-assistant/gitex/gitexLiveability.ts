/**
 * The Liveability Index behind "Liveability at a Glance": one score per community for each of the story's
 * seven pages, signed so higher is more liveable, as a percentile across all of Dubai's communities
 * (0–100), and the index as their mean. Ranks are taken across every community, so a community's scores
 * hold whichever filters are picked; a community with no figure on a page sits at the middle there.
 */
import { COMMUNITY_ACCESS } from './gitexAccess'
import { COMMUNITY_ASSETS, poorShareOf } from './gitexAssets'
import { COMMUNITIES } from './gitexCommunities'
import { COMMUNITY_COMPLAINTS } from './gitexComplaints'
import { COMMUNITY_FACILITIES } from './gitexFacilities'
import { COMMUNITY_PRICES } from './gitexPrices'
import { COMMUNITY_STATS, builtOutOf, densityOf } from './gitexStats'

export type LiveabilityDimensionId = 'urban' | 'pipeline' | 'assets' | 'facilities' | 'access' | 'afford' | 'endorse'

export type LiveabilityDimension = {
  id: LiveabilityDimensionId
  /** The page the score is read from. */
  page: string
  label: string
  measure: string
}

const residentsOf = (id: number) => {
  const stats = COMMUNITY_STATS.get(id)
  return stats ? stats.population - stats.labor : 0
}

const SCORES: readonly (LiveabilityDimension & { score: (id: number) => number | null })[] = [
  { id: 'urban', page: 'gitex-urban-development', label: 'Urban Development', measure: 'Room to live: fewer residents per km²', score: (id) => -densityOf(id) },
  { id: 'pipeline', page: 'gitex-development-pipeline', label: 'Development Pipeline', measure: 'Share of parcels built out', score: builtOutOf },
  {
    id: 'assets',
    page: 'gitex-asset-age',
    label: 'Asset Age & Maintenance',
    measure: 'Public assets in good condition',
    score: (id) => (COMMUNITY_ASSETS.has(id) ? -poorShareOf(id) : null),
  },
  {
    id: 'facilities',
    page: 'gitex-public-facilities',
    label: 'Public Facilities',
    measure: 'Facility fulfilment against standards',
    score: (id) => COMMUNITY_FACILITIES.get(id)?.fulfilment ?? null,
  },
  { id: 'access', page: 'gitex-accessibility', label: 'Accessibility', measure: 'Accessibility score', score: (id) => COMMUNITY_ACCESS.get(id)?.score ?? null },
  {
    id: 'afford',
    page: 'gitex-affordability',
    label: 'Affordability',
    measure: 'Lower rents',
    score: (id) => {
      const price = COMMUNITY_PRICES.get(id)
      return price ? -price.rent : null
    },
  },
  {
    id: 'endorse',
    page: 'gitex-resident-endorsement',
    label: 'Resident Endorsement',
    measure: 'Fewer complaints per resident',
    score: (id) => {
      const complaints = COMMUNITY_COMPLAINTS.get(id)
      return complaints ? -complaints.total / Math.max(residentsOf(id), 1) : null
    },
  },
]

export const LIVEABILITY_DIMENSIONS: readonly LiveabilityDimension[] = SCORES.map(({ id, page, label, measure }) => ({ id, page, label, measure }))

/** Percentile ranks, 0–100; ties share the mean rank, and missing scores sit at the middle. */
function percentiles(values: (number | null)[]): number[] {
  const present = values.map((value, i) => ({ value, i })).filter((row): row is { value: number; i: number } => row.value !== null)
  present.sort((a, b) => a.value - b.value)
  const out = values.map(() => 50)
  const last = Math.max(present.length - 1, 1)
  for (let start = 0; start < present.length; ) {
    let end = start
    while (end + 1 < present.length && present[end + 1].value === present[start].value) end++
    const rank = ((start + end) / 2 / last) * 100
    for (let k = start; k <= end; k++) out[present[k].i] = rank
    start = end + 1
  }
  return out
}

export type CommunityLiveability = {
  /** The mean of the seven page scores, 0–100. */
  index: number
  scores: Record<LiveabilityDimensionId, number>
}

function build(): Map<number, CommunityLiveability> {
  const columns = SCORES.map((dimension) => percentiles(COMMUNITIES.map((community) => dimension.score(community.id))))
  return new Map(
    COMMUNITIES.map((community, i) => {
      const scores = Object.fromEntries(SCORES.map((dimension, d) => [dimension.id, columns[d][i]])) as Record<LiveabilityDimensionId, number>
      const index = columns.reduce((acc, column) => acc + column[i], 0) / columns.length
      return [community.id, { index, scores }]
    }),
  )
}

export const COMMUNITY_LIVEABILITY: ReadonlyMap<number, CommunityLiveability> = build()

export const liveabilityOf = (id: number) => COMMUNITY_LIVEABILITY.get(id)?.index ?? 0

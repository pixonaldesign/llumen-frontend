/**
 * The GITEX story's accessibility: how close each community's homes are to everyday destinations, each
 * community's accessibility score, and the essential services the map marks. All of Dubai opens on DM's
 * figures: its seven best-served communities and their scores, 9.5% of homes with every essential within
 * 800 m, Park's distance bands (12.6% within 400 m, 18.5% at 400–800 m, 68.9% beyond) and its service
 * counts. The other destinations' bands are read off DM's chart. Shares are weighted by residents, and
 * everything else is seeded from each community's id, so it holds from load to load.
 */
import { COMMUNITIES, type Community } from './gitexCommunities'
import { pointsIn, rectangle } from './gitexGeo'
import { PIN_TIERS } from './gitexAssets'
import type { CommunityCollection } from './gitexMapLayers'
import { COMMUNITY_STATS, between, communitiesFor, densityOf, seeded, shareOut, type GitexFilters } from './gitexStats'

/** Everyday destinations and the share of Dubai's homes within 400 m and 400–800 m of one, in percent. */
export const DESTINATIONS = [
  { label: 'Local Mosque', within400: 37.2, within800: 17.6 },
  { label: 'Mall', within400: 6.4, within800: 8.5 },
  { label: 'Clinic', within400: 8.3, within800: 17.1 },
  { label: 'Park', within400: 12.6, within800: 18.5 },
  { label: 'School', within400: 6.9, within800: 13.2 },
  { label: 'Jumaa Mosque', within400: 3.6, within800: 6.2 },
] as const

/** The destinations DM counts as essentials: a school, a clinic and a park (bus stops aren't charted). */
const ESSENTIALS: readonly string[] = ['Clinic', 'Park', 'School']

export const DISTANCE_BANDS = ['Over 800 m', '400–800 m', 'Within 400 m'] as const

/** The essential services the map marks, with DM's counts across Dubai. */
export const SERVICES = [
  { label: 'Clinic', count: 902 },
  { label: 'Mall', count: 129 },
  { label: 'Metro station', count: 46 },
  { label: 'Park', count: 217 },
  { label: 'School', count: 334 },
] as const

/** DM's best-served communities and their accessibility scores. */
const BEST_SERVED: [id: number, score: number][] = [
  [112, 99.7],
  [123, 87.8],
  [226, 85.8],
  [323, 85.6],
  [367, 84.5],
  [232, 81.4],
  [318, 74.2],
]
/** Share of Dubai's homes with every essential service within 800 m, in percent. */
const ALL_ESSENTIALS = 9.5

/** A diamond's half-width against an asset pin head's, at each size tier. */
const DIAMOND_SCALE = 0.8
/** The Accessibility camera's bearing; the diamonds turn with it so they stand corner up on screen. */
export const ACCESS_BEARING = -22

/** Average walking minutes to a destination, from the share of homes beyond 800 m of it (0–100). */
const walkingMinutes = (beyond: number) => 2 + 0.155 * beyond

export type CommunityAccess = {
  /** Accessibility score, 0–100. */
  score: number
  /** Share of homes with every essential within 800 m, in percent. */
  allEssentials: number
  /** Per destination, the share of homes within 400 m and 400–800 m, in percent. */
  bands: { within400: number; within800: number }[]
  /** Essential services in the community, by `SERVICES` index. */
  services: number[]
}

const residentsOf = (id: number) => COMMUNITY_STATS.get(id)?.population ?? 0

/** Scales `values` so their resident-weighted mean over every community is `target`. */
function weightTo(values: Map<number, number>, target: number) {
  let sum = 0
  let weight = 0
  for (const [id, value] of values) {
    sum += value * residentsOf(id)
    weight += residentsOf(id)
  }
  const scale = sum ? (target * weight) / sum : 1
  for (const [id, value] of values) values.set(id, value * scale)
}

function build(): Map<number, CommunityAccess> {
  const random = new Map(COMMUNITIES.map((community) => [community.id, seeded(community.id * 3571 + 17)]))
  const pinned = new Map(BEST_SERVED)

  /* Scores follow density, the old dense centre best served; DM's seven lead. */
  const others = COMMUNITIES.filter((community) => !pinned.has(community.id)).sort((a, b) => densityOf(a.id) - densityOf(b.id))
  const score = new Map(pinned)
  others.forEach((community, index) => {
    const rank = others.length > 1 ? index / (others.length - 1) : 0
    const value = 8 + 60 * rank ** 0.8 + between(random.get(community.id)!, -4, 4)
    score.set(community.id, Math.min(73.5, Math.max(4, value)))
  })

  /* Better-served communities have more homes near each destination; the means hold to DM's bands. */
  const bands = DESTINATIONS.map((destination) => {
    const near = new Map<number, number>()
    const mid = new Map<number, number>()
    for (const community of COMMUNITIES) {
      const reach = 0.35 + score.get(community.id)! / 100
      const r = random.get(community.id)!
      near.set(community.id, destination.within400 * reach * between(r, 0.85, 1.15))
      mid.set(community.id, destination.within800 * Math.sqrt(reach) * between(r, 0.85, 1.15))
    }
    weightTo(near, destination.within400)
    weightTo(mid, destination.within800)
    return { near, mid }
  })

  /*
   * Homes with every essential within 800 m can't outnumber those within 800 m of the hardest one to
   * reach, so each community is capped there and the rest rise to keep Dubai's share.
   */
  const essentialBands = bands.filter((_, index) => ESSENTIALS.includes(DESTINATIONS[index].label))
  const reachable = new Map(
    COMMUNITIES.map((community) => [
      community.id,
      Math.min(...essentialBands.map(({ near, mid }) => near.get(community.id)! + mid.get(community.id)!)) * 0.9,
    ]),
  )
  const essentials = new Map(
    COMMUNITIES.map((community) => {
      const s = score.get(community.id)! / 100
      return [community.id, s ** 3 * between(random.get(community.id)!, 0.7, 1.3)]
    }),
  )
  for (let pass = 0; pass < 8; pass++) {
    weightTo(essentials, ALL_ESSENTIALS)
    for (const [id, value] of essentials) essentials.set(id, Math.min(value, reachable.get(id)!))
  }
  weightTo(essentials, ALL_ESSENTIALS)

  const weights = COMMUNITIES.map(
    (community) =>
      (residentsOf(community.id) ** 0.6 + community.areaKm2 * 40) *
      (0.3 + score.get(community.id)! / 100) *
      between(random.get(community.id)!, 0.6, 1.4),
  )
  const services = SERVICES.map((service) => shareOut(service.count, weights))

  return new Map(
    COMMUNITIES.map((community, i) => [
      community.id,
      {
        score: score.get(community.id)!,
        allEssentials: Math.min(reachable.get(community.id)!, essentials.get(community.id)!),
        bands: bands.map(({ near, mid }) => {
          const within400 = Math.min(100, near.get(community.id)!)
          return { within400, within800: Math.min(100 - within400, mid.get(community.id)!) }
        }),
        services: services.map((counts) => counts[i]),
      },
    ]),
  )
}

export const COMMUNITY_ACCESS: ReadonlyMap<number, CommunityAccess> = build()

export const accessScoreOf = (id: number) => COMMUNITY_ACCESS.get(id)?.score ?? 0

export type AccessAggregate = {
  communities: Community[]
  /** Communities by score, highest first. */
  ranked: { community: Community; score: number }[]
  allEssentials: number
  /** Per destination, the share of homes in each `DISTANCE_BANDS` band, in percent. */
  destinations: { label: string; bands: [beyond: number, within800: number, within400: number]; minutes: number }[]
  services: { label: string; value: number }[]
}

export function accessAggregate(filters: GitexFilters): AccessAggregate {
  const communities = communitiesFor(filters).filter((community) => COMMUNITY_ACCESS.has(community.id))
  const rows = communities.map((community) => ({ id: community.id, ...COMMUNITY_ACCESS.get(community.id)! }))
  const residents = rows.reduce((acc, row) => acc + residentsOf(row.id), 0)
  const mean = (value: (row: (typeof rows)[number]) => number) =>
    residents
      ? rows.reduce((acc, row) => acc + value(row) * residentsOf(row.id), 0) / residents
      : rows.length
        ? rows.reduce((acc, row) => acc + value(row), 0) / rows.length
        : 0
  return {
    communities,
    ranked: communities
      .map((community) => ({ community, score: COMMUNITY_ACCESS.get(community.id)!.score }))
      .sort((a, b) => b.score - a.score),
    allEssentials: mean((row) => row.allEssentials),
    destinations: DESTINATIONS.map(({ label }, index) => {
      const within400 = mean((row) => row.bands[index].within400)
      const within800 = mean((row) => row.bands[index].within800)
      const beyond = 100 - within400 - within800
      return { label, bands: [beyond, within800, within400], minutes: walkingMinutes(beyond) }
    }),
    services: SERVICES.map(({ label }, index) => ({ label, value: rows.reduce((acc, row) => acc + row.services[index], 0) })),
  }
}

/** A community's own figures for its map popover's details. */
export function communityAccessFigures(id: number) {
  const access = COMMUNITY_ACCESS.get(id)
  if (!access) return null
  const count = access.bands.length
  const within400 = access.bands.reduce((acc, band) => acc + band.within400, 0) / count
  const within800 = access.bands.reduce((acc, band) => acc + band.within800, 0) / count
  const beyond = 100 - within400 - within800
  return { score: access.score, allEssentials: access.allEssentials, within400, within800, beyond, minutes: walkingMinutes(beyond) }
}

/* —— Diamonds —— */

/** A diamond: its community, service and size tier, and its extrusion. */
export type DiamondProps = { c: number; k: number; t: number; top: number }

let diamondCache: { from: CommunityCollection; shapes: GeoJSON.FeatureCollection<GeoJSON.Polygon, DiamondProps> } | null = null

/** Each community's essential services as diamonds (squares turned on a corner), one per size tier; built once. */
export function serviceDiamonds(collection: CommunityCollection) {
  if (diamondCache?.from === collection) return diamondCache.shapes
  const features: GeoJSON.Feature<GeoJSON.Polygon, DiamondProps>[] = []
  for (const feature of collection.features) {
    const id = feature.properties.id
    const access = COMMUNITY_ACCESS.get(id)
    const ring = feature.geometry.coordinates[0]
    if (!access || !ring?.length) continue
    const point = pointsIn(ring, seeded(id * 9173 + 11))
    access.services.forEach((count, k) => {
      for (let n = 0; n < count; n++) {
        const [lng, lat] = point()
        PIN_TIERS.forEach(({ half }, t) => {
          const size = half * DIAMOND_SCALE
          features.push({
            type: 'Feature',
            properties: { c: id, k, t, top: size * 0.6 },
            geometry: rectangle(lng, lat, size, size, Math.PI / 4 - (ACCESS_BEARING * Math.PI) / 180),
          })
        })
      }
    })
  }
  const shapes: GeoJSON.FeatureCollection<GeoJSON.Polygon, DiamondProps> = { type: 'FeatureCollection', features }
  diamondCache = { from: collection, shapes }
  return shapes
}

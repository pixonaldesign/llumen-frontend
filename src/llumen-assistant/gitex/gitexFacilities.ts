/**
 * The GITEX story's public facilities: how far each community meets DM's planning standards for the
 * facilities its residents need, how many facilities of each type are in place, and the facilities
 * themselves for the map. Emirati communities open on DM's own figures (78.2% average fulfilment, nine
 * communities below it, its six fully served communities and its counts by type and category); all of
 * Dubai averages 51.3%. Everything else is seeded from each community's id, so it holds from load to load.
 */
import { COMMUNITIES, type Community, type CommunityType } from './gitexCommunities'
import { pointsIn, rectangle, type LandMask } from './gitexGeo'
import type { CommunityCollection } from './gitexMapLayers'
import { COMMUNITY_TYPES, between, communitiesFor, seeded, shareOut, type GitexFilters } from './gitexStats'

/** The planning standard's facilities and what each weighs in a community's fulfilment, in percent. */
export const STANDARDS = [
  { id: 'localMosque', label: 'Local Mosque', weight: 15 },
  { id: 'jumaMosque', label: 'Juma Mosque', weight: 15 },
  { id: 'nursery', label: 'Nursery / Kindergarten', weight: 10 },
  { id: 'clinic', label: 'Clinic / Medical Center', weight: 10 },
  { id: 'shops', label: 'Local Shops', weight: 25 },
  { id: 'openSpace', label: 'Open Space / Park', weight: 25 },
] as const

/** Facilities in place by type, as DM's chart counts them. */
export const FACILITY_TYPES = [
  'Landscaping',
  'Open Space',
  'Public parking',
  'Local Masjid',
  'Family Park',
  'Public Parking and landScaping',
  'Juma Masjid',
  'Uncategorized Facilities',
  'Shops',
] as const

/**
 * Facilities by category as the map draws them: colour, and half the usual footprint's long side in metres.
 * The colours sit apart around the wheel at mid lightness, so each reads over both the dark map and the light
 * coverage tint and no two categories are mistaken for each other.
 */
export const FACILITY_CATEGORIES = [
  { label: 'Ambulance Facilities', color: '#2FA0FF', size: 30 },
  { label: 'Car Parking Facilities', color: '#A88BFF', size: 45 },
  { label: 'Civil Defence Facilities', color: '#0E9C8B', size: 50 },
  { label: 'Commercial Facilities', color: '#3FB34F', size: 45 },
  { label: 'Cultural Facilities', color: '#B9824A', size: 50 },
  { label: 'Education Facilities', color: '#FF7A2F', size: 70 },
  { label: 'Entertainment Facilities', color: '#D94FE0', size: 40 },
  { label: 'Health Facilities', color: '#EF3B4F', size: 40 },
  { label: 'Municipality Facilities', color: '#A6CF3A', size: 40 },
  { label: 'Post Facilities', color: '#8FE6F5', size: 20 },
  { label: 'Religion Facilities', color: '#3050E0', size: 30 },
  { label: 'Security Facilities', color: '#7A2FA8', size: 35 },
  { label: 'Social Facilities', color: '#3FE0C2', size: 40 },
  { label: 'Sports Facilities', color: '#F5C518', size: 80 },
  { label: 'Transportation Facilities', color: '#FF6FAE', size: 35 },
] as const

type Totals = { types: number[]; categories: number[] }

const TOTALS: Record<CommunityType, Totals> = {
  Emirati: {
    types: [1_739, 1_378, 1_121, 438, 401, 364, 340, 289, 261],
    categories: [14, 826, 10, 427, 13, 197, 2_681, 56, 19, 29, 500, 29, 44, 61, 34],
  },
  'Non-Emirati': {
    types: [3_912, 2_604, 4_388, 516, 377, 1_102, 291, 1_064, 1_587],
    categories: [31, 3_140, 22, 2_318, 47, 402, 4_206, 211, 38, 64, 611, 72, 96, 158, 121],
  },
}

/** DM's fully served Emirati communities, in its chart's order. */
const FULLY_SERVED = [376, 616, 234, 617, 262, 271]
/** Fulfilment DM reports: the Emirati average, and Dubai's across every community. */
const EMIRATI_AVERAGE = 78.2
const DUBAI_AVERAGE = 51.3
/** Emirati communities below the average, as DM counts them. */
const EMIRATI_UNDERSERVED = 9

/** Fulfilment moves in quarter weights: each facility met, half met or missing. */
const STEP = 2.5

/** Every way of meeting, half meeting or missing each facility, by the fulfilment it adds up to. */
const COMBOS: Map<number, number[][]> = (() => {
  const combos = new Map<number, number[][]>()
  const walk = (index: number, states: number[]) => {
    if (index === STANDARDS.length) {
      const value = STANDARDS.reduce((acc, standard, i) => acc + standard.weight * states[i], 0)
      combos.set(value, [...(combos.get(value) ?? []), states])
      return
    }
    for (const state of [0, 0.5, 1]) walk(index + 1, [...states, state])
  }
  walk(0, [])
  return combos
})()

const snap = (value: number) => Math.round(value / STEP) * STEP

/** Steps values up or down within their bounds, in turn, until they add up to `target`. */
function settle(values: number[], target: number, low: (i: number) => number, high: (i: number) => number) {
  let gap = snap(target - values.reduce((acc, value) => acc + value, 0))
  for (let pass = 0; gap !== 0 && pass < 400; pass++) {
    let moved = false
    for (let i = 0; i < values.length && gap !== 0; i++) {
      const next = values[i] + Math.sign(gap) * STEP
      if (next < low(i) || next > high(i)) continue
      values[i] = next
      gap -= Math.sign(gap) * STEP
      moved = true
    }
    if (!moved) break
  }
}

export type CommunityFacilities = {
  /** Planning-standard fulfilment, 0–100. */
  fulfilment: number
  /** Each standard facility met (1), half met (0.5) or missing (0). */
  met: number[]
  types: number[]
  categories: number[]
}

function build(): Map<number, CommunityFacilities> {
  const facilities = new Map<number, CommunityFacilities>()
  const emirati = COMMUNITIES.filter((community) => community.type === 'Emirati')
  const others = COMMUNITIES.filter((community) => community.type !== 'Emirati')
  const random = new Map(COMMUNITIES.map((community) => [community.id, seeded(community.id * 6151 + 29)]))
  const fulfilment = new Map<number, number>()

  /* Emirati: DM's six at 100, the nine biggest outlying districts below the average, the rest above it. */
  const underserved = new Set(
    emirati
      .filter((community) => !FULLY_SERVED.includes(community.id))
      .sort((a, b) => b.areaKm2 - a.areaKm2)
      .slice(0, EMIRATI_UNDERSERVED)
      .map((community) => community.id),
  )
  const served = emirati.filter((community) => !FULLY_SERVED.includes(community.id) && !underserved.has(community.id))
  for (const id of FULLY_SERVED) fulfilment.set(id, 100)
  for (const id of underserved) fulfilment.set(id, snap(between(random.get(id)!, 15, 50)))
  const servedValues = served.map((community) => snap(between(random.get(community.id)!, 80, 95)))
  const emiratiTarget = snap(EMIRATI_AVERAGE * emirati.length)
  const fixed = [...FULLY_SERVED, ...underserved].reduce((acc, id) => acc + fulfilment.get(id)!, 0)
  settle(servedValues, emiratiTarget - fixed, () => 80, () => 97.5)
  served.forEach((community, i) => fulfilment.set(community.id, servedValues[i]))

  /* Non-Emirati: whatever brings Dubai's average to DM's figure; industrial districts serve fewest. */
  const otherValues = others.map((community) =>
    snap(between(random.get(community.id)!, 0, 1) ** 1.4 * 90 * (/Ind\.|Industrial|Port|Airport/.test(community.name) ? 0.4 : 1)),
  )
  const emiratiSum = emirati.reduce((acc, community) => acc + fulfilment.get(community.id)!, 0)
  settle(otherValues, snap(DUBAI_AVERAGE * COMMUNITIES.length) - emiratiSum, () => 0, () => 97.5)
  others.forEach((community, i) => fulfilment.set(community.id, otherValues[i]))

  for (const type of COMMUNITY_TYPES) {
    const group = COMMUNITIES.filter((community) => community.type === type)
    const weights = group.map(
      (community) => community.areaKm2 ** 0.6 * (0.3 + fulfilment.get(community.id)! / 100) * between(random.get(community.id)!, 0.6, 1.4),
    )
    const types = TOTALS[type].types.map((total) => shareOut(total, weights))
    const categories = TOTALS[type].categories.map((total) => shareOut(total, weights))
    group.forEach((community, i) => {
      const value = fulfilment.get(community.id)!
      const options = COMBOS.get(value) ?? [STANDARDS.map(() => 1)]
      facilities.set(community.id, {
        fulfilment: value,
        met: options[Math.floor(random.get(community.id)!() * options.length)],
        types: types.map((counts) => counts[i]),
        categories: categories.map((counts) => counts[i]),
      })
    })
  }
  return facilities
}

export const COMMUNITY_FACILITIES: ReadonlyMap<number, CommunityFacilities> = build()

export const fulfilmentOf = (id: number) => COMMUNITY_FACILITIES.get(id)?.fulfilment ?? 0

export type FacilityAggregate = {
  communities: Community[]
  /** Mean fulfilment over the communities, 0–100. */
  average: number
  belowAverage: number
  /** Communities by fulfilment, highest first; DM's fully served ones lead in its order. */
  ranked: { community: Community; fulfilment: number }[]
  types: { label: string; value: number }[]
  categories: { label: string; color: string; value: number }[]
}

export function facilityAggregate(filters: GitexFilters): FacilityAggregate {
  const communities = communitiesFor(filters).filter((community) => COMMUNITY_FACILITIES.has(community.id))
  const rows = communities.map((community) => ({ community, ...COMMUNITY_FACILITIES.get(community.id)! }))
  const average = rows.length ? rows.reduce((acc, row) => acc + row.fulfilment, 0) / rows.length : 0
  const order = (id: number) => (FULLY_SERVED.includes(id) ? FULLY_SERVED.indexOf(id) : FULLY_SERVED.length)
  return {
    communities,
    average,
    belowAverage: rows.filter((row) => row.fulfilment < average).length,
    ranked: rows
      .map((row) => ({ community: row.community, fulfilment: row.fulfilment }))
      .sort((a, b) => b.fulfilment - a.fulfilment || order(a.community.id) - order(b.community.id)),
    types: FACILITY_TYPES.map((label, index) => ({ label, value: rows.reduce((acc, row) => acc + row.types[index], 0) })),
    categories: FACILITY_CATEGORIES.map(({ label, color }, index) => ({
      label,
      color,
      value: rows.reduce((acc, row) => acc + row.categories[index], 0),
    })),
  }
}

/* —— Footprints —— */

/** A facility footprint: its community and category. */
export type FacilityProps = { c: number; k: number }

let footprintCache: { from: CommunityCollection; shapes: GeoJSON.FeatureCollection<GeoJSON.Polygon, FacilityProps> } | null = null

/** Each community's facilities as footprints of their category's size, scattered inside it; built once. */
export function facilityFootprints(collection: CommunityCollection, land: LandMask | null) {
  if (footprintCache?.from === collection) return footprintCache.shapes
  const features: GeoJSON.Feature<GeoJSON.Polygon, FacilityProps>[] = []
  for (const feature of collection.features) {
    const id = feature.properties.id
    const facilities = COMMUNITY_FACILITIES.get(id)
    const ring = feature.geometry.coordinates[0]
    if (!facilities || !ring?.length) continue
    const random = seeded(id * 7727 + 3)
    const point = pointsIn(ring, random, land)
    facilities.categories.forEach((count, k) => {
      const { size } = FACILITY_CATEGORIES[k]
      for (let n = 0; n < count; n++) {
        const at = point()
        if (!at) return
        const [lng, lat] = at
        const long = size * between(random, 0.6, 1.6)
        features.push({
          type: 'Feature',
          properties: { c: id, k },
          geometry: rectangle(lng, lat, long, long * between(random, 0.45, 1), between(random, 0, Math.PI)),
        })
      }
    })
  }
  const shapes: GeoJSON.FeatureCollection<GeoJSON.Polygon, FacilityProps> = { type: 'FeatureCollection', features }
  footprintCache = { from: collection, shapes }
  return shapes
}

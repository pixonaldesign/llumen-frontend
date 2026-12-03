/**
 * The GITEX story's community figures. Each community gets its own population, units, parcels, land use
 * and pipeline, seeded from its id and size so they hold from load to load. Emirati and Non-Emirati
 * districts each share out their sheet totals (Dubai Municipality's dashboards, 2025), so the story opens
 * on the same numbers as DM's own; Abu Hail, Al Qouz Fourth and Madinat Hind 4 keep their published
 * figures. The story's filters narrow which communities, building statuses and land categories count.
 */
import { COMMUNITIES, type Community, type CommunityType } from './gitexCommunities'

export type BuildingStatus = 'demolished' | 'existing' | 'notBuilt' | 'underConstruction' | 'unknown'
export type LandCategory = 'commercial' | 'residential'

export const COMMUNITY_TYPES: readonly CommunityType[] = ['Emirati', 'Non-Emirati']

export const BUILDING_STATUSES: readonly { id: BuildingStatus; label: string }[] = [
  { id: 'demolished', label: 'Demolished Building' },
  { id: 'existing', label: 'Existing Building' },
  { id: 'notBuilt', label: 'Not Built' },
  { id: 'underConstruction', label: 'Under Construction' },
  { id: 'unknown', label: 'Unknown' },
]

export const LAND_CATEGORIES: readonly { id: LandCategory; label: string }[] = [
  { id: 'commercial', label: 'Commercial' },
  { id: 'residential', label: 'Residential' },
]

export type UnitType = 'villa' | 'studio' | 'br1' | 'br2' | 'br3' | 'shops' | 'offices'

export const UNIT_TYPES: readonly { id: UnitType; label: string; category: LandCategory }[] = [
  { id: 'villa', label: 'Villa', category: 'residential' },
  { id: 'br2', label: '2 Bedroom', category: 'residential' },
  { id: 'br1', label: '1 Bedroom', category: 'residential' },
  { id: 'shops', label: 'Shops', category: 'commercial' },
  { id: 'studio', label: 'Studio', category: 'residential' },
  { id: 'offices', label: 'Offices', category: 'commercial' },
  { id: 'br3', label: '3 Bedroom', category: 'residential' },
]

export type LandUseId =
  | 'buffer'
  | 'commercial'
  | 'conservation'
  | 'farms'
  | 'lakes'
  | 'openSpace'
  | 'parking'
  | 'publicServices'
  | 'mixed'
  | 'residential'
  | 'underStudy'
  | 'utilities'

/** DM's land-use classes; `categories` are the Category filter picks that keep the class. */
export const LAND_USES: readonly { id: LandUseId; label: string; categories: readonly LandCategory[] }[] = [
  { id: 'buffer', label: 'Buffers Zone', categories: [] },
  { id: 'commercial', label: 'Commercial', categories: ['commercial'] },
  { id: 'conservation', label: 'Conservation Area', categories: [] },
  { id: 'farms', label: 'Farms', categories: [] },
  { id: 'lakes', label: 'Lakes', categories: [] },
  { id: 'openSpace', label: 'Open Space and Land Scape', categories: [] },
  { id: 'parking', label: 'Parking', categories: [] },
  { id: 'publicServices', label: 'Public Services', categories: [] },
  { id: 'mixed', label: 'Residential Commercial', categories: ['commercial', 'residential'] },
  { id: 'residential', label: 'Residential Districts', categories: ['residential'] },
  { id: 'underStudy', label: 'Under Study', categories: [] },
  { id: 'utilities', label: 'Utilities', categories: [] },
]

export type AssetCategoryId =
  | 'drainage'
  | 'general'
  | 'heritage'
  | 'market'
  | 'nursery'
  | 'park'
  | 'publicHealth'
  | 'recreational'
  | 'roads'
  | 'sewerage'
  | 'sports'
  | 'streetLighting'
  | 'waste'

/** DM's public asset categories, in its picker's order. */
export const ASSET_CATEGORIES: readonly { id: AssetCategoryId; label: string }[] = [
  { id: 'drainage', label: 'Drainage System' },
  { id: 'general', label: 'General' },
  { id: 'heritage', label: 'Heritage' },
  { id: 'market', label: 'Market' },
  { id: 'nursery', label: 'Nursery' },
  { id: 'park', label: 'Park' },
  { id: 'publicHealth', label: 'Public Health Services' },
  { id: 'recreational', label: 'Recreational Facilities' },
  { id: 'roads', label: 'Roads and Bridges' },
  { id: 'sewerage', label: 'Sewerage Network' },
  { id: 'sports', label: 'Sports Facilities' },
  { id: 'streetLighting', label: 'Street Lighting' },
  { id: 'waste', label: 'Waste Management' },
]

export type MaintenanceId = 'average' | 'excellent' | 'good' | 'poor'

/** An in-service asset's condition, and the maintenance it calls for. */
export const MAINTENANCE_STATUSES: readonly { id: MaintenanceId; label: string }[] = [
  { id: 'average', label: 'Average (Maintenance: Medium)' },
  { id: 'excellent', label: 'Excellent (Maintenance: Routine)' },
  { id: 'good', label: 'Good (Maintenance: Low)' },
  { id: 'poor', label: 'Poor (Maintenance: High)' },
]

export type AuthorityId = 'dda' | 'dm' | 'dsoa' | 'dubaiSouth' | 'trakhees'

export const AUTHORITIES: readonly { id: AuthorityId; label: string }[] = [
  { id: 'dda', label: 'Dubai Development Authority (DDA)' },
  { id: 'dm', label: 'Dubai Municipality' },
  { id: 'dsoa', label: 'Dubai Silicon Oasis Authority' },
  { id: 'dubaiSouth', label: 'Dubai South' },
  { id: 'trakhees', label: 'Trakhees' },
]

export type CommunityStats = {
  population: number
  male: number
  local: number
  foreign: number
  labor: number
  laborMale: number
  totalUnits: number
  units: Record<UnitType, number>
  /** Share of the community's units in each building status; they add up to 1. */
  status: Record<BuildingStatus, number>
  parcels: { built: number; underConstruction: number; vacant: number }
  /** Residential units under construction, and planned but not started. */
  pipeline: { underConstruction: number; notStarted: number }
  landUse: Record<LandUseId, number>
  authority: AuthorityId
  projects: number
}

type Totals = {
  population: number
  male: number
  local: number
  foreign: number
  labor: number
  laborMale: number
  totalUnits: number
  units: Record<UnitType, number>
  landUse: Record<LandUseId, number>
}

const TOTALS: Record<CommunityType, Totals> = {
  Emirati: {
    population: 1_077_171,
    male: 574_199,
    local: 281_426,
    foreign: 777_054,
    labor: 18_691,
    laborMale: 16_602,
    totalUnits: 176_087,
    units: { villa: 94_723, br2: 28_422, br1: 27_234, shops: 17_893, studio: 12_601, offices: 7_609, br3: 7_082 },
    landUse: {
      buffer: 2,
      commercial: 41,
      conservation: 6,
      farms: 24,
      lakes: 3,
      openSpace: 145,
      parking: 107,
      publicServices: 103,
      mixed: 89,
      residential: 4_193,
      underStudy: 2,
      utilities: 318,
    },
  },
  'Non-Emirati': {
    population: 3_503_129,
    male: 2_564_001,
    local: 96_318,
    foreign: 3_331_472,
    labor: 612_480,
    laborMale: 551_232,
    totalUnits: 696_865,
    units: { br1: 221_966, br2: 192_111, studio: 110_800, offices: 68_525, shops: 65_007, villa: 48_821, br3: 47_469 },
    landUse: {
      buffer: 9,
      commercial: 1_284,
      conservation: 14,
      farms: 61,
      lakes: 12,
      openSpace: 412,
      parking: 386,
      publicServices: 274,
      mixed: 942,
      residential: 6_815,
      underStudy: 37,
      utilities: 653,
    },
  },
}

/** DM's published figures for single communities, which the shares leave alone. */
const PINNED: Record<number, Partial<Omit<CommunityStats, 'units' | 'parcels'>> & {
  units?: Record<UnitType, number>
  parcels?: CommunityStats['parcels']
}> = {
  /* Abu Hail */
  126: {
    population: 20_372,
    male: 12_744,
    local: 1_406,
    foreign: 18_966,
    totalUnits: 1_948,
    units: { villa: 1_207, br1: 373, studio: 195, shops: 143, br2: 129, br3: 29, offices: 15 },
  },
  /* Al Qouz Fourth */
  359: { population: 26_798 },
  /* Madinat Hind 4 */
  914: { parcels: { built: 1_660, underConstruction: 318, vacant: 6_748 } },
}

/** Built-up shares DM lists for its most complete Emirati communities. */
const BUILT_PCT: Record<number, number> = {
  265: 0.9777,
  226: 0.9666,
  133: 0.9598,
  216: 0.9541,
  227: 0.9535,
  357: 0.9277,
  323: 0.9179,
}
/** Every other Emirati community stays under the last of DM's list. */
const EMIRATI_BUILT_CAP = 0.91

export function seeded(id: number) {
  let state = (id * 2654435761) >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const between = (random: () => number, low: number, high: number) => low + random() * (high - low)

/** Shares `total` out by `weights` in whole numbers that add up to it exactly (largest remainder). */
export function shareOut(total: number, weights: number[]): number[] {
  const sum = weights.reduce((acc, weight) => acc + weight, 0)
  if (total <= 0 || sum <= 0) return weights.map(() => 0)
  const exact = weights.map((weight) => (weight / sum) * total)
  const whole = exact.map(Math.floor)
  let left = total - whole.reduce((acc, value) => acc + value, 0)
  const order = exact.map((value, index) => [value - whole[index], index] as const).sort((a, b) => b[0] - a[0])
  for (const [, index] of order) {
    if (left <= 0) break
    whole[index] += 1
    left -= 1
  }
  return whole
}

const INDUSTRIAL = /Ind\.|Industrial|Investment Park|Airport|Port|Mena Jabal Ali|Melaheyah|Ras Al Khor/
const TRAKHEES = /Jabal Ali|Al Wajeha|Hessyan|Saih Shuaib|Investment Park|Melaheyah|World Islands|Nakhlat|Jumeira Island/
const DDA =
  /Burj Khalifa|Business Bay|Marsa Dubai|Al Barsha South (Third|Fourth|Fifth)|Al Hebiah|Me'aisem|Wadi Al Safa|Al Thanyah|Al Safouh Second|Al Merkadh|Hadaeq|Al Jadaf|Al Kheeran|^Ras Al Khor$|Jumeira Bay|Trade Center|Zaa'beel Second|Umm Hurair Second|Al Sufouh|Madinat Hind (1|2)/

/** Emirati communities by developing authority as DM's map shows them; the rest are DDA's. */
const EMIRATI_AUTHORITY: Partial<Record<string, AuthorityId>> = {
  'Madinat Latifa': 'dubaiSouth',
  'Nadd Hessa': 'dsoa',
  ...Object.fromEntries(
    ['Saih Shuaib 1', 'Al Yalayis 5', 'Al Safouh First', 'Al Barsha South First', 'Al Barsha South Second', 'Al Lesaily'].map(
      (name) => [name, 'trakhees'],
    ),
  ),
  ...Object.fromEntries(
    [
      'Jumeira First',
      'Jumeira Second',
      'Jumeira Third',
      'Al Wasl',
      "Al Bada'",
      'Al Jafiliya',
      'Mankhool',
      'Al Baraha',
      'Abu Hail',
      'Al Wuheida',
      'Hor Al Anz East',
      'Al Mamzar',
      'Al Twar First',
      'Al Twar Second',
      'Al Twar Third',
      'Al Twar Fourth',
      'Al Twar Fifth',
      'Al Rashidiya',
      'Nadd Shamma',
      'Muhaisanah Third',
      'Muhaisnah First',
      'Oud Al Muteena',
      'Umm Suqeim First',
      'Umm Suqeim Second',
      'Umm Suqeim Third',
      'Al Safa First',
      'Al Safa Second',
      'Al Manara',
      'Umm Al Sheif',
      'Al Qouz First',
      'Al Qouz Fourth',
      'Hatta',
    ].map((name) => [name, 'dm']),
  ),
}

/** Development projects in Emirati communities by authority, as DM's map counts them. */
const EMIRATI_PROJECTS: Record<AuthorityId, number> = { dda: 169, dm: 77, dsoa: 1, dubaiSouth: 1, trakhees: 36 }

function authorityOf(community: Community): AuthorityId {
  if (community.type === 'Emirati') return EMIRATI_AUTHORITY[community.name] ?? 'dda'
  if (community.name === 'Nadd Hessa') return 'dsoa'
  if (community.name === 'Madinat Al Mataar') return 'dubaiSouth'
  if (TRAKHEES.test(community.name)) return 'trakhees'
  if (DDA.test(community.name)) return 'dda'
  return 'dm'
}

type Profile = {
  community: Community
  random: () => number
  people: number
  maleRate: number
  localRate: number
  laborRate: number
  laborMaleRate: number
  villaBias: number
  commercialBias: number
  maturity: number
}

function profile(community: Community): Profile {
  const random = seeded(community.id)
  const industrial = INDUSTRIAL.test(community.name)
  /* Big outlying districts are mostly desert, farms and reserve: few people for their size. */
  const sparse = community.areaKm2 > 40
  const size = sparse ? community.areaKm2 ** 0.32 : community.areaKm2 ** 0.62
  const people = size * between(random, 0.45, 1.55) * (industrial ? 0.28 : 1)
  const emirati = community.type === 'Emirati'
  return {
    community,
    random,
    people,
    maleRate: between(random, emirati ? 0.47 : 0.62, emirati ? 0.6 : 0.82) + (industrial ? 0.12 : 0),
    localRate: emirati ? between(random, 0.12, 0.42) : between(random, 0.005, 0.05),
    laborRate: (industrial ? 6 : 1) * between(random, 0.3, 1.7),
    laborMaleRate: between(random, 0.82, 0.95),
    villaBias: (emirati ? 2.2 : 0.5) * (sparse ? 1.8 : 1) * between(random, 0.4, 1.6),
    commercialBias: (industrial ? 3.2 : 1) * between(random, 0.5, 1.5),
    maturity: sparse ? between(random, 0.12, 0.55) : between(random, 0.55, 0.9),
  }
}

/** How strongly each unit type leans on a community's character. */
const UNIT_LEAN: Record<UnitType, (p: Profile) => number> = {
  villa: (p) => p.villaBias,
  studio: (p) => (1 / p.villaBias) * 0.9,
  br1: (p) => 1 / p.villaBias,
  br2: (p) => (1 / p.villaBias) * 0.85 + 0.2,
  br3: (p) => 0.6 + p.villaBias * 0.15,
  shops: (p) => p.commercialBias,
  offices: (p) => p.commercialBias * 1.2,
}

const LAND_USE_LEAN: Record<LandUseId, (p: Profile) => number> = {
  buffer: (p) => p.community.areaKm2 ** 0.5,
  commercial: (p) => p.commercialBias,
  conservation: (p) => (p.community.areaKm2 > 40 ? 3 : 0.2),
  farms: (p) => (p.community.areaKm2 > 25 ? 3 : 0.1),
  lakes: (p) => (p.community.areaKm2 > 25 ? 1.5 : 0.2),
  openSpace: () => 1,
  parking: (p) => p.commercialBias,
  publicServices: () => 1,
  mixed: (p) => p.commercialBias * 0.8,
  residential: (p) => p.villaBias * 0.6 + 0.6,
  underStudy: (p) => (p.community.areaKm2 > 25 ? 2 : 0.3),
  utilities: (p) => p.commercialBias * 0.6 + 0.4,
}

function build(): Map<number, CommunityStats> {
  const stats = new Map<number, CommunityStats>()
  for (const type of COMMUNITY_TYPES) {
    const group = COMMUNITIES.filter((community) => community.type === type).map(profile)
    const totals = TOTALS[type]
    const pinned = (key: keyof CommunityStats) => group.map((p) => PINNED[p.community.id]?.[key] as number | undefined)
    /** Shares a total out by `weights`, leaving pinned communities on their published figure. */
    const share = (total: number, weights: number[], pins: (number | undefined)[]) => {
      const fixed = pins.reduce<number>((acc, pin) => acc + (pin ?? 0), 0)
      const shares = shareOut(
        Math.max(0, total - fixed),
        weights.map((weight, index) => (pins[index] === undefined ? weight : 0)),
      )
      return shares.map((value, index) => pins[index] ?? value)
    }
    const population = share(totals.population, group.map((p) => p.people), pinned('population'))
    const male = share(totals.male, group.map((p, i) => population[i] * p.maleRate), pinned('male'))
    const local = share(totals.local, group.map((p, i) => population[i] * p.localRate), pinned('local'))
    const foreign = share(totals.foreign, group.map((p, i) => population[i] * (1 - p.localRate)), pinned('foreign'))
    const labor = share(totals.labor, group.map((p, i) => population[i] * p.laborRate), pinned('labor'))
    const laborMale = share(totals.laborMale, group.map((p, i) => labor[i] * p.laborMaleRate), pinned('laborMale'))
    const units = Object.fromEntries(
      UNIT_TYPES.map(({ id }) => [
        id,
        share(
          totals.units[id],
          group.map((p, i) => population[i] * UNIT_LEAN[id](p)),
          group.map((p) => PINNED[p.community.id]?.units?.[id]),
        ),
      ]),
    ) as Record<UnitType, number[]>
    const totalUnits = share(
      totals.totalUnits,
      group.map((_, i) => UNIT_TYPES.reduce((acc, { id }) => acc + units[id][i], 0)),
      pinned('totalUnits'),
    )
    const landUse = Object.fromEntries(
      Object.keys(LAND_USE_LEAN).map((id) => [
        id,
        share(totals.landUse[id as LandUseId], group.map((p) => p.people * LAND_USE_LEAN[id as LandUseId](p)), []),
      ]),
    ) as Record<LandUseId, number[]>
    const authority = group.map((p) => authorityOf(p.community))
    /* Emirati projects add up to DM's counts per authority, shared out by community size. */
    const emiratiProjects = new Map<number, number>()
    if (type === 'Emirati') {
      for (const { id } of AUTHORITIES) {
        const members = group.filter((_, i) => authority[i] === id)
        const shares = shareOut(EMIRATI_PROJECTS[id], members.map((p) => p.community.areaKm2 ** 0.45))
        members.forEach((p, i) => emiratiProjects.set(p.community.id, shares[i]))
      }
    }

    group.forEach((p, i) => {
      const { community, random } = p
      const emirati = type === 'Emirati'
      const parcelCount = Math.round(
        Math.min(community.areaKm2, 60) * between(random, 120, 420) + (community.areaKm2 > 60 ? community.areaKm2 * 20 : 0),
      )
      const builtPct = BUILT_PCT[community.id] ?? Math.min(p.maturity, emirati ? EMIRATI_BUILT_CAP : 0.97)
      const ucPct = Math.min(1 - builtPct, between(random, 0.015, 0.09))
      const built = Math.round(parcelCount * builtPct)
      const underConstruction = Math.round(parcelCount * ucPct)
      const parcels = PINNED[community.id]?.parcels ?? {
        built,
        underConstruction,
        vacant: Math.max(0, parcelCount - built - underConstruction),
      }
      const perParcel = 1 + (1 / p.villaBias) * between(random, 3, 14)
      const existing = between(random, 0.84, 0.95)
      const statusUc = Math.min(1 - existing, ucPct * between(random, 0.8, 1.6))
      const demolished = between(random, 0.002, 0.008)
      const unknown = between(random, 0.002, 0.01)
      stats.set(community.id, {
        population: population[i],
        male: Math.min(male[i], population[i]),
        local: local[i],
        foreign: foreign[i],
        labor: labor[i],
        laborMale: Math.min(laborMale[i], labor[i]),
        totalUnits: totalUnits[i],
        units: Object.fromEntries(UNIT_TYPES.map(({ id }) => [id, units[id][i]])) as Record<UnitType, number>,
        status: {
          existing,
          underConstruction: statusUc,
          demolished,
          unknown,
          notBuilt: Math.max(0, 1 - existing - statusUc - demolished - unknown),
        },
        parcels,
        pipeline: {
          underConstruction: Math.round(parcels.underConstruction * perParcel),
          notStarted: Math.round(parcels.vacant * between(random, 0.08, 0.3) * perParcel),
        },
        landUse: Object.fromEntries(Object.keys(LAND_USE_LEAN).map((id) => [id, landUse[id as LandUseId][i]])) as Record<
          LandUseId,
          number
        >,
        authority: authority[i],
        projects: emiratiProjects.get(community.id) ?? 1 + Math.floor(random() * (2 + community.areaKm2 ** 0.45)),
      })
    })
  }
  return stats
}

export const COMMUNITY_STATS: ReadonlyMap<number, CommunityStats> = build()

export const COMMUNITY_BY_ID: ReadonlyMap<number, Community> = new Map(COMMUNITIES.map((community) => [community.id, community]))

/** The filters every page reads; an empty pick list means everything. */
export type GitexFilters = {
  types: readonly CommunityType[]
  statuses: readonly BuildingStatus[]
  categories: readonly LandCategory[]
  community: number | null
  assetCategories: readonly AssetCategoryId[]
  maintenance: readonly MaintenanceId[]
  /** The Calendar pick: one year, or all of them. */
  year: number | null
}

export const DEFAULT_FILTERS: GitexFilters = {
  types: ['Emirati'],
  statuses: [],
  categories: [],
  community: null,
  assetCategories: [],
  maintenance: [],
  year: null,
}

/** The communities the filters keep: the picked one, or every one of the picked types. */
export function communitiesFor(filters: GitexFilters): Community[] {
  if (filters.community !== null) {
    const picked = COMMUNITY_BY_ID.get(filters.community)
    return picked ? [picked] : []
  }
  return filters.types.length ? COMMUNITIES.filter((community) => filters.types.includes(community.type)) : COMMUNITIES
}

/** The share of a community's units in the picked building statuses. */
const statusShare = (stats: CommunityStats, statuses: readonly BuildingStatus[]) =>
  statuses.length ? statuses.reduce((acc, status) => acc + stats.status[status], 0) : 1

/** Residents live in existing buildings; a status pick without them has none. */
const residentShare = (statuses: readonly BuildingStatus[]) => (!statuses.length || statuses.includes('existing') ? 1 : 0)

/** Commercial on its own keeps the residents of mixed-use blocks only. */
const categoryResidents = (categories: readonly LandCategory[]) =>
  !categories.length || categories.includes('residential') ? 1 : 0.06

export const unitTypesFor = (categories: readonly LandCategory[]) =>
  categories.length ? UNIT_TYPES.filter((type) => categories.includes(type.category)) : UNIT_TYPES

export const landUsesFor = (categories: readonly LandCategory[]) =>
  categories.length ? LAND_USES.filter((use) => use.categories.some((category) => categories.includes(category))) : LAND_USES

/** What the filters add up to across their communities. */
export type GitexAggregate = {
  communities: Community[]
  population: number
  male: number
  female: number
  local: number
  foreign: number
  labor: number
  laborMale: number
  laborFemale: number
  totalUnits: number
  units: { id: UnitType; label: string; value: number }[]
  landUse: { id: LandUseId; label: string; value: number }[]
  parcels: { built: number; underConstruction: number; vacant: number }
  pipeline: { underConstruction: number; notStarted: number }
  areaKm2: number
  /** Communities by built share, highest first. */
  builtShare: { community: Community; pct: number }[]
  projects: { id: AuthorityId; label: string; value: number }[]
}

export function aggregate(filters: GitexFilters): GitexAggregate {
  const communities = communitiesFor(filters)
  const types = unitTypesFor(filters.categories)
  const uses = landUsesFor(filters.categories)
  const residents = residentShare(filters.statuses) * categoryResidents(filters.categories)
  const sum = {
    population: 0,
    male: 0,
    local: 0,
    foreign: 0,
    labor: 0,
    laborMale: 0,
    totalUnits: 0,
    areaKm2: 0,
  }
  const units = new Map<UnitType, number>(types.map((type) => [type.id, 0]))
  const landUse = new Map<LandUseId, number>(uses.map((use) => [use.id, 0]))
  const parcels = { built: 0, underConstruction: 0, vacant: 0 }
  const pipeline = { underConstruction: 0, notStarted: 0 }
  const projects = new Map<AuthorityId, number>(AUTHORITIES.map((authority) => [authority.id, 0]))
  const builtShare: GitexAggregate['builtShare'] = []
  for (const community of communities) {
    const stats = COMMUNITY_STATS.get(community.id)
    if (!stats) continue
    const unitShare = statusShare(stats, filters.statuses)
    sum.population += stats.population * residents
    sum.male += stats.male * residents
    sum.local += stats.local * residents
    sum.foreign += stats.foreign * residents
    sum.labor += stats.labor * residents
    sum.laborMale += stats.laborMale * residents
    sum.areaKm2 += community.areaKm2
    const allTypes = UNIT_TYPES.reduce((acc, type) => acc + stats.units[type.id], 0)
    const keptTypes = types.reduce((acc, type) => acc + stats.units[type.id], 0)
    sum.totalUnits += stats.totalUnits * unitShare * (allTypes ? keptTypes / allTypes : 1)
    for (const type of types) units.set(type.id, (units.get(type.id) ?? 0) + stats.units[type.id] * unitShare)
    for (const use of uses) landUse.set(use.id, (landUse.get(use.id) ?? 0) + stats.landUse[use.id])
    parcels.built += stats.parcels.built
    parcels.underConstruction += stats.parcels.underConstruction
    parcels.vacant += stats.parcels.vacant
    pipeline.underConstruction += stats.pipeline.underConstruction
    pipeline.notStarted += stats.pipeline.notStarted
    projects.set(stats.authority, (projects.get(stats.authority) ?? 0) + stats.projects)
    const total = stats.parcels.built + stats.parcels.underConstruction + stats.parcels.vacant
    builtShare.push({ community, pct: BUILT_PCT[community.id] ?? (total ? stats.parcels.built / total : 0) })
  }
  const round = Math.round
  return {
    communities,
    population: round(sum.population),
    male: round(sum.male),
    female: round(sum.population) - round(sum.male),
    local: round(sum.local),
    foreign: round(sum.foreign),
    labor: round(sum.labor),
    laborMale: round(sum.laborMale),
    laborFemale: round(sum.labor) - round(sum.laborMale),
    totalUnits: round(sum.totalUnits),
    units: types.map((type) => ({ id: type.id, label: type.label, value: round(units.get(type.id) ?? 0) })),
    landUse: uses.map((use) => ({ id: use.id, label: use.label, value: landUse.get(use.id) ?? 0 })),
    parcels,
    pipeline,
    areaKm2: sum.areaKm2,
    builtShare: builtShare.sort((a, b) => b.pct - a.pct),
    projects: AUTHORITIES.map((authority) => ({ ...authority, value: projects.get(authority.id) ?? 0 })),
  }
}

/** A community's own figures for its map popover's details. */
export function communityFigures(id: number) {
  const community = COMMUNITY_BY_ID.get(id)
  const stats = COMMUNITY_STATS.get(id)
  if (!community || !stats) return null
  const area = Math.round(community.areaKm2 * 10) / 10
  const parcels = stats.parcels.built + stats.parcels.underConstruction + stats.parcels.vacant
  return {
    community,
    population: stats.population,
    area,
    density: area ? Math.round(stats.population / area) : 0,
    parcels: stats.parcels,
    parcelPct: {
      built: parcels ? (stats.parcels.built / parcels) * 100 : 0,
      underConstruction: parcels ? (stats.parcels.underConstruction / parcels) * 100 : 0,
      vacant: parcels ? (stats.parcels.vacant / parcels) * 100 : 0,
    },
  }
}

/** People per km² for the density map. */
export const densityOf = (id: number) => {
  const community = COMMUNITY_BY_ID.get(id)
  const stats = COMMUNITY_STATS.get(id)
  return community && stats && community.areaKm2 ? stats.population / community.areaKm2 : 0
}

/** Built share of a community's parcels, 0–1, for the build-out map. */
export const builtOutOf = (id: number) => {
  const stats = COMMUNITY_STATS.get(id)
  if (!stats) return 0
  const total = stats.parcels.built + stats.parcels.underConstruction + stats.parcels.vacant
  return BUILT_PCT[id] ?? (total ? stats.parcels.built / total : 0)
}

export const authorityOfCommunity = (id: number) => COMMUNITY_STATS.get(id)?.authority ?? 'dm'

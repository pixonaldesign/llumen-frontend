/**
 * The GITEX story's housing costs: sale prices and rents per square foot by quarter from 2020 to 2026,
 * and how each community's compare with Dubai's. All of Dubai opens on DM's figures: a median sale price
 * of AED 1,382.31 per sq ft over the period, 2026's quarters, DM's quarterly rent series, and its top five
 * communities by sale price and by rent. Only communities with homes to sell or let are priced; the rest
 * follow how far they lie from Downtown and the Marina, with a seeded spread so it holds from load to load.
 */
import { COMMUNITIES, type Community } from './gitexCommunities'
import { COMMUNITY_STATS, between, communitiesFor, seeded, type GitexFilters } from './gitexStats'

export const QUARTERS = Array.from({ length: 28 }, (_, i) => ({ label: `Q${(i % 4) + 1} ${2020 + Math.floor(i / 4)}`, year: 2020 + Math.floor(i / 4) }))
export const PRICE_YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026] as const

/** Dubai's median rent per sq ft by quarter, as DM charts it. */
const RENT = [
  150_000, 106_000, 188_000, 101_000, 162_000, 189_000, 112_000, 186_000, 128_000, 104_000, 191_000, 118_000, 182_000, 176_000,
  108_000, 172_000, 184_000, 181_000, 160_000, 141_000, 168_000, 152_000, 139_000, 147_000, 151_000, 146_000, 148_000, 147_000,
]
/** Dubai's sale price per sq ft in 2026's quarters, as DM charts them. */
const SALE_2026 = [1_410, 1_390, 1_350, 1_370]
/** The years before: the 2020 dip, a climb to a 2024 peak, then easing into 2026. */
const SALE_SHAPE = [
  1_280, 1_230, 1_205, 1_225, 1_250, 1_280, 1_310, 1_340, 1_370, 1_395, 1_420, 1_440, 1_455, 1_470, 1_480, 1_490, 1_500, 1_505,
  1_495, 1_480, 1_465, 1_450, 1_435, 1_420,
]
/** Sales by quarter, rising with the market; they weight the period's median. */
const SALES = QUARTERS.map((_, i) => 60 + 3 * i)
const SALE_MEDIAN = 1_382.31
/** Dubai's median rent per sq ft over the period, the scale DM's community rents are on. */
const RENT_MEDIAN = 95
const RENT_MEAN = RENT.reduce((acc, rent) => acc + rent, 0) / RENT.length

/** Dubai's sale price per sq ft by quarter: the years before 2026 shifted so the period's median is DM's. */
const SALE: number[] = (() => {
  const weight = SALES.reduce((acc, sales) => acc + sales, 0)
  const values = [...SALE_SHAPE, ...SALE_2026]
  const mean = values.reduce((acc, value, i) => acc + value * SALES[i], 0) / weight
  const before = SALES.slice(0, SALE_SHAPE.length).reduce((acc, sales) => acc + sales, 0)
  const shift = ((SALE_MEDIAN - mean) * weight) / before
  return [...SALE_SHAPE.map((value) => value + shift), ...SALE_2026]
})()

/** DM's top five communities by sale price and by rent per sq ft over the period, in AED. */
const TOP_SALE: Record<number, number> = {
  382: 12_100, // Al Safouh Second (Al Sufouh)
  302: 7_100, // Jumeira Bay
  114: 6_750, // Al Buteen
  304: 6_450, // Jumeira Island 2
  383: 6_350, // Al Thanyah First (TECOM, Barsha Heights)
}
const TOP_RENT: Record<number, number> = {
  685: 1_290, // Me'aisem First (Dubai Production City)
  121: 700, // Corniche Deira
  284: 440, // Al Ttay
  262: 400, // Al Mizhar First
  393: 390, // Al Thanyah Fifth
}

/** Prime communities and their sale price against Dubai's. */
const PRIME: Record<number, number> = {
  302: 3.2, // Jumeira Bay
  381: 2.6, // Nakhlat Jumeira
  345: 2.4, // Burj Khalifa
  303: 2.2, // World Islands
  304: 2.0, // Jumeira Island 2
  392: 1.7, // Marsa Dubai
  346: 1.6, // Business Bay
  631: 1.5, // Hadaeq Sheikh Mohammed Bin Rashid
  332: 1.5, // Jumeira First
  342: 1.45, // Jumeira Second
  352: 1.4, // Jumeira Third
  337: 1.4, // Zaa'beel Second
  356: 1.35, // Umm Suqeim First
}

/** Where prices peak, Downtown and the Marina; elsewhere they ease with distance from the nearer one. */
const PRICE_PEAKS: [number, number][] = [
  [55.274, 25.197],
  [55.14, 25.08],
]
const KM_PER_DEGREE = 111

const kmToPeak = ([lng, lat]: [number, number]) =>
  Math.min(...PRICE_PEAKS.map(([x, y]) => Math.hypot((lng - x) * Math.cos((lat * Math.PI) / 180), lat - y) * KM_PER_DEGREE))

/** Old Deira and Bur Dubai, north of the Creek's mouth, trade below their distance from Downtown. */
const isOldTown = ([lng, lat]: [number, number]) => lat > 25.235 && lng > 55.28

export type CommunityPrice = {
  /** Sale price and rent against Dubai's (1 = Dubai's median). */
  sale: number
  rent: number
  /** Its share of Dubai's sales and lettings. */
  weight: number
}

/**
 * Indexes against Dubai's (weighted mean 1): the pinned ones as given, the rest scaled to make up the mean,
 * each held below the lowest pinned one so the top five stay DM's.
 */
function normalise(raw: { id: number; value: number; weight: number }[], pinned: Record<number, number>) {
  const total = raw.reduce((acc, row) => acc + row.weight, 0)
  const fixed = raw.filter((row) => pinned[row.id] !== undefined)
  const free = raw.filter((row) => pinned[row.id] === undefined)
  const fixedSum = fixed.reduce((acc, row) => acc + pinned[row.id] * row.weight, 0)
  const cap = 0.95 * Math.min(...Object.values(pinned))
  let scale = 1
  for (let pass = 0; pass < 8; pass++) {
    const freeSum = free.reduce((acc, row) => acc + Math.min(cap, row.value * scale) * row.weight, 0)
    scale *= (total - fixedSum) / freeSum
  }
  return new Map(raw.map((row) => [row.id, pinned[row.id] ?? Math.min(cap, row.value * scale)]))
}

function build(): Map<number, CommunityPrice> {
  const priced = COMMUNITIES.filter(
    (community) =>
      PRIME[community.id] ||
      TOP_SALE[community.id] ||
      TOP_RENT[community.id] ||
      (COMMUNITY_STATS.get(community.id)?.totalUnits ?? 0) > 300,
  )
  const raw = priced.map((community) => {
    const random = seeded(community.id * 7919 + 5)
    const industrial = /Ind\.|Industrial|Port|Airport|Jabal Ali/.test(community.name) ? 0.7 : 1
    const oldTown = isOldTown(community.center) ? 0.75 : 1
    const near = 0.5 + 0.75 * Math.exp(-kmToPeak(community.center) / 9)
    const sale = PRIME[community.id] ?? near * industrial * oldTown * between(random, 0.9, 1.1)
    const units = COMMUNITY_STATS.get(community.id)?.totalUnits ?? 0
    return { id: community.id, sale, rent: sale ** 0.7 * between(random, 0.85, 1.15), weight: Math.max(units, 400) ** 0.8 }
  })
  const total = raw.reduce((acc, row) => acc + row.weight, 0)
  const pinnedSale = Object.fromEntries(Object.entries(TOP_SALE).map(([id, value]) => [id, value / SALE_MEDIAN]))
  const pinnedRent = Object.fromEntries(Object.entries(TOP_RENT).map(([id, value]) => [id, value / RENT_MEDIAN]))
  const sale = normalise(raw.map((row) => ({ id: row.id, value: row.sale, weight: row.weight })), pinnedSale)
  const rent = normalise(raw.map((row) => ({ id: row.id, value: row.rent, weight: row.weight })), pinnedRent)
  return new Map(raw.map((row) => [row.id, { sale: sale.get(row.id)!, rent: rent.get(row.id)!, weight: row.weight / total }]))
}

export const COMMUNITY_PRICES: ReadonlyMap<number, CommunityPrice> = build()

/** The quarters a Calendar pick keeps: one year's, or all of them. */
export const quartersFor = (year: number | null) => QUARTERS.map((quarter, i) => ({ ...quarter, i })).filter((quarter) => year === null || quarter.year === year)

const periodSale = (quarters: { i: number }[]) =>
  quarters.reduce((acc, { i }) => acc + SALE[i] * SALES[i], 0) / quarters.reduce((acc, { i }) => acc + SALES[i], 0)
/** Dubai's rent per sq ft in a quarter: DM's quarterly series brought to the per-sq-ft scale. */
const quarterRent = (i: number) => (RENT_MEDIAN * RENT[i]) / RENT_MEAN
/** Rent per sq ft over the period: the mean of its quarters. */
const periodRent = (quarters: { i: number }[]) => quarters.reduce((acc, { i }) => acc + quarterRent(i), 0) / quarters.length

export type PriceAggregate = {
  communities: Community[]
  /** Median sale price per sq ft over the picked period. */
  sale: number
  /** Median rent per sq ft over the picked period, on the communities' scale. */
  rent: number
  /** The sale price and rent per sq ft by quarter over the period. */
  quarters: { label: string; sale: number; rent: number }[]
  /** The picked communities with the dearest sale prices and rents per sq ft over the period. */
  topSale: { community: Community; value: number }[]
  topRent: { community: Community; value: number }[]
}

const TOP = 5

export function priceAggregate(filters: GitexFilters): PriceAggregate {
  const communities = communitiesFor(filters).filter((community) => COMMUNITY_PRICES.has(community.id))
  const rows = communities.map((community) => COMMUNITY_PRICES.get(community.id)!)
  const weight = rows.reduce((acc, row) => acc + row.weight, 0)
  const sale = weight ? rows.reduce((acc, row) => acc + row.sale * row.weight, 0) / weight : 0
  const rent = weight ? rows.reduce((acc, row) => acc + row.rent * row.weight, 0) / weight : 0
  const quarters = quartersFor(filters.year)
  const top = (key: 'sale' | 'rent', period: number) =>
    communities
      .map((community) => ({ community, value: COMMUNITY_PRICES.get(community.id)![key] * period }))
      .sort((a, b) => b.value - a.value)
      .slice(0, TOP)
  return {
    communities,
    sale: periodSale(quarters) * sale,
    rent: periodRent(quarters) * rent,
    quarters: quarters.map(({ label, i }) => ({ label, sale: SALE[i] * sale, rent: quarterRent(i) * rent })),
    topSale: top('sale', periodSale(quarters)),
    topRent: top('rent', periodRent(quarters)),
  }
}

/** A community's sale price and rent per sq ft over the period, for its readouts and details. */
export function communityPrices(id: number, year: number | null) {
  const price = COMMUNITY_PRICES.get(id)
  if (!price) return null
  const quarters = quartersFor(year)
  return {
    sale: periodSale(quarters) * price.sale,
    latest: SALE[quarters.at(-1)!.i] * price.sale,
    latestLabel: quarters.at(-1)!.label,
    rent: periodRent(quarters) * price.rent,
    saleIndex: price.sale,
    rentIndex: price.rent,
    rank: SALE_RANK.indexOf(id) + 1,
    of: SALE_RANK.length,
  }
}

/** Priced communities, dearest first. */
const SALE_RANK = [...COMMUNITY_PRICES].sort((a, b) => b[1].sale - a[1].sale).map(([id]) => id)

/** A price's place on the map's ramp: its rank among every priced community, 0 the cheapest to 1 the dearest. */
function shade(key: 'sale' | 'rent') {
  const ranked = [...COMMUNITY_PRICES].sort((a, b) => a[1][key] - b[1][key]).map(([id]) => id)
  const place = new Map(ranked.map((id, index) => [id, index / Math.max(1, ranked.length - 1)]))
  return (id: number) => place.get(id) ?? 0
}

export const saleShadeOf = shade('sale')
export const rentShadeOf = shade('rent')

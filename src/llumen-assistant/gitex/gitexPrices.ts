/**
 * The GITEX story's housing costs: sale prices and rents per square foot by quarter from 2020 to 2026,
 * and how each community's compare with Dubai's. All of Dubai opens on DM's figures: a median sale price
 * of AED 1,382.31 per sq ft over the period, AED 1,680 in the latest quarter, and DM's quarterly rent
 * series. Only communities with homes to sell or let are priced, from how far they lie from Downtown and
 * the Marina, with a seeded spread so it holds from load to load.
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
/** The sale price's shape over the quarters: the 2020 dip, then a steady climb. */
const SALE_SHAPE = [
  1_080, 1_020, 990, 1_005, 1_030, 1_060, 1_095, 1_130, 1_170, 1_205, 1_240, 1_270, 1_300, 1_330, 1_355, 1_380, 1_410, 1_440,
  1_465, 1_490, 1_515, 1_540, 1_565, 1_590, 1_615, 1_640, 1_660, 1_680,
]
/** Sales by quarter, rising with the market; they weight the period's median. */
const SALES = QUARTERS.map((_, i) => 60 + 3 * i)
const SALE_MEDIAN = 1_382.31
const SALE_LATEST = 1_680

/** Dubai's sale price per sq ft by quarter: the shape, stretched about its last quarter to DM's period median. */
const SALE: number[] = (() => {
  const weight = SALES.reduce((acc, sales) => acc + sales, 0)
  const mean = SALE_SHAPE.reduce((acc, value, i) => acc + value * SALES[i], 0) / weight
  const stretch = (SALE_LATEST - SALE_MEDIAN) / (SALE_LATEST - mean)
  return SALE_SHAPE.map((value) => SALE_LATEST + stretch * (value - SALE_LATEST))
})()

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

function build(): Map<number, CommunityPrice> {
  const priced = COMMUNITIES.filter((community) => PRIME[community.id] || (COMMUNITY_STATS.get(community.id)?.totalUnits ?? 0) > 300)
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
  const saleMean = raw.reduce((acc, row) => acc + row.sale * row.weight, 0) / total
  const rentMean = raw.reduce((acc, row) => acc + row.rent * row.weight, 0) / total
  return new Map(raw.map((row) => [row.id, { sale: row.sale / saleMean, rent: row.rent / rentMean, weight: row.weight / total }]))
}

export const COMMUNITY_PRICES: ReadonlyMap<number, CommunityPrice> = build()

/** The quarters a Calendar pick keeps: one year's, or all of them. */
export const quartersFor = (year: number | null) => QUARTERS.map((quarter, i) => ({ ...quarter, i })).filter((quarter) => year === null || quarter.year === year)

const periodSale = (quarters: { i: number }[]) =>
  quarters.reduce((acc, { i }) => acc + SALE[i] * SALES[i], 0) / quarters.reduce((acc, { i }) => acc + SALES[i], 0)
const periodRent = (quarters: { i: number }[]) => quarters.reduce((acc, { i }) => acc + RENT[i], 0) / quarters.length

export type PriceAggregate = {
  communities: Community[]
  /** Median sale price per sq ft over the picked period. */
  sale: number
  /** The sale price and rent per sq ft by quarter over the period. */
  quarters: { label: string; sale: number; rent: number }[]
}

export function priceAggregate(filters: GitexFilters): PriceAggregate {
  const communities = communitiesFor(filters).filter((community) => COMMUNITY_PRICES.has(community.id))
  const rows = communities.map((community) => COMMUNITY_PRICES.get(community.id)!)
  const weight = rows.reduce((acc, row) => acc + row.weight, 0)
  const sale = weight ? rows.reduce((acc, row) => acc + row.sale * row.weight, 0) / weight : 0
  const rent = weight ? rows.reduce((acc, row) => acc + row.rent * row.weight, 0) / weight : 0
  const quarters = quartersFor(filters.year)
  return {
    communities,
    sale: periodSale(quarters) * sale,
    quarters: quarters.map(({ label, i }) => ({ label, sale: SALE[i] * sale, rent: RENT[i] * rent })),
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

/** A price's place on the map's ramp, 0–1 on a log scale over every priced community, so only the dearest few run hot. */
function shade(key: 'sale' | 'rent') {
  const logs = [...COMMUNITY_PRICES.values()].map((price) => Math.log(price[key]))
  const low = Math.min(...logs)
  const span = Math.max(...logs) - low || 1
  return (id: number) => {
    const price = COMMUNITY_PRICES.get(id)
    return price ? (Math.log(price[key]) - low) / span : 0
  }
}

export const saleShadeOf = shade('sale')
export const rentShadeOf = shade('rent')

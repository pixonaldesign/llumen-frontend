/**
 * The GITEX story's public assets: how many each community holds, their condition, their remaining
 * useful life and their age. Emirati and Non-Emirati districts share out DM's totals (its asset dashboard,
 * 2025), so the page opens on DM's own figures; Nadd Al Hamar keeps its published count. Each community is
 * seeded from its id, so its figures hold from load to load.
 */
import { COMMUNITIES, type Community, type CommunityType } from './gitexCommunities'
import type { CommunityCollection } from './gitexMapLayers'
import {
  ASSET_CATEGORIES,
  COMMUNITY_TYPES,
  MAINTENANCE_STATUSES,
  between,
  communitiesFor,
  seeded,
  shareOut,
  type AssetCategoryId,
  type GitexFilters,
  type MaintenanceId,
} from './gitexStats'

export const RUL_BANDS = [
  { id: 'overdue', label: 'Overdue' },
  { id: 'under1', label: 'Under 1 year' },
  { id: 'y1to5', label: '1-5 years' },
  { id: 'y5to10', label: '5-10 years' },
  { id: 'over10', label: 'Over 10 years' },
] as const

export const AGE_BANDS = [
  { id: 'a0', label: '00-05 years' },
  { id: 'a5', label: '05-10 years' },
  { id: 'a10', label: '10-20 years' },
  { id: 'a20', label: '20-30 years' },
  { id: 'a30', label: '30+ years' },
] as const

const AGE_SHARE = [0.07, 0.24, 0.43, 0.18, 0.08]

type AssetTotals = { total: number; inService: number; poor: number; rul: number[] }

/** DM's figures for all of Dubai's communities and for the Emirati ones; Non-Emirati is the difference. */
const DUBAI: AssetTotals = { total: 335_303, inService: 318_548, poor: 9_875, rul: [168_222, 6_505, 51_972, 31_653, 76_951] }
const EMIRATI: AssetTotals = { total: 164_792, inService: 158_500, poor: 3_170, rul: [76_117, 2_406, 26_713, 15_935, 43_621] }

const TOTALS: Record<CommunityType, AssetTotals> = {
  Emirati: EMIRATI,
  'Non-Emirati': {
    total: DUBAI.total - EMIRATI.total,
    inService: DUBAI.inService - EMIRATI.inService,
    poor: DUBAI.poor - EMIRATI.poor,
    rul: DUBAI.rul.map((value, index) => value - EMIRATI.rul[index]),
  },
}

/** DM's published figures for single communities. */
const PINNED: Record<number, { total: number; poor: number }> = {
  /* Nadd Al Hamar */
  416: { total: 2_902, poor: 545 },
}

/** How common each category is against the others. */
const CATEGORY_WEIGHT: Record<AssetCategoryId, number> = {
  drainage: 1.6,
  general: 1.1,
  heritage: 0.12,
  market: 0.25,
  nursery: 0.2,
  park: 0.9,
  publicHealth: 0.35,
  recreational: 0.6,
  roads: 1.9,
  sewerage: 1.5,
  sports: 0.4,
  streetLighting: 2.2,
  waste: 0.7,
}

export type CommunityAssets = {
  total: number
  inService: number
  poor: number
  /** Shares of the in-service assets in each maintenance status, in `MAINTENANCE_STATUSES` order. */
  status: number[]
  /** Shares of the assets in each category, in `ASSET_CATEGORIES` order. */
  category: number[]
  /** Assets in each remaining-useful-life band; they add up to `total`. */
  rul: number[]
  /** Shares of the assets in each age band. */
  age: number[]
}

const sum = (values: readonly number[]) => values.reduce((acc, value) => acc + value, 0)
const normalised = (values: number[]) => {
  const total = sum(values)
  return values.map((value) => value / total)
}

/**
 * Moves units between each band and the last within rows, so every column meets its target while each
 * row keeps its total.
 */
function settleColumns(rows: number[][], targets: readonly number[]) {
  const last = targets.length - 1
  for (let band = 0; band < last; band++) {
    let residual = targets[band] - sum(rows.map((row) => row[band]))
    const order = rows.map((_, index) => index).sort((a, b) => rows[b][last] + rows[b][band] - rows[a][last] - rows[a][band])
    for (const index of order) {
      if (!residual) break
      const row = rows[index]
      const move = residual > 0 ? Math.min(residual, row[last]) : -Math.min(-residual, row[band])
      row[band] += move
      row[last] -= move
      residual -= move
    }
  }
}

function build(): Map<number, CommunityAssets> {
  const assets = new Map<number, CommunityAssets>()
  for (const type of COMMUNITY_TYPES) {
    const group = COMMUNITIES.filter((community) => community.type === type)
    const totals = TOTALS[type]
    const random = group.map((community) => seeded(community.id * 7919 + 13))
    const pins = group.map((community) => PINNED[community.id])
    const pinnedTotal = sum(pins.map((pin) => pin?.total ?? 0))
    const shared = shareOut(
      totals.total - pinnedTotal,
      group.map((community, i) => (pins[i] ? 0 : community.areaKm2 ** 0.55 * between(random[i], 0.5, 1.5))),
    )
    const total = group.map((_, i) => pins[i]?.total ?? shared[i])
    const inService = shareOut(totals.inService, total.map((value, i) => value * between(random[i], 0.93, 0.99))).map(
      (value, i) => Math.min(value, total[i]),
    )
    const condition = group.map((_, i) => between(random[i], 0.15, 1.6) ** 2)
    const pinnedPoor = sum(pins.map((pin) => pin?.poor ?? 0))
    const poorShared = shareOut(
      totals.poor - pinnedPoor,
      inService.map((value, i) => (pins[i] ? 0 : value * condition[i])),
    )
    const poor = group.map((_, i) => Math.min(pins[i]?.poor ?? poorShared[i], inService[i]))

    /* Bands lean by community (worse-kept ones further overdue), then fit to the rows' and columns' totals. */
    const bandShare = totals.rul.map((value) => value / totals.total)
    let matrix = group.map((_, i) =>
      bandShare.map((share, band) => total[i] * share * between(random[i], 0.6, 1.4) * (band === 0 ? 0.8 + condition[i] * 0.3 : 1)),
    )
    for (let pass = 0; pass < 24; pass++) {
      matrix = matrix.map((row, i) => {
        const rowSum = sum(row)
        return row.map((value) => (rowSum ? (value * total[i]) / rowSum : 0))
      })
      const columns = totals.rul.map((_, band) => sum(matrix.map((row) => row[band])))
      matrix = matrix.map((row) => row.map((value, band) => (columns[band] ? (value * totals.rul[band]) / columns[band] : 0)))
    }
    const rul = matrix.map((row, i) => shareOut(total[i], row))
    settleColumns(rul, totals.rul)

    group.forEach((community, i) => {
      const rate = random[i]
      const poorShare = inService[i] ? poor[i] / inService[i] : 0
      const average = between(rate, 0.14, 0.28)
      const good = between(rate, 0.3, 0.45)
      assets.set(community.id, {
        total: total[i],
        inService: inService[i],
        poor: poor[i],
        status: MAINTENANCE_STATUSES.map(({ id }) =>
          id === 'poor' ? poorShare : id === 'average' ? average : id === 'good' ? good : Math.max(0, 1 - poorShare - average - good),
        ),
        category: normalised(ASSET_CATEGORIES.map(({ id }) => CATEGORY_WEIGHT[id] * between(rate, 0.5, 1.5))),
        rul: rul[i],
        age: normalised(AGE_SHARE.map((share) => share * between(rate, 0.6, 1.4))),
      })
    })
  }
  return assets
}

export const COMMUNITY_ASSETS: ReadonlyMap<number, CommunityAssets> = build()

/** The share of a community's assets in poor condition, 0–1, for the maintenance priority map. */
export const poorShareOf = (id: number) => {
  const assets = COMMUNITY_ASSETS.get(id)
  return assets?.total ? assets.poor / assets.total : 0
}

const indexesOf = <T extends string>(all: readonly { id: T }[], picked: readonly T[]) =>
  picked.length && picked.length < all.length ? all.flatMap((item, index) => (picked.includes(item.id) ? [index] : [])) : []

/** The Asset Category picks as category indexes; empty while every category counts. */
export const assetCategoryIndexes = (picked: readonly AssetCategoryId[]) => indexesOf(ASSET_CATEGORIES, picked)

/** The Maintenance Status picks as status indexes; empty while every asset counts, in service or not. */
export const maintenanceIndexes = (picked: readonly MaintenanceId[]) => indexesOf(MAINTENANCE_STATUSES, picked)

export type AssetAggregate = {
  communities: Community[]
  total: number
  inService: number
  poor: number
  rul: { id: string; label: string; value: number }[]
  age: { id: string; label: string; value: number }[]
}

/**
 * What the filters add up to. A Maintenance Status pick keeps only in-service assets in those statuses;
 * remaining life and age are spread evenly over the categories and statuses.
 */
export function assetAggregate(filters: GitexFilters): AssetAggregate {
  const communities = communitiesFor(filters)
  const categories = assetCategoryIndexes(filters.assetCategories)
  const statuses = maintenanceIndexes(filters.maintenance)
  const keepsPoor = !statuses.length || filters.maintenance.includes('poor')
  const acc = { total: 0, inService: 0, poor: 0, rul: RUL_BANDS.map(() => 0), age: AGE_BANDS.map(() => 0) }
  for (const community of communities) {
    const assets = COMMUNITY_ASSETS.get(community.id)
    if (!assets?.total) continue
    const categoryShare = categories.length ? sum(categories.map((index) => assets.category[index])) : 1
    const kept = statuses.length ? assets.inService * sum(statuses.map((index) => assets.status[index])) : assets.total
    const scale = (kept / assets.total) * categoryShare
    acc.total += kept * categoryShare
    acc.inService += (statuses.length ? kept : assets.inService) * categoryShare
    acc.poor += (keepsPoor ? assets.poor : 0) * categoryShare
    assets.rul.forEach((value, band) => (acc.rul[band] += value * scale))
    assets.age.forEach((share, band) => (acc.age[band] += kept * categoryShare * share))
  }
  return {
    communities,
    total: Math.round(acc.total),
    inService: Math.round(acc.inService),
    poor: Math.round(acc.poor),
    rul: RUL_BANDS.map((band, index) => ({ ...band, value: Math.round(acc.rul[index]) })),
    age: AGE_BANDS.map((band, index) => ({ ...band, value: Math.round(acc.age[index]) })),
  }
}

/** A community's own figures for its map popover's details. */
export function communityAssetFigures(id: number) {
  const assets = COMMUNITY_ASSETS.get(id)
  return assets ? { total: assets.total, poor: assets.poor, share: assets.total ? (assets.poor / assets.total) * 100 : 0 } : null
}

/* —— Pins —— */

/** One pin on the map stands for this many assets. */
const ASSETS_PER_PIN = 300

/**
 * Pin sizes by zoom: each tier shrinks the last by less than the zoom step doubles it, so a pin stays a
 * few pixels across over the city and grows a little nearer in. Half the head's width in metres, and the
 * zoom the tier takes over from.
 */
export const PIN_TIERS = [
  { half: 120, minzoom: 0 },
  { half: 75, minzoom: 11.5 },
  { half: 45, minzoom: 12.5 },
  { half: 28, minzoom: 13.5 },
  { half: 18, minzoom: 14.5 },
] as const

/** A pin part: its community, category, status (-1 out of service), age band, tier and extrusion. */
export type PinProps = { c: number; k: number; s: number; a: number; t: number; base: number; top: number }

const METRES_PER_DEGREE = 111_320

function inside(ring: GeoJSON.Position[], x: number, y: number) {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

const pick = (shares: readonly number[], roll: number) => {
  let at = 0
  for (let index = 0; index < shares.length; index++) {
    at += shares[index]
    if (roll < at) return index
  }
  return shares.length - 1
}

function square(lng: number, lat: number, half: number): GeoJSON.Polygon {
  const dLat = half / METRES_PER_DEGREE
  const dLng = half / (METRES_PER_DEGREE * Math.cos((lat * Math.PI) / 180))
  return {
    type: 'Polygon',
    coordinates: [
      [
        [lng - dLng, lat - dLat],
        [lng + dLng, lat - dLat],
        [lng + dLng, lat + dLat],
        [lng - dLng, lat + dLat],
        [lng - dLng, lat - dLat],
      ],
    ],
  }
}

let pinCache: { from: CommunityCollection; pins: GeoJSON.FeatureCollection<GeoJSON.Polygon, PinProps> } | null = null

/**
 * Each community's sample of assets as 3D pins: a thin stem and a square head, drawn once per size tier.
 * Built once from the outlines; the filters only change which pins the layers keep.
 */
export function assetPins(collection: CommunityCollection) {
  if (pinCache?.from === collection) return pinCache.pins
  const features: GeoJSON.Feature<GeoJSON.Polygon, PinProps>[] = []
  for (const feature of collection.features) {
    const id = feature.properties.id
    const assets = COMMUNITY_ASSETS.get(id)
    const ring = feature.geometry.coordinates[0]
    if (!assets?.total || !ring?.length) continue
    const random = seeded(id * 104_729 + 7)
    const xs = ring.map((point) => point[0])
    const ys = ring.map((point) => point[1])
    const [west, east, south, north] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const count = Math.max(1, Math.round(assets.total / ASSETS_PER_PIN))
    const serviceRate = assets.inService / assets.total
    for (let n = 0; n < count; n++) {
      let lng = 0
      let lat = 0
      for (let tries = 0; tries < 40; tries++) {
        lng = between(random, west, east)
        lat = between(random, south, north)
        if (inside(ring, lng, lat)) break
      }
      const props = {
        c: id,
        k: pick(assets.category, random()),
        s: random() < serviceRate ? pick(assets.status, random()) : -1,
        a: pick(assets.age, random()),
      }
      PIN_TIERS.forEach(({ half }, t) => {
        const stemTop = half * 1.8
        features.push(
          { type: 'Feature', properties: { ...props, t, base: 0, top: stemTop }, geometry: square(lng, lat, half * 0.28) },
          { type: 'Feature', properties: { ...props, t, base: stemTop, top: stemTop + half * 2 }, geometry: square(lng, lat, half) },
        )
      })
    }
  }
  const pins: GeoJSON.FeatureCollection<GeoJSON.Polygon, PinProps> = { type: 'FeatureCollection', features }
  pinCache = { from: collection, pins }
  return pins
}

/**
 * The GITEX story: Dubai Municipality's community profile over its own basemap. Every page reads the
 * same filters (community type, building status, land category and location), so its cards, its map
 * and its Map Data legends all answer the picks together, across DM's eight slides.
 */
import { toned } from '../municipality/dmShared'
import { PALETTE, type EstateCard, type MapDataLayer } from '../realEstate/estateTypes'
import {
  AGE_BANDS,
  assetAggregate,
  assetCategoryIndexes,
  communityAssetFigures,
  maintenanceIndexes,
  poorShareOf,
  type AssetAggregate,
} from './gitexAssets'
import {
  DISTANCE_BANDS,
  accessAggregate,
  accessScoreOf,
  communityAccessFigures,
  type AccessAggregate,
} from './gitexAccess'
import { COMMUNITY_FACILITIES, STANDARDS, facilityAggregate, fulfilmentOf, type FacilityAggregate } from './gitexFacilities'
import {
  CATEGORIES,
  CHANNELS,
  COMPLAINT_YEARS,
  DEPARTMENTS,
  INQUIRY_TYPES,
  RECURRING,
  SLA_STATUSES,
  STATUSES,
  VOC_CHANNELS,
  complaintAggregate,
  type ComplaintAggregate,
} from './gitexComplaints'
import { COMMUNITIES, type Community } from './gitexCommunities'
import { COMMUNITY_LIVEABILITY, LIVEABILITY_DIMENSIONS, liveabilityOf } from './gitexLiveability'
import { communityPrices, priceAggregate, rentShadeOf, saleShadeOf, type PriceAggregate } from './gitexPrices'
import type { GitexCamera } from './GitexMap'
import {
  ACCESS_RAMP,
  AGE_COLORS,
  AUTHORITY_COLORS,
  BUILDOUT_RAMP,
  DENSITY_RAMP,
  GLANCE_RAMP,
  LAND_USE_COLORS,
  PRIORITY_RAMP,
  PURCHASE_RAMP,
  RENTAL_RAMP,
  SERVICE_COLORS,
  type GitexScene,
} from './gitexMapLayers'
import {
  ASSET_CATEGORIES,
  AUTHORITIES,
  BUILDING_STATUSES,
  COMMUNITY_BY_ID,
  DEFAULT_FILTERS,
  LAND_CATEGORIES,
  MAINTENANCE_STATUSES,
  aggregate,
  authorityOfCommunity,
  builtOutOf,
  communitiesFor,
  communityFigures,
  densityOf,
  landUsesFor,
  type BuildingStatus,
  type GitexAggregate,
  type GitexFilters,
} from './gitexStats'

import { GITEX_STORY_ID, GITEX_STORY_TITLE } from './gitexStoryId'

export { GITEX_STORY_ID }

/** The filters a page shows, in the header's order. */
export type GitexPickerId = 'types' | 'statuses' | 'categories' | 'location' | 'assetCategories' | 'maintenance' | 'year'

export type GitexPageView = {
  cards: EstateCard[]
  scene: GitexScene
  layers: MapDataLayer[]
  /** The picked community's bounds, which the map frames instead of the page's camera. */
  fit: [number, number, number, number] | null
  /** Cards that show their communities on the map when clicked: card id to community ids. */
  focus?: Record<string, number[]>
}

export type GitexPage = {
  id: string
  title: string
  finding: string
  camera: GitexCamera
  pickers: GitexPickerId[]
  /** Map Data groups that open switched off. */
  hidden?: string[]
  /** Opens in the Grid layout with its cards over the whole map, and no map cell or Map Data. */
  board?: boolean
  /** The Calendar's years; the price series' when unset. */
  years?: readonly number[]
  view: (filters: GitexFilters) => GitexPageView
}

export const LAYER_GROUP = {
  landUse: 'landuse',
  density: 'density',
  buildout: 'buildout',
  projects: 'projects',
  priority: 'priority',
  assets: 'assets',
  coverage: 'coverage',
  facilities: 'facilities',
  access: 'access',
  services: 'services',
  purchase: 'purchase',
  rental: 'rental',
  complaints: 'complaints',
  glance: 'glance',
} as const

const fmt = (value: number) => Math.round(value).toLocaleString('en-US')
const pct = (part: number, whole: number, digits = 1) => (whole ? ((part / whole) * 100).toFixed(digits) : '0')
const approx = (value: number) => (value >= 1000 ? fmt(Math.round(value / 1000) * 1000) : fmt(value))
const millions = (value: number) => `${(Math.floor(value / 10_000) / 100).toFixed(2)} million`
const communitiesNote = (count: number) => (count === 1 ? '1 community' : `${fmt(count)} communities`)
const or = (words: string[]) => (words.length > 1 ? `${words.slice(0, -1).join(', ')} or ${words.at(-1)}` : (words[0] ?? ''))
/** Building statuses as the summaries name them. */
const STATUS_WORDS: Record<BuildingStatus, string> = {
  demolished: 'demolished',
  existing: 'existing',
  notBuilt: 'not yet built',
  underConstruction: 'under-construction',
  unknown: 'unclassified',
}

/** Whose communities the cards speak for: the picked one, one type, or Dubai's. */
function subject(filters: GitexFilters) {
  if (filters.community !== null) return COMMUNITY_BY_ID.get(filters.community)?.name ?? 'This community'
  if (filters.types.length === 1) return `${filters.types[0]} communities`
  return "Dubai's communities"
}

/** Each community's place among the drawn ones, 0 (lowest) to 1, so the ramp spreads over them evenly. */
function ranks(ids: number[], value: (id: number) => number): Record<number, number> {
  if (ids.length === 1) return { [ids[0]]: 0.75 }
  const sorted = [...ids].sort((a, b) => value(a) - value(b))
  return Object.fromEntries(sorted.map((id, index) => [id, index / (sorted.length - 1)]))
}

const note = (id: string, title: string, text: string): EstateCard => ({ id, kind: 'note', title, text })

/* —— Urban Development —— */

const URBAN_CAMERA: GitexCamera = { center: [55.352, 25.195], zoom: 10.7, pitch: 50, bearing: -28 }

function urbanCards(filters: GitexFilters, totals: GitexAggregate): EstateCard[] {
  const who = subject(filters)
  const residential = totals.units.filter((unit) => !['shops', 'offices'].includes(unit.id))
  const residentialUnits = residential.reduce((sum, unit) => sum + unit.value, 0)
  const villas = totals.units.find((unit) => unit.id === 'villa')?.value ?? 0
  const nationals = totals.local + totals.foreign
  const statusLabel = or(BUILDING_STATUSES.filter((status) => filters.statuses.includes(status.id)).map((status) => STATUS_WORDS[status.id]))
  const categoryLabel = or(LAND_CATEGORIES.filter((category) => filters.categories.includes(category.id)).map((category) => category.label.toLowerCase()))
  const where = `${statusLabel ? ` in ${statusLabel} buildings` : ''}${categoryLabel ? ` on ${categoryLabel} land` : ''}`
  const summary: EstateCard = {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: totals.population
      ? [
          `${who} ${filters.community === null ? 'accommodate' : 'accommodates'} `,
          { em: [totals.population >= 1_000_000 ? `over ${millions(totals.population)} residents` : `${fmt(totals.population)} residents`] },
          ' across ',
          { em: [`${fmt(residentialUnits)} residential units`] },
          `${where}, with Emirati nationals representing `,
          { em: [`${pct(totals.local, nationals)}%`] },
          ' of the population.',
          ...(villas && residentialUnits
            ? [' Villas account for ', { em: [`${pct(villas, residentialUnits)}%`] }, ' of the residential stock.']
            : []),
        ]
      : [
          `No residents live in ${statusLabel || 'these'} buildings${categoryLabel ? ` on ${categoryLabel} land` : ''}; ${who} hold `,
          { em: [`${fmt(totals.totalUnits)} units`] },
          ' in them.',
        ],
  }
  const density = totals.areaKm2 ? totals.population / totals.areaKm2 : 0
  return toned([
    summary,
    { id: 'population', kind: 'cell', title: 'Population', value: fmt(totals.population), note: communitiesNote(totals.communities.length) },
    { id: 'units', kind: 'cell', title: 'Total Units', value: fmt(totals.totalUnits), note: `${fmt(residentialUnits)} residential` },
    { id: 'density', kind: 'cell', title: 'Population Density', value: fmt(density), note: `per km², over ${fmt(totals.areaKm2)} km²` },
    nationals
      ? {
          id: 'nationality',
          kind: 'donut',
          title: 'Population by Nationality',
          total: fmt(nationals),
          totalLabel: 'Total',
          slices: [
            { name: `Local · ${fmt(totals.local)}`, value: totals.local },
            { name: `Foreign · ${fmt(totals.foreign)}`, value: totals.foreign },
          ],
        }
      : note('nationality', 'Population by Nationality', 'No residents in the picked buildings.'),
    totals.population
      ? {
          id: 'gender',
          kind: 'donut',
          title: 'Population by Gender',
          total: fmt(totals.population),
          totalLabel: 'Total',
          slices: [
            { name: `Male · ${fmt(totals.male)}`, value: totals.male },
            { name: `Female · ${fmt(totals.female)}`, value: totals.female },
          ],
        }
      : note('gender', 'Population by Gender', 'No residents in the picked buildings.'),
    totals.labor
      ? {
          id: 'labor',
          kind: 'split',
          title: 'Labor Population by Gender',
          total: fmt(totals.labor),
          unit: 'workers',
          parts: [
            { name: 'Male', value: totals.laborMale, display: fmt(totals.laborMale) },
            { name: 'Female', value: totals.laborFemale, display: fmt(totals.laborFemale) },
          ],
        }
      : note('labor', 'Labor Population by Gender', 'No labor population in the picked buildings.'),
    totals.totalUnits
      ? {
          id: 'unit-types',
          kind: 'hbars',
          title: 'Building Units by Type',
          height: 2,
          bars: [...totals.units].sort((a, b) => b.value - a.value).map((unit) => ({ label: unit.label, value: unit.value, display: fmt(unit.value) })),
        }
      : note('unit-types', 'Building Units by Type', 'No units in the picked buildings.'),
  ])
}

function urbanView(filters: GitexFilters): GitexPageView {
  const totals = aggregate(filters)
  const ids = totals.communities.map((community) => community.id)
  const uses = landUsesFor(filters.categories)
  return {
    cards: urbanCards(filters, totals),
    scene: {
      id: 'urban',
      communities: ids,
      values: ranks(ids, densityOf),
      readouts: Object.fromEntries(ids.map((id) => [id, `${fmt(densityOf(id))} per km²`])),
      ramp: DENSITY_RAMP,
      metric: { group: LAYER_GROUP.density, title: 'Population & Density' },
      landUse: { group: LAYER_GROUP.landUse, categories: filters.categories, statuses: filters.statuses, uses: uses.map((use) => use.id) },
    },
    layers: [
      landUseLayer(totals),
      { group: LAYER_GROUP.density, title: 'Population & Density', mark: 'area', color: { ramp: DENSITY_RAMP, low: 'Low', high: 'High' } },
    ],
    fit: fitFor(filters),
  }
}

function landUseLayer(totals: GitexAggregate): MapDataLayer {
  return {
    group: LAYER_GROUP.landUse,
    title: 'Actual Land Use & Composition',
    mark: 'area',
    color: {
      items: totals.landUse.map((use) => ({
        label: use.label,
        color: LAND_USE_COLORS[use.id],
        count: use.value ? fmt(use.value) : undefined,
      })),
    },
  }
}

/* —— Development Pipeline —— */

const PIPELINE_CAMERA: GitexCamera = { center: [55.395, 25.165], zoom: 10.9, pitch: 46, bearing: -22 }
const TOP_BUILT = 7

function pipelineCards(filters: GitexFilters, totals: GitexAggregate): EstateCard[] {
  const who = subject(filters)
  const { underConstruction, notStarted } = totals.pipeline
  const top = totals.builtShare.slice(0, TOP_BUILT)
  const leaders = top.slice(0, 3).map((item) => item.community.name)
  const parcels = totals.parcels.built + totals.parcels.underConstruction + totals.parcels.vacant
  const summary: EstateCard = {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: [
      `${who} ${filters.community === null ? 'have' : 'has'} approximately `,
      { em: [`${approx(underConstruction)} residential units under construction`] },
      ' and a further ',
      { em: [`${approx(notStarted)} planned`] },
      '.',
      ...(filters.community === null && leaders.length > 1
        ? [` ${leaders.slice(0, -1).join(', ')} and ${leaders.at(-1)} lead on build-out.`]
        : [` ${pct(totals.parcels.built, parcels)}% of its parcels are built.`]),
      ' With around ',
      { em: [`${approx(underConstruction + notStarted)} additional units`] },
      ' in the pipeline, public facilities must keep pace with housing delivery.',
    ],
  }
  return toned([
    summary,
    { id: 'under-construction', kind: 'cell', title: 'Under Construction', value: fmt(underConstruction), note: 'residential units' },
    { id: 'not-started', kind: 'cell', title: 'Not Started', value: fmt(notStarted), note: 'residential units planned' },
    { id: 'built', kind: 'cell', title: 'Built Parcels', value: `${pct(totals.parcels.built, parcels)}%`, note: `${fmt(totals.parcels.built)} of ${fmt(parcels)}` },
    underConstruction + notStarted
      ? {
          id: 'supply',
          kind: 'vbars',
          title: 'Residential Supply Pipeline',
          kpi: { value: fmt(underConstruction + notStarted), unit: 'units in the pipeline' },
          bars: [
            { label: 'Under Construction', value: underConstruction, display: fmt(underConstruction) },
            { label: 'Not Started', value: notStarted, display: fmt(notStarted) },
          ],
        }
      : note('supply', 'Residential Supply Pipeline', 'No residential units in the pipeline.'),
    top.length
      ? {
          id: 'built-share',
          kind: 'hbars',
          title: 'Community by Built Parcels %',
          height: 2,
          bars: top.map((item) => ({ label: item.community.name, value: item.pct * 100, display: (item.pct * 100).toFixed(2) })),
        }
      : note('built-share', 'Community by Built Parcels %', 'No communities in the picked filters.'),
  ])
}

function pipelineView(filters: GitexFilters): GitexPageView {
  const scoped: GitexFilters = { ...filters, statuses: [], categories: [] }
  const totals = aggregate(scoped)
  const ids = totals.communities.map((community) => community.id)
  return {
    cards: pipelineCards(scoped, totals),
    scene: {
      id: 'pipeline',
      communities: ids,
      values: ranks(ids, builtOutOf),
      readouts: Object.fromEntries(ids.map((id) => [id, `${(builtOutOf(id) * 100).toFixed(1)}% built`])),
      ramp: BUILDOUT_RAMP,
      metric: { group: LAYER_GROUP.buildout, title: 'Community Build-out Rate' },
      projects: {
        group: LAYER_GROUP.projects,
        title: 'Development Projects',
        by: Object.fromEntries(ids.map((id) => [id, authorityOfCommunity(id)])),
      },
    },
    layers: [
      { group: LAYER_GROUP.buildout, title: 'Community Build-out Rate', mark: 'area', color: { ramp: BUILDOUT_RAMP, low: 'Low', high: 'High' } },
      {
        group: LAYER_GROUP.projects,
        title: 'Development Projects',
        mark: 'area',
        color: {
          items: totals.projects.map((authority) => ({
            label: authority.label,
            color: AUTHORITY_COLORS[authority.id],
            count: fmt(authority.value),
          })),
        },
      },
    ],
    fit: fitFor(filters),
  }
}

/* —— Asset Age & Maintenance —— */

const ASSETS_CAMERA: GitexCamera = { center: [55.36, 25.19], zoom: 10.8, pitch: 52, bearing: -24 }
const RUL_COLORS = ['#ffffff', PALETTE.teal[4], PALETTE.teal[3], PALETTE.teal[2], PALETTE.teal[0]]
const POOR_BADGE = '#E8547A'

/** A share as a percentage, without a trailing `.0`. */
const share = (part: number, whole: number) => (whole ? `${Number(((part / whole) * 100).toFixed(1))}%` : '0%')

function assetCards(filters: GitexFilters, totals: AssetAggregate): EstateCard[] {
  const who = subject(filters)
  const [overdue, under1, y1to5] = totals.rul.map((band) => band.value)
  const categories = ASSET_CATEGORIES.filter((category) => filters.assetCategories.includes(category.id))
  const kind = categories.length === 1 ? `${categories[0].label.toLowerCase()} ` : ''
  const fromCategories = categories.length > 1 ? ` in ${categories.length} asset categories` : ''
  const condition = or(
    MAINTENANCE_STATUSES.filter((status) => filters.maintenance.includes(status.id)).map((status) => status.label.split(' ')[0].toLowerCase()),
  )
  const assets = `${kind}assets${fromCategories}${condition ? ` in ${condition} condition` : ''}`
  const summary: EstateCard = {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: totals.total
      ? [
          filters.community === null ? `Across ${who}, ` : `In ${who}, `,
          { em: [`${pct(overdue, totals.total)}%`] },
          ` of assessed ${assets} have exceeded their expected useful life, with a further `,
          { em: [`${pct(under1 + y1to5, totals.total)}%`] },
          ' expected to reach it within five years, highlighting the need to prioritize asset rehabilitation and renewal.',
        ]
      : [`No public assets in ${who} match the picked categories and statuses.`],
  }
  return toned([
    summary,
    {
      id: 'poor',
      kind: 'cell',
      span: 'block',
      title: 'Percentage Of Assets In Poor Condition',
      value: share(totals.poor, totals.inService),
      badge: { label: 'Of All Assets In Service', color: POOR_BADGE },
      note: `${fmt(totals.poor)} Assets in poor condition`,
    },
    { id: 'assets', kind: 'cell', title: 'Total Assets', value: fmt(totals.total), note: communitiesNote(totals.communities.length) },
    totals.total
      ? {
          id: 'rul',
          kind: 'donut',
          title: 'Remaining Useful Life',
          height: 2,
          total: fmt(totals.total),
          totalLabel: 'Total',
          digits: 2,
          stacked: true,
          slices: totals.rul.map((band, index) => ({ name: band.label, value: band.value, color: RUL_COLORS[index] })),
        }
      : note('rul', 'Remaining Useful Life', 'No assets in the picked categories and statuses.'),
  ])
}

function assetView(filters: GitexFilters): GitexPageView {
  const scoped: GitexFilters = { ...filters, statuses: [], categories: [] }
  const totals = assetAggregate(scoped)
  const ids = totals.communities.map((community) => community.id)
  return {
    cards: assetCards(scoped, totals),
    scene: {
      id: 'assets',
      communities: ids,
      values: ranks(ids, poorShareOf),
      readouts: Object.fromEntries(ids.map((id) => [id, `${(poorShareOf(id) * 100).toFixed(1)}% poor assets`])),
      ramp: PRIORITY_RAMP,
      metric: { group: LAYER_GROUP.priority, title: 'Maintenance Priority Map' },
      assets: {
        group: LAYER_GROUP.assets,
        categories: assetCategoryIndexes(filters.assetCategories),
        statuses: maintenanceIndexes(filters.maintenance),
      },
    },
    layers: [
      { group: LAYER_GROUP.priority, title: 'Maintenance Priority Map', mark: 'area', color: { ramp: PRIORITY_RAMP, low: 'Low', high: 'High' } },
      {
        group: LAYER_GROUP.assets,
        title: 'Public Assets By Age',
        mark: 'point',
        color: {
          items: totals.age.map((band, index) => ({ label: AGE_BANDS[index].label, color: AGE_COLORS[index], count: fmt(band.value) })),
        },
      },
    ],
    fit: fitFor(filters),
  }
}

/* —— Public Facilities & Green Spaces —— */

const FACILITIES_CAMERA: GitexCamera = { center: [55.4, 25.2], zoom: 10.9, pitch: 48, bearing: -20 }
const FULFILMENT_BARS = 'linear-gradient(90deg, #FFF4DA, #FFC768)'
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

/** A fulfilment figure without a trailing `.0`. */
const fulfilment = (value: number) => `${Number(value.toFixed(1))}`
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0])

function facilityCards(filters: GitexFilters, totals: FacilityAggregate): EstateCard[] {
  const average = totals.average.toFixed(1)
  const full = totals.ranked.filter((row) => row.fulfilment >= 100)
  const best = totals.ranked[0]
  const lead =
    full.length > 1
      ? [
          ', while ',
          { em: [`${WORDS[full.length] ?? fmt(full.length)} communities`] },
          `, including ${list(full.slice(0, 3).map((row) => row.community.name))}, achieve `,
          { em: ['100% fulfilment'] },
          '.',
        ]
      : best
        ? [`, with ${best.community.name} the best served at `, { em: [`${fulfilment(best.fulfilment)}%`] }, '.']
        : ['.']
  const summary: EstateCard = {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts:
      filters.community !== null && best
        ? [
            `${best.community.name} meets `,
            { em: [`${fulfilment(best.fulfilment)}%`] },
            ' of its planning standards for public facilities, ',
            best.fulfilment >= 100
              ? 'with every standard facility in place.'
              : 'showing where public facility investment would close its service gaps.',
          ]
        : [
            `Average facility fulfilment against planning standards across ${subject(filters)} stands at `,
            { em: [`${average}%`] },
            ...lead,
            ' This disparity highlights where public facility investments should be prioritized to address service gaps across underserved communities.',
          ],
  }
  const types = [...totals.types].sort((a, b) => b.value - a.value)
  return toned([
    summary,
    totals.ranked.length
      ? {
          id: 'top-served',
          kind: 'hbars',
          title: 'Top Communities by Service Fulfilment (%)',
          height: 2,
          stacked: true,
          scroll: true,
          bars: totals.ranked.map((row) => ({
            label: row.community.name,
            value: row.fulfilment,
            display: fulfilment(row.fulfilment),
            color: FULFILMENT_BARS,
          })),
        }
      : note('top-served', 'Top Communities by Service Fulfilment (%)', 'No communities in the picked filters.'),
    {
      id: 'average',
      kind: 'cell',
      title: 'Average Facility Fulfilment against Planning Standards (%)',
      value: `${average}%`,
      note: communitiesNote(totals.communities.length),
    },
    {
      id: 'below',
      kind: 'cell',
      title: 'Communities Below Average Facility Fulfilment',
      value: fmt(totals.belowAverage),
      note: `of ${communitiesNote(totals.communities.length)}`,
    },
    { id: 'full', kind: 'cell', title: 'Fully Served Communities', value: fmt(full.length), note: '100% fulfilment' },
    types.some((type) => type.value)
      ? {
          id: 'facility-types',
          kind: 'hbars',
          title: 'Top Facility Types by Number in Place',
          height: 2,
          stacked: true,
          bars: types.map((type) => ({ label: type.label, value: type.value, display: fmt(type.value) })),
        }
      : note('facility-types', 'Top Facility Types by Number in Place', 'No facilities in the picked communities.'),
  ])
}

function facilityView(filters: GitexFilters): GitexPageView {
  const scoped: GitexFilters = { ...filters, statuses: [], categories: [] }
  const totals = facilityAggregate(scoped)
  const ids = totals.communities.map((community) => community.id)
  const idsWhere = (keep: (fulfilment: number) => boolean) =>
    totals.ranked.filter((row) => keep(row.fulfilment)).map((row) => row.community.id)
  return {
    cards: facilityCards(scoped, totals),
    focus: {
      below: idsWhere((value) => value < totals.average),
      full: idsWhere((value) => value >= 100),
    },
    scene: {
      id: 'facilities',
      communities: ids,
      values: ranks(ids, fulfilmentOf),
      readouts: Object.fromEntries(ids.map((id) => [id, `${fulfilment(fulfilmentOf(id))}% fulfilment`])),
      ramp: DENSITY_RAMP,
      metric: { group: LAYER_GROUP.coverage, title: 'Service coverage and underserved areas' },
      facilities: { group: LAYER_GROUP.facilities },
    },
    layers: [
      {
        group: LAYER_GROUP.coverage,
        title: 'Service coverage and underserved areas',
        mark: 'area',
        color: { ramp: DENSITY_RAMP, low: 'Low', high: 'High' },
      },
      {
        group: LAYER_GROUP.facilities,
        title: 'Public Facilities By Category',
        mark: 'area',
        color: { items: totals.categories.map((category) => ({ label: category.label, color: category.color, count: fmt(category.value) })) },
      },
    ],
    fit: fitFor(filters),
  }
}

/* —— Accessibility —— */

const ACCESS_CAMERA: GitexCamera = { center: [55.33, 25.225], zoom: 11.1, pitch: 54, bearing: -22 }
const ACCESS_BARS = `linear-gradient(90deg, ${PALETTE.blue[0]}, ${PALETTE.blue[5]})`
/** Nearest band first: walkable reach in the strong blue, then the lighter blue, and what's beyond in grey. */
const BAND_COLORS = [PALETTE.blue[1], PALETTE.blue[4], '#3A4352']

function accessCards(filters: GitexFilters, totals: AccessAggregate): EstateCard[] {
  const essentials = totals.allEssentials.toFixed(1)
  const minutes = totals.destinations.map((destination) => Math.round(destination.minutes))
  const walk = `${Math.min(...minutes)} to ${Math.max(...minutes)} minutes`
  const leaders = totals.ranked.slice(0, 3)
  const summary: EstateCard = {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts:
      filters.community !== null && leaders[0]
        ? [
            `${leaders[0].community.name} scores `,
            { em: [leaders[0].score.toFixed(1)] },
            ' for accessibility; ',
            { em: [`${essentials}%`] },
            ' of its homes can reach all essential services within 800 meters, with average walking times of ',
            { em: [walk] },
            '.',
          ]
        : [
            `Among ${subject(filters)}, ${list(leaders.map((row) => row.community.name))} rank highest in accessibility, with scores of `,
            { em: [list(leaders.map((row) => row.score.toFixed(1)))] },
            leaders.length > 1 ? ', respectively.' : '.',
            ' However, access to all essential services within 800 meters stands at only ',
            { em: [`${essentials}%`] },
            ', with average walking times ranging from ',
            { em: [walk] },
            ', highlighting the need for better pedestrian connectivity and service distribution across underserved communities.',
          ],
  }
  return toned([
    summary,
    {
      id: 'distance-bands',
      kind: 'stacked',
      title: 'Accessibility by destination and distance band',
      height: 2,
      horizontal: true,
      legend: [...DISTANCE_BANDS].reverse(),
      colors: BAND_COLORS,
      groups: totals.destinations.map((destination) => ({ label: destination.label, values: [...destination.bands].reverse() })),
    },
    totals.ranked.length
      ? {
          id: 'best-served',
          kind: 'hbars',
          title: 'Best-served communities',
          height: 2,
          stacked: true,
          scroll: true,
          bars: totals.ranked.map((row) => ({ label: row.community.name, value: row.score, display: row.score.toFixed(1), color: ACCESS_BARS })),
        }
      : note('best-served', 'Best-served communities', 'No communities in the picked filters.'),
    {
      id: 'all-essentials',
      kind: 'cell',
      span: 'block',
      title: 'All Essentials Within 800 m',
      value: `${essentials}%`,
      note: `${essentials}% of homes can walk to a school, clinic, park and bus stop within 800 m`,
    },
  ])
}

function accessView(filters: GitexFilters): GitexPageView {
  const scoped: GitexFilters = { ...filters, statuses: [], categories: [] }
  const totals = accessAggregate(scoped)
  const ids = totals.communities.map((community) => community.id)
  return {
    cards: accessCards(scoped, totals),
    scene: {
      id: 'access',
      communities: ids,
      values: ranks(ids, accessScoreOf),
      readouts: Object.fromEntries(ids.map((id) => [id, `${accessScoreOf(id).toFixed(1)} accessibility score`])),
      ramp: ACCESS_RAMP,
      metric: { group: LAYER_GROUP.access, title: 'Community Center Facility Coverage' },
      services: { group: LAYER_GROUP.services },
    },
    layers: [
      {
        group: LAYER_GROUP.access,
        title: 'Community Center Facility Coverage',
        mark: 'area',
        color: { ramp: ACCESS_RAMP, low: 'Low', high: 'High' },
      },
      {
        group: LAYER_GROUP.services,
        title: 'Essential Services Map',
        mark: 'diamond',
        color: { items: totals.services.map((service, index) => ({ label: service.label, color: SERVICE_COLORS[index], count: fmt(service.value) })) },
      },
    ],
    fit: fitFor(filters),
  }
}

/* —— Affordability —— */

const AFFORD_CAMERA: GitexCamera = { center: [55.26, 25.16], zoom: 10.8, pitch: 52, bearing: -30 }
/** DM's quarter bars run dark blue to light; its top-five rent bars lighten with the rent. */
const QUARTER_BARS = [PALETTE.blue[0], PALETTE.blue[2], PALETTE.blue[3], PALETTE.blue[4]]
/** Rent's quarters in yellow, deep to light like the sale quarters' blues. */
const RENT_QUARTER_BARS = ['#F2B705', '#FFC933', '#FFD966', '#FFE899']
const RENT_BARS = [PALETTE.blue[4], PALETTE.blue[3], PALETTE.blue[2], PALETTE.blue[1], PALETTE.blue[0]]
const SALE_BARS = 'linear-gradient(180deg, #F4FFE6, #6DBE2D)'
const aed = (value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function affordCards(filters: GitexFilters, totals: PriceAggregate): EstateCard[] {
  const { quarters } = totals
  if (!quarters.length || !totals.communities.length) {
    return toned([note('summary', 'Executive summary', 'No priced communities in the picked filters.')])
  }
  const latest = quarters.at(-1)!
  const period = filters.year === null ? `${quarters[0].label} to ${latest.label}` : String(filters.year)
  const year = filters.year ?? latest.label.slice(-4)
  const bars = quarters.filter((quarter) => quarter.label.endsWith(String(year)))
  return toned([
    {
      id: 'summary',
      kind: 'summary',
      title: 'Executive summary',
      parts: [
        'Beyond access to services, housing costs also shape livability. ',
        filters.community !== null ? `In ${subject(filters)}, the` : `Across ${subject(filters)}, the`,
        ' median property sale price stands at ',
        { em: [`AED ${aed(totals.sale)}`] },
        ' and the median rent at ',
        { em: [`AED ${aed(totals.rent)}`] },
        ' per square foot, with quarterly rents ranging between ',
        { em: [`AED ${fmt(Math.min(...bars.map((quarter) => quarter.rent)))}`] },
        ' and ',
        { em: [`AED ${fmt(Math.max(...bars.map((quarter) => quarter.rent)))}`] },
        ` in ${year}.`,
        ' Variations in housing costs across communities help identify where more affordable housing options may be needed.',
      ],
    },
    {
      id: 'median-sale',
      kind: 'cell',
      span: 'full',
      title: 'Median Sale Price per SqFt (AED)',
      value: `${aed(totals.sale)} AED`,
      note: `${subject(filters)}, ${period}`,
    },
    {
      id: 'quarterly-sale',
      kind: 'vbars',
      title: 'Quarterly Median Sale Price per Sqft (AED)',
      height: 2,
      axis: true,
      bars: bars.map((quarter, index) => ({
        label: quarter.label,
        value: quarter.sale,
        display: `AED ${fmt(quarter.sale)}`,
        color: QUARTER_BARS[index],
      })),
    },
    {
      id: 'median-rent',
      kind: 'cell',
      span: 'full',
      title: 'Median Rent Price per SqFt (AED)',
      value: `${aed(totals.rent)} AED`,
      note: `${subject(filters)}, ${period}`,
    },
    {
      id: 'quarterly-rent',
      kind: 'vbars',
      title: 'Quarterly Median Rent per Sqft (AED)',
      height: 2,
      axis: true,
      bars: bars.map((quarter, index) => ({
        label: quarter.label,
        value: quarter.rent,
        display: `AED ${fmt(quarter.rent)}`,
        color: RENT_QUARTER_BARS[index],
      })),
    },
    {
      id: 'top-rent',
      kind: 'vbars',
      title: 'Top 5 Communities by Median Rent per Sq Ft',
      height: 2,
      axis: true,
      bars: totals.topRent.map((row, index) => ({
        label: row.community.name,
        value: row.value,
        display: `AED ${fmt(row.value)}`,
        color: RENT_BARS[index],
      })),
    },
    {
      id: 'top-sale',
      kind: 'vbars',
      title: 'Top 5 Communities by Median Sale Price per Sq Ft',
      height: 2,
      axis: true,
      bars: totals.topSale.map((row) => ({ label: row.community.name, value: row.value, display: `AED ${fmt(row.value)}`, color: SALE_BARS })),
    },
  ])
}

function affordView(filters: GitexFilters): GitexPageView {
  const scoped: GitexFilters = { ...filters, statuses: [], categories: [] }
  const totals = priceAggregate(scoped)
  const ids = totals.communities.map((community) => community.id)
  const prices = Object.fromEntries(ids.map((id) => [id, communityPrices(id, scoped.year)!]))
  return {
    cards: affordCards(scoped, totals),
    scene: {
      id: 'afford',
      communities: ids,
      values: Object.fromEntries(ids.map((id) => [id, saleShadeOf(id)])),
      readouts: Object.fromEntries(ids.map((id) => [id, `AED ${fmt(prices[id].sale)} per sq ft`])),
      ramp: PURCHASE_RAMP,
      metric: { group: LAYER_GROUP.purchase, title: 'Sale map' },
      alt: {
        group: LAYER_GROUP.rental,
        title: 'Rental map',
        values: Object.fromEntries(ids.map((id) => [id, rentShadeOf(id)])),
        readouts: Object.fromEntries(ids.map((id) => [id, `AED ${fmt(prices[id].rent)} median rent`])),
        ramp: RENTAL_RAMP,
      },
    },
    layers: [
      { group: LAYER_GROUP.purchase, title: 'Sale map', mark: 'area', color: { ramp: PURCHASE_RAMP, low: 'Low', high: 'High' } },
      { group: LAYER_GROUP.rental, title: 'Rental map', mark: 'area', color: { ramp: RENTAL_RAMP, low: 'Low', high: 'High' } },
    ],
    fit: fitFor(filters),
  }
}

/* —— Resident Endorsement —— */

const RESIDENT_CAMERA: GitexCamera = { center: [55.2, 25.11], zoom: 11.4, pitch: 50, bearing: -24 }
const DEPARTMENT_BARS = ['#A9A23F', '#BDB65A', '#DCD89F', '#ECEACB']
const CATEGORY_BARS = ['#E8423F', '#E8423F', '#F29A9A', '#F6B9B9']
const SLA_COLORS = ['#3FA34D', '#F2BA0F', '#E8423F']
const STATUS_COLORS = ['#2F7A1F', '#F5A623', '#E8423F']
const CHANNEL_COLORS = ['#8FB8C8', PALETTE.blue[2], '#9673E8', '#F2BA0F']
const VOC_COLORS = ['#5CB8A6', '#CFE8E3', '#9AD6C8', '#E2E5EA']
const LOCATION_BARS = ['#F28C28', '#F49B45', '#F6AA62', '#F8BA80', '#FAC99D', '#FCD9BB']
const VOC_LINE = '#F5B300'
const DAILY_LINE = '#F28C28'
const INQUIRY_BARS = `linear-gradient(90deg, ${PALETTE.teal[3]}, ${PALETTE.teal[1]})`
/** Each recurring complaint's locations, as shares of its bar in DM's colours. */
const RECURRING_SEGMENTS: [string, number][][] = [
  [['#F5C518', 0.68], ['#E8423F', 0.14], ['#E8423F', 0.11], ['#F29A9A', 0.07]],
  [['#9673E8', 0.5], ['#F29A9A', 0.5]],
  [['#9AA4B2', 1]],
  [['#3FB68B', 0.5], ['#5CD6BA', 0.5]],
  [['#F29A9A', 1]],
  [['#7BD389', 1]],
]

/** Segments with a 2px gap between them, as one bar's background. */
function segments(parts: [string, number][]) {
  let at = 0
  const stops = parts.flatMap(([color, part], index) => {
    const from = at
    at += part * 100
    const gap = index < parts.length - 1 ? ', transparent ' + `${at}%` + ` calc(${at}% + 2px)` : ''
    return [`${color} ${index ? `calc(${from}% + 2px)` : `${from}%`} ${at}%${gap}`]
  })
  return `linear-gradient(90deg, ${stops.join(', ')})`
}

/** A value axis from 0 to a round top, in about seven steps of 1, 2 or 5 times a power of ten. */
function valueAxis(max: number) {
  const rough = Math.max(max, 1) / 7
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = Math.max(1, ([1, 2, 5, 10].find((unit) => unit * power >= rough) ?? 10) * power)
  const yMax = Math.ceil(Math.max(max, 1) / step) * step
  return { yMax, yLabels: Array.from({ length: yMax / step + 1 }, (_, index) => fmt(yMax - index * step)) }
}

const topFour = (labels: string[], values: number[], colors: string[]) =>
  values
    .slice(0, 4)
    .map((value, index) => ({ label: labels[index], value, display: fmt(value), color: colors[index] }))
    .sort((a, b) => b.value - a.value)

function residentCards(filters: GitexFilters, totals: ComplaintAggregate): EstateCard[] {
  const where = filters.community !== null ? ` in ${subject(filters)}` : ` across ${subject(filters)}`
  const when = filters.year === null ? '' : ` in ${filters.year}`
  const days = Math.max(1, Math.round(totals.days))
  const recurring = totals.recurring.reduce((acc, value) => acc + value, 0)
  const odours = recurring ? Math.round((totals.recurring[0] / recurring) * 100) : 0
  const period = filters.year === null ? 'Sep 2021 to Nov 2026' : String(filters.year)
  const daily = valueAxis(Math.max(...totals.daily.map((day) => day.value)))
  const monthly = valueAxis(Math.max(...totals.voc.monthly.map((month) => month.value)))
  return toned([
    {
      id: 'summary',
      kind: 'summary',
      title: 'Executive summary',
      parts: [
        'Of the ',
        { em: [fmt(totals.total)] },
        ` complaints recorded${where}${when}, `,
        { em: [fmt(totals.categories[0])] },
        ' relate to housing fee corrections and ',
        { em: [fmt(totals.categories[1])] },
        ' to unpleasant odours. Despite a ',
        { em: [`${totals.compliance.toFixed(1)}%`] },
        ' SLA compliance rate and an average resolution time of ',
        { em: [`${WORDS[days] ?? days} ${days === 1 ? 'day' : 'days'}`] },
        ', odour issues account for ',
        { em: [`${odours}%`] },
        ' of recurring complaints, highlighting the need to address their root causes rather than relying solely on timely complaint resolution.',
      ],
    },
    { id: 'total-complaints', kind: 'cell', span: 'block', title: 'Total Complaints', value: fmt(totals.total), note: period },
    {
      id: 'resolution-time',
      kind: 'cell',
      span: 'block',
      title: 'Complaints Average Resolution Time',
      value: `${days} ${days === 1 ? 'Day' : 'Days'}`,
      note: 'From filing to closure',
    },
    {
      id: 'by-department',
      kind: 'hbars',
      title: 'Complaints by Department',
      stacked: true,
      bars: topFour(DEPARTMENTS, totals.departments, DEPARTMENT_BARS),
    },
    {
      id: 'by-category',
      kind: 'hbars',
      title: 'Complaints by Service Category',
      stacked: true,
      bars: topFour(CATEGORIES, totals.categories, CATEGORY_BARS),
    },
    {
      id: 'by-sla',
      kind: 'donut',
      title: 'Complaint Resolution by SLA Status',
      total: fmt(totals.total),
      totalLabel: 'Total',
      digits: 2,
      slices: SLA_STATUSES.map((name, index) => ({ name, value: totals.sla[index], color: SLA_COLORS[index] })),
    },
    {
      id: 'voc-channels',
      kind: 'split',
      title: 'Voice of Customer by Channel',
      total: fmt(totals.voc.total),
      unit: '',
      digits: 2,
      colors: VOC_COLORS,
      parts: VOC_CHANNELS.map((name, index) => ({ name, value: totals.voc.channels[index], display: fmt(totals.voc.channels[index]) })),
    },
    {
      id: 'by-channel',
      kind: 'donut',
      title: 'Complaints by Channel',
      total: fmt(totals.total),
      totalLabel: 'Total',
      pie: true,
      counts: true,
      digits: 2,
      slices: CHANNELS.map((name, index) => ({ name, value: totals.channels[index], color: CHANNEL_COLORS[index] })),
    },
    {
      id: 'recurring',
      kind: 'hbars',
      title: 'Recurring Complaints by Service and Location',
      height: 2,
      stacked: true,
      kpi: { value: fmt(recurring), unit: 'Complaints' },
      bars: RECURRING.map((label, index) => ({
        label,
        value: totals.recurring[index],
        display: fmt(totals.recurring[index]),
        color: segments(RECURRING_SEGMENTS[index]),
      })),
    },
    {
      id: 'sla-rate',
      kind: 'cell',
      span: 'block',
      title: 'SLA Compliance Rate (%)',
      value: `${totals.compliance.toFixed(1)}%`,
      note: 'Resolved within the service level agreement',
    },
    {
      id: 'by-status',
      kind: 'donut',
      title: 'Complaints by Status',
      total: fmt(totals.total),
      totalLabel: 'Total',
      counts: true,
      digits: 2,
      slices: STATUSES.map((name, index) => ({ name, value: totals.statuses[index], color: STATUS_COLORS[index] })),
    },
    {
      id: 'voc-monthly',
      kind: 'line',
      title: 'Monthly Volume of Voice of Customer',
      x: [totals.voc.monthly[0].label, totals.voc.monthly.at(-1)!.label],
      ...monthly,
      series: [{ name: 'Voice of Customer', points: totals.voc.monthly.map((month) => month.value), color: VOC_LINE }],
    },
    {
      id: 'daily-trend',
      kind: 'line',
      title: 'Daily Complaints Trend',
      gridCols: 4,
      height: 2,
      x: [totals.daily[0].label, totals.daily.at(-1)!.label],
      ...daily,
      series: [{ name: 'Complaints', points: totals.daily.map((day) => day.value), color: DAILY_LINE }],
    },
    {
      id: 'by-location',
      kind: 'vbars',
      title: 'Complaints by Location',
      axis: true,
      bars: totals.locations.map((row, index) => ({ label: row.label, value: row.value, display: fmt(row.value), color: LOCATION_BARS[index] })),
    },
    {
      id: 'inquiries',
      kind: 'hbars',
      title: 'Customer Inquiries by Service Type',
      kpi: { value: fmt(totals.inquiries.total) },
      bars: INQUIRY_TYPES.map((label, index) => ({
        label,
        value: totals.inquiries.types[index],
        display: fmt(totals.inquiries.types[index]),
        color: INQUIRY_BARS,
      })),
    },
  ])
}

function residentView(filters: GitexFilters): GitexPageView {
  const scoped: GitexFilters = { ...filters, statuses: [], categories: [] }
  return {
    cards: residentCards(scoped, complaintAggregate(scoped)),
    scene: {
      id: 'resident',
      communities: [],
      values: {},
      readouts: {},
      ramp: DENSITY_RAMP,
      metric: { group: LAYER_GROUP.complaints, title: 'Complaints' },
    },
    layers: [],
    fit: fitFor(filters),
  }
}

/* —— Liveability at a Glance —— */

const GLANCE_CAMERA: GitexCamera = { center: [55.34, 25.18], zoom: 10.6, pitch: 48, bearing: -26 }
const GLANCE_BARS = 'linear-gradient(90deg, #8E78F0, #CDBBFF)'
const GLANCE_TITLE = 'Liveability Index'

/** A community's place by the index among the communities of its own type, best first. */
function liveabilityRank(community: Community) {
  const peers = COMMUNITIES.filter((other) => other.type === community.type).sort((a, b) => liveabilityOf(b.id) - liveabilityOf(a.id))
  return { rank: peers.findIndex((other) => other.id === community.id) + 1, of: peers.length }
}

function glanceCards(filters: GitexFilters, ids: number[]): EstateCard[] {
  const rows = ids
    .map((id) => ({ community: COMMUNITY_BY_ID.get(id)!, ...COMMUNITY_LIVEABILITY.get(id)! }))
    .sort((a, b) => b.index - a.index)
  if (!rows.length) return [note('glance-ranking', 'Liveability Index by Community', 'No communities in the picked filters.')]
  const average = rows.reduce((acc, row) => acc + row.index, 0) / rows.length
  const pages = LIVEABILITY_DIMENSIONS.map((dimension) => ({
    dimension,
    value: rows.reduce((acc, row) => acc + row.scores[dimension.id], 0) / rows.length,
  })).sort((a, b) => b.value - a.value)
  const [top, bottom] = [rows[0], rows.at(-1)!]
  const strongest = pages[0].dimension.label
  const weakest = pages.at(-1)!.dimension.label
  const picked = filters.community !== null
  const place = liveabilityRank(top.community)
  const summary: EstateCard = {
    id: 'summary',
    kind: 'summary',
    title: 'Executive summary',
    parts: picked
      ? [
          `${top.community.name} scores `,
          { em: [top.index.toFixed(1)] },
          ' out of 100 on the Liveability Index, ranking ',
          { em: [`${place.rank} of ${place.of}`] },
          ` among ${top.community.type} communities. It is strongest on `,
          { em: [strongest] },
          ' and weakest on ',
          { em: [weakest] },
          '. Tap it on the map for its deep dive across all seven pillars.',
        ]
      : [
          `Across ${subject(filters)}, the Liveability Index averages `,
          { em: [average.toFixed(1)] },
          ' out of 100, from ',
          { em: [`${top.community.name} (${top.index.toFixed(1)})`] },
          ' at the top to ',
          { em: [`${bottom.community.name} (${bottom.index.toFixed(1)})`] },
          '. ',
          { em: [strongest] },
          ' is their strongest pillar and ',
          { em: [weakest] },
          ' the weakest. Tap any community on the map to open its deep dive across all seven pillars.',
        ],
  }
  return toned([
    summary,
    {
      id: 'glance-count',
      kind: 'cell',
      title: 'Communities Profiled',
      value: fmt(rows.length),
      note: picked ? 'Tap it on the map for its deep dive' : 'Tap any on the map for its deep dive',
    },
    {
      id: 'glance-average',
      kind: 'cell',
      title: picked ? GLANCE_TITLE : `Average ${GLANCE_TITLE}`,
      value: average.toFixed(1),
      note: 'Out of 100, across all seven pillars',
    },
    {
      id: 'glance-pages',
      kind: 'hbars',
      title: 'Average Score by Liveability Pillar',
      height: 2,
      stacked: true,
      bars: pages.map(({ dimension, value }) => ({ label: dimension.label, value, display: value.toFixed(1), color: GLANCE_BARS })),
    },
    {
      id: 'glance-ranking',
      kind: 'hbars',
      title: `${GLANCE_TITLE} by Community`,
      height: 2,
      stacked: true,
      scroll: true,
      bars: rows.map((row) => ({ label: row.community.name, value: row.index, display: row.index.toFixed(1), color: GLANCE_BARS })),
    },
  ])
}

function glanceView(filters: GitexFilters): GitexPageView {
  const scoped: GitexFilters = { ...filters, statuses: [], categories: [] }
  const ids = communitiesFor(scoped).map((community) => community.id)
  return {
    cards: glanceCards(scoped, ids),
    scene: {
      id: 'glance',
      communities: ids,
      values: ranks(ids, liveabilityOf),
      readouts: Object.fromEntries(ids.map((id) => [id, `${liveabilityOf(id).toFixed(1)} liveability index`])),
      ramp: GLANCE_RAMP,
      metric: { group: LAYER_GROUP.glance, title: GLANCE_TITLE },
      openOnClick: true,
    },
    layers: [{ group: LAYER_GROUP.glance, title: GLANCE_TITLE, mark: 'area', color: { ramp: GLANCE_RAMP, low: 'Low', high: 'High' } }],
    fit: fitFor(filters),
  }
}

function fitFor(filters: GitexFilters) {
  return filters.community === null ? null : (COMMUNITY_BY_ID.get(filters.community)?.bounds ?? null)
}

export const GITEX_PAGES: [GitexPage, ...GitexPage[]] = [
  {
    id: 'gitex-urban-development',
    title: 'Urban Development',
    finding:
      'Who lives in Dubai’s communities and what they live in: residents by nationality and gender, labor population, building units by type, and actual land use, narrowed by community type, building status, land category and location.',
    camera: URBAN_CAMERA,
    pickers: ['types', 'statuses', 'categories', 'location'],
    view: urbanView,
  },
  {
    id: 'gitex-development-pipeline',
    title: 'Development Pipeline',
    finding:
      'How much housing is still to come: residential units under construction and not yet started, each community’s build-out rate, and the authorities developing them.',
    camera: PIPELINE_CAMERA,
    pickers: ['location', 'types'],
    hidden: [LAYER_GROUP.projects],
    view: pipelineView,
  },
  {
    id: 'gitex-asset-age',
    title: 'Asset Age & Maintenance',
    finding:
      'How Dubai’s public assets are holding up: the share in poor condition, how much useful life they have left, where maintenance is most needed, and how old they are, narrowed by asset category, community type, maintenance status and location.',
    camera: ASSETS_CAMERA,
    pickers: ['location', 'assetCategories', 'types', 'maintenance'],
    hidden: [LAYER_GROUP.assets],
    view: assetView,
  },
  {
    id: 'gitex-public-facilities',
    title: 'Public Facilities & Green Spaces',
    finding:
      'How well Dubai’s communities are served: each one’s fulfilment of the planning standards for mosques, nurseries, clinics, shops and open space, where service falls short, and the public facilities in place by type and category.',
    camera: FACILITIES_CAMERA,
    pickers: ['location', 'types'],
    view: facilityView,
  },
  {
    id: 'gitex-accessibility',
    title: 'Accessibility',
    finding:
      'How easily residents reach everyday destinations on foot: each community’s accessibility score, the share of homes within 400 and 800 meters of mosques, malls, clinics, parks and schools, and where the essential services are.',
    camera: ACCESS_CAMERA,
    pickers: ['location', 'types'],
    view: accessView,
  },
  {
    id: 'gitex-affordability',
    title: 'Affordability',
    finding:
      'What housing costs across Dubai’s communities: the median sale price per square foot, how sale prices and rents have moved quarter by quarter since 2020, and where homes are dearest to buy or rent.',
    camera: AFFORD_CAMERA,
    pickers: ['year', 'location', 'types'],
    hidden: [LAYER_GROUP.rental],
    view: affordView,
  },
  {
    id: 'gitex-resident-endorsement',
    title: 'Resident Endorsement',
    finding:
      'What residents tell DM: complaints by department, service category, channel and status, how quickly and how reliably they are resolved, which keep coming back and where, and the Voice of Customer across every channel.',
    camera: RESIDENT_CAMERA,
    pickers: ['year', 'location', 'types'],
    board: true,
    years: COMPLAINT_YEARS,
    view: residentView,
  },
  {
    id: 'gitex-liveability-glance',
    title: 'Emirati Communities – Liveability at a Glance',
    finding:
      'Every community at once, scored across all seven liveability pillars: its Liveability Index, how it ranks, and where it is strongest and weakest. Tap a community on the map for its deep dive: housing, pipeline, facilities, accessibility, prices and recurring complaints.',
    camera: GLANCE_CAMERA,
    pickers: ['location', 'types'],
    view: glanceView,
  },
]

export const GITEX_STORY = {
  id: GITEX_STORY_ID,
  title: GITEX_STORY_TITLE,
  description:
    'Dubai Municipality’s community profile: population, housing and land use across Emirati and Non-Emirati communities, the residential pipeline still to be delivered, the age and condition of their public assets, how well their public facilities meet planning standards, how easily residents reach everyday services on foot, what homes cost to buy and rent, what residents tell DM, and every community’s liveability at a glance.',
  pages: GITEX_PAGES,
}

/** The details a community's popover opens: its figures for the layer it was opened from. */
export function communityDetails(id: number, group: string, filters: GitexFilters): { title: string; card: EstateCard } | null {
  const figures = communityFigures(id)
  if (!figures) return null
  const { community } = figures
  if (group === LAYER_GROUP.purchase || group === LAYER_GROUP.rental) {
    const prices = communityPrices(id, filters.year)
    const versus = (index: number) => `${index >= 1 ? '+' : '−'}${Math.abs((index - 1) * 100).toFixed(1)}`
    return {
      title: group === LAYER_GROUP.rental ? 'Rental map' : 'Sale map',
      card: {
        id: `${group}-${id}`,
        kind: 'kpis',
        boxed: true,
        title: `Housing Costs Summary${filters.year === null ? '' : ` ${filters.year}`}`,
        tiles: [
          { label: 'Median Sale Price / SqFt', value: fmt(prices?.sale ?? 0), unit: 'AED' },
          { label: `${prices?.latestLabel ?? 'Latest'} Sale Price`, value: fmt(prices?.latest ?? 0), unit: 'AED' },
          { label: 'Median Rent / SqFt', value: fmt(prices?.rent ?? 0), unit: 'AED' },
          { label: 'Sale Price vs Dubai', value: versus(prices?.saleIndex ?? 1), unit: '%' },
          { label: 'Rent vs Dubai', value: versus(prices?.rentIndex ?? 1), unit: '%' },
          { label: 'Sale Price Rank', value: prices ? `${prices.rank} of ${prices.of}` : '–' },
        ],
      },
    }
  }
  if (group === LAYER_GROUP.access) {
    const access = communityAccessFigures(id)
    return {
      title: 'Community Center Facility Coverage',
      card: {
        id: `access-${id}`,
        kind: 'kpis',
        boxed: true,
        title: 'Accessibility Summary',
        tiles: [
          { label: 'Accessibility Score', value: (access?.score ?? 0).toFixed(1) },
          { label: 'All Essentials Within 800 m', value: (access?.allEssentials ?? 0).toFixed(1), unit: '%' },
          { label: 'Average Walking Time', value: Math.round(access?.minutes ?? 0).toString(), unit: 'min' },
          { label: 'Within 400 m', value: (access?.within400 ?? 0).toFixed(1), unit: '%' },
          { label: '400–800 m', value: (access?.within800 ?? 0).toFixed(1), unit: '%' },
          { label: 'Over 800 m', value: (access?.beyond ?? 0).toFixed(1), unit: '%' },
        ],
      },
    }
  }
  if (group === LAYER_GROUP.coverage) {
    const facilities = COMMUNITY_FACILITIES.get(id)
    return {
      title: 'Service coverage and underserved areas',
      card: {
        id: `coverage-${id}`,
        kind: 'kpis',
        boxed: true,
        title: 'Public Facilities Fulfillment',
        tiles: [
          ...STANDARDS.map((standard, index) => ({
            label: standard.label,
            value: fulfilment(standard.weight * (facilities?.met[index] ?? 0)),
            unit: '%',
          })),
          { label: 'Overall Fulfillment', value: fulfilment(facilities?.fulfilment ?? 0), unit: '%' },
        ],
      },
    }
  }
  if (group === LAYER_GROUP.priority) {
    const assets = communityAssetFigures(id)
    return {
      title: 'Maintenance Priority Map',
      card: {
        id: `priority-${id}`,
        kind: 'kpis',
        boxed: true,
        title: 'Poor Assets Summary',
        tiles: [
          { label: 'Poor Assets', value: fmt(assets?.poor ?? 0), unit: 'assets' },
          { label: 'Total Assets', value: fmt(assets?.total ?? 0), unit: 'assets' },
          { label: 'Poor Assets Share', value: (assets?.share ?? 0).toFixed(1), unit: '%' },
        ],
      },
    }
  }
  if (group === LAYER_GROUP.buildout) {
    return {
      title: 'Community Build-out Rate',
      card: {
        id: `buildout-${id}`,
        kind: 'kpis',
        boxed: true,
        title: `${community.name} Build-out KPIs 2025`,
        tiles: [
          { label: 'Built Parcels', value: fmt(figures.parcels.built) },
          { label: 'Under Construction Parcels', value: fmt(figures.parcels.underConstruction) },
          { label: 'Vacant Parcels', value: fmt(figures.parcels.vacant) },
          { label: 'Built %', value: figures.parcelPct.built.toFixed(2) },
          { label: 'Under Construction %', value: figures.parcelPct.underConstruction.toFixed(2) },
          { label: 'Vacant %', value: figures.parcelPct.vacant.toFixed(2) },
        ],
      },
    }
  }
  if (group === LAYER_GROUP.projects) {
    const authority = AUTHORITIES.find((item) => item.id === authorityOfCommunity(id))
    return {
      title: 'Development Projects',
      card: {
        id: `projects-${id}`,
        kind: 'specs',
        title: `${community.name} Development`,
        items: [
          ['Developed by', authority?.label ?? 'Dubai Municipality'],
          ['Community type', community.type],
          ['Area', `${figures.area} km²`],
          ['Built parcels', `${figures.parcelPct.built.toFixed(1)}%`],
        ],
      },
    }
  }
  return {
    title: 'Population & Density',
    card: {
      id: `density-${id}`,
      kind: 'kpis',
      boxed: true,
      title: `${community.name} Population KPIs 2025`,
      tiles: [
        { label: 'Total Population', value: fmt(figures.population) },
        { label: 'Population Density (per km²)', value: fmt(figures.density) },
        { label: 'Area (km²)', value: figures.area.toFixed(1) },
      ],
    },
  }
}

/** The cards a community's deep dive gathers from the pages, in order: each page's own card, for that community. */
const DEEP_DIVE: readonly [page: string, card: string][] = [
  ['gitex-urban-development', 'unit-types'],
  ['gitex-development-pipeline', 'under-construction'],
  ['gitex-development-pipeline', 'not-started'],
  ['gitex-development-pipeline', 'built'],
  ['gitex-public-facilities', 'average'],
  ['gitex-resident-endorsement', 'recurring'],
  ['gitex-affordability', 'median-sale'],
  ['gitex-affordability', 'median-rent'],
  ['gitex-accessibility', 'all-essentials'],
]

export type CommunityDeepDive = {
  community: Community
  index: number
  rank: number
  of: number
  cards: EstateCard[]
}

/** A community's deep dive from "Liveability at a Glance": its index and rank, and its cards from every page. */
export function communityDeepDive(id: number): CommunityDeepDive | null {
  const community = COMMUNITY_BY_ID.get(id)
  if (!community) return null
  const filters: GitexFilters = { ...DEFAULT_FILTERS, types: [], community: id }
  const views = new Map<string, GitexPageView>()
  const viewOf = (pageId: string) => {
    if (!views.has(pageId)) {
      const page = GITEX_PAGES.find((item) => item.id === pageId)
      if (page) views.set(pageId, page.view(filters))
    }
    return views.get(pageId)
  }
  const cards = DEEP_DIVE.flatMap(([pageId, cardId]): EstateCard[] => {
    const card = viewOf(pageId)?.cards.find((item) => item.id === cardId)
    if (!card) return []
    if (card.kind !== 'cell') return [card]
    return [{ ...card, span: 'cell' as const, ...(card.id === 'average' ? { note: 'Against DM’s planning standards' } : {}) }]
  })
  return { community, index: liveabilityOf(id), ...liveabilityRank(community), cards }
}

/**
 * The GITEX story: Dubai Municipality's community profile over its own basemap. Every page reads the
 * same filters (community type, building status, land category and location), so its cards, its map
 * and its Map Data legends all answer the picks together. Only the first two of its eight slides exist
 * so far; the rest are still to come from DM.
 */
import { toned } from '../municipality/dmShared'
import type { EstateCard, MapDataLayer } from '../realEstate/estateTypes'
import type { GitexCamera } from './GitexMap'
import {
  AUTHORITY_COLORS,
  BUILDOUT_RAMP,
  DENSITY_RAMP,
  LAND_USE_COLORS,
  type GitexScene,
} from './gitexMapLayers'
import {
  AUTHORITIES,
  BUILDING_STATUSES,
  COMMUNITY_BY_ID,
  aggregate,
  authorityOfCommunity,
  builtOutOf,
  communityFigures,
  densityOf,
  landUsesFor,
  type GitexAggregate,
  type GitexFilters,
} from './gitexStats'

import { GITEX_STORY_ID, GITEX_STORY_TITLE } from './gitexStoryId'

export { GITEX_STORY_ID }

/** The filters a page shows, in the header's order. */
export type GitexPickerId = 'types' | 'statuses' | 'categories' | 'location'

export type GitexPageView = {
  cards: EstateCard[]
  scene: GitexScene
  layers: MapDataLayer[]
  /** The picked community's bounds, which the map frames instead of the page's camera. */
  fit: [number, number, number, number] | null
}

export type GitexPage = {
  id: string
  title: string
  finding: string
  camera: GitexCamera
  pickers: GitexPickerId[]
  /** Map Data groups that open switched off. */
  hidden?: string[]
  view: (filters: GitexFilters) => GitexPageView
}

export const LAYER_GROUP = {
  landUse: 'landuse',
  density: 'density',
  buildout: 'buildout',
  projects: 'projects',
} as const

const fmt = (value: number) => Math.round(value).toLocaleString('en-US')
const pct = (part: number, whole: number, digits = 1) => (whole ? ((part / whole) * 100).toFixed(digits) : '0')
const approx = (value: number) => (value >= 1000 ? fmt(Math.round(value / 1000) * 1000) : fmt(value))
const millions = (value: number) => `${(Math.floor(value / 10_000) / 100).toFixed(2)} million`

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
  const statusLabel = BUILDING_STATUSES.filter((status) => filters.statuses.includes(status.id))
    .map((status) => status.label.toLowerCase())
    .join(' or ')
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
          ', with Emirati nationals representing ',
          { em: [`${pct(totals.local, nationals)}%`] },
          ' of the population.',
          ...(villas && residentialUnits
            ? [' Villas account for ', { em: [`${pct(villas, residentialUnits)}%`] }, ' of the residential stock.']
            : []),
        ]
      : [
          `No residents live in ${statusLabel || 'these'} buildings; ${who.charAt(0).toLowerCase()}${who.slice(1)} hold `,
          { em: [`${fmt(totals.totalUnits)} units`] },
          ' in them.',
        ],
  }
  const density = totals.areaKm2 ? totals.population / totals.areaKm2 : 0
  return toned([
    summary,
    { id: 'population', kind: 'cell', title: 'Population', value: fmt(totals.population), note: `${fmt(totals.communities.length)} communities` },
    { id: 'units', kind: 'cell', title: 'Total Units', value: fmt(totals.totalUnits), note: `${fmt(residentialUnits)} residential` },
    { id: 'density', kind: 'cell', title: 'Population Density', value: fmt(density), note: `per km², over ${fmt(totals.areaKm2)} km²` },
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
    totals.totalUnits
      ? {
          id: 'unit-types',
          kind: 'hbars',
          title: 'Building Units by Type',
          height: 2,
          bars: [...totals.units].sort((a, b) => b.value - a.value).map((unit) => ({ label: unit.label, value: unit.value, display: fmt(unit.value) })),
        }
      : note('unit-types', 'Building Units by Type', 'No units in the picked buildings.'),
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
      ' in the pipeline, infrastructure must keep pace with housing delivery.',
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
          title: 'Community by Built Units %',
          height: 2,
          bars: top.map((item) => ({ label: item.community.name, value: item.pct * 100, display: (item.pct * 100).toFixed(2) })),
        }
      : note('built-share', 'Community by Built Units %', 'No communities in the picked filters.'),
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
      landUse: { group: LAYER_GROUP.landUse, categories: [], statuses: [], uses: totals.landUse.map((use) => use.id) },
    },
    layers: [
      landUseLayer(totals),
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
]

export const GITEX_STORY = {
  id: GITEX_STORY_ID,
  title: GITEX_STORY_TITLE,
  description:
    'Dubai Municipality’s community profile: population, housing and land use across Emirati and Non-Emirati communities, and the residential pipeline still to be delivered.',
  pages: GITEX_PAGES,
}

/** The details a community's popover opens: its figures for the layer it was opened from. */
export function communityDetails(id: number, group: string): { title: string; card: EstateCard } | null {
  const figures = communityFigures(id)
  if (!figures) return null
  const { community } = figures
  if (group === LAYER_GROUP.buildout) {
    return {
      title: 'Community Build-out Rate',
      card: {
        id: `buildout-${id}`,
        kind: 'kpis',
        title: `${community.name} Build-out KPIs 2025`,
        tiles: [
          { label: 'Built Parcels', value: fmt(figures.parcels.built) },
          { label: 'Under Construction Parcels', value: fmt(figures.parcels.underConstruction) },
          { label: 'Vacant Parcels', value: fmt(figures.parcels.vacant) },
          { label: 'Built Parcels', value: figures.parcelPct.built.toFixed(1), unit: '%' },
          { label: 'Under Construction Parcels', value: figures.parcelPct.underConstruction.toFixed(1), unit: '%' },
          { label: 'Vacant Parcels', value: figures.parcelPct.vacant.toFixed(1), unit: '%' },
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
      title: `${community.name} Population KPIs 2025`,
      tiles: [
        { label: 'Total Population', value: fmt(figures.population) },
        { label: 'Population Density (per km²)', value: fmt(figures.density) },
        { label: 'Area (km²)', value: figures.area.toFixed(1) },
      ],
    },
  }
}

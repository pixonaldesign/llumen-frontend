/**
 * The GITEX dashboard's assets and apps. The assets read the same figures as the story's first two
 * pages, under the filters the story opens with, so the dashboard and the story never disagree. Only the
 * first app opens anything: the Urban Development story; the other three are placeholders for now.
 */
import { APPS_BASE, type AppHighlight } from '../landing/briefingAppData'
import type { BriefingAsset } from '../landing/briefingAssetData'
import { DEFAULT_FILTERS, aggregate } from './gitexStats'
import { GITEX_STORY, GITEX_STORY_ID } from './gitexStory'

const TOP_UNIT_TYPES = 4
const TOP_BUILT = 4

const share = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0)
const fmt = (value: number) => Math.round(value).toLocaleString('en-US')

const totals = aggregate(DEFAULT_FILTERS)
const residentialUnits = totals.units
  .filter((unit) => unit.id !== 'shops' && unit.id !== 'offices')
  .reduce((sum, unit) => sum + unit.value, 0)
const nationals = totals.local + totals.foreign
const parcels = totals.parcels.built + totals.parcels.underConstruction + totals.parcels.vacant
const who = DEFAULT_FILTERS.types.length === 1 ? `${DEFAULT_FILTERS.types[0]} communities` : 'communities'

export type GitexLandingAssets = {
  /** Down the left side, top to bottom. */
  side: BriefingAsset[]
  /** The two small cards under the left side. */
  corner: BriefingAsset[]
  /** The two cards under the map. */
  under: BriefingAsset[]
}

export const GITEX_LANDING_ASSETS: GitexLandingAssets = {
  side: [
    {
      id: 'gitex-population',
      kind: 'kpi',
      visualTypeId: 'kpi-card',
      size: 'small',
      category: 'Demographics',
      title: 'Population',
      accent: '#a9b8ff',
      value: totals.population,
      caption: `Residents across ${fmt(totals.communities.length)} ${who}`,
    },
    {
      id: 'gitex-nationality',
      kind: 'donut',
      visualTypeId: 'donut-chart',
      size: 'small',
      category: 'Demographics',
      title: 'Population by Nationality',
      accent: '#3fd2c7',
      centre: `${share(totals.local, nationals)}%`,
      centreLabel: 'Emirati',
      slices: [
        { name: 'Emirati', pct: share(totals.local, nationals), color: '#3fd2c7' },
        { name: 'Non-Emirati', pct: 100 - share(totals.local, nationals), color: '#8fa8ff' },
      ],
    },
    {
      id: 'gitex-unit-types',
      kind: 'hbar',
      visualTypeId: 'bar-chart',
      size: 'small',
      category: 'Housing',
      title: 'Building Units by Type',
      accent: '#ffb35c',
      unit: 'units',
      bars: totals.units
        .filter((unit) => unit.id !== 'shops')
        .sort((a, b) => b.value - a.value)
        .slice(0, TOP_UNIT_TYPES)
        .map((unit) => ({ label: unit.label, value: unit.value, display: fmt(unit.value) })),
    },
  ],
  corner: [
    {
      id: 'gitex-units',
      kind: 'kpi',
      visualTypeId: 'kpi-card',
      size: 'small',
      category: 'Housing',
      title: 'Total Units',
      accent: '#ffb35c',
      value: totals.totalUnits,
      caption: `${fmt(residentialUnits)} residential`,
    },
    {
      id: 'gitex-density',
      kind: 'kpi',
      visualTypeId: 'kpi-card',
      size: 'small',
      category: 'Planning',
      title: 'Population Density',
      accent: '#c9a2ff',
      value: totals.areaKm2 ? Math.round(totals.population / totals.areaKm2) : 0,
      caption: 'Residents per km²',
    },
  ],
  under: [
    {
      id: 'gitex-pipeline',
      kind: 'kpiGrid',
      visualTypeId: 'kpi-grid',
      size: 'medium',
      category: 'Development',
      title: 'Residential Supply Pipeline',
      accent: '#70aeff',
      metrics: [
        { label: 'Under Construction', value: totals.pipeline.underConstruction, delta: 'residential units', good: true },
        { label: 'Not Started', value: totals.pipeline.notStarted, delta: 'units planned', good: true },
        {
          label: 'Built Parcels',
          value: share(totals.parcels.built, parcels),
          suffix: '%',
          delta: `${fmt(totals.parcels.built)} of ${fmt(parcels)}`,
          good: true,
        },
      ],
    },
    {
      id: 'gitex-built-share',
      kind: 'hbar',
      visualTypeId: 'bar-chart',
      size: 'medium',
      category: 'Development',
      title: 'Community by Built Parcels %',
      accent: '#70aeff',
      unit: '%',
      bars: totals.builtShare.slice(0, TOP_BUILT).map(({ community, pct }) => ({
        label: community.name,
        value: pct * 100,
        display: `${(pct * 100).toFixed(2)}%`,
      })),
    },
  ],
}

export const GITEX_APPS: AppHighlight[] = [
  {
    id: 'gitex-urban-app',
    storyId: GITEX_STORY_ID,
    title: GITEX_STORY.title,
    description: GITEX_STORY.description,
    image: `${APPS_BASE}/gitex-urban-map.webp`,
    focus: 'center',
  },
  {
    id: 'gitex-rainfall-app',
    title: 'Rainfall Event Triggering Service Disruption — Northern Districts',
    description:
      'Northern Districts flooding has disrupted waste and sewage services, requiring urgent municipal intervention.',
    image: `${APPS_BASE}/gitex-rainfall-towers.webp`,
  },
  {
    id: 'gitex-tourism-app',
    title: 'Tourism Peak Increasing Load on Public Facilities — Coastal Areas',
    description:
      'Surging tourism and park footfall have strained maintenance and waste services in high-traffic zones.',
    image: `${APPS_BASE}/gitex-tourism-downtown.webp`,
    focus: 'center',
  },
  {
    id: 'gitex-permits-app',
    title: 'Permit Concentration Driving Spatial Imbalance — Central City vs Peripheral Districts',
    description:
      'A surge in central building permits has pushed density beyond planned thresholds while peripheral zones stay underused.',
    image: `${APPS_BASE}/insight-4.jpg`,
  },
]

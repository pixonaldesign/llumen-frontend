/**
 * The Madagascar demo space: the presidential briefing's stories, the places their maps start on, and the
 * Briefing's findings, apps and board. Loaded only in this space (see `mdgLoad`), so nothing here may import
 * a module that imports `mdgLoad` back; types are fine.
 */
import type { BriefingAsset } from '../landing/briefingAssetData'
import type { AppHighlight } from '../landing/briefingAppData'
import type { FeedStop } from '../landing/briefingFindings'
import type { EstateAskView, EstatePlace, EstateStory } from '../realEstate/estateTypes'
import { CYCLONE_ASK_VIEWS, CYCLONE_BRIEFING, CYCLONE_PLACE, CYCLONE_STORY } from './cycloneScenario'
import { MINISTRIES_ASK_VIEWS, MINISTRIES_BRIEFING, MINISTRIES_PLACE, MINISTRIES_STORY } from './ministriesScenario'
import { POWER_ASK_VIEWS, POWER_BRIEFING, POWER_PLACE, POWER_STORY } from './powerScenario'
import { RICE_ASK_VIEWS, RICE_BRIEFING, RICE_PLACE, RICE_STORY } from './riceScenario'
import { WATER_ASK_VIEWS, WATER_BRIEFING, WATER_PLACE, WATER_STORY } from './waterScenario'

export { MDG_ALERT, MDG_EXPERIENCES } from './mdgExperiences'

const APPS_BASE = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/llumen-assets/apps`

type SummaryPart = { text: string; highlight?: boolean }

const fmt = (value: number) => value.toLocaleString('en-US')

export const MDG_STORIES: EstateStory[] = [POWER_STORY, RICE_STORY, CYCLONE_STORY, WATER_STORY, MINISTRIES_STORY]

export const MDG_PLACES: EstatePlace[] = [POWER_PLACE, RICE_PLACE, CYCLONE_PLACE, WATER_PLACE, MINISTRIES_PLACE]

export const MDG_HOME_PLACE = POWER_PLACE.id

export const MDG_ASK_VIEWS: Record<`mdg-${string}`, EstateAskView> = {
  ...POWER_ASK_VIEWS,
  ...RICE_ASK_VIEWS,
  ...CYCLONE_ASK_VIEWS,
  ...WATER_ASK_VIEWS,
  ...MINISTRIES_ASK_VIEWS,
}

export const MDG_STOPS: FeedStop[] = [
  {
    id: 'mdg-power',
    place: 'mdg-power',
    domain: 'Energy',
    title: `Electricity reliability is improving, except in ${POWER_BRIEFING.focus}`,
    before: `Connected households lost ${POWER_BRIEFING.national} of power on average in November, ${POWER_BRIEFING.improvement} better than a year ago, but ${POWER_BRIEFING.focus} has `,
    highlight: `worsened ${POWER_BRIEFING.focusRise} since August`,
    after: ', driven by three prolonged incidents on one 63 kV line.',
    storyId: POWER_STORY.id,
  },
  {
    id: 'mdg-rice',
    place: 'mdg-rice',
    domain: 'Food Security',
    title: `Rice prices in ${RICE_BRIEFING.market} are about to rise`,
    before: `Retail rice still sits inside its seasonal range, but wholesale prices are up ${RICE_BRIEFING.wholesaleRise} and deliveries down ${RICE_BRIEFING.deliveriesDrop}. Llumen forecasts `,
    highlight: `retail prices ${RICE_BRIEFING.forecastRange} higher by mid-January`,
    after: '.',
    storyId: RICE_STORY.id,
  },
  {
    id: 'mdg-cyclone',
    place: 'mdg-cyclone',
    domain: 'Disaster Response',
    title: `${CYCLONE_BRIEFING.focus} is still waiting for cyclone relief`,
    before: `Three days after Cyclone Hary, ${CYCLONE_BRIEFING.waiting} communities have a verified need and no delivery, `,
    highlight: `${fmt(CYCLONE_BRIEFING.waitingHouseholds)} households`,
    after: `. ${CYCLONE_BRIEFING.focus} is the largest, cut off by a landslide and a bridge awaiting inspection.`,
    storyId: CYCLONE_STORY.id,
  },
  {
    id: 'mdg-water',
    place: 'mdg-water',
    domain: 'Water & Sanitation',
    title: 'Rural water points cut the trip for water, but four are failing',
    before: `In Ambovombe-Androy the round trip for water fell from ${WATER_BRIEFING.before} to ${WATER_BRIEFING.opening} minutes when the points opened. Six months on it averages `,
    highlight: `${WATER_BRIEFING.six} minutes, as ${WATER_BRIEFING.failing} of 10 points break down`,
    after: '.',
    storyId: WATER_STORY.id,
  },
  {
    id: 'mdg-ministries',
    place: 'mdg-ministries',
    domain: 'Government Performance',
    title: `Ministries have realized ${MINISTRIES_BRIEFING.average}% of their KPI targets`,
    before: `${MINISTRIES_BRIEFING.onTarget} of ${MINISTRIES_BRIEFING.count} ministries are on target; `,
    highlight: `Water, Energy and Agriculture are at risk`,
    after: ` on the KPIs this briefing covers, and ${MINISTRIES_BRIEFING.worst.map((item) => item.label).join(', ')} are furthest behind.`,
    storyId: MINISTRIES_STORY.id,
  },
]

export const MDG_APPS: AppHighlight[] = [
  {
    id: 'mdg-ministries-app',
    storyId: MINISTRIES_STORY.id,
    title: `Ministry Performance — ${MINISTRIES_BRIEFING.average}% of KPI Targets Realized`,
    description: `KPI realization across all ${MINISTRIES_BRIEFING.count} ministries, from on target to conflict, with each ministry's KPIs and a regional view.`,
    image: `${APPS_BASE}/mdg-ministries.webp`,
    focus: 'center',
  },
  {
    id: 'mdg-power-app',
    storyId: POWER_STORY.id,
    title: `Electricity Reliability — ${POWER_BRIEFING.focus} Declining`,
    description: `Outage hours per connected household by region and district against the ${POWER_BRIEFING.target} target, with scheduled cuts split from unplanned failures.`,
    image: `${APPS_BASE}/mdg-power.webp`,
    focus: 'center',
  },
  {
    id: 'mdg-rice-app',
    storyId: RICE_STORY.id,
    title: `Rice Affordability — Early Warning for ${RICE_BRIEFING.market}`,
    description: 'Retail and wholesale prices against their seasonal and forecast ranges, deliveries, neighbouring markets and every signal’s source.',
    image: `${APPS_BASE}/mdg-rice.webp`,
    focus: 'center',
  },
  {
    id: 'mdg-cyclone-app',
    storyId: CYCLONE_STORY.id,
    title: 'Cyclone Relief — Needs, Dispatch and Delivery Tracking',
    description: 'Verified needs by community, two dispatch routes, a shared vehicle escalated to BNGRC, and every delivery tracked to its proof.',
    image: `${APPS_BASE}/mdg-cyclone.webp`,
    focus: 'center',
  },
  {
    id: 'mdg-water-app',
    storyId: WATER_STORY.id,
    title: 'Rural Drinking Water — Six Months After Opening',
    description: 'Collection time from before construction to six months on, water point status, and maintenance against expansion beside unfunded villages.',
    image: `${APPS_BASE}/mdg-water.webp`,
    focus: 'center',
  },
]

const ASSETS: BriefingAsset[] = [
  {
    id: 'mdg-kpi-realization',
    kind: 'kpi',
    visualTypeId: 'kpi-card',
    size: 'small',
    category: 'Government',
    title: 'Govt. wide KPI realization',
    accent: '#a3d16a',
    value: MINISTRIES_BRIEFING.average,
    suffix: '%',
    caption: `average across ${MINISTRIES_BRIEFING.count} ministries, 2026 to date`,
  },
  {
    id: 'mdg-outage-national',
    kind: 'line',
    visualTypeId: 'line-chart',
    size: 'wide',
    category: 'Energy',
    title: 'Outage hours per connected household',
    accent: '#6a9ef0',
    value: Number.parseFloat(POWER_BRIEFING.national),
    unit: 'hours in November',
    tipUnit: 'h',
    delta: `−${POWER_BRIEFING.improvement} in 12 months`,
    labels: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
    points: POWER_BRIEFING.national12,
    axis: ['Dec', 'Apr', 'Aug', 'Nov'],
  },
  {
    id: 'mdg-rice-wholesale',
    kind: 'line',
    visualTypeId: 'line-chart',
    size: 'wide',
    category: 'Food Security',
    title: `Wholesale rice, ${RICE_BRIEFING.market}`,
    accent: '#df3f3f',
    value: RICE_BRIEFING.wholesale16[RICE_BRIEFING.wholesale16.length - 1],
    unit: 'Ar per kg this week',
    tipUnit: 'Ar',
    delta: `+${RICE_BRIEFING.wholesaleRise} in 8 weeks`,
    labels: RICE_BRIEFING.wholesale16.map((_, week) => `Week ${33 + week}`),
    points: [...RICE_BRIEFING.wholesale16],
    axis: ['Aug', 'Sep', 'Oct', 'Nov'],
  },
  {
    id: 'mdg-cyclone-waiting',
    kind: 'kpi',
    visualTypeId: 'kpi-card',
    size: 'small',
    category: 'Disaster Response',
    title: 'Households waiting for relief',
    accent: '#df3f3f',
    value: CYCLONE_BRIEFING.waitingHouseholds,
    caption: `verified need, no delivery, in ${CYCLONE_BRIEFING.waiting} communities`,
  },
  {
    id: 'mdg-water-trip',
    kind: 'hbar',
    visualTypeId: 'horizontal-bar',
    size: 'medium',
    category: 'Water & Sanitation',
    title: 'Round trip for water, minutes',
    accent: '#3fd2c7',
    unit: 'min',
    bars: [
      { label: 'Before construction', value: WATER_BRIEFING.before, display: `${WATER_BRIEFING.before}` },
      { label: 'Opening month', value: WATER_BRIEFING.opening, display: `${WATER_BRIEFING.opening}` },
      { label: 'Six months on', value: WATER_BRIEFING.six, display: `${WATER_BRIEFING.six}` },
      { label: 'Not funded', value: WATER_BRIEFING.unfunded, display: `${WATER_BRIEFING.unfunded}` },
    ],
  },
  {
    id: 'mdg-outage-furthest',
    kind: 'hbar',
    visualTypeId: 'horizontal-bar',
    size: 'medium',
    category: 'Energy',
    title: 'Furthest from the 12 h target',
    accent: '#df3f3f',
    unit: 'h',
    bars: POWER_BRIEFING.furthest.map(({ label, value }) => ({ label, value, display: `${value}` })),
  },
]

export const MDG_BOARD_ASSETS: BriefingAsset[] = ASSETS
export const MDG_BOARD: BriefingAsset[] = ASSETS
export const MDG_BOARD_ORDER: readonly string[] = ASSETS.map((asset) => asset.id)

export const MDG_STATEMENT: SummaryPart[] = [
  { text: 'Ministries have realized ' },
  { text: `${MINISTRIES_BRIEFING.average}% of their KPI targets`, highlight: true },
  { text: '; rice, cyclone relief and rural water need decisions this week.' },
]

export const MDG_DETAIL: SummaryPart[] = [
  { text: 'Power reliability is improving except in ' },
  { text: `${POWER_BRIEFING.focus}`, highlight: true },
  { text: `. Rice in ${RICE_BRIEFING.market} is forecast ` },
  { text: `${RICE_BRIEFING.forecastRange} higher`, highlight: true },
  { text: `, ${fmt(CYCLONE_BRIEFING.waitingHouseholds)} cyclone-hit households still wait for relief, and ${WATER_BRIEFING.failing} of 10 new water points are failing.` },
]

export const MDG_INSIGHTS: SummaryPart[][] = [
  [
    { text: `${POWER_BRIEFING.focus} rose to ` },
    { text: POWER_BRIEFING.focusNov, highlight: true },
    { text: `, ${POWER_BRIEFING.incidentShare} of it from three incidents on one 63 kV line.` },
  ],
  [
    { text: `Wholesale rice in ${RICE_BRIEFING.market} is up ` },
    { text: RICE_BRIEFING.wholesaleRise, highlight: true },
    { text: ' in eight weeks, ahead of retail prices.' },
  ],
  [
    { text: `${CYCLONE_BRIEFING.focus}’s ` },
    { text: `${fmt(CYCLONE_BRIEFING.focusHouseholds)} households`, highlight: true },
    { text: ' wait for a bridge inspection to receive relief.' },
  ],
]

export const MDG_LOCATIONS: readonly string[] = ['Madagascar', 'Atsinanana', 'Fianarantsoa', 'Vatovavy', 'Androy']

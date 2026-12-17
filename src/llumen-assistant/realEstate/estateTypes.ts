import type { SummaryPart } from '../story/StorySummaryText'
import type { TimelineGranularity } from '../story/storyTimeline'
import type { LngLat } from './estateGeo'
import type { EstateMapScene } from './estateMapLayers'

/**
 * The Create Asset flow's palettes (the asset builder's `ColorPalette` presets). Cards and map layers
 * take every colour from these.
 */
export const PALETTE = {
  /** Categorical · Default */
  categorical: ['#6a9ef0', '#bdb6f4', '#26ada0', '#7ad488', '#fceed6', '#f38666', '#cac5f6', '#ed7986', '#534d8f', '#a8ded9'],
  /** Sequential · Blue → White */
  blue: ['#2b61f5', '#356eea', '#4f86ea', '#6a9ef3', '#a8c9fa', '#d8e6fd', '#f7f9ff'],
  /** Sequential · Teal → White */
  teal: ['#159a7d', '#23b899', '#45cdb9', '#94e8dc', '#b8f0e6', '#d5f8f2', '#eefcfa'],
  /** Sequential · Purple → White */
  purple: ['#5a2fc7', '#764fd8', '#9673e8', '#b899f5', '#d6c2fb', '#e9ddff', '#f6f2ff'],
  /** Diverging · Red → White → Blue */
  diverging: ['#9f1d1d', '#df3f3f', '#f7a0a0', '#f3f4f6', '#cce4fb', '#68b1ee', '#1565c0'],
} as const

/** Status along the diverging palette: critical at its red end, good at its blue end. */
export const STATUS = {
  critical: PALETTE.diverging[1],
  moderate: PALETTE.diverging[2],
  mild: PALETTE.diverging[3],
  good: PALETTE.diverging[5],
} as const

export type Status = keyof typeof STATUS

/** A card's colour family: one of the sequential presets, so neighbouring cards don't all read blue. */
export type Tone = 'blue' | 'teal' | 'purple'

/** The shade a tone fills single-series charts with. */
export const TONE_ACCENT: Record<Tone, string> = {
  blue: PALETTE.blue[3],
  teal: PALETTE.teal[2],
  purple: PALETTE.purple[3],
}

/** Where each tone enters the categorical palette, so multi-series charts open on their own colour. */
const TONE_START: Record<Tone, number> = { blue: 0, teal: 2, purple: 1 }

/** The `i`th categorical colour, starting from `tone`'s entry. */
export const category = (index: number, tone: Tone = 'blue') =>
  PALETTE.categorical[(index + TONE_START[tone]) % PALETTE.categorical.length]

export type EstateCamera = { center: LngLat; zoom: number; pitch: number; bearing: number }

type LegendMark = 'tower' | 'heat' | 'area' | 'line' | 'point'

/** The three impact horizons an intervention is weighed on. */
export type Horizon = 'immediate' | 'intermediate' | 'long'

/** A Map Data layer, listed the way the story's Map Data lists its attributes. */
export type MapDataLayer = {
  /** The scene group this layer shows and hides. */
  group: string
  title: string
  mark: LegendMark
  /** Categories by colour, a low-to-high ramp, or steps that each start at a value. */
  color: { items: { label: string; color: string; count?: string }[] } | { ramp: string[]; low?: string; high?: string } | { steps: { from: string; color: string }[] }
  /** A layer of one kind: its first item's count and mark sit on the title row, with no rows below. */
  inline?: boolean
}

type CardBase = {
  id: string
  title: string
  /** `cell` is one 184px square; `block` is two side by side; `full` spans the row. */
  span?: 'full' | 'cell' | 'block'
  /** Height in 184px rows. */
  height?: 1 | 2 | 3
  /** Its place in the Grid layout as a CSS `grid-area`; `-1` runs to the last row or column. */
  area?: string
  /** The headline number over a chart, as the story's chart cards show it. */
  kpi?: { value: string; unit?: string }
  /** A line under the chart that reads it, for what is too long for the headline's unit. */
  caption?: string
  /** The chart's colour family; stories assign one per card in turn. */
  tone?: Tone
}

export type EstateCard = CardBase &
  (
    /** `accent` colours its emphasised figures until the viewer picks another. */
    | { kind: 'summary'; parts: SummaryPart[]; accent?: string }
    /** A separator across the row that heads the cards after it: the title centred on a rule. */
    | { kind: 'section' }
    | {
        kind: 'kpis'
        tiles: { label: string; value: string; unit?: string; note?: string }[]
        /** A footer bar of how the whole splits across bands, best first, with each band's count. */
        mix?: { title: string; parts: { label: string; value: number; color: string }[] }
      }
    | {
        kind: 'cell'
        value: string
        note: string
        /** Sets the note in a pill outlined in this colour. */
        noteColor?: string
        /** A sparkline under the note, oldest first. */
        spark?: number[]
        /** A dashed reference line across the spark, such as the target, in the spark's units. */
        sparkTarget?: number
        /** The spark's first and last periods, read under it. */
        sparkAxis?: [string, string]
        /** One mark per member, met or missed, in place of a spark: a tick or a cross. */
        marks?: { label: string; met: boolean }[]
        status?: Status
        color?: string
      }
    | { kind: 'progress'; rows: { label: string; value: string; target: string; pct: number; color?: string }[] }
    | {
        kind: 'line'
        x: string[]
        yLabels: string[]
        yMax: number
        /** Bottom of the value axis; 0 when unset. */
        yMin?: number
        /** Dashed series are references (last year, typical), drawn like the story's "Typical". */
        series: { name: string; points: (number | null)[]; dashed?: boolean; color?: string }[]
        /** Shaded ranges under the lines, such as a seasonal norm or a forecast; null leaves a point out. */
        bands?: { name: string; low: (number | null)[]; high: (number | null)[]; color: string }[]
        /** Fills under every solid series, in order, rather than under the first alone. */
        layered?: boolean
      }
    /** `dim` sets a bar back, as outside the page's filter, while it stays in for comparison. */
    | { kind: 'vbars'; bars: { label: string; value: number; display?: string; color?: string; dim?: boolean }[] }
    | { kind: 'hbars'; bars: { label: string; value: number; display: string; color?: string; dim?: boolean }[] }
    | { kind: 'split'; total: string; unit: string; parts: { name: string; value: number; display: string }[] }
    | {
        kind: 'grouped'
        legend: string[]
        /** One colour per series; the tone's categorical colours when unset. */
        colors?: string[]
        groups: { label: string; values: number[]; dim?: boolean }[]
      }
    | {
        kind: 'donut'
        total: string
        totalLabel: string
        /** `display` replaces the slice's share in the legend. */
        slices: { name: string; value: number; color?: string; display?: string }[]
      }
    | {
        kind: 'table'
        columns: string[]
        rows: { cells: string[]; color?: string }[]
        /** Which column carries the row's colour dot. */
        dotColumn?: number
        /** The last column holds sentences: it wraps rather than running off the card. */
        wrapLast?: boolean
      }
    | { kind: 'note'; text: string }
    /** Label and value pairs in two columns. */
    | { kind: 'specs'; items: [string, string][] }
    /** One selectable decision: the action (the title), the asset it acts on, and what it should buy. */
    | {
        kind: 'intervention'
        code: string
        horizon: Horizon
        asset: string
        benefit: string
      }
    /** The page's what-if controls: one option per scenario, the selected one shown on the cards and map. */
    | { kind: 'scenario'; options: { id: string; label: string; detail: string }[] }
    /**
     * A radar: a spoke per item, clockwise from the top, its point as far out as its value (0–100), and
     * the area between the points shaded by each point's place on `ramp`. Choosing a point shows its rows.
     */
    | {
        kind: 'radial'
        centre: { value: string; label: string }
        /** Colour by value, lowest first; the legend runs from the last stop to the first. */
        ramp: { title: string; high: string; low: string; stops: [value: number, color: string][] }
        items: { id: string; label: string; short: string; value: number; rows: RadialRow[]; detail?: RadialDetail }[]
      }
  )

/** One of a radial item's measures: its value against its target, with how far along it is. */
export type RadialRow = { label: string; value: string; target: string; pct: number }

/** A step on the item's status scale, as a pill reads it. */
export type RadialStatus = { label: string; color: string }

/** What a radial item's "View more" opens: who answers for it, its priorities with their KPIs and projects, and what is owed next. */
export type RadialDetail = {
  /** Who answers for the item; `photo` is a portrait URL, initials stand in without one. */
  minister: { name: string; role: string; photo?: string }
  summary: string
  priorities: {
    title: string
    value: number
    target: number
    /** `spark` is the share of target reached each period named in `periods`, oldest first; `scope` is where it is measured. */
    kpis: { label: string; value: string; target: string; status: RadialStatus; spark: number[]; periods: [string, string]; scope: string }[]
    projects: {
      name: string
      completion: number
      status: RadialStatus
      /** Delivery stages in order, each 0 to 1 done; `date` is when it finished or is due. */
      stages: { label: string; date: string; progress: number }[]
      note?: string
    }[]
  }[]
  actions: { title: string; owner: string; due: string; status: RadialStatus }[]
}

/** A what-if state of a page: its own map and cards (which repeat the page's scenario control). */
export type EstateScenario = { id: string; scene: EstateMapScene; cards: EstateCard[]; layers?: MapDataLayer[] }

/**
 * A filter the viewer can change: a menu of options, the first picked until another is. A pick holds on
 * every page with a picker of the same id. `lead` shows it before the page's fixed filters.
 */
export type EstatePicker = { id: string; icon: 'time' | 'park' | 'place'; options: { id: string; label: string }[]; lead?: boolean }

/** A page as its picks show it; the same picks give the same objects. */
export type EstatePageView = { camera: EstateCamera; scene: EstateMapScene; cards: EstateCard[]; layers: MapDataLayer[] }

export type EstatePage = {
  id: string
  title: string
  /** What this page says, for the page's info popover. */
  finding: string
  camera: EstateCamera
  scene: EstateMapScene
  filters: string[]
  /** Shown after `filters`; `view` answers their picks, by picker id. */
  pickers?: EstatePicker[]
  view?: (picks: Readonly<Record<string, string>>) => EstatePageView
  cards: EstateCard[]
  layers: MapDataLayer[]
  /** Sidebar columns the page opens with; 2 when unset. */
  columns?: 2 | 3 | 4
  /** `grid` lays the cards over the whole page on a frosted map, without Map Data; `sidebar` when unset. */
  layout?: 'sidebar' | 'grid'
  /** A Policy Lab page: the first scenario shows until another is picked. */
  scenarios?: EstateScenario[]
  /**
   * Plays the scene's pillars and storm through their frames from a time series above Map Data, starting
   * on its first frame; `labels` names each frame and `step` the time between them (a month when unset).
   * Picking an option of `jumps.picker` lands it on that option's frame.
   */
  player?: {
    labels: string[]
    step?: TimelineGranularity
    jumps?: { picker: string; frames: Record<string, number> }
  }
}

export type EstatePlaceId = 'barsha' | 'facilities' | 'infrastructure' | 'olaya' | MdgPlaceId

/** Madagascar's places, only present in its own space. */
type MdgPlaceId = 'mdg-power' | 'mdg-rice' | 'mdg-cyclone' | 'mdg-water' | 'mdg-ministries' | 'mdg-traffic'

/** A Briefing place: where its finding's map opens, and what the map shows there. */
export type EstatePlace = { id: EstatePlaceId; camera: EstateCamera; scene: EstateMapScene }

/**
 * What Tell Me More opens on the map: its camera, the scene, and the Map Data that reads it. A solution's
 * view can `compare` against the problem: that view's scene is drawn above this one, at this camera.
 */
export type EstateAskView = {
  camera: EstateCamera
  scene: EstateMapScene
  layers: MapDataLayer[]
  compare?: { before: EstateAskView; labels: [before: string, after: string] }
  /**
   * Plays the scene's water through its hourly `frames`, ending at `end` (the hour `water.url` shows). A
   * comparison's two maps step together.
   */
  player?: { end: Date }
  /** Plays the scene's pillars and storm through their frames, as the story page's time series does. */
  timeline?: { labels: string[]; step?: TimelineGranularity }
}

export type EstateStory = {
  id: string
  title: string
  description: string
  /** The Briefing place its first page opens on. */
  place: EstatePlaceId
  pages: [EstatePage, ...EstatePage[]]
}

export type BuildingId = 'dreamscape' | 'opera-crest'

/** A count by category: unit types, nationalities, age groups. */
export type CountRow = { name: string; count: number }

/** One tab of a building's details: its headline figures, a breakdown, demographics and a time series. */
export type BuildingTab = {
  kpis: { label: string; value: string; unit?: string }[]
  breakdown: { title: string; rows: CountRow[] }
  demographics: { title: string; groups: { title: string; bars: { label: string; value: number }[] }[] }
  series: { title: string; unit: string; x: string[]; yLabels: string[]; yMax: number; points: number[] }
}

export type BuildingTabId = 'sales' | 'utilization' | 'ownership' | 'rentals'

/** A tower lit up on the map, and what its details panel reads. */
export type EstateBuilding = {
  id: BuildingId
  name: string
  /** The basemap building it lights up (Mapbox Standard `buildings` featureset). */
  featureId: number
  /** Where the building stands; the feature under it is lit if `featureId` has moved. */
  at: LngLat
  heightM: number
  color: string
  /** Which of the basemap's two building feature-states paints it, each in its own colour. */
  state: 'select' | 'highlight'
  code: string
  use: string
  stage: string
  developer: string
  community: string
  /** For the map label and tooltip. */
  headline: string
  totalValue: { value: string; unit: string; years: string[]; spark: number[] }
  units: number
  unitTypes: CountRow[]
  completion: number
  handover: string
  reports: string[]
  tabs: Record<BuildingTabId, BuildingTab>
}

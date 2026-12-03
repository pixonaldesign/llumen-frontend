/**
 * What every Tell Me More reply is built from: the problem and its cause in bullets beside one chart, then
 * three solutions as tabs fronted by their maps. Types and pure builders only, so a space's data module can
 * use them without importing the stories back.
 */
import type {
  AgentResponseBlock,
  AssistantReplyPayload,
  CreatedComponent,
  ReplySolution,
  StoryReplyChartData,
  ThinkingStep,
  TimelineStep,
} from '../assistantReplyTypes'
import type { EstateAskViewId } from '../realEstate/estateScenario'
import type { Horizon } from '../realEstate/estateTypes'
import type { StoryAiSnapshot } from '../story/storyAiScenarios'

export type EstateFindingStageId = EstateAskViewId

export type EstateFindingMap = { place: EstateFindingStageId; title: string; tag: string; meta: string }

export type EstateFindingExperience = {
  /** What the ask stage shows the user asking, in place of "Tell me more about …". */
  prompt?: string
  reply: AssistantReplyPayload
  /**
   * The map the stage opens on, slid in with `revealWith` (or with the stage itself when `open`); null
   * answers in charts and keeps the map closed.
   */
  map: { stateId: string; snapshot: StoryAiSnapshot; revealWith?: string; open?: boolean } | null
}

/** Builds a finding's experience; `stateId` names each map view, and the stage's map follows whichever was opened last. */
export type ExperienceBuilder = (stateId: (place: EstateFindingStageId) => string) => EstateFindingExperience

export const findingSnapshot = (place: EstateFindingStageId): StoryAiSnapshot => ({
  cards: null,
  region: false,
  areaEffect: null,
  filterLabels: {},
  findingPlace: place,
})

export function timeline(steps: ThinkingStep[]): TimelineStep[] {
  return steps
    .filter((step) => step.kind !== 'done')
    .map((step) => ({
      id: step.id,
      kind: step.kind === 'search' ? ('tool' as const) : ('reasoning' as const),
      title: step.title,
      titleInProgress: step.title.endsWith('…') ? step.title : `${step.title}…`,
    }))
}

export function chartComponent(id: string, chart: StoryReplyChartData, caption: string): CreatedComponent {
  return {
    id,
    label: chart.title,
    type: 'visual',
    title: chart.title,
    description: caption,
    caption,
    inlineSize: 'full',
    preview: { kind: 'story-chart', chart },
  }
}

/** A map view: a solution tab's thumbnail, and the view the stage's map switches to. */
export function mapComponent(id: string, map: EstateFindingMap, analysis?: string): CreatedComponent {
  return {
    id,
    label: map.title,
    type: 'visual',
    title: map.title,
    description: 'Click to show this view on the map',
    analysis,
    inlineSize: 'full',
    preview: { kind: 'story-map-state', stateId: id, snapshot: findingSnapshot(map.place), tag: map.tag, meta: map.meta },
  }
}

export function visual(component: CreatedComponent): AgentResponseBlock {
  return {
    type: 'visual',
    componentId: component.id,
    visualType: 'chart',
    title: component.title,
    caption: component.caption ?? component.description,
    displayMode: 'inline',
  }
}

type BarRow = { label: string; value: number; display: string }

export function barRows(rows: [label: string, value: number, display: string][]): BarRow[] {
  const max = Math.max(...rows.map(([, value]) => value))
  return rows.map(([label, value, display]) => ({ label, value: (value / max) * 100, display }))
}

export type SolutionSpec = Omit<ReplySolution, 'componentId'> & { map: EstateFindingMap }

export type ExperienceSpec = {
  id: string
  prompt?: string
  read: string
  search: string
  reason: string
  headline: string
  headlineDetail: string
  problem: string[]
  cause: string[]
  /** The one chart beside the cause. */
  chart: CreatedComponent
  /** The map the stage opens on, and returns to when a solution is closed. */
  map: EstateFindingMap
  /** Heads the cause bullets; "What is causing it" unless set. */
  causeHeading?: string
  /** Heads the solutions; "Three solutions" unless set. */
  solutionsHeading?: string
  solutionsIntro: string
  solutions: SolutionSpec[]
}

export function experience(spec: ExperienceSpec, stateId: (place: EstateFindingStageId) => string): EstateFindingExperience {
  const steps: ThinkingStep[] = [
    { id: `${spec.id}-read`, kind: 'reasoning', title: spec.read },
    { id: `${spec.id}-search`, kind: 'search', title: spec.search },
    { id: `${spec.id}-reason`, kind: 'reasoning', title: spec.reason },
    { id: `${spec.id}-done`, kind: 'done', title: 'Maps ready' },
  ]
  const overview = mapComponent(stateId(spec.map.place), spec.map, spec.problem.join(' '))
  const solutions = spec.solutions.map(({ map, ...solution }) => ({
    solution,
    component: mapComponent(stateId(map.place), map, `${solution.summary} ${solution.mapNote}`),
  }))
  return {
    prompt: spec.prompt,
    map: { stateId: overview.id, snapshot: findingSnapshot(spec.map.place), revealWith: spec.chart.id },
    reply: {
      headline: spec.headline,
      headlineDetail: spec.headlineDetail,
      thinkingSteps: steps,
      timeline: timeline(steps),
      createdComponents: [overview, spec.chart, ...solutions.map(({ component }) => component)],
      blocks: [
        { type: 'heading', content: 'The problem' },
        { type: 'bullets', items: spec.problem },
        { type: 'heading', content: spec.causeHeading ?? 'What is causing it' },
        { type: 'bullets', items: spec.cause },
        visual(spec.chart),
        { type: 'heading', content: spec.solutionsHeading ?? 'Three solutions' },
        { type: 'text', content: spec.solutionsIntro },
        {
          type: 'solutions',
          overviewId: overview.id,
          solutions: solutions.map(({ solution, component }) => ({ ...solution, componentId: component.id })),
        },
      ],
    },
  }
}

export const HORIZON_TAB: Record<Horizon, string> = { immediate: 'Immediate', intermediate: 'Intermediate', long: 'Long-term' }

export const HORIZONS: Horizon[] = ['immediate', 'intermediate', 'long']

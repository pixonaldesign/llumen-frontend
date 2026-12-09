import type { ThinkingStep, TimelineStep } from './assistantReplyTypes'

export function thinkingStepsFromTimeline(timeline: TimelineStep[]): ThinkingStep[] {
  const steps: ThinkingStep[] = timeline
    .filter((step) => step.kind !== 'outcome')
    .map((step) => ({
      id: `think-${step.id}`,
      kind: step.kind === 'tool' ? ('search' as const) : ('reasoning' as const),
      title: step.title,
    }))

  steps.push({
    id: 'think-done',
    kind: 'done',
    title: 'Done',
  })

  return steps
}

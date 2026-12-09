
import type { StoryMapLayerVisibility } from './StoryMap'

type ComparisonSource = 'slides' | 'stories' | 'time' | 'filters'

export type ComparisonMapOption = {
  id: string
  source: ComparisonSource
  sceneIndex: number
  /** How far back along the shared time series this map sits, as a share of the range. */
  phaseOffset: number
  layers: StoryMapLayerVisibility
  eyebrow: string
  title: string
}
const NO_LAYERS: StoryMapLayerVisibility = { junctions: false, distribution: false }

/** The slide's own map with nothing drawn on it, for whatever the user turns on to compare. */
export function basemapComparison(activeSlideIndex: number): ComparisonMapOption {
  return {
    id: 'basemap',
    source: 'slides',
    sceneIndex: activeSlideIndex,
    phaseOffset: 0,
    layers: NO_LAYERS,
    eyebrow: 'Comparison',
    title: 'Basemap',
  }
}

/** The option's point on the shared time series loop. */
export function comparisonPhase(framePhase: number, option: ComparisonMapOption) {
  return (((framePhase - option.phaseOffset) % 1) + 1) % 1
}

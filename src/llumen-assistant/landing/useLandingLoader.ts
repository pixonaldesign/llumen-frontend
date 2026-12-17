import { useCallback, useEffect, useState } from 'react'

/** `loading` waits for the landing; `play` and `hold` are the command palette's previews of the same screen. */
export type LandingLoaderPhase = 'loading' | 'play' | 'hold' | 'leaving'

/** A map that never finishes (offline, no WebGL) still gives up the page. */
const GIVE_UP_MS = 8000
/** One loop of the mark. */
const PLAY_MS = 4000
/** Repeated by LandingLoader.module.css. */
const LEAVE_MS = 480

const PHASE_MS: Record<LandingLoaderPhase, number | null> = {
  loading: GIVE_UP_MS,
  play: PLAY_MS,
  hold: null,
  leaving: LEAVE_MS,
}

/** The landing's loading screen: up from the first render when `withPage`, until the map has drawn its tiles. */
export function useLandingLoader(withPage: boolean) {
  const [phase, setPhase] = useState<LandingLoaderPhase | null>(() => (withPage ? 'loading' : null))

  useEffect(() => {
    const ms = phase && PHASE_MS[phase]
    if (!ms) return
    const timer = window.setTimeout(() => setPhase(phase === 'leaving' ? null : 'leaving'), ms)
    return () => window.clearTimeout(timer)
  }, [phase])

  const previewing = phase === 'play' || phase === 'hold'
  useEffect(() => {
    if (!previewing) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) setPhase('leaving')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [previewing])

  const onMapReady = useCallback((stage: 'loaded' | 'painted') => {
    if (stage === 'painted') setPhase((current) => (current === 'loading' ? 'leaving' : current))
  }, [])
  const preview = useCallback((next: 'play' | 'hold') => setPhase(next), [])
  const dismiss = useCallback(() => setPhase((current) => (current === 'loading' ? current : 'leaving')), [])

  return { phase, onMapReady, preview, dismiss }
}

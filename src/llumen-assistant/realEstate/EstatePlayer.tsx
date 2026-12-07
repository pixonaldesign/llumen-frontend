import { useEffect, useRef, useState, type RefObject } from 'react'
import { StoryTimeSeries } from '../story/StoryTimeSeries'
import { TIMELINE_GRANULARITIES } from '../story/storyTimeline'
import type { EstateMapHandle } from './EstateMap'
import type { EstatePage } from './estateTypes'

const MONTH = TIMELINE_GRANULARITIES.find((granularity) => granularity.id === 'month')!
const STEP_MS = 900
/** Lets the page's flight and grow finish before the pillars start moving. */
const START_MS = 2600
/** How long the last frame holds before the run plays again. */
const HOLD_MS = 2400

/**
 * A page's time series above Map Data: plays the scene's pillars through their frames, over and over until
 * paused, each step gliding from the frame before; a picked or scrubbed frame lands at once. `jump` moves
 * it to a frame (and pauses) whenever it changes.
 */
export function EstatePlayer({
  player,
  mapRef,
  jump,
}: {
  player: NonNullable<EstatePage['player']>
  mapRef: RefObject<EstateMapHandle | null>
  jump: number | null
}) {
  const frameCount = player.labels.length
  const last = frameCount - 1
  const [state, setState] = useState({ frame: jump ?? 0, playing: true, started: false })
  const [speed, setSpeed] = useState(1)
  const stepMs = Math.round(STEP_MS / speed)
  const fromRef = useRef(state.frame)
  const jumpRef = useRef(jump)

  if (jumpRef.current !== jump) {
    jumpRef.current = jump
    if (jump !== null) setState({ frame: jump, playing: false, started: true })
  }

  useEffect(() => {
    if (!state.playing || last < 1) return
    const timer = window.setTimeout(
      () => setState((current) => ({ ...current, frame: current.frame >= last ? 0 : current.frame + 1, started: true })),
      !state.started ? START_MS : state.frame >= last ? HOLD_MS : stepMs,
    )
    return () => window.clearTimeout(timer)
  }, [state, last, stepMs])

  useEffect(() => {
    const set = (frame: number) => mapRef.current?.setPlayerTime(frame)
    const from = fromRef.current
    fromRef.current = state.frame
    if (!state.playing || state.frame !== from + 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      set(state.frame)
      return
    }
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / stepMs)
      set(from + t)
      if (t < 1) raf = window.requestAnimationFrame(tick)
    }
    tick(start)
    return () => window.cancelAnimationFrame(raf)
  }, [mapRef, state.frame, state.playing, stepMs])

  useEffect(() => () => mapRef.current?.setPlayerTime(null), [mapRef])

  return (
    <StoryTimeSeries
      range={{ id: 'player', label: 'Player', unit: (player.step ?? MONTH).unit, amount: last * (player.step ?? MONTH).step }}
      granularity={player.step ?? MONTH}
      frameCount={frameCount}
      frame={state.frame}
      playing={state.playing}
      speed={speed}
      stepMs={stepMs}
      onFrameChange={(frame) => setState((current) => ({ ...current, frame, started: true }))}
      onPlayingChange={(playing) =>
        setState((current) => ({ ...current, playing, started: true, frame: playing && current.frame >= last ? 0 : current.frame }))
      }
      onSpeedChange={setSpeed}
      frameLabel={(frame) => player.labels[frame]}
      editable={false}
    />
  )
}

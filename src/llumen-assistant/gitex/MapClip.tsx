/**
 * Shows a full-size layer through a window: the dashboard's map cell. The layer keeps its size (a map
 * under it never resizes); the window is the outer box scaled down onto `rect`, and the inner box scales
 * back up by the same amount, so moving or resizing the window costs two transforms a frame.
 */
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import css from './MapClip.module.css'

/** Within the clip's own box, in px. `instant` moves the window there without easing, as scrolling does. */
export type ClipRect = { x: number; y: number; width: number; height: number; instant?: boolean }

type Frame = ClipRect & { radius: number }

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function MapClip({
  rect,
  radius = 12,
  duration = 700,
  className,
  children,
}: {
  /** The window; the whole box when null. */
  rect: ClipRect | null
  radius?: number
  duration?: number
  className?: string
  children: ReactNode
}) {
  const outerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<Frame | null>(null)
  const tweenRef = useRef(0)

  const full = (): Frame => {
    const el = outerRef.current
    return { x: 0, y: 0, width: el?.offsetWidth ?? 0, height: el?.offsetHeight ?? 0, radius: 0 }
  }

  const apply = (frame: Frame) => {
    const outer = outerRef.current
    const inner = innerRef.current
    if (!outer || !inner) return
    frameRef.current = frame
    const whole = full()
    if (!whole.width || !whole.height) return
    const atRest = frame.x === 0 && frame.y === 0 && frame.width === whole.width && frame.height === whole.height
    if (atRest) {
      outer.style.translate = ''
      outer.style.scale = ''
      inner.style.translate = ''
      inner.style.scale = ''
      outer.style.borderRadius = ''
      return
    }
    const sx = Math.max(frame.width, 1) / whole.width
    const sy = Math.max(frame.height, 1) / whole.height
    /*
     * `translate` and `scale` rather than `transform`: Mapbox divides its container's size by the first
     * `transform` scale it finds above it, which here would be the inner box's half of a pair that cancels out.
     */
    outer.style.translate = `${frame.x}px ${frame.y}px`
    outer.style.scale = `${sx} ${sy}`
    inner.style.translate = `${-frame.x / sx}px ${-frame.y / sy}px`
    inner.style.scale = `${1 / sx} ${1 / sy}`
    outer.style.borderRadius = `${frame.radius / sx}px / ${frame.radius / sy}px`
  }

  /* The first window applies at once; later ones glide there from wherever the last one is. */
  useLayoutEffect(() => {
    const target: Frame = rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height, radius } : full()
    const from = frameRef.current
    window.cancelAnimationFrame(tweenRef.current)
    if (!from || rect?.instant || reducedMotion() || duration <= 0) {
      apply(target)
      return
    }
    const begin = performance.now()
    const step = (now: number) => {
      const t = easeInOut(Math.min(1, (now - begin) / duration))
      const mix = (a: number, b: number) => a + (b - a) * t
      apply({
        x: mix(from.x, target.x),
        y: mix(from.y, target.y),
        width: mix(from.width, target.width),
        height: mix(from.height, target.height),
        radius: mix(from.radius, target.radius),
      })
      if (t < 1) tweenRef.current = window.requestAnimationFrame(step)
    }
    tweenRef.current = window.requestAnimationFrame(step)
    // `apply` and `full` read refs only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rect?.x, rect?.y, rect?.width, rect?.height, rect?.instant, rect === null, radius, duration])

  /* The box itself resized: hold the whole box when unclipped. */
  useEffect(() => {
    const outer = outerRef.current
    if (!outer) return
    const observer = new ResizeObserver(() => {
      if (!rect) apply(full())
      else if (frameRef.current) apply(frameRef.current)
    })
    observer.observe(outer)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rect === null])

  useEffect(() => () => window.cancelAnimationFrame(tweenRef.current), [])

  return (
    <div ref={outerRef} className={[css.outer, className].filter(Boolean).join(' ')}>
      <div ref={innerRef} className={css.inner}>
        {children}
      </div>
    </div>
  )
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import type { WalkthroughData } from './render'
import { assetHref } from './routes'

/**
 * Swiss walkthrough: the screenshot on the left drives the module; the step list beside it scrolls inside
 * itself, separated by rules, with a white rule on the current step and faded edges where more steps continue.
 */
export function Walkthrough({ data }: { data: WalkthroughData }) {
  const { steps } = data
  const [i, setI] = useState(0)
  const [fade, setFade] = useState({ t: false, b: false })
  const listRef = useRef<HTMLOListElement>(null)
  const step = steps[i]
  const src = (img: string) => assetHref(`img/${img}`)

  const show = (k: number) => setI(Math.max(0, Math.min(steps.length - 1, k)))

  useEffect(() => {
    steps.forEach((s) => {
      const im = new Image()
      im.src = src(s.img)
    })
  }, [steps])

  // Keep the current step in view inside the list, clear of the fade.
  useLayoutEffect(() => {
    const ol = listRef.current
    const li = ol?.children[i] as HTMLElement | undefined
    if (!ol || !li) return
    const pad = 48
    const top = li.offsetTop
    const bottom = top + li.offsetHeight
    if (top - pad < ol.scrollTop) ol.scrollTo({ top: Math.max(0, top - pad), behavior: 'smooth' })
    else if (bottom + pad > ol.scrollTop + ol.clientHeight) ol.scrollTo({ top: bottom + pad - ol.clientHeight, behavior: 'smooth' })
  }, [i])

  useEffect(() => {
    const ol = listRef.current
    if (!ol) return
    const sync = () =>
      setFade({ t: ol.scrollTop > 2, b: ol.scrollTop + ol.clientHeight < ol.scrollHeight - 2 })
    sync()
    ol.addEventListener('scroll', sync, { passive: true })
    const ro = new ResizeObserver(sync)
    ro.observe(ol)
    return () => {
      ol.removeEventListener('scroll', sync)
      ro.disconnect()
    }
  }, [])

  return (
    <div
      className="wt"
      aria-label={data.label ?? 'Walkthrough'}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') show(i + 1)
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') show(i - 1)
        else return
        e.preventDefault()
      }}
    >
      <figure className="main" aria-live="polite">
        <div className="fr" style={{ aspectRatio: data.ratio ?? '780 / 690' }}>
          <img src={src(step.img)} alt={`Screen: ${step.t}`} />
          {step.p.map(([x, y], n) => (
            <span key={n} className="pin" style={{ left: `${x}%`, top: `${y}%` }}>
              {n + 1}
            </span>
          ))}
        </div>
        <div className="nav2">
          <span className="cnt">
            Step {i + 1} of {steps.length}
          </span>
          <button type="button" aria-label="Previous step" disabled={i === 0} onClick={() => show(i - 1)}>
            <ArrowLeft size={20} weight="regular" />
          </button>
          <button type="button" aria-label="Next step" disabled={i === steps.length - 1} onClick={() => show(i + 1)}>
            <ArrowRight size={20} weight="regular" />
          </button>
        </div>
        <figcaption className="leg">
          {step.p.map(([, , text], n) => (
            <p key={n}>
              <span>{n + 1}</span>
              {text}
            </p>
          ))}
        </figcaption>
      </figure>
      <div className="side">
        <ol ref={listRef} className={`lst${fade.t ? ' fade-t' : ''}${fade.b ? ' fade-b' : ''}`} aria-label="Steps">
          {steps.map((s, k) => (
            <li key={k} className={k === i ? 'on' : undefined}>
              <button type="button" aria-current={k === i ? 'step' : undefined} onClick={() => show(k)}>
                <span className="c">{String(k + 1).padStart(2, '0')}</span>
                <span className="t">
                  {s.t}
                  {s.o ? <em>Optional</em> : null}
                </span>
                <span className="d">{s.d}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

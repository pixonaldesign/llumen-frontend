import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { imgSrc, toMark, useActiveMark } from './marks'
import { inline, type WalkthroughData } from './render'
import { Legend, MarkLayer, Screen } from './Shot'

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
  const ids = useId()
  const st = useActiveMark()
  const marks = step.p.map(toMark)
  // The plate keeps one shape for every step: the tallest screenshot's, or the crop ratio of older walkthroughs.
  const sized = steps.filter((s) => s.w && s.h)
  const ratio =
    data.ratio ?? (sized.length ? `${Math.min(...sized.map((s) => s.w! / s.h!)).toFixed(4)}` : '780 / 690')

  const show = (k: number) => {
    st.set(null)
    setI(Math.max(0, Math.min(steps.length - 1, k)))
  }

  useEffect(() => {
    steps.forEach((s) => {
      const im = new Image()
      im.src = imgSrc(s.img)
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
        <div className="plate" style={{ aspectRatio: ratio }}>
          <Screen img={step.img} alt={`Screen: ${step.t}`} w={step.w} h={step.h} fill>
            <MarkLayer marks={marks} {...st} ids={ids} />
          </Screen>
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
        {marks.length ? (
          <figcaption>
            <Legend marks={marks} {...st} className="leg" />
          </figcaption>
        ) : null}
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
                <span className="d" dangerouslySetInnerHTML={{ __html: inline(s.d) }} />
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

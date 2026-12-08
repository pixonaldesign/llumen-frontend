import { useId, type CSSProperties } from 'react'
import { anchor, imgSrc, toMark, useActiveMark } from './marks'
import { inline, type Mark, type ShotData } from './render'

type ActiveProps = {
  marks: Mark[]
  active: number | null
  /** Where the focus came from: the image shows a tooltip, the legend only highlights. */
  from: 'img' | 'leg' | null
  set: (k: number | null, from?: 'img' | 'leg') => void
}

/** Boxes and numbered tags drawn over a screenshot, with a tooltip on the one under the pointer. */
export function MarkLayer({ marks, active, from, set, ids }: ActiveProps & { ids: string }) {
  const leave = () => set(null)
  return (
    <div className={`mk${active !== null ? ' focus' : ''}`}>
      {/* Boxes are clipped to the screen so the focus spotlight stays inside it; tags and tooltips may overhang. */}
      <div className="bxs">
        {marks.map((m, k) =>
          m.b ? (
            <span
              key={k}
              className={`bx${active === k ? ' on' : ''}`}
              style={{ left: `${m.b[0]}%`, top: `${m.b[1]}%`, width: `${m.b[2]}%`, height: `${m.b[3]}%` }}
              onMouseEnter={() => set(k, 'img')}
              onMouseLeave={leave}
            />
          ) : null,
        )}
      </div>
      {marks.map((m, k) => {
        const a = anchor(m)
        const on = active === k
        return (
          <button
            key={k}
            type="button"
            className={`tag${m.b ? '' : ' pt'}${on ? ' on' : ''}`}
            style={{ left: `${a.x}%`, top: `${a.y}%` }}
            aria-describedby={on && from === 'img' ? `${ids}-${k}` : undefined}
            aria-label={`Mark ${k + 1}`}
            onMouseEnter={() => set(k, 'img')}
            onMouseLeave={leave}
            onFocus={() => set(k, 'img')}
            onBlur={leave}
          >
            {k + 1}
          </button>
        )
      })}
      {active !== null && from === 'img' && marks[active] ? <Tip m={marks[active]} id={`${ids}-${active}`} /> : null}
    </div>
  )
}

function Tip({ m, id }: { m: Mark; id: string }) {
  const [x, y, w, h] = m.b ?? [m.x ?? 0, m.y ?? 0, 0, 0]
  const below = y < 22
  const style: CSSProperties = below ? { top: `calc(${y + h}% + 10px)` } : { bottom: `calc(${100 - y}% + 18px)` }
  if (x + w / 2 > 55) style.right = `${Math.max(0, 100 - (x + w))}%`
  else style.left = `${Math.max(0, x)}%`
  return <div role="tooltip" id={id} className="tip" style={style} dangerouslySetInnerHTML={{ __html: inline(m.t) }} />
}

export function Legend({ marks, active, set, className = 'marks' }: ActiveProps & { className?: string }) {
  return (
    <ol className={className} onMouseLeave={() => set(null)}>
      {marks.map((m, k) => (
        <li
          key={k}
          className={active === k ? 'on' : undefined}
          onMouseEnter={() => set(k, 'leg')}
          onFocus={() => set(k, 'leg')}
          onBlur={() => set(null)}
          tabIndex={0}
        >
          <span className="n">{k + 1}</span>
          <span className="lt" dangerouslySetInnerHTML={{ __html: inline(m.t) }} />
        </li>
      ))}
    </ol>
  )
}

/** The screenshot, sized to its own shape and never upscaled, inside a padded plate. */
export function Screen({
  img,
  alt,
  w,
  h,
  children,
  fill,
}: {
  img: string
  alt: string
  w?: number
  h?: number
  children?: React.ReactNode
  /** Size of the frame when it is set by the module rather than the image (container units). */
  fill?: boolean
}) {
  const r = w && h ? w / h : undefined
  const style: CSSProperties = fill
    ? { aspectRatio: r ? `${w} / ${h}` : undefined, width: r ? `min(100cqw, ${r} * 100cqh)` : '100%', height: r ? undefined : '100%' }
    : { aspectRatio: `${w} / ${h}`, width: `min(100%, ${w}px, ${r} * 72vh)` }
  return (
    <div className="scr" style={style}>
      <img src={imgSrc(img)} alt={alt} loading="lazy" decoding="async" />
      {children}
    </div>
  )
}

/** An annotated screenshot: the image with its marks on the left, the legend on the right; hover either side to focus. */
export function Shot({ data }: { data: ShotData }) {
  const ids = useId()
  const marks = data.p.map(toMark)
  const st = useActiveMark()
  return (
    <figure className={`shot${marks.length ? '' : ' plain'}`}>
      <div className="plate">
        <Screen img={data.img} alt={data.alt ?? ''} w={data.w} h={data.h}>
          <a className="full" href={imgSrc(data.img)} target="_blank" rel="noreferrer" aria-label="Open image full size" />
          <MarkLayer marks={marks} {...st} ids={ids} />
        </Screen>
      </div>
      {marks.length ? <Legend marks={marks} {...st} /> : null}
      {data.cap ? <figcaption dangerouslySetInnerHTML={{ __html: inline(data.cap) }} /> : null}
    </figure>
  )
}

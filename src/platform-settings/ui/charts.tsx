import { useState, type CSSProperties } from 'react'
import { useRevealScrollbarOnScroll } from '../../llumen-assistant/useRevealScrollbarOnScroll'
import { spreadLabels, ticksTo } from './chartScale'
import { Button } from './controls'
import styles from './charts.module.css'

export type Series = { name: string; /** A data colour token. */ color: string }
export type Point = { label: string; values: readonly number[] }

const colored = (series: Series) => ({ '--series': `var(${series.color})` }) as CSSProperties

/**
 * Columns over time, split by series from the bottom up. Hovering, or the arrow keys while focused, reads out one
 * column; the same numbers are also there as a table.
 */
export function StackedColumns({
  label,
  series,
  points,
  format,
  tracked,
  title,
  description,
}: {
  label: string
  /** A card title on the legend's own line, for a chart that is the whole card. */
  title?: string
  description?: string
  series: readonly Series[]
  points: readonly Point[]
  format: (value: number) => string
  /** Draws each column's full height behind it, as Figma's access chart does. */
  tracked?: boolean
}) {
  const [at, setAt] = useState<number | null>(null)
  const [asTable, setAsTable] = useState(false)
  const scrollRef = useRevealScrollbarOnScroll()
  const totals = points.map((point) => point.values.reduce((sum, value) => sum + value, 0))
  const ticks = ticksTo(Math.max(0, ...totals))
  const top = ticks[ticks.length - 1]
  const current = at === null ? undefined : points[at]
  const share = at === null ? 0 : (at + 0.5) / points.length
  return (
    <>
      <div className={styles.head} data-titled={title ? true : undefined}>
        {title ? (
          <div className={styles.titles}>
            <h2>{title}</h2>
            {description ? <p>{description}</p> : null}
          </div>
        ) : null}
        <ul className={styles.legend} aria-label="Legend">
          {series.map((item) => (
            <li key={item.name} style={colored(item)}>
              {item.name}
            </li>
          ))}
        </ul>
        <Button size="sm" variant="flat" onClick={() => setAsTable(!asTable)}>
          {asTable ? 'View as chart' : 'View as table'}
        </Button>
      </div>
      {asTable ? (
        <div ref={scrollRef} className={styles.table}>
          <table aria-label={label}>
            <thead>
              <tr>
                <th scope="col">Time</th>
                {series.map((item) => (
                  <th key={item.name} scope="col">
                    {item.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {points.map((point, index) => (
                <tr key={index}>
                  <td>{point.label}</td>
                  {point.values.map((value, which) => (
                    <td key={series[which].name}>{format(value)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={styles.frame}>
          <div className={styles.scale} aria-hidden>
            {ticks.map((tick) => (
              <span key={tick} style={{ bottom: `${(tick / top) * 100}%` }}>
                {format(tick)}
              </span>
            ))}
          </div>
          <div
            className={styles.plot}
            role="group"
            aria-label={`${label}. Use the arrow keys to read each column.`}
            tabIndex={0}
            onPointerMove={(event) => {
              const box = event.currentTarget.getBoundingClientRect()
              setAt(Math.max(0, Math.min(points.length - 1, Math.floor(((event.clientX - box.left) / box.width) * points.length))))
            }}
            onPointerLeave={() => setAt(null)}
            onBlur={() => setAt(null)}
            onKeyDown={(event) => {
              const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
              if (!step) return
              event.preventDefault()
              setAt(at === null ? (step > 0 ? 0 : points.length - 1) : Math.max(0, Math.min(points.length - 1, at + step)))
            }}
          >
            {ticks.map((tick) => (
              <span key={tick} className={styles.grid} style={{ bottom: `${(tick / top) * 100}%` }} />
            ))}
            {points.map((point, index) => {
              const last = point.values.findLastIndex((value) => value > 0)
              return (
                <div key={index} className={styles.band} data-tracked={tracked || undefined} data-current={index === at || undefined}>
                  {point.values.map((value, which) =>
                    value > 0 ? (
                      <span
                        key={series[which].name}
                        className={styles.mark}
                        data-end={which === last || undefined}
                        style={{ ...colored(series[which]), height: `calc(${(value / top) * 100}% - ${which === last ? 0 : 1}px)` }}
                      />
                    ) : null,
                  )}
                </div>
              )
            })}
            {current ? (
              <div className={styles.tip} role="status" style={share > 0.5 ? { right: `calc(${(1 - share) * 100}% + 16px)` } : { left: `calc(${share * 100}% + 16px)` }}>
                {current.label}
                {series.map((item, which) => (
                  <div key={item.name} style={colored(item)}>
                    <strong>{format(current.values[which])}</strong>
                    {item.name}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <div className={styles.times} aria-hidden>
            {spreadLabels(points.length, 6).map((index) => (
              <span key={index} style={{ left: `${((index + 0.5) / points.length) * 100}%` }}>
                {points[index].label}
              </span>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

/** One measure compared across names, longest first. */
export function Bars({ label, items, format }: { label: string; items: readonly { name: string; value: number }[]; format: (value: number) => string }) {
  const most = Math.max(...items.map((item) => item.value), 1)
  return (
    <dl className={styles.bars} aria-label={label}>
      {[...items]
        .sort((a, b) => b.value - a.value)
        .map((item) => (
          <div key={item.name}>
            <dt title={item.name}>{item.name}</dt>
            <dd>
              <div className={styles.bar} style={{ width: `${(item.value / most) * 100}%` }} />
            </dd>
            <dd className={styles.value}>{format(item.value)}</dd>
          </div>
        ))}
    </dl>
  )
}

import { useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import styles from './KpiGridView.module.css'

export type StatusTone = 'positive' | 'warning' | 'negative' | 'neutral'

/** One KPI in a grid: its label, value and status badge. */
export type KpiTile = {
  label: string
  /** Set after the label, quieter. */
  note?: string
  value: string
  unit?: string
  status: string
  tone: StatusTone
  /** Replaces the tone's badge colour. */
  color?: string
}

type KpiGridViewProps = {
  title?: string
  tiles: KpiTile[]
  caption?: string
  /** Set by the asset's own setting; otherwise the number of KPIs decides. */
  columns?: number
  showStatus?: boolean
  /** Lights the cells whose tone is negative. */
  highlightCritical?: boolean
  cellClassName?: string
}

/** Scroll speed for an overflowing KPI value on hover, in px per second. */
const KPI_SCROLL_PX_PER_S = 48

/**
 * A KPI value that never truncates. When it is wider than its box (it shares the line with the badge in short
 * cells), the hidden end alpha-fades out instead of an ellipsis, and hovering the cell scrolls the value to its end.
 */
function KpiValue({ title, children }: { title: string; children: ReactNode }) {
  const boxRef = useRef<HTMLSpanElement>(null)
  const textRef = useRef<HTMLSpanElement>(null)
  const [overflow, setOverflow] = useState(0)

  useLayoutEffect(() => {
    const box = boxRef.current
    const text = textRef.current
    if (!box || !text) return
    const measure = () => setOverflow(Math.max(0, Math.ceil(text.scrollWidth - box.clientWidth)))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(box)
    ro.observe(text)
    return () => ro.disconnect()
  }, [])

  const style =
    overflow > 0
      ? ({
          '--kpi-overflow': `${overflow}px`,
          '--kpi-scroll-ms': `${Math.max(600, Math.round(((overflow + 20) / KPI_SCROLL_PX_PER_S) * 1000))}ms`,
        } as CSSProperties)
      : undefined

  return (
    <span ref={boxRef} className={styles.kpiValue} data-overflow={overflow > 0 ? '' : undefined} style={style} title={overflow > 0 ? title : undefined}>
      <span ref={textRef} className={styles.kpiValueText}>
        {children}
      </span>
    </span>
  )
}

/**
 * Label, value and status badge per KPI, set straight on the card: rules separate the cells instead of each KPI
 * getting its own box. Every cell carries a rule along its top, the width of its own column, and column rules sit
 * in the gutter, stopping short of the row rules, so no two rules touch. The caption sits behind a rule of its own.
 *
 * The one KPI grid: Studio cards, assistant reply cards and the asset builder's preview all draw it, in any
 * container that gives it a height.
 */
export function KpiGridView({
  title,
  tiles,
  caption,
  columns,
  showStatus = true,
  highlightCritical = false,
  cellClassName,
}: KpiGridViewProps) {
  const n = tiles.length
  // Two and four KPIs fill two columns; any other count past one takes three.
  const cols = columns ?? (n === 3 || n > 4 ? 3 : Math.min(n, 2))
  const rows = Math.ceil(n / cols)
  return (
    <div className={styles.kpiLayout}>
      {title ? (
        <p className={styles.head}>
          <span className={styles.title}>{title}</span>
        </p>
      ) : null}
      <div
        className={styles.kpiGrid}
        data-columns={cols}
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
      >
        {tiles.map((tile, i) => (
          <div
            key={tile.label}
            className={cellClassName ? `${styles.kpiCell} ${cellClassName}` : styles.kpiCell}
            style={{ '--i': `${i * 60}ms`, ...(tile.color ? { '--kpi-tone': tile.color } : null) } as CSSProperties}
            data-tone={tile.tone}
            data-highlight={highlightCritical && tile.tone === 'negative' ? '' : undefined}
            data-row-rule={title || i >= cols ? '' : undefined}
            data-column-rule={i % cols < cols - 1 && i + 1 < n ? '' : undefined}
          >
            <div className={styles.kpiInner}>
              <span className={styles.kpiLabel}>
                {tile.label}
                {tile.note ? <span className={styles.kpiNote}> · {tile.note}</span> : null}
              </span>
              <span className={styles.kpiRow}>
                <KpiValue title={tile.unit ? `${tile.value} ${tile.unit}` : tile.value}>
                  {tile.value}
                  {tile.unit ? <span className={styles.kpiUnit}>{tile.unit}</span> : null}
                </KpiValue>
                {showStatus && tile.status ? (
                  <span className={styles.kpiBadge} title={tile.status}>
                    <span className={styles.kpiBadgeText}>{tile.status}</span>
                  </span>
                ) : null}
              </span>
            </div>
          </div>
        ))}
      </div>
      {caption ? <p className={styles.kpiCaption}>{caption}</p> : null}
    </div>
  )
}

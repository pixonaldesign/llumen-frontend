/**
 * The real-estate story's insight cards, drawn with the story cards' own type and chart styles: one
 * body per `EstateCard` kind, coloured from the Create Asset palettes. The card shell and its hover
 * actions are the story view's.
 */
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import styles from '../story/StoryView.module.css'
import { formatCount } from '../story/StoryCharts'
import { StorySummaryText } from '../story/StorySummaryText'
import { SUMMARY_REGENERATE_MS } from '../story/storySummary'
import { HORIZON_COLOR, HORIZON_LABEL } from '../municipality/dmShared'
import { STATUS, TONE_ACCENT, category, type EstateCard, type Status, type Tone } from './estateTypes'
import css from './EstateCards.module.css'

type CardOf<K extends EstateCard['kind']> = Extract<EstateCard, { kind: K }>

const statusColor = (status: Status | undefined, fallback: string) => (status ? STATUS[status] : fallback)

const toneOf = (card: EstateCard): Tone => card.tone ?? 'blue'

function Title({ card }: { card: EstateCard }) {
  return <p className={styles.visualTitle}>{card.title}</p>
}

function Kpi({ value, unit }: { value: string; unit?: string }) {
  return (
    <p className={styles.visualValue}>
      <strong>{value}</strong>
      {unit ? <span>{unit}</span> : null}
    </p>
  )
}

function Legend({ items }: { items: { name: string; color: string; dashed?: boolean }[] }) {
  return (
    <div className={`${styles.chartLegend} ${css.legend}`}>
      {items.map((item) => (
        <span key={item.name}>
          <i
            className={item.dashed ? styles.swatchPlanned : styles.swatchProjected}
            style={item.dashed ? undefined : { background: item.color }}
          />
          {item.name}
        </span>
      ))}
    </div>
  )
}

function Kpis({ card }: { card: CardOf<'kpis'> }) {
  if (card.boxed) {
    return (
      <div className={css.kpisBoxed}>
        {card.tiles.map((tile) => (
          <div key={tile.label} className={css.kpiBox}>
            <p className={css.kpiBoxLabel}>{tile.label}</p>
            <p className={css.kpiBoxValue}>
              {tile.value}
              {tile.unit === '%' ? '%' : tile.unit ? <span> {tile.unit}</span> : null}
            </p>
            {tile.note ? <p className={css.kpiNote}>{tile.note}</p> : null}
          </div>
        ))}
      </div>
    )
  }
  return (
    <div
      className={css.kpis}
      style={{ '--kpi-cols': card.tiles.length } as CSSProperties}
      data-dense={card.tiles.length > 2 || undefined}
    >
      {card.tiles.map((tile) => (
        <div key={tile.label} className={css.kpi}>
          <Kpi value={tile.value} unit={tile.unit} />
          <p className={css.kpiLabel}>{tile.label}</p>
          {tile.note ? <p className={css.kpiNote}>{tile.note}</p> : null}
        </div>
      ))}
    </div>
  )
}

function Progress({ card }: { card: CardOf<'progress'> }) {
  const accent = TONE_ACCENT[toneOf(card)]
  return (
    <div className={css.rows}>
      {card.rows.map((row) => (
        <div key={row.label} className={css.progressRow}>
          <div className={styles.seriesRow}>
            <span>{row.label}</span>
            <b>
              {row.value} <span className={css.muted}>{row.target}</span>
            </b>
          </div>
          <div className={css.track}>
            <span className={css.fill} style={{ width: `${Math.min(100, row.pct)}%`, background: row.color ?? accent }} />
          </div>
        </div>
      ))}
    </div>
  )
}

/** A smooth path through `points` in the chart's 0–100 box, broken where a point is null. */
function linePath(points: (number | null)[], yMax: number) {
  const x = (i: number) => (points.length === 1 ? 50 : (i / (points.length - 1)) * 100)
  const y = (v: number) => 100 - (v / yMax) * 100
  const runs: [number, number][][] = []
  let run: [number, number][] = []
  points.forEach((value, i) => {
    if (value === null) {
      if (run.length) runs.push(run)
      run = []
      return
    }
    run.push([x(i), y(value)])
  })
  if (run.length) runs.push(run)
  return runs.map((pts) => {
    let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`
    for (let i = 1; i < pts.length; i += 1) {
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      const dx = (x1 - x0) / 3
      d += ` C${(x0 + dx).toFixed(2)} ${y0.toFixed(2)} ${(x1 - dx).toFixed(2)} ${y1.toFixed(2)} ${x1.toFixed(2)} ${y1.toFixed(2)}`
    }
    return { d, first: pts[0][0], last: pts[pts.length - 1][0] }
  })
}

function LineChart({ card, flat = false }: { card: CardOf<'line'>; flat?: boolean }) {
  const gradientId = useId()
  const tone = toneOf(card)
  const solid = card.series.filter((series) => !series.dashed)
  const colorOf = (series: CardOf<'line'>['series'][number]) =>
    series.dashed
      ? 'rgba(255,255,255,0.72)'
      : (series.color ?? (solid.length === 1 ? TONE_ACCENT[tone] : category(solid.indexOf(series), tone)))
  const areaColor = solid[0] ? colorOf(solid[0]) : TONE_ACCENT[tone]
  const ticks = card.yLabels.map((_, index) => (card.yLabels.length === 1 ? 0 : (index / (card.yLabels.length - 1)) * 100))
  const area = solid[0] ? linePath(solid[0].points, card.yMax)[0] : null
  return (
    <>
      {card.kpi ? <Kpi {...card.kpi} /> : null}
      <Legend items={card.series.map((series) => ({ name: series.name, color: colorOf(series), dashed: series.dashed }))} />
      <div className={styles.chart}>
        <div className={styles.chartMain}>
          <div className={styles.yAxis}>
            {card.yLabels.map((label) => (
              <i key={label} className={styles.yAxisSizer} aria-hidden>
                {label}
              </i>
            ))}
            {card.yLabels.map((label, index) => (
              <span key={label} style={{ top: `${ticks[index]}%` }}>
                {label}
              </span>
            ))}
          </div>
          <svg className={styles.chartSvg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={areaColor} stopOpacity="0.42" />
                <stop offset="100%" stopColor={areaColor} stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {ticks.map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="100"
                y2={y}
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {area ? (
              <path
                d={`${area.d} L${area.last} 100 L${area.first} 100 Z`}
                fill={flat ? areaColor : `url(#${gradientId})`}
                fillOpacity={flat ? 0.14 : undefined}
              />
            ) : null}
            {card.series.map((series) =>
              linePath(series.points, card.yMax).map((run, index) => (
                <path
                  key={`${series.name}-${index}`}
                  d={run.d}
                  fill="none"
                  stroke={colorOf(series)}
                  strokeWidth={series.dashed ? 1.25 : 1.75}
                  strokeDasharray={series.dashed ? '3.5 3' : undefined}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              )),
            )}
          </svg>
        </div>
        <div className={styles.chartX}>
          {card.x.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </div>
    </>
  )
}

/** A trend line over a faint fill, filling the room it is given. */
export function Sparkline({ points, color, className = css.spark }: { points: number[]; color: string; className?: string }) {
  const gradientId = useId()
  const run = linePath(points, Math.max(...points, 1) * 1.15)[0]
  if (!run) return null
  return (
    <svg className={className} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.32" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${run.d} L${run.last} 100 L${run.first} 100 Z`} fill={`url(#${gradientId})`} />
      <path
        d={run.d}
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/** The largest 1, 2 or 5 step (times a power of ten) that fits about six times under `max`. */
function axisStep(max: number) {
  const rough = max / 6
  const power = 10 ** Math.floor(Math.log10(rough))
  return ([5, 2, 1].find((unit) => unit * power <= rough) ?? 1) * power
}

function AxisBars({ card }: { card: CardOf<'vbars'> }) {
  const [hover, setHover] = useState<number | null>(null)
  const accent = TONE_ACCENT[toneOf(card)]
  const max = Math.max(...card.bars.map((bar) => bar.value), 1)
  const step = axisStep(max)
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, index) => index * step)
  const hovered = hover === null ? null : card.bars[hover]
  return (
    <div className={`${css.stack} ${css.axisBars}`}>
      <div className={css.stackY} aria-hidden>
        {ticks.map((tick) => (
          <span key={tick} style={{ top: `${100 - (tick / max) * 100}%` }}>
            {tick.toLocaleString('en-US')}
          </span>
        ))}
      </div>
      <div className={`${css.stackPlot} ${css.axisPlot}`} onMouseLeave={() => setHover(null)}>
        {ticks.map((tick) => (
          <i key={tick} className={css.axisGrid} style={{ bottom: `${(tick / max) * 100}%` }} aria-hidden />
        ))}
        {card.bars.map((bar, index) => (
          <div
            key={bar.label}
            className={`${css.stackColumn}${bar.dim ? ` ${css.dimmed}` : ''}`}
            onMouseEnter={() => setHover(index)}
            aria-label={`${bar.label}: ${bar.display ?? formatCount(bar.value)}`}
          >
            <span className={css.stackPart} style={{ height: `${Math.max(1, (bar.value / max) * 100)}%`, background: bar.color ?? accent }} />
          </div>
        ))}
        {hovered ? (
          <div className={css.stackTip} style={{ left: `${((hover! + 0.5) / card.bars.length) * 100}%` }}>
            <b>{hovered.label}</b>
            <span>{hovered.display ?? formatCount(hovered.value)}</span>
          </div>
        ) : null}
      </div>
      <div className={css.stackX}>
        {card.bars.map((bar) => (
          <span key={bar.label}>{bar.label}</span>
        ))}
      </div>
    </div>
  )
}

function VBars({ card }: { card: CardOf<'vbars'> }) {
  const accent = TONE_ACCENT[toneOf(card)]
  const max = Math.max(...card.bars.map((bar) => bar.value))
  if (card.axis) return <AxisBars card={card} />
  return (
    <>
      {card.kpi ? <Kpi {...card.kpi} /> : null}
      <div className={css.vbars}>
        {card.bars.map((bar) => (
          <div key={bar.label} className={`${css.vbar}${bar.dim ? ` ${css.dimmed}` : ''}`}>
            <span className={css.vbarValue}>{bar.display ?? formatCount(bar.value)}</span>
            <span className={css.vbarTrack}>
              <span
                className={css.vbarFill}
                style={{ height: `${Math.max(3, (bar.value / max) * 100)}%`, background: bar.color ?? accent }}
              />
            </span>
            <span className={css.vbarLabel}>{bar.label}</span>
          </div>
        ))}
      </div>
    </>
  )
}

function HBars({ card }: { card: CardOf<'hbars'> }) {
  const accent = TONE_ACCENT[toneOf(card)]
  const max = Math.max(...card.bars.map((bar) => bar.value))
  return (
    <>
      {card.kpi ? <Kpi {...card.kpi} /> : null}
      <div
        className={[
          css.rows,
          card.stacked && css.rowsStacked,
          card.stacked && card.kpi && !card.scroll && css.rowsSpread,
          card.scroll && css.rowsScroll,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {card.bars.map((bar) => (
          <div key={bar.label} className={[css.hbar, card.stacked && css.hbarStacked, bar.dim && css.dimmed].filter(Boolean).join(' ')}>
            <span className={css.hbarLabel}>{bar.label}</span>
            <span className={css.track}>
              <span className={css.fill} style={{ width: `${(bar.value / max) * 100}%`, background: bar.color ?? accent }} />
            </span>
            <b className={css.hbarValue}>{bar.display}</b>
          </div>
        ))}
      </div>
    </>
  )
}

function Split({ card }: { card: CardOf<'split'> }) {
  const tone = toneOf(card)
  const total = card.parts.reduce((sum, part) => sum + part.value, 0)
  const colorAt = (index: number) => card.colors?.[index] ?? category(index, tone)
  return (
    <>
      <Kpi value={card.total} unit={card.unit} />
      <div className={styles.splitBar} aria-hidden>
        {card.parts.map((part, index) => (
          <span key={part.name} className={css.splitPart} style={{ flexGrow: part.value, background: colorAt(index) }} />
        ))}
      </div>
      {card.parts.map((part, index) => (
        <div key={part.name} className={styles.seriesRow}>
          <span>
            <i className={styles.swatchTerrestrial} style={{ background: colorAt(index) }} />
            {part.name}
          </span>
          <b>
            {part.display} ({total ? ((part.value / total) * 100).toFixed(card.digits ?? 0) : 0}%)
          </b>
        </div>
      ))}
    </>
  )
}

function Grouped({ card }: { card: CardOf<'grouped'> }) {
  const max = Math.max(...card.groups.flatMap((group) => group.values))
  const tone = toneOf(card)
  const colorAt = (index: number) => card.colors?.[index] ?? category(index, tone)
  return (
    <>
      <Legend items={card.legend.map((name, index) => ({ name, color: colorAt(index) }))} />
      <div className={css.vbars}>
        {card.groups.map((group) => (
          <div key={group.label} className={`${css.vbar}${group.dim ? ` ${css.dimmed}` : ''}`}>
            <span className={css.groupBars}>
              {group.values.map((value, i) => (
                <span
                  key={card.legend[i]}
                  className={css.groupFill}
                  style={{ height: `${Math.max(3, (value / max) * 100)}%`, background: colorAt(i) }}
                  title={`${card.legend[i]}: ${value.toLocaleString('en-US')}`}
                />
              ))}
            </span>
            <span className={css.vbarLabel}>{group.label}</span>
          </div>
        ))}
      </div>
    </>
  )
}

const STACK_TICKS = [100, 80, 60, 40, 20, 0]

type BreakdownTip = { index: number; x: number; y: number; above: boolean }

/** A bar's tip opens under it in the card's top half and over it in the bottom half, so it stays inside. */
function breakdownTipAt(bar: HTMLElement, plot: HTMLElement, index: number, clientX: number): BreakdownTip {
  const box = plot.getBoundingClientRect()
  const row = bar.getBoundingClientRect()
  const above = row.top + row.height / 2 - box.top > box.height / 2
  const x = Math.min(Math.max(clientX - box.left, 80), box.width - 80)
  return { index, x, y: (above ? row.top - 6 : row.bottom + 6) - box.top, above }
}

function Breakdown({ card }: { card: CardOf<'stacked'> }) {
  const plot = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<BreakdownTip | null>(null)
  const [pinned, setPinned] = useState<BreakdownTip | null>(null)
  const tip = pinned ?? hover
  const shown = tip ? card.groups[tip.index] : null

  useEffect(() => {
    if (!pinned) return
    const away = (event: PointerEvent) => {
      if (!plot.current?.contains(event.target as Node)) setPinned(null)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPinned(null)
    }
    document.addEventListener('pointerdown', away, true)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', away, true)
      document.removeEventListener('keydown', escape)
    }
  }, [pinned])

  const toggle = (bar: HTMLElement, index: number, clientX: number) =>
    setPinned((current) => (current?.index === index ? null : breakdownTipAt(bar, plot.current!, index, clientX)))

  return (
    <>
      <Legend items={card.legend.map((name, i) => ({ name, color: card.colors[i] }))} />
      <div ref={plot} className={css.breakdown} onMouseLeave={() => setHover(null)}>
        {card.groups.map((group, index) => (
          <div key={group.label} className={css.breakdownRow}>
            <span className={css.breakdownLabel}>{group.label}</span>
            <span
              role="button"
              tabIndex={0}
              aria-pressed={pinned?.index === index}
              aria-label={`${group.label}: ${group.values.map((value, i) => `${card.legend[i]} ${value.toFixed(1)}%`).join(', ')}`}
              className={pinned?.index === index ? `${css.breakdownBar} ${css.breakdownBarPinned}` : css.breakdownBar}
              onMouseEnter={(event) => setHover(breakdownTipAt(event.currentTarget, plot.current!, index, event.clientX))}
              onMouseMove={(event) => setHover(breakdownTipAt(event.currentTarget, plot.current!, index, event.clientX))}
              onMouseLeave={() => setHover(null)}
              onClick={(event) => toggle(event.currentTarget, index, event.clientX)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                const box = event.currentTarget.getBoundingClientRect()
                toggle(event.currentTarget, index, box.left + box.width / 2)
              }}
            >
              {group.values.map((value, i) => (
                <span key={card.legend[i]} className={css.breakdownPart} style={{ flexGrow: value, background: card.colors[i] }} />
              ))}
            </span>
          </div>
        ))}
        {tip && shown ? (
          <div
            className={css.breakdownTip}
            style={{ left: tip.x, top: tip.y, transform: `translate(-50%, ${tip.above ? '-100%' : '0'})` }}
            role="tooltip"
          >
            <b>{shown.label}</b>
            {shown.values.map((value, i) => (
              <span key={card.legend[i]}>
                <i style={{ background: card.colors[i] }} />
                {card.legend[i]}
                <em>{value.toFixed(1)}%</em>
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </>
  )
}

function Stacked({ card }: { card: CardOf<'stacked'> }) {
  const [hover, setHover] = useState<number | null>(null)
  if (card.horizontal) return <Breakdown card={card} />
  const hovered = hover === null ? null : card.groups[hover]
  return (
    <div className={css.stack}>
      <div className={css.stackY} aria-hidden>
        {STACK_TICKS.map((tick) => (
          <span key={tick} style={{ top: `${100 - tick}%` }}>
            {tick}
          </span>
        ))}
      </div>
      <div className={css.stackPlot} onMouseLeave={() => setHover(null)}>
        {card.groups.map((group, index) => (
          <div
            key={group.label}
            className={css.stackColumn}
            onMouseEnter={() => setHover(index)}
            aria-label={`${group.label}: ${group.values.map((value, i) => `${card.legend[i]} ${value.toFixed(1)}%`).join(', ')}`}
          >
            {group.values.map((value, i) => (
              <span key={card.legend[i]} className={css.stackPart} style={{ height: `calc(${value}% - 2px)`, background: card.colors[i] }} />
            ))}
          </div>
        ))}
        {hovered ? (
          <div className={css.stackTip} style={{ left: `${((hover! + 0.5) / card.groups.length) * 100}%` }}>
            <b>{hovered.label}</b>
            {hovered.values.map((value, i) => (
              <span key={card.legend[i]}>
                <i style={{ background: card.colors[i] }} />
                {card.legend[i]}: {value.toFixed(1)}%
              </span>
            ))}
          </div>
        ) : null}
      </div>
      <div className={css.stackX}>
        {card.groups.map((group) => (
          <span key={group.label}>{group.label}</span>
        ))}
      </div>
    </div>
  )
}

const DONUT_GAP = 2
/** The shortest arc a slice above zero is drawn with, so the smallest shares still show. */
const DONUT_MIN_ARC = 4

/**
 * Each slice's drawn arc on a circle of `circumference`, a gap after each: its share of the room left by the
 * gaps, but no shorter than the minimum, which the larger slices give up in proportion.
 */
function donutArcs(values: number[], circumference: number) {
  const shown = values.filter((value) => value > 0)
  const room = circumference - DONUT_GAP * (shown.length > 1 ? shown.length : 0)
  const total = shown.reduce((sum, value) => sum + value, 0)
  if (!total) return values.map(() => 0)
  const raw = values.map((value) => (value / total) * room)
  const small = raw.map((arc, i) => values[i] > 0 && arc < DONUT_MIN_ARC)
  const smallRoom = DONUT_MIN_ARC * small.filter(Boolean).length
  const largeRaw = raw.reduce((sum, arc, i) => (small[i] ? sum : sum + arc), 0)
  const scale = largeRaw ? (room - smallRoom) / largeRaw : 0
  return raw.map((arc, i) => (values[i] <= 0 ? 0 : small[i] ? DONUT_MIN_ARC : arc * scale))
}

function Donut({ card }: { card: CardOf<'donut'> }) {
  const tone = toneOf(card)
  const total = card.slices.reduce((sum, slice) => sum + slice.value, 0) || 1
  const r = card.pie ? 30 : 50
  const c = 2 * Math.PI * r
  const lengths = donutArcs(
    card.slices.map((slice) => slice.value),
    c,
  )
  const gap = card.slices.filter((slice) => slice.value > 0).length > 1 ? DONUT_GAP : 0
  const offsets = lengths.map((_, i) => lengths.slice(0, i).reduce((sum, length) => sum + (length ? length + gap : 0), 0))
  const colorAt = (i: number) => card.slices[i].color ?? category(i, tone)
  const share = (value: number) => `${((value / total) * 100).toFixed(card.digits ?? 1)}%`
  return (
    <div className={card.stacked ? `${css.donut} ${css.donutStacked}` : css.donut}>
      <div className={css.donutRing}>
        <svg viewBox="0 0 120 120" aria-hidden>
          {card.slices.map((slice, i) => (
            <circle
              key={slice.name}
              cx={60}
              cy={60}
              r={r}
              fill="none"
              stroke={colorAt(i)}
              strokeWidth={card.pie ? 60 : card.stacked ? 9 : 12}
              strokeDasharray={`${lengths[i]} ${c}`}
              strokeDashoffset={-offsets[i]}
              transform="rotate(-90 60 60)"
            />
          ))}
        </svg>
        {card.pie ? null : (
          <div className={css.donutCenter} style={{ '--total-chars': card.total.length } as CSSProperties}>
            <strong>{card.total}</strong>
            <span>{card.totalLabel}</span>
          </div>
        )}
      </div>
      <div className={css.donutLegend}>
        {card.slices.map((slice, i) => (
          <div key={slice.name} className={card.stacked ? css.donutLegendItem : styles.seriesRow}>
            <span>
              <i className={styles.swatchTerrestrial} style={{ background: colorAt(i) }} />
              {slice.name}
            </span>
            <b>{card.counts ? `${slice.value.toLocaleString('en-US')} (${share(slice.value)})` : share(slice.value)}</b>
          </div>
        ))}
      </div>
    </div>
  )
}

/** The column titles stay put and only the rows scroll; both share the table's columns. */
function Table({ card }: { card: CardOf<'table'> }) {
  return (
    <div
      className={css.table}
      role="table"
      aria-label={card.title}
      style={{ gridTemplateColumns: `minmax(0, 1fr) repeat(${card.columns.length - 1}, auto) 4px` }}
    >
      <div className={css.tableHead} role="row">
        {card.columns.map((column) => (
          <span key={column} role="columnheader">
            {column}
          </span>
        ))}
      </div>
      <div className={css.tableScroll} role="rowgroup">
        {card.rows.map((row, index) => (
          <div key={`${index}-${row.cells[0]}`} className={css.tableRow} role="row">
            {row.cells.map((cell, c) => (
              <span key={c} role="cell">
                {c === card.dotColumn ? (
                  <span className={css.status}>
                    <i style={{ background: row.color ?? 'rgba(255,255,255,0.48)' }} />
                    {cell}
                  </span>
                ) : (
                  cell
                )}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function Intervention({ card }: { card: CardOf<'intervention'> }) {
  const color = HORIZON_COLOR[card.horizon]
  return (
    <div className={css.intervention} style={{ '--horizon': color } as CSSProperties}>
      <p className={css.interventionHead}>
        <span className={css.interventionCode}>{card.code}</span>
        {HORIZON_LABEL[card.horizon]}
      </p>
      <p className={css.interventionTitle}>{card.title}</p>
      <dl className={css.interventionFacts}>
        <div>
          <dt>Asset</dt>
          <dd>{card.asset}</dd>
        </div>
        <div>
          <dt>Benefit</dt>
          <dd>{card.benefit}</dd>
        </div>
      </dl>
    </div>
  )
}

function Scenario({ card, selected, onSelect }: { card: CardOf<'scenario'>; selected?: string; onSelect?: (id: string) => void }) {
  const current = selected ?? card.options[0]?.id
  return (
    <div className={css.scenarios} role="radiogroup" aria-label={card.title}>
      {card.options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={option.id === current}
          className={css.scenario}
          data-selected={option.id === current || undefined}
          onClick={() => onSelect?.(option.id)}
        >
          <span className={css.scenarioLabel}>{option.label}</span>
          <span className={css.scenarioDetail}>{option.detail}</span>
        </button>
      ))}
    </div>
  )
}

export function EstateCardBody({
  card,
  summaryStatus,
  summaryTyping = false,
  flat = false,
  scenario,
  onScenario,
}: {
  card: EstateCard
  /** The summary's "Last updated" chip. */
  summaryStatus?: ReactNode
  summaryTyping?: boolean
  /** Area charts fill with one flat tint instead of a gradient. */
  flat?: boolean
  /** The page's selected what-if, and how a scenario card picks another. */
  scenario?: string
  onScenario?: (id: string) => void
}) {
  switch (card.kind) {
    case 'intervention':
      return <Intervention card={card} />
    case 'summary':
      return (
        <>
          <h2 className={styles.summaryTitle}>{card.title}</h2>
          {summaryStatus}
          <StorySummaryText
            parts={card.parts}
            typing={summaryTyping}
            durationMs={SUMMARY_REGENERATE_MS}
            format={formatCount}
            className={styles.summaryBody}
            emphasisClassName={styles.summaryEmphasis}
            typingClassName={styles.summaryTyping}
          />
        </>
      )
    case 'cell': {
      const [, amount = card.value, unit] = /^(.+?) ([A-Z]{2,4})$/.exec(card.value) ?? []
      return (
        <>
          <p className={styles.kpiCellLabel}>{card.title}</p>
          <p
            className={`${styles.kpiCellValue} ${css.cellValue}`}
            style={{ '--value-chars': amount.length, '--unit-chars': unit ? unit.length + 1 : 0 } as CSSProperties}
          >
            {amount}
            {unit ? <span className={css.cellUnit}> {unit}</span> : null}
          </p>
          {card.badge ? (
            <span className={css.cellBadge} style={{ '--badge': card.badge.color } as CSSProperties}>
              {card.badge.label}
            </span>
          ) : null}
          <p className={styles.kpiCellNote}>{card.note}</p>
          {card.spark ? (
            <Sparkline points={card.spark} color={card.color ?? statusColor(card.status, TONE_ACCENT[toneOf(card)])} />
          ) : null}
        </>
      )
    }
    case 'section':
      return <h3 className={css.sectionTitle}>{card.title}</h3>
  }
  const body: Record<Exclude<EstateCard['kind'], 'summary' | 'cell' | 'section' | 'intervention'>, () => ReactNode> = {
    scenario: () => <Scenario card={card as CardOf<'scenario'>} selected={scenario} onSelect={onScenario} />,
    note: () => <p className={css.note}>{(card as CardOf<'note'>).text}</p>,
    specs: () => (
      <dl className={css.specs}>
        {(card as CardOf<'specs'>).items.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    ),
    kpis: () => <Kpis card={card as CardOf<'kpis'>} />,
    progress: () => <Progress card={card as CardOf<'progress'>} />,
    line: () => <LineChart card={card as CardOf<'line'>} flat={flat} />,
    vbars: () => <VBars card={card as CardOf<'vbars'>} />,
    hbars: () => <HBars card={card as CardOf<'hbars'>} />,
    split: () => <Split card={card as CardOf<'split'>} />,
    grouped: () => <Grouped card={card as CardOf<'grouped'>} />,
    stacked: () => <Stacked card={card as CardOf<'stacked'>} />,
    donut: () => <Donut card={card as CardOf<'donut'>} />,
    table: () => <Table card={card as CardOf<'table'>} />,
  }
  return (
    <>
      <Title card={card} />
      {body[card.kind]()}
    </>
  )
}

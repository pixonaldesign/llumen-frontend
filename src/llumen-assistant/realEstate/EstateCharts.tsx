/**
 * The real-estate story's insight cards, drawn with the story cards' own type and chart styles: one
 * body per `EstateCard` kind, coloured from the Create Asset palettes. The card shell and its hover
 * actions are the story view's.
 */
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import styles from '../story/StoryView.module.css'
import { formatCount } from '../story/storyChartData'
import { StorySummaryText } from '../story/StorySummaryText'
import { SUMMARY_REGENERATE_MS } from '../story/storySummary'
import { HORIZON_COLOR, HORIZON_LABEL } from '../municipality/dmShared'
import { STATUS, TONE_ACCENT, category, type EstateCard, type Status, type Tone } from './estateTypes'
import css from './EstateCards.module.css'
import { RadialDetailModal } from './RadialDetailModal'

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

/** How strongly a line chart's bands are shaded, in the chart and in its legend. */
const BAND_OPACITY = 0.22

function Legend({ items }: { items: { name: string; color: string; dashed?: boolean; band?: boolean }[] }) {
  return (
    <div className={`${styles.chartLegend} ${css.legend}`}>
      {items.map((item) => (
        <span key={item.name}>
          <i
            className={item.dashed ? styles.swatchPlanned : styles.swatchProjected}
            style={item.dashed ? undefined : { background: item.color, opacity: item.band ? BAND_OPACITY * 2.5 : undefined }}
          />
          {item.name}
        </span>
      ))}
    </div>
  )
}

function Kpis({ card }: { card: CardOf<'kpis'> }) {
  const tiles = (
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
  if (!card.mix) return tiles
  const parts = card.mix.parts.filter((part) => part.value > 0)
  return (
    <>
      {tiles}
      <div className={css.kpiMix}>
        <p className={css.kpiMixTitle}>{card.mix.title}</p>
        <div className={css.kpiMixBar} role="img" aria-label={parts.map((part) => `${part.value} ${part.label}`).join(', ')}>
          {parts.map((part) => (
            <i key={part.label} style={{ flex: part.value, background: part.color }} />
          ))}
        </div>
        <ul className={css.kpiMixKey}>
          {parts.map((part) => (
            <li key={part.label}>
              <i style={{ background: part.color }} />
              {part.label} <b>{part.value}</b>
            </li>
          ))}
        </ul>
      </div>
    </>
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

const xAt = (i: number, count: number) => (count === 1 ? 50 : (i / (count - 1)) * 100)
const yAt = (v: number, yMax: number, yMin: number) => 100 - ((v - yMin) / (yMax - yMin)) * 100

/** A smooth path through `points` in the chart's 0–100 box, broken where a point is null. */
function linePath(points: (number | null)[], yMax: number, yMin = 0) {
  const x = (i: number) => xAt(i, points.length)
  const y = (v: number) => yAt(v, yMax, yMin)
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

/** A band's outline in the chart's 0–100 box, one shape per run where both its edges have a value. */
function bandPaths(low: (number | null)[], high: (number | null)[], yMax: number, yMin: number) {
  const runs: number[][] = []
  let run: number[] = []
  low.forEach((value, i) => {
    if (value === null || high[i] == null) {
      if (run.length) runs.push(run)
      run = []
    } else run.push(i)
  })
  if (run.length) runs.push(run)
  const point = (i: number, v: number) => `${xAt(i, low.length).toFixed(2)} ${yAt(v, yMax, yMin).toFixed(2)}`
  return runs.map(
    (indices) =>
      `M${indices.map((i) => point(i, high[i]!)).join(' L')} L${[...indices].reverse().map((i) => point(i, low[i]!)).join(' L')} Z`,
  )
}

function LineChart({ card, flat = false }: { card: CardOf<'line'>; flat?: boolean }) {
  const gradientId = useId()
  const tone = toneOf(card)
  const solid = card.series.filter((series) => !series.dashed)
  const colorOf = (series: CardOf<'line'>['series'][number]) =>
    series.dashed
      ? 'rgba(255,255,255,0.72)'
      : (series.color ?? (solid.length === 1 ? TONE_ACCENT[tone] : category(solid.indexOf(series), tone)))
  const ticks = card.yLabels.map((_, index) => (card.yLabels.length === 1 ? 0 : (index / (card.yLabels.length - 1)) * 100))
  const yMin = card.yMin ?? 0
  const bands = card.bands ?? []
  const filled = bands.length ? [] : card.layered ? solid : solid.slice(0, 1)
  const areas = filled.flatMap((series, index) => {
    const run = linePath(series.points, card.yMax, yMin)[0]
    return run ? [{ run, color: colorOf(series), id: `${gradientId}-${index}` }] : []
  })
  return (
    <>
      {card.kpi ? <Kpi {...card.kpi} /> : null}
      <Legend
        items={[
          ...card.series.map((series) => ({ name: series.name, color: colorOf(series), dashed: series.dashed })),
          ...bands.map((band) => ({ name: band.name, color: band.color, band: true })),
        ]}
      />
      <div className={styles.chart}>
        <div className={styles.chartMain}>
          <div className={styles.yAxis}>
            {card.yLabels.map((label, index) => (
              <span key={label} style={{ top: `${ticks[index]}%` }}>
                {label}
              </span>
            ))}
          </div>
          <svg className={styles.chartSvg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <defs>
              {areas.map(({ id, color }) => (
                <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={card.layered ? 0.34 : 0.42} />
                  <stop offset="100%" stopColor={color} stopOpacity="0.02" />
                </linearGradient>
              ))}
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
            {bands.map((band) =>
              bandPaths(band.low, band.high, card.yMax, yMin).map((d, index) => (
                <path key={`${band.name}-${index}`} d={d} fill={band.color} fillOpacity={BAND_OPACITY} />
              )),
            )}
            {areas.map(({ run, color, id }) => (
              <path
                key={id}
                d={`${run.d} L${run.last} 100 L${run.first} 100 Z`}
                fill={flat ? color : `url(#${id})`}
                fillOpacity={flat ? 0.14 : undefined}
              />
            ))}
            {card.series.map((series) =>
              linePath(series.points, card.yMax, yMin).map((run, index) => (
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

/** The ministry modal's spark: a line over a fading fill, a dashed reference line, a dot on the latest value and the periods under it. */
function TrendSpark({ values, color, target, axis }: { values: number[]; color: string; target?: number; axis?: [string, string] }) {
  const id = useId()
  const span = [...values, ...(target === undefined ? [] : [target])]
  const pad = (Math.max(...span) - Math.min(...span)) * 0.12 || 1
  const lo = Math.min(...span) - pad
  const hi = Math.max(...span) + pad
  const y = (value: number) => 40 - ((value - lo) / (hi - lo)) * 40
  const line = values.map((value, i) => `${(i / (values.length - 1)) * 100},${y(value).toFixed(2)}`).join(' ')
  return (
    <div className={css.trend}>
      <div className={css.trendPlot}>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.28" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {target === undefined ? null : (
            <line x1="0" x2="100" y1={y(target)} y2={y(target)} className={css.trendTarget} vectorEffect="non-scaling-stroke" />
          )}
          <polygon points={`0,40 ${line} 100,40`} fill={`url(#${id})`} />
          <polyline points={line} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <i className={css.trendEnd} style={{ top: `${(y(values[values.length - 1]) / 40) * 100}%`, background: color }} aria-hidden />
      </div>
      {axis ? (
        <p className={css.trendAxis}>
          <span>{axis[0]}</span>
          <span>{axis[1]}</span>
        </p>
      ) : null}
    </div>
  )
}

/** A grid of members, each a tick when it meets the mark and a cross when it misses. */
function Marks({ marks }: { marks: { label: string; met: boolean }[] }) {
  return (
    <ul className={css.marks} aria-label={`${marks.filter((mark) => mark.met).length} of ${marks.length} met`}>
      {marks.map((mark) => (
        <li key={mark.label} title={`${mark.label}: ${mark.met ? 'meets it' : 'misses it'}`} data-met={mark.met || undefined}>
          <svg viewBox="0 0 10 10" aria-hidden>
            {mark.met ? <path d="M2.2 5.2 4.2 7.2 7.8 3" /> : <path d="M3 3 7 7M7 3 3 7" />}
          </svg>
        </li>
      ))}
    </ul>
  )
}

function VBars({ card }: { card: CardOf<'vbars'> }) {
  const accent = TONE_ACCENT[toneOf(card)]
  const max = Math.max(...card.bars.map((bar) => bar.value))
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
      <div className={css.rows}>
        {card.bars.map((bar) => (
          <div key={bar.label} className={`${css.hbar}${bar.dim ? ` ${css.dimmed}` : ''}`}>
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
  return (
    <>
      <Kpi value={card.total} unit={card.unit} />
      <div className={styles.splitBar} aria-hidden>
        {card.parts.map((part, index) => (
          <span key={part.name} className={css.splitPart} style={{ flexGrow: part.value, background: category(index, tone) }} />
        ))}
      </div>
      {card.parts.map((part, index) => (
        <div key={part.name} className={styles.seriesRow}>
          <span>
            <i className={styles.swatchTerrestrial} style={{ background: category(index, tone) }} />
            {part.name}
          </span>
          <b>
            {part.display} ({Math.round((part.value / total) * 100)}%)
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

function Donut({ card }: { card: CardOf<'donut'> }) {
  const tone = toneOf(card)
  const total = card.slices.reduce((sum, slice) => sum + slice.value, 0)
  const r = 50
  const c = 2 * Math.PI * r
  const lengths = card.slices.map((slice) => (slice.value / total) * c)
  const offsets = lengths.map((_, i) => lengths.slice(0, i).reduce((sum, length) => sum + length, 0))
  const colorAt = (i: number) => card.slices[i].color ?? category(i, tone)
  return (
    <div className={css.donut}>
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
              strokeWidth={12}
              strokeDasharray={`${Math.max(0, lengths[i] - 2)} ${c}`}
              strokeDashoffset={-offsets[i]}
              transform="rotate(-90 60 60)"
            />
          ))}
        </svg>
        <div className={css.donutCenter}>
          <strong>{card.total}</strong>
          <span>{card.totalLabel}</span>
        </div>
      </div>
      <div className={css.donutLegend}>
        {card.slices.map((slice, i) => (
          <div key={slice.name} className={styles.seriesRow}>
            <span>
              <i className={styles.swatchTerrestrial} style={{ background: colorAt(i) }} />
              {slice.name}
            </span>
            <b>{slice.display ?? `${(Math.round((slice.value / total) * 1000) / 10).toFixed(1)}%`}</b>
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
      data-wrap-last={card.wrapLast || undefined}
      style={{
        gridTemplateColumns: card.wrapLast
          ? `minmax(0, 1fr) repeat(${card.columns.length - 2}, auto) minmax(0, 1fr) 4px`
          : `minmax(0, 1fr) repeat(${card.columns.length - 1}, auto) 4px`,
      }}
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

/* The radar's proportions: the hole's share of the radius, and the room a label takes beyond the rim. */
const RADAR_HOLE = 0.35
const RADAR_LABEL_GAP = 12
const RADAR_LABEL_H = 40
const RADAR_LABEL_W = 84
/* Room kept free above and below for labels that placeLabels nudges past the rim. */
const RADAR_LABEL_SLACK = 26
const RADAR_DIAMOND = 11

/** Clockwise from the top, in px from the centre. */
function polar(radius: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180
  return [radius * Math.sin(rad), -radius * Math.cos(rad)]
}

const rgbOf = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))

/** `value`'s colour along `stops`, mixed between the two it falls between. */
function rampAt(stops: [number, string][], value: number) {
  const upper = stops.findIndex(([at]) => value <= at)
  if (upper <= 0) return upper === 0 ? stops[0][1] : stops[stops.length - 1][1]
  const [v0, c0] = stops[upper - 1]
  const [v1, c1] = stops[upper]
  const t = (value - v0) / (v1 - v0)
  const a = rgbOf(c0)
  const b = rgbOf(c1)
  return `rgb(${a.map((channel, index) => Math.round(channel + (b[index] - channel) * t)).join(' ')})`
}

const f1 = (n: number) => n.toFixed(1)

/** Neighbouring labels (in ring order) pushed apart where they overlap, along whichever axis overlaps least. */
function placeLabels(labels: { x: number; y: number; w: number }[]) {
  const placed = labels.map((label) => ({ ...label }))
  for (let pass = 0; pass < 24; pass++) {
    let moved = false
    placed.forEach((a, index) => {
      const b = placed[(index + 1) % placed.length]
      const ox = (a.w + b.w) / 2 + 6 - Math.abs(a.x - b.x)
      const oy = RADAR_LABEL_H + 2 - Math.abs(a.y - b.y)
      if (ox <= 0 || oy <= 0) return
      moved = true
      if (ox < oy) {
        const push = (ox / 2) * Math.sign(b.x - a.x || 1)
        a.x -= push
        b.x += push
      } else {
        const push = (oy / 2) * Math.sign(b.y - a.y || 1)
        a.y -= push
        b.y += push
      }
    })
    if (!moved) break
  }
  return placed
}

function Radial({ card }: { card: CardOf<'radial'> }) {
  const id = useId()
  const boxRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [selected, setSelected] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  useLayoutEffect(() => {
    const element = boxRef.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setBox({ w: entry.contentRect.width, h: entry.contentRect.height }))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const n = card.items.length
  const rim = Math.max(80, Math.min(box.h / 2 - RADAR_LABEL_H - RADAR_LABEL_GAP - RADAR_LABEL_SLACK, box.w / 2 - RADAR_LABEL_W - RADAR_LABEL_GAP))
  const hole = rim * RADAR_HOLE
  const reach = (value: number) => hole + ((rim - hole) * Math.max(0, Math.min(100, value))) / 100
  const points = card.items.map((item, index) => {
    const deg = (index / n) * 360
    const [x, y] = polar(reach(item.value), deg)
    return { item, deg, x, y, color: rampAt(card.ramp.stops, item.value) }
  })
  const labels = placeLabels(
    points.map((point) => {
      const [sx, sy] = polar(1, point.deg)
      const w = Math.max(point.item.short.length * 6.6, 44)
      const out = rim + RADAR_LABEL_GAP + Math.abs(sx) * (w / 2) + Math.abs(sy) * (RADAR_LABEL_H / 2)
      return { x: sx * out, y: sy * out, w }
    }),
  )
  const ring = (radius: number) => points.map(({ deg }) => polar(radius, deg).map(f1).join(',')).join(' ')
  const holePath = `M0 ${f1(-hole)} A${f1(hole)} ${f1(hole)} 0 1 0 0 ${f1(hole)} A${f1(hole)} ${f1(hole)} 0 1 0 0 ${f1(-hole)}Z`
  const area = `M${points.map((point) => `${f1(point.x)} ${f1(point.y)}`).join(' L')}Z ${holePath}`
  const chosen = card.items.find((item) => item.id === selected)
  const opened = card.items.find((item) => item.id === open && item.detail)
  const choose = (itemId: string) => {
    setSelected(itemId)
    if (card.items.find((item) => item.id === itemId)?.detail) setOpen(itemId)
  }
  const centreW = hole * 1.7

  return (
    <div className={css.radar}>
      <div ref={boxRef} className={css.radarPlot} onPointerLeave={() => setSelected(null)}>
      {box.w > 0 ? (
        <svg
          className={css.radarSvg}
          width={box.w}
          height={box.h}
          viewBox={`${f1(-box.w / 2)} ${f1(-box.h / 2)} ${f1(box.w)} ${f1(box.h)}`}
          role="group"
          aria-label={card.title}
        >
          <defs>
            {points.map((point, index) => {
              const next = points[(index + 1) % n]
              return (
                <linearGradient
                  key={point.item.id}
                  id={`${id}-s${index}`}
                  gradientUnits="userSpaceOnUse"
                  x1={f1(point.x)}
                  y1={f1(point.y)}
                  x2={f1(next.x)}
                  y2={f1(next.y)}
                >
                  <stop offset="0" stopColor={point.color} />
                  <stop offset="1" stopColor={next.color} />
                </linearGradient>
              )
            })}
            <radialGradient id={`${id}-shade`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={f1(rim)}>
              <stop offset={RADAR_HOLE} stopColor="#050b14" stopOpacity="0.62" />
              <stop offset="0.7" stopColor="#050b14" stopOpacity="0.18" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0.12" />
            </radialGradient>
          </defs>
          {Array.from({ length: 10 }, (_, step) => (
            <polygon key={step} className={css.radarRing} points={ring(reach((step + 1) * 10))} />
          ))}
          <g>
            {points.map((point, index) => {
              const next = points[(index + 1) % n]
              const [ix, iy] = polar(hole, point.deg)
              const [jx, jy] = polar(hole, next.deg)
              const fill = `url(#${id}-s${index})`
              return (
                <path
                  key={point.item.id}
                  d={`M${f1(ix)} ${f1(iy)} L${f1(point.x)} ${f1(point.y)} L${f1(next.x)} ${f1(next.y)} L${f1(jx)} ${f1(jy)} A${f1(hole)} ${f1(hole)} 0 0 0 ${f1(ix)} ${f1(iy)}Z`}
                  fill={fill}
                  fillOpacity={0.88}
                  stroke={fill}
                  strokeOpacity={0.88}
                  strokeWidth={0.75}
                />
              )
            })}
          </g>
          <path d={area} fill={`url(#${id}-shade)`} fillRule="evenodd" />
          {Array.from({ length: 10 }, (_, step) => (
            <polygon key={step} className={css.radarRing} points={ring(reach((step + 1) * 10))} />
          ))}
          {points.map((point) => {
            const [ix, iy] = polar(hole, point.deg)
            const [ox, oy] = polar(rim, point.deg)
            return (
              <line
                key={point.item.id}
                className={css.radarSpoke}
                data-active={point.item.id === chosen?.id || undefined}
                x1={f1(ix)}
                y1={f1(iy)}
                x2={f1(ox)}
                y2={f1(oy)}
              />
            )
          })}
          <path d={area} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={1} strokeLinejoin="round" fillRule="evenodd" />
          <circle r={f1(hole)} fill="rgba(5, 11, 20, 0.55)" stroke="rgba(255,255,255,0.14)" />
          {points.map((point, index) => {
            const { x: lx, y: ly, w: width } = labels[index]
            const active = point.item.id === chosen?.id
            return (
              <g
                key={point.item.id}
                className={css.radarPoint}
                data-active={active || undefined}
                role="button"
                tabIndex={0}
                aria-haspopup={point.item.detail ? 'dialog' : undefined}
                aria-label={`${point.item.label}: ${point.item.value}%`}
                onPointerEnter={() => setSelected(point.item.id)}
                onFocus={() => setSelected(point.item.id)}
                onClick={() => choose(point.item.id)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return
                  event.preventDefault()
                  choose(point.item.id)
                }}
              >
                <circle cx={f1(point.x)} cy={f1(point.y)} r={14} fill="transparent" />
                <rect
                  className={css.radarDiamond}
                  x={-RADAR_DIAMOND / 2}
                  y={-RADAR_DIAMOND / 2}
                  width={RADAR_DIAMOND}
                  height={RADAR_DIAMOND}
                  transform={`translate(${f1(point.x)} ${f1(point.y)}) rotate(${f1(point.deg + 45)})`}
                  style={active ? { filter: `drop-shadow(0 0 6px ${point.color})` } : undefined}
                />
                <rect x={f1(lx - width / 2)} y={f1(ly - RADAR_LABEL_H / 2)} width={f1(width)} height={RADAR_LABEL_H} fill="transparent" />
                <text className={css.radarName} x={f1(lx)} y={f1(ly - 6)} textAnchor="middle">
                  {point.item.short}
                </text>
                <text className={css.radarValue} x={f1(lx)} y={f1(ly + 16)} textAnchor="middle">
                  {point.item.value}%
                </text>
              </g>
            )
          })}
        </svg>
      ) : null}
      <div className={css.radarCentre} style={{ left: box.w / 2, top: box.h / 2, width: centreW }}>
        <p className={css.radarCentreLabel} style={{ fontSize: Math.max(12, Math.min(16, hole * 0.13)) }}>
          {chosen ? chosen.label : card.title}
        </p>
        <p
          className={css.radarCentreValue}
          style={{ fontSize: Math.max(24, Math.min(48, hole * 0.4)), color: chosen ? rampAt(card.ramp.stops, chosen.value) : undefined }}
        >
          {chosen ? `${chosen.value}%` : `${card.centre.value} ${card.centre.label}`}
        </p>
        {card.items.some((item) => item.detail) ? (
          <button
            type="button"
            className={css.radarMore}
            tabIndex={chosen?.detail ? 0 : -1}
            aria-hidden={!chosen?.detail}
            data-shown={chosen?.detail ? '' : undefined}
            onClick={() => chosen && setOpen(chosen.id)}
          >
            View more
          </button>
        ) : null}
      </div>
      </div>
      {opened ? (
        <RadialDetailModal item={opened} color={rampAt(card.ramp.stops, opened.value)} onClose={() => setOpen(null)} />
      ) : null}
      <div className={css.radarLegend}>
        <p className={css.radarLegendTitle}>{card.ramp.title}</p>
        <div className={css.radarLegendRamp}>
          {card.ramp.high}
          <i
            style={{
              background: `linear-gradient(90deg, ${[...card.ramp.stops].reverse().map(([, color]) => color).join(', ')})`,
            }}
          />
          {card.ramp.low}
        </div>
      </div>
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
    case 'cell':
      return (
        <>
          <p className={styles.kpiCellLabel}>{card.title}</p>
          <p className={styles.kpiCellValue}>{card.value}</p>
          {card.noteColor ? (
            <p className={css.notePill} style={{ '--note': card.noteColor } as CSSProperties}>
              {card.note}
            </p>
          ) : (
            <p className={styles.kpiCellNote}>{card.note}</p>
          )}
          {card.marks ? (
            <Marks marks={card.marks} />
          ) : card.spark && (card.sparkTarget !== undefined || card.sparkAxis) ? (
            <TrendSpark
              values={card.spark}
              color={card.color ?? statusColor(card.status, TONE_ACCENT[toneOf(card)])}
              target={card.sparkTarget}
              axis={card.sparkAxis}
            />
          ) : card.spark ? (
            <Sparkline points={card.spark} color={card.color ?? statusColor(card.status, TONE_ACCENT[toneOf(card)])} />
          ) : null}
        </>
      )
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
    donut: () => <Donut card={card as CardOf<'donut'>} />,
    table: () => <Table card={card as CardOf<'table'>} />,
    radial: () => <Radial key={card.id} card={card as CardOf<'radial'>} />,
  }
  if (card.kind === 'radial') return body.radial()
  return (
    <>
      <Title card={card} />
      {body[card.kind]()}
      {card.caption ? <p className={css.caption}>{card.caption}</p> : null}
    </>
  )
}

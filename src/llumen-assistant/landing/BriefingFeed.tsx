/** The Briefing's findings feed: finding bodies, the carousel and its charts. */
import { useEffect, useId, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChatText, Sparkle, ThumbsDown, ThumbsUp } from '@phosphor-icons/react'
import { useRevealScrollbarOnScroll } from '../useRevealScrollbarOnScroll'
import { AssetCard } from './BriefingAssets'
import { BOARD_ASSETS } from './briefingAssetData'
import type { FeedChart, FeedStop } from './briefingFindings'
import { bySpace } from '../demoSpace'
import type { LandingTellMeMorePayload } from './LandingHomeDefault'
import { VoteButton } from './VoteButton'
import home from './LandingHome.module.css'
import styles from './BriefingLanding.module.css'

const FINDING_ACTION = bySpace({
  llumen: { label: 'Tell Me More', Icon: ChatText },
  dm: { label: 'Simulate recommended actions', Icon: Sparkle },
  madagascar: { label: 'Tell Me More', Icon: ChatText },
})

/** The findings carousel advances on its own after this long on a stop. */
const FEED_AUTOPLAY_MS = 9000

/** Dots shown at once; with more findings, the last two on a side with more shrink and fade. */
const FEED_DOTS_VISIBLE = 7

/** A finding's chart (on top, or beside the text in findings style 3), text and actions. */
export function FindingBody({
  stop,
  vote,
  onVote,
  onTellMeMore,
  onOpenStory,
}: {
  stop: FeedStop
  vote: 'up' | 'down' | null
  onVote: (value: 'up' | 'down') => void
  onTellMeMore?: (item: LandingTellMeMorePayload) => void
  onOpenStory?: (storyId: string) => void
}) {
  const finding = `${stop.before}${stop.highlight}${stop.after}`.trim()
  const revealScrollbar = useRevealScrollbarOnScroll()
  return (
    <>
      <div ref={revealScrollbar} className={styles.findingMain} data-chart={Boolean(stop.chart)} data-stop={stop.id}>
        {stop.chart ? <FeedChartCard key={stop.id} chart={stop.chart} /> : null}
        <div className={styles.findingCopy}>
          <p className={styles.bubbleMeta}>{stop.domain}</p>
          <p className={styles.bubbleText}>
            {stop.before}
            <span className={home.findingHighlight}>{stop.highlight}</span>
            {stop.after}
          </p>
        </div>
      </div>
      <div className={home.actions}>
        <button
          type="button"
          className={`${home.actionBtn} ${styles.tellMoreBtn}`}
          data-tour="simulate"
          aria-label={FINDING_ACTION.label}
          aria-disabled={stop.tellMore === false || undefined}
          onClick={() => {
            if (stop.tellMore === false) return
            onTellMeMore?.({
              id: stop.id,
              title: stop.title,
              domain: stop.domain,
              finding,
            })
          }}
        >
          <span className={home.actionInner}>
            <FINDING_ACTION.Icon size={20} weight="regular" aria-hidden />
            <span>{FINDING_ACTION.label}</span>
          </span>
        </button>
        {stop.storyId ? (
          <button
            type="button"
            className={styles.storyBtn}
            data-tour="view"
            onClick={() => onOpenStory?.(stop.storyId!)}
          >
            <ArrowUpRight size={20} weight="regular" aria-hidden />
            View
          </button>
        ) : null}
        <div className={home.voteGroup} data-tour="vote">
          <VoteButton
            label="Show more like this"
            pressed={vote === 'up'}
            pressedClassName={styles.voteOn}
            onClick={() => onVote('up')}
          >
            <ThumbsUp size={18} weight="regular" aria-hidden />
          </VoteButton>
          <VoteButton
            label="Not interested"
            pressed={vote === 'down'}
            pressedClassName={styles.voteOn}
            onClick={() => onVote('down')}
          >
            <ThumbsDown size={18} weight="regular" aria-hidden />
          </VoteButton>
        </div>
      </div>
    </>
  )
}

type DotTier = 'near' | 'far' | 'hidden' | null

/**
 * A window of FEED_DOTS_VISIBLE dots around the active one. On a side with more findings beyond, its last
 * two dots step down (`near`, then `far`); dots outside the window are `hidden`.
 */
function dotTiers(active: number, count: number): DotTier[] {
  if (count <= FEED_DOTS_VISIBLE) return Array.from({ length: count }, () => null)
  const start = Math.min(Math.max(0, active - Math.floor(FEED_DOTS_VISIBLE / 2)), count - FEED_DOTS_VISIBLE)
  const end = start + FEED_DOTS_VISIBLE - 1
  return Array.from({ length: count }, (_, index) => {
    if (index < start || index > end) return 'hidden'
    if (index === active) return null
    const fromStart = start > 0 ? index - start : Infinity
    const fromEnd = end < count - 1 ? end - index : Infinity
    const edge = Math.min(fromStart, fromEnd)
    return edge === 0 ? 'far' : edge === 1 ? 'near' : null
  })
}

/** The active dot stretches into a capsule whose fill is the autoplay clock: it advances when the fill completes. */
export function FeedCarousel({
  count,
  active,
  running,
  onSelect,
  onStep,
  arrows = false,
}: {
  count: number
  active: number
  /** False while the finding is hovered or Command Board is open; the fill holds its progress. */
  running: boolean
  onSelect: (index: number) => void
  onStep: (delta: number) => void
  /** Previous and next buttons on either side of the dots, in place of the stage's edge arrows. */
  arrows?: boolean
}) {
  return (
    <div className={styles.carousel} role="group" aria-label="Findings">
      {arrows ? (
        <div className={`${styles.carouselPill} ${styles.playPill}`}>
          <button type="button" className={styles.carouselBtn} aria-label="Previous finding" onClick={() => onStep(-1)}>
            <ArrowLeft size={16} weight="regular" aria-hidden />
          </button>
        </div>
      ) : null}
      <div className={styles.dots}>
        {dotTiers(active, count).map((tier, index) => (
          <button
            key={index}
            type="button"
            className={`${styles.dot}${index === active ? ` ${styles.dotActive}` : ''}`}
            data-tier={tier ?? undefined}
            aria-label={`Finding ${index + 1} of ${count}`}
            aria-current={index === active ? 'step' : undefined}
            aria-hidden={tier === 'hidden' || undefined}
            tabIndex={tier === 'hidden' ? -1 : undefined}
            onClick={() => onSelect(index)}
          >
            <span className={styles.dotTrack}>
              {index === active ? (
                <span
                  key={active}
                  className={styles.dotFill}
                  data-running={running}
                  style={{ animationDuration: `${FEED_AUTOPLAY_MS}ms` }}
                  onAnimationEnd={() => onStep(1)}
                />
              ) : null}
            </span>
          </button>
        ))}
      </div>
      {arrows ? (
        <div className={`${styles.carouselPill} ${styles.playPill}`}>
          <button type="button" className={styles.carouselBtn} aria-label="Next finding" onClick={() => onStep(1)}>
            <ArrowRight size={16} weight="regular" aria-hidden />
          </button>
        </div>
      ) : null}
    </div>
  )
}

/** Matches the card surface's entrance in CSS, so the chart inside starts once the card has landed. */
const CHART_SURFACE_MS = 420

/** Flips to true on the frame after mount so the card and its chart transition in. */
function useChartPlay() {
  const [play, setPlay] = useState(false)
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setPlay(true))
    return () => window.cancelAnimationFrame(frame)
  }, [])
  return play
}

export function FeedChartCard({ chart }: { chart: FeedChart }) {
  if (chart.kind === 'line') return <FeedLineChart chart={chart} />
  if (chart.kind === 'columns') return <FeedColumnChart chart={chart} />
  if (chart.kind === 'asset') return <FeedAssetChart chart={chart} />
  return <FeedBarChart chart={chart} />
}

/** A board asset on the finding's glass: charts take a 2 x 2 board visual's height, a KPI one cell's. */
function FeedAssetChart({ chart }: { chart: Extract<FeedChart, { kind: 'asset' }> }) {
  const play = useChartPlay()
  const asset = BOARD_ASSETS.find((item) => item.id === chart.assetId)
  if (!asset) return null
  return (
    <div className={`${styles.chart} ${styles.assetChart}`} data-play={play} data-kpi={asset.kind === 'kpi'}>
      <AssetCard asset={asset} play={play} delay={CHART_SURFACE_MS} spark={false} />
    </div>
  )
}

/** After the card lands the columns rise left to right, then their values, the threshold line and the alert pill. */
function FeedColumnChart({ chart }: { chart: Extract<FeedChart, { kind: 'columns' }> }) {
  const play = useChartPlay()
  return (
    <div className={`${styles.chart} ${styles.columnChart}`} data-play={play}>
      <p className={styles.chartLabel}>{chart.label}</p>
      <div className={styles.lineValueRow}>
        <p className={styles.chartValue}>
          {chart.value}
          <span className={styles.chartUnit}>{chart.unit}</span>
        </p>
        <span className={styles.columnDelta}>
          <span className={styles.thresholdKey} aria-hidden />
          {chart.delta}
        </span>
      </div>
      <div className={styles.columnPlot} aria-hidden>
        <span className={styles.columnThreshold} style={{ bottom: `${(chart.threshold / chart.max) * 100}%` }} />
        {chart.columns.map((column, index) => (
          <div
            key={column.name}
            className={styles.column}
            data-low={column.value < chart.threshold}
            style={{ ['--i' as string]: index }}
          >
            <span className={styles.columnValue}>{column.value.toFixed(1)}</span>
            <span className={styles.columnBar} style={{ height: `${(column.value / chart.max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className={styles.columnAxis} aria-hidden>
        {chart.columns.map((column) => (
          <span key={column.name}>{column.name}</span>
        ))}
      </div>
    </div>
  )
}

function FeedBarChart({ chart }: { chart: Extract<FeedChart, { kind: 'bar' }> }) {
  const play = useChartPlay()
  return (
    <div className={`${styles.chart} ${styles.barChart}`} data-play={play}>
      <p className={styles.chartLabel}>{chart.label}</p>
      <p className={styles.chartValue}>{chart.value}</p>
      <div className={styles.chartBar} aria-hidden>
        {chart.series.map((row) => (
          <span key={row.name} className={styles.chartSeg} style={{ flex: `${row.pct} 0 0`, background: row.color }} />
        ))}
      </div>
      <FeedLegend rows={chart.series} />
    </div>
  )
}

const LINE_COUNT_MS = 1400

/** After the card lands, total population draws in from the left and its end dot lands; the total counts up alongside. */
function FeedLineChart({ chart }: { chart: Extract<FeedChart, { kind: 'line' }> }) {
  const play = useChartPlay()
  const [total, setTotal] = useState(0)
  const fillId = `population${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = window.requestAnimationFrame((start) => {
      const tick = (now: number) => {
        const t = reduce ? 1 : Math.min(1, Math.max(0, now - start - CHART_SURFACE_MS) / LINE_COUNT_MS)
        setTotal(Math.round(chart.total * (1 - (1 - t) ** 3)))
        if (t < 1) frame = window.requestAnimationFrame(tick)
      }
      frame = window.requestAnimationFrame(tick)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [chart.total])

  const sums = chart.lines[0].points.map((_, i) => chart.lines.reduce((sum, line) => sum + line.points[i], 0))
  const low = Math.min(...sums) * 0.94
  const high = Math.max(...sums) * 1.02
  const coords = sums.map((v, i): [number, number] => [
    (i / (sums.length - 1)) * 100,
    40 - ((v - low) / (high - low)) * 40,
  ])
  const line = smoothLine(coords)
  const last = coords[coords.length - 1]
  const color = chart.lines[0].color
  return (
    <div className={`${styles.chart} ${styles.lineChart}`} data-play={play}>
      <p className={styles.chartLabel}>{chart.label}</p>
      <div className={styles.lineValueRow}>
        <p className={styles.chartValue}>{total.toLocaleString('en-US')}</p>
        <span className={styles.lineDelta}>{chart.delta}</span>
      </div>
      <div className={styles.linePlot} aria-hidden>
        <svg className={styles.lineSvg} viewBox="0 0 100 40" preserveAspectRatio="none">
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.42" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line} L100,40 L0,40 Z`} fill={`url(#${fillId})`} />
          <path
            d={line}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          className={styles.lineDot}
          style={{ left: `${last[0]}%`, top: `${(last[1] / 40) * 100}%`, background: color }}
        />
      </div>
      <div className={styles.lineAxis} aria-hidden>
        {chart.axis.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>
    </div>
  )
}

function FeedLegend({ rows }: { rows: { name: string; value: string; color: string }[] }) {
  return (
    <ul className={styles.legend}>
      {rows.map((row) => (
        <li key={row.name}>
          <span className={styles.legendName}>
            <span className={styles.legendDot} style={{ background: row.color }} />
            {row.name}
          </span>
          <span className={styles.legendVal}>{row.value}</span>
        </li>
      ))}
    </ul>
  )
}

/** Catmull-Rom through the points, as cubic Béziers. */
function smoothLine(points: [number, number][]) {
  const f = (n: number) => n.toFixed(2)
  let d = `M${f(points[0][0])},${f(points[0][1])}`
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`
  }
  return d
}

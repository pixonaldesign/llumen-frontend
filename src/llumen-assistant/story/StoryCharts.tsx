import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import styles from './StoryView.module.css'

import { EMISSIONS_LINE, GROUNDWATER_LINE, formatCount } from './storyChartData'

function useTweenedNumber(value: number, durationMs = 900) {
  const [display, setDisplay] = useState(value)
  const displayRef = useRef(value)

  useEffect(() => {
    const from = displayRef.current
    if (from === value) return
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      const next = from + (value - from) * (1 - (1 - t) ** 3)
      displayRef.current = next
      setDisplay(next)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value, durationMs])

  return display
}

export function AnimatedNumber({ value, format }: { value: number; format: (value: number) => string }) {
  return <>{format(useTweenedNumber(value))}</>
}

export function KpiLine(
  props: { text: string } | { value: number; format: (value: number) => string; suffix: string },
) {
  if ('text' in props) {
    const [, lead = props.text, rest = ''] = /^([^A-Za-z]*\d)\s*(.*)$/.exec(props.text) ?? []
    return (
      <p className={styles.visualValue}>
        <strong>{lead}</strong>
        {rest ? <span>{rest}</span> : null}
      </p>
    )
  }
  return (
    <p className={styles.visualValue}>
      <strong>
        <AnimatedNumber value={props.value} format={props.format} />
      </strong>
      {props.suffix ? <span>{props.suffix}</span> : null}
    </p>
  )
}

export function TrendChart({
  yLabels,
  xLabels,
  line,
  lineColor,
  gradientId,
  dashed = false,
}: {
  yLabels: string[]
  xLabels: string[]
  line: string
  lineColor: string
  gradientId: string
  dashed?: boolean
}) {
  const ticks = yLabels.map((_, index) =>
    yLabels.length === 1 ? 0 : (index / (yLabels.length - 1)) * 100,
  )
  const area = `${line} L100 100 L0 100 Z`

  return (
    <div className={styles.chart}>
      <div className={styles.chartMain}>
        <div className={styles.yAxis}>
          {yLabels.map((label) => (
            <i key={label} className={styles.yAxisSizer} aria-hidden>
              {label}
            </i>
          ))}
          {yLabels.map((label, index) => (
            <span key={label} style={{ top: `${ticks[index]}%` }}>
              {label}
            </span>
          ))}
        </div>
        <svg className={styles.chartSvg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.42" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {ticks.map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="100"
              y2={y}
              stroke="var(--border-default)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <path
            className={styles.chartPath}
            d={area}
            style={{ d: `path('${area}')` } as CSSProperties}
            fill={`url(#${gradientId})`}
          />
          {dashed ? (
            <line
              x1="0"
              y1="0"
              x2="100"
              y2="100"
              stroke="var(--foreground-secondary)"
              strokeWidth="1.25"
              strokeDasharray="3.5 3"
              vectorEffect="non-scaling-stroke"
            />
          ) : null}
          <path
            className={styles.chartPath}
            d={line}
            style={{ d: `path('${line}')` } as CSSProperties}
            fill="none"
            stroke={lineColor}
            strokeWidth="1.75"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className={styles.chartX}>
          {xLabels.map((label, index) => (
            <span key={`${label}-${index}`}>{label}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

const DEMO_EMISSIONS_LABELS = ['7.5k', '5k', '2.5k', '0']
const DEMO_GROUNDWATER = 68
const DEMO_TERRESTRIAL = 443
const DEMO_MARINE = 156
const DEMO_ONLINE = 575
const DEMO_SITES = 599
const DEMO_UPTIME = 96
const DEMO_OFFLINE_BARS = [12, 35]

const EMISSIONS_X = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00']
const GROUNDWATER_X = ['00', '02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22']

export function EmissionsChart({
  yLabels,
  line,
  gradientId = 'emissions-area',
  kpi,
  xLabels = EMISSIONS_X,
  legend = ['Observed', 'Typical'],
}: {
  yLabels: string[]
  line: string
  gradientId?: string
  kpi?: ReactNode
  xLabels?: string[]
  legend?: [string, string]
}) {
  return (
    <>
      <p className={styles.visualTitle}>Traffic Volume vs Typical Pattern</p>
      {kpi}
      <div className={styles.chartLegend}>
        <span>
          <i className={styles.swatchProjected} />
          {legend[0]}
        </span>
        <span>
          <i className={styles.swatchPlanned} />
          {legend[1]}
        </span>
      </div>
      <TrendChart
        yLabels={yLabels}
        xLabels={xLabels}
        line={line}
        lineColor="var(--data-categorical-green-400)"
        gradientId={gradientId}
        dashed
      />
    </>
  )
}

export function GroundwaterChart({
  value,
  line,
  gradientId = 'groundwater-area',
  kpi,
  xLabels = GROUNDWATER_X,
}: {
  value: number
  line: string
  gradientId?: string
  kpi?: ReactNode
  xLabels?: string[]
}) {
  return (
    <>
      <p className={styles.visualTitle}>Average Junction Load</p>
      {kpi === undefined ? (
        <p className={styles.visualValue}>
          <strong>
            <AnimatedNumber value={value} format={formatCount} />
          </strong>
          <span>%</span>
        </p>
      ) : (
        kpi
      )}
      <TrendChart
        yLabels={['100', '50', '0']}
        xLabels={xLabels}
        line={line}
        lineColor="var(--data-categorical-rose-400)"
        gradientId={gradientId}
      />
    </>
  )
}

export function BiodiversityChart({
  terrestrial,
  marine,
  kpi,
}: {
  terrestrial: number
  marine: number
  kpi?: ReactNode
}) {
  const total = terrestrial + marine
  const terrestrialPct = Math.round((terrestrial / total) * 100)
  return (
    <>
      <p className={styles.visualTitle}>Junction Traffic Status</p>
      {kpi === undefined ? (
        <p className={styles.visualValue}>
          <strong>
            <AnimatedNumber value={total} format={formatCount} />
          </strong>
          <span>Junctions</span>
        </p>
      ) : (
        kpi
      )}
      <div className={styles.splitBar} aria-hidden>
        <span className={styles.splitTerrestrial} style={{ flexGrow: terrestrial }} />
        <span className={styles.splitMarine} style={{ flexGrow: marine }} />
      </div>
      <div className={styles.seriesRow}>
        <span>
          <i className={styles.swatchTerrestrial} />
          Free-flowing
        </span>
        <b>
          <AnimatedNumber value={terrestrial} format={formatCount} /> (
          <AnimatedNumber value={terrestrialPct} format={formatCount} />
          %)
        </b>
      </div>
      <div className={styles.seriesRow}>
        <span>
          <i className={styles.swatchMarine} />
          Congested
        </span>
        <b>
          <AnimatedNumber value={marine} format={formatCount} /> (
          <AnimatedNumber value={100 - terrestrialPct} format={formatCount} />
          %)
        </b>
      </div>
    </>
  )
}

export function MonitoringSitesChart({
  online,
  sites,
  uptime,
  offlineBars,
  kpi,
}: {
  online: number
  sites: number
  uptime: number
  offlineBars: number[]
  kpi?: ReactNode
}) {
  const offline = new Set(offlineBars)
  return (
    <>
      <p className={styles.visualTitle}>Live Junction Data</p>
      {kpi === undefined ? (
        <p className={styles.visualValue}>
          <strong>
            <AnimatedNumber value={online} format={formatCount} />
          </strong>
          <span>/{sites} Reporting</span>
        </p>
      ) : (
        kpi
      )}
      <span className={styles.uptimeChip}>
        <AnimatedNumber value={uptime} format={formatCount} />% Coverage
      </span>
      <div className={styles.siteBars} aria-hidden>
        {Array.from({ length: 47 }, (_, index) => (
          <span key={index} className={offline.has(index) ? styles.siteOff : styles.siteOn} />
        ))}
      </div>
    </>
  )
}

export function StoryChartPreview({ id }: { id: string }) {
  if (id === 'chart-emissions') {
    return (
      <EmissionsChart
        yLabels={DEMO_EMISSIONS_LABELS}
        line={EMISSIONS_LINE}
        gradientId="picker-emissions-area"
      />
    )
  }
  if (id === 'chart-groundwater') {
    return (
      <GroundwaterChart
        value={DEMO_GROUNDWATER}
        line={GROUNDWATER_LINE}
        gradientId="picker-groundwater-area"
      />
    )
  }
  if (id === 'chart-biodiversity') {
    return <BiodiversityChart terrestrial={DEMO_TERRESTRIAL} marine={DEMO_MARINE} />
  }
  if (id === 'chart-sites') {
    return (
      <MonitoringSitesChart
        online={DEMO_ONLINE}
        sites={DEMO_SITES}
        uptime={DEMO_UPTIME}
        offlineBars={DEMO_OFFLINE_BARS}
      />
    )
  }
  return null
}

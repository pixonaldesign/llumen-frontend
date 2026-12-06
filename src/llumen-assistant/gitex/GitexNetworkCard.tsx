/**
 * The dashboard's mind map of DM Mind's data flow: datasets, the story pages that read them, and the
 * map the pages feed. Each link shades from where the data comes from to where it goes. It is built
 * for touch: tapping a node traces its data in and out, tapping it again or the background lets it go.
 */
import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import assetStyles from '../landing/BriefingAssets.module.css'
import { DATA_FLOW, type DataFlow, type FlowKind, type FlowNode } from './gitexNetwork'
import styles from './GitexNetworkCard.module.css'

const COLOR: Record<FlowKind, string> = { source: '#8fa8ff', page: '#ffb35c', view: '#3fd2c7' }
/** Light and deep stops for each kind's shaded fill. */
const SHADE: Record<FlowKind, [string, string]> = {
  source: ['#dce4ff', '#5d77de'],
  page: ['#ffe2b8', '#e7873a'],
  view: ['#c8f5f1', '#1fa89e'],
}
/** Data enters first, then the pages grow in, then the views they feed. */
const ENTRY_ORDER: Record<FlowKind, number> = { source: 0, page: 10, view: 18 }

type Tip = { x: number; y: number; below: boolean; label: string; value: string; rows: { name: string; color: string }[] }

/** Room under a node for its label, which a tip below it starts under. */
const LABEL_ROOM = 18
/** The gap the tip keeps from the card body's sides. */
const TIP_EDGE = 2
/** Narrower than this, datasets keep their labels until a pick lights them, so the pages' stay legible. */
const COMPACT_WIDTH = 380

/**
 * The map laid out at the drawing's size in pixels, so its labels keep their size: positions stretch to
 * fill the box, and nodes scale with it, within limits.
 */
function fit(flow: DataFlow, width: number, height: number): DataFlow {
  const sx = width / flow.width
  const sy = height / flow.height
  const k = Math.min(1.15, Math.max(0.62, Math.min(sx, sy)))
  return { ...flow, width, height, nodes: flow.nodes.map((node) => ({ ...node, x: node.x * sx, y: node.y * sy, r: node.r * k })) }
}

/** A gentle arc from one node to another, always bowing to the same side of its direction. */
function arc(from: FlowNode, to: FlowNode, bend: number) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const cx = (from.x + to.x) / 2 - dy * bend
  const cy = (from.y + to.y) / 2 + dx * bend
  return `M${from.x.toFixed(1)} ${from.y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`
}

export function GitexNetworkCard({ play, delay }: { play: boolean; delay: number }) {
  const uid = useId().replace(/:/g, '')
  const svgRef = useRef<SVGSVGElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ width: DATA_FLOW.width, height: DATA_FLOW.height })
  const flow = useMemo(() => fit(DATA_FLOW, box.width, box.height), [box])
  const [picked, setPicked] = useState<string | null>(null)

  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const measure = () => {
      const rect = svg.getBoundingClientRect()
      if (rect.width < 1 || rect.height < 1) return
      const width = Math.round(rect.width)
      const height = Math.round(rect.height)
      setBox((current) => (current.width === width && current.height === height ? current : { width, height }))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])

  const byId = useMemo(() => new Map(flow.nodes.map((node) => [node.id, node])), [flow])

  /** The picked node and everything its data comes from or goes to. */
  const lit = useMemo(() => {
    if (!picked) return null
    const ids = new Set([picked])
    for (const link of flow.links) {
      if (link.from === picked) ids.add(link.to)
      if (link.to === picked) ids.add(link.from)
    }
    return ids
  }, [picked, flow])

  const tip = useMemo((): Tip | null => {
    const node = picked ? byId.get(picked) : undefined
    if (!node) return null
    /* The drawing sits at the body's top left, so its coordinates are the tip's. */
    const below = node.y < flow.height / 2
    const from = flow.links.filter((link) => link.to === node.id).map((link) => byId.get(link.from)!)
    const to = flow.links.filter((link) => link.from === node.id).map((link) => byId.get(link.to)!)
    return {
      x: node.x,
      y: below ? node.y + node.r + 4 + LABEL_ROOM : node.y - node.r - 4,
      below,
      label: node.title,
      value: node.detail,
      rows: [
        ...from.map((other) => ({ name: `From ${other.title}`, color: COLOR[other.kind] })),
        ...to.map((other) => ({ name: `To ${other.title}`, color: COLOR[other.kind] })),
      ],
    }
  }, [picked, flow, byId])

  /* Centre the tip on its node, then slide it in from whichever side it would cross. */
  useLayoutEffect(() => {
    const el = tipRef.current
    if (!el || !tip) return
    const width = el.offsetWidth
    const room = el.parentElement?.clientWidth ?? width
    el.style.left = `${Math.min(Math.max(tip.x - width / 2, TIP_EDGE), Math.max(TIP_EDGE, room - width - TIP_EDGE))}px`
  }, [tip])

  const toggle = (id: string) => setPicked((current) => (current === id ? null : id))
  const keys = (id: string) => (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      toggle(id)
    } else if (event.key === 'Escape') {
      setPicked(null)
    }
  }
  const dim = (on: boolean) => (lit && !on ? 'true' : undefined)
  const compact = flow.width < COMPACT_WIDTH
  const order = { source: 0, page: 0, view: 0 }

  return (
    <article
      className={`${assetStyles.card} ${styles.card}`}
      data-play={play}
      style={{ ['--accent' as string]: COLOR.page, ['--d' as string]: `${delay}ms` } as CSSProperties}
    >
      <header className={assetStyles.cardHead}>
        <span className={assetStyles.category}>Mind map</span>
        <h3 className={assetStyles.cardTitle}>DM Mind Data Flow</h3>
      </header>
      <div className={`${assetStyles.body} ${styles.body}`}>
        <svg
          ref={svgRef}
          className={styles.svg}
          viewBox={`0 0 ${flow.width} ${flow.height}`}
          role="group"
          aria-label="How data flows from DM's datasets through the liveability pillars to the Emirati Communities map"
        >
          <defs>
            {(Object.keys(SHADE) as FlowKind[]).map((kind) => (
              <radialGradient key={kind} id={`${uid}-${kind}`} cx="38%" cy="32%" r="75%">
                <stop offset="0%" stopColor={SHADE[kind][0]} />
                <stop offset="45%" stopColor={COLOR[kind]} />
                <stop offset="100%" stopColor={SHADE[kind][1]} />
              </radialGradient>
            ))}
            {flow.links.map((link) => {
              const a = byId.get(link.from)!
              const b = byId.get(link.to)!
              return (
                <linearGradient
                  key={`${link.from}-${link.to}`}
                  id={`${uid}-${link.from}-${link.to}`}
                  gradientUnits="userSpaceOnUse"
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                >
                  <stop offset="0%" stopColor={COLOR[a.kind]} />
                  <stop offset="100%" stopColor={COLOR[b.kind]} />
                </linearGradient>
              )
            })}
          </defs>
          <rect width={flow.width} height={flow.height} className={styles.backdrop} onClick={() => setPicked(null)} />

          <g className={styles.links}>
            {flow.links.map((link) => {
              const a = byId.get(link.from)!
              const b = byId.get(link.to)!
              const between = a.kind === 'page' && b.kind === 'page'
              return (
                <path
                  key={`${link.from}-${link.to}`}
                  d={arc(a, b, between ? 0.1 : 0.07)}
                  stroke={`url(#${uid}-${link.from}-${link.to})`}
                  style={{ strokeWidth: between ? 2.5 : 1.4, ['--o' as string]: between ? 0.75 : 0.5 } as CSSProperties}
                  data-dim={dim(picked === link.from || picked === link.to)}
                />
              )
            })}
          </g>

          {flow.nodes.map((node) => (
            <g
              key={node.id}
              className={styles.node}
              style={{ ['--i' as string]: ENTRY_ORDER[node.kind] + order[node.kind]++ } as CSSProperties}
              data-dim={dim(!!lit?.has(node.id))}
              data-picked={picked === node.id || undefined}
              role="button"
              tabIndex={0}
              aria-pressed={picked === node.id}
              aria-label={`${node.title}: ${node.detail}`}
              onClick={() => toggle(node.id)}
              onKeyDown={keys(node.id)}
            >
              <circle cx={node.x} cy={node.y} r={Math.max(node.r + 8, 18)} className={styles.hit} />
              <circle cx={node.x} cy={node.y} r={node.r + 4} className={styles.ring} />
              <circle cx={node.x} cy={node.y} r={node.r} fill={`url(#${uid}-${node.kind})`} />
              {node.kind !== 'source' || !compact || lit?.has(node.id) ? (
                <text
                  x={node.x}
                  y={node.y + node.r + LABEL_ROOM - (node.kind === 'source' ? 4 : 2)}
                  className={node.kind === 'source' ? styles.sourceLabel : styles.label}
                >
                  {node.label}
                </text>
              ) : null}
            </g>
          ))}
        </svg>

        <ul className={styles.key}>
          <li>
            <span className={assetStyles.legendDot} style={{ background: COLOR.source }} />
            Data source
          </li>
          <li>
            <span className={assetStyles.legendDot} style={{ background: COLOR.page }} />
            Liveability pillar
          </li>
          <li>
            <span className={assetStyles.legendDot} style={{ background: COLOR.view }} />
            DM Mind view
          </li>
          <li className={styles.hint}>Tap a node to trace its data</li>
        </ul>

        {tip ? (
          <div
            ref={tipRef}
            className={`${assetStyles.tip} ${styles.tip} ${tip.below ? styles.tipBelow : ''}`}
            style={{ left: tip.x, top: tip.y }}
            role="status"
          >
            <span>{tip.label}</span>
            <strong className={styles.tipValue}>{tip.value}</strong>
            {tip.rows.map((row) => (
              <span key={row.name} className={assetStyles.tipRow}>
                <span className={assetStyles.legendDot} style={{ background: row.color }} />
                <span>{row.name}</span>
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  )
}

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowsClockwise, Clock, CornersOut, Minus, Plus } from '@phosphor-icons/react'
import { LINKS, NODES, readLatencies } from '../data/monitoring'
import { formatTime } from '../data/time'
import { Button, IconButton } from '../ui/controls'
import { useBusy } from '../ui/demoState'
import { Page } from '../ui/layout'
import styles from './Topology.module.css'

const WIDTH = 1360
const HEIGHT = 800
const ZOOM = { min: 0.25, max: 2 }

type View = { x: number; y: number; scale: number }

const nodeOf = (id: string) => NODES.find((node) => node.id === id) ?? NODES[0]

/** Scales about a point of the view, so what is under the pointer stays there. */
const zoomAbout = (view: View, factor: number, x: number, y: number): View => {
  const scale = Math.min(ZOOM.max, Math.max(ZOOM.min, view.scale * factor))
  const by = scale / view.scale
  return { scale, x: x - (x - view.x) * by, y: y - (y - view.y) * by }
}

export function TopologyPage() {
  const [times, setTimes] = useState(readLatencies)
  const [updated, setUpdated] = useState(() => Date.now())
  const { busy, run } = useBusy()
  return (
    <Page
      title="Topology"
      actions={
        <>
          <span className={styles.updated}>
            <Clock size={16} aria-hidden />
            Updated at {formatTime(updated)}
          </span>
          <Button
            icon={<ArrowsClockwise size={20} aria-hidden />}
            busy={busy !== null}
            onClick={() =>
              run('read', () => {
                setTimes(readLatencies())
                setUpdated(Date.now())
              })
            }
          >
            Refresh
          </Button>
        </>
      }
    >
      <div className={styles.fill}>
        <div className={styles.status}>
          <div>
            <h2>All Systems Operational</h2>
            <p>Every reported dependency is reachable.</p>
          </div>
          <ul className={styles.legend} aria-label="Legend">
            {(
              [
                ['healthy', 'Healthy'],
                ['degraded', 'Degraded'],
                ['down', 'Down'],
                ['none', 'Not configured'],
              ] as const
            ).map(([state, label]) => (
              <li key={state}>
                <span className={styles.dot} data-state={state} />
                {label}
              </li>
            ))}
          </ul>
        </div>
        <TopologyMap times={times} />
      </div>
    </Page>
  )
}

function TopologyMap({ times }: { times: readonly number[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [view, setView] = useState<View>({ x: 0, y: 0, scale: 0.5 })
  /** Set once the reader moves the map, so a resize no longer refits it. */
  const moved = useRef(false)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const [focus, setFocus] = useState<string | null>(null)

  const fit = useCallback(() => {
    const box = ref.current?.getBoundingClientRect()
    if (!box) return
    const scale = Math.min(1, (box.width - 48) / WIDTH, (box.height - 48) / HEIGHT)
    moved.current = false
    setView({ scale, x: (box.width - WIDTH * scale) / 2, y: (box.height - HEIGHT * scale) / 2 })
  }, [])

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new ResizeObserver(() => {
      if (!moved.current) fit()
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [fit])

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const box = node.getBoundingClientRect()
      moved.current = true
      setView((prev) => zoomAbout(prev, Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.002)), event.clientX - box.left, event.clientY - box.top))
    }
    node.addEventListener('wheel', onWheel, { passive: false })
    return () => node.removeEventListener('wheel', onWheel)
  }, [])

  const step = (factor: number) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box) return
    moved.current = true
    setView((prev) => zoomAbout(prev, factor, box.width / 2, box.height / 2))
  }
  const touches = (id: string) => focus !== null && (id === focus || LINKS.some(([from, to]) => (from === focus && to === id) || (to === focus && from === id)))
  return (
    <div
      ref={ref}
      className={styles.view}
      onPointerDown={(event) => {
        if (event.button !== 0 || (event.target as HTMLElement).closest('button')) return
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = { x: event.clientX - view.x, y: event.clientY - view.y }
      }}
      onPointerMove={(event) => {
        const start = drag.current
        if (!start) return
        moved.current = true
        setView((prev) => ({ ...prev, x: event.clientX - start.x, y: event.clientY - start.y }))
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    >
      <div className={styles.plane} style={{ width: WIDTH, height: HEIGHT, transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}>
        <svg className={styles.links} width={WIDTH} height={HEIGHT} aria-hidden>
          {LINKS.map(([from, to]) => {
            const a = nodeOf(from)
            const b = nodeOf(to)
            return <path key={`${from}-${to}`} data-on={from === focus || to === focus || undefined} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} />
          })}
        </svg>
        {LINKS.map(([from, to], index) => {
          const a = nodeOf(from)
          const b = nodeOf(to)
          return (
            <span key={`${from}-${to}`} className={styles.time} style={{ left: (a.x + b.x) / 2, top: (a.y + b.y) / 2 }}>
              {times[index] < 1 ? '<1' : times[index]} ms
            </span>
          )
        })}
        {NODES.map((node) => {
          const links = LINKS.flatMap(([from, to], index) => (from === node.id ? [`${nodeOf(to).name} ${times[index]} ms`] : to === node.id ? [`${nodeOf(from).name} ${times[index]} ms`] : []))
          return (
            <button
              key={node.id}
              type="button"
              className={styles.node}
              style={{ left: node.x, top: node.y }}
              data-on={touches(node.id) || undefined}
              aria-label={`${node.name}, healthy. Linked to ${links.join(', ')}`}
              onPointerEnter={() => setFocus(node.id)}
              onPointerLeave={() => setFocus(null)}
              onFocus={() => setFocus(node.id)}
              onBlur={() => setFocus(null)}
            >
              <strong>
                <span className={styles.dot} />
                {node.name}
              </strong>
              {node.kind}
            </button>
          )
        })}
      </div>
      <div className={styles.zoom}>
        <IconButton size="md" label="Zoom in" onClick={() => step(1.25)}>
          <Plus size={20} aria-hidden />
        </IconButton>
        <IconButton size="md" label="Zoom out" onClick={() => step(0.8)}>
          <Minus size={20} aria-hidden />
        </IconButton>
        <IconButton size="md" label="Fit to view" onClick={fit}>
          <CornersOut size={20} aria-hidden />
        </IconButton>
      </div>
    </div>
  )
}

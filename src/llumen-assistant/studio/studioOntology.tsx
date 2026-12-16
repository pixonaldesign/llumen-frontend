import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Bus, CalendarBlank, MapPin, ShareNetwork, Warning, type Icon } from '@phosphor-icons/react'
import { PageHead } from './studioPages'
import o from './StudioOntology.module.css'

/**
 * One frame colour per ontology type, as the agent builder's node tones give them (nodeTones.module.css on
 * khairy-dev): `glow` is the category colour the frame and tint fade from.
 */
const TYPES = {
  transport: { label: 'Transport', glow: 'var(--data-categorical-blue-700)', icon: Bus },
  event: { label: 'Event', glow: 'var(--data-categorical-pink-600)', icon: CalendarBlank },
  place: { label: 'Place', glow: 'var(--data-categorical-purple-600)', icon: MapPin },
  hazard: { label: 'Hazard', glow: 'var(--data-categorical-turquoise-600)', icon: Warning },
  network: { label: 'Network', glow: 'var(--neutral-500)', icon: ShareNetwork },
} satisfies Record<string, { label: string; glow: string; icon: Icon }>

type OntologyType = keyof typeof TYPES
type OntologyEntity = { id: string; title: string; type: OntologyType; x: number; y: number; examples?: string[] }
type OntologyRelation = { from: string; to: string; label: string }

/** World units. Ports sit level with the card's head, outside its frame, like the agent builder's node ports. */
const CARD_W = 260
const PORT_Y = 56
const PORT_SIZE = 10
const PORT_GAP = 10
/** Where a line stops short of its dot: half the dot plus the builder's EDGE_PORT_GAP. */
const PORT_CLEARANCE = PORT_SIZE / 2 + 2
const PORT_OFFSET = 1 + PORT_GAP + PORT_SIZE / 2
const WORLD = { width: 1180, height: 560 }
const FRAME_PAD = 56
const MAX_SCALE = 1.2

/** Plymouth Bus Pulse, cut down to the types and relations a reader needs to follow one flood through to a bus stop. */
const ENTITIES: OntologyEntity[] = [
  { id: 'route', title: 'Bus Route', type: 'transport', x: 0, y: 0 },
  { id: 'closure', title: 'Road Closure', type: 'event', x: 0, y: 220 },
  { id: 'storm', title: 'Historical Storm', type: 'event', x: 460, y: 440 },
  { id: 'stop', title: 'Bus Stop', type: 'transport', x: 460, y: 0 },
  { id: 'road', title: 'Road', type: 'network', x: 460, y: 220 },
  { id: 'locality', title: 'Locality', type: 'place', x: 920, y: 0, examples: ['Saltash', 'Plympton', 'Plymstock'] },
  {
    id: 'flood',
    title: 'Flood Area',
    type: 'hazard',
    x: 920,
    y: 260,
    examples: ['River Plym, Marsh Mills', 'Tory Brook', 'Long Brook'],
  },
]

const RELATIONS: OntologyRelation[] = [
  { from: 'route', to: 'stop', label: 'serves' },
  { from: 'route', to: 'road', label: 'shares' },
  { from: 'closure', to: 'road', label: 'closes' },
  { from: 'stop', to: 'locality', label: 'lies in' },
  { from: 'road', to: 'flood', label: 'runs through' },
  { from: 'storm', to: 'flood', label: 'rained on' },
]

type Point = { x: number; y: number }

/** The agent builder's edge curve (edgeControls): leaves and lands horizontally, bending over half the gap. */
function edgeCurve(a: Point, b: Point) {
  const dx = b.x > a.x ? Math.max((b.x - a.x) / 2, 40) : 90
  const c1 = { x: a.x + dx, y: a.y }
  const c2 = { x: b.x - dx, y: b.y }
  const mid = {
    x: 0.125 * a.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * b.x,
    y: 0.125 * a.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * b.y,
  }
  return { d: `M ${a.x} ${a.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`, mid }
}

/** The workspace's ontology: the types its data describes and how they relate, drawn left to right. */
export function OntologyView({ tabs }: { tabs: ReactNode }) {
  const [query, setQuery] = useState('')
  const [hover, setHover] = useState<string | null>(null)
  const [frame, setFrame] = useState({ scale: 1, x: 0, y: 0 })
  const viewportRef = useRef<HTMLDivElement>(null)
  const byId = useMemo(() => new Map(ENTITIES.map((entity) => [entity.id, entity])), [])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const scale = Math.min((width - FRAME_PAD * 2) / WORLD.width, (height - FRAME_PAD * 2) / WORLD.height, MAX_SCALE)
      setFrame({ scale, x: (width - WORLD.width * scale) / 2, y: (height - WORLD.height * scale) / 2 })
    })
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [])

  const needle = query.trim().toLowerCase()
  /** What stays lit: the hovered entity and its neighbours, else search matches, else everything. */
  const lit = useMemo(() => {
    if (hover) {
      const ids = new Set([hover])
      for (const relation of RELATIONS) {
        if (relation.from === hover) ids.add(relation.to)
        if (relation.to === hover) ids.add(relation.from)
      }
      return ids
    }
    if (!needle) return null
    return new Set(
      ENTITIES.filter((entity) =>
        [entity.title, TYPES[entity.type].label, ...(entity.examples ?? [])].some((text) =>
          text.toLowerCase().includes(needle),
        ),
      ).map((entity) => entity.id),
    )
  }, [hover, needle])

  const edges = RELATIONS.map((relation) => {
    const from = byId.get(relation.from)!
    const to = byId.get(relation.to)!
    const a = { x: from.x + CARD_W + PORT_OFFSET + PORT_CLEARANCE, y: from.y + PORT_Y }
    const b = { x: to.x - PORT_OFFSET - PORT_CLEARANCE, y: to.y + PORT_Y }
    const touching = hover !== null && (relation.from === hover || relation.to === hover)
    const on = hover ? touching : !lit || (lit.has(relation.from) && lit.has(relation.to))
    return { relation, ...edgeCurve(a, b), on, touching }
  })

  /** Ports show where a line is attached: inputs on entities something points at, outputs on those that point. */
  const hasIn = new Set(RELATIONS.map((relation) => relation.to))
  const hasOut = new Set(RELATIONS.map((relation) => relation.from))

  return (
    <>
      <PageHead title="Context" titleExtra={tabs} placeholder="Find in ontology..." query={query} onQuery={setQuery} />
      <div ref={viewportRef} className={o.viewport} aria-label="Ontology model">
        <div
          className={o.world}
          style={{
            width: WORLD.width,
            height: WORLD.height,
            transform: `translate(${frame.x}px, ${frame.y}px) scale(${frame.scale})`,
          }}
        >
          <svg className={o.edges} width={WORLD.width} height={WORLD.height} aria-hidden>
            {edges.map(({ relation, d, on, touching }) => (
              <path
                key={`${relation.from}-${relation.to}`}
                className={o.edge}
                d={d}
                data-on={on ? true : undefined}
                data-touching={touching ? true : undefined}
              />
            ))}
          </svg>

          {edges.map(({ relation, mid, on }) => (
            <span
              key={`${relation.from}-${relation.to}`}
              className={o.edgeLabel}
              style={{ left: mid.x, top: mid.y }}
              data-on={on ? true : undefined}
            >
              {relation.label}
            </span>
          ))}

          {ENTITIES.map((entity) => {
            const type = TYPES[entity.type]
            const TypeIcon = type.icon
            const active = hover !== null && lit?.has(entity.id)
            return (
              <div
                key={entity.id}
                className={o.node}
                style={{ left: entity.x, top: entity.y, width: CARD_W, '--entity-glow': type.glow } as CSSProperties}
                data-on={!lit || lit.has(entity.id) ? true : undefined}
                data-hovered={hover === entity.id ? true : undefined}
                onPointerEnter={() => setHover(entity.id)}
                onPointerLeave={() => setHover(null)}
              >
                <div className={o.card}>
                  <div className={o.content}>
                    <TypeIcon className={o.icon} size={20} aria-hidden />
                    <div className={o.title}>{entity.title}</div>
                    <span className={o.badge}>{type.label}</span>
                    {entity.examples?.length ? (
                      <ul className={o.rows}>
                        {entity.examples.map((example) => (
                          <li key={example} className={o.row}>
                            <span className={o.rowIndex}>e.g.</span>
                            <span className={o.rowLabel}>{example}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>
                {hasIn.has(entity.id) ? (
                  <span
                    className={`${o.port} ${o.portIn}`}
                    style={{ top: PORT_Y }}
                    data-active={active ? true : undefined}
                    aria-hidden
                  />
                ) : null}
                {hasOut.has(entity.id) ? (
                  <span
                    className={`${o.port} ${o.portOut}`}
                    style={{ top: PORT_Y }}
                    data-active={active ? true : undefined}
                    aria-hidden
                  />
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}

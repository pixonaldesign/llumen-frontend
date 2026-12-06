/**
 * The dashboard's mind map of how data flows through DM Mind: the datasets DM provides, the story pages
 * that read them, the figures pages hand on to one another, and the views of the tool the pages feed.
 * Every link is one the code makes: a page's module reads the dataset, imports the other page's figures,
 * or draws into the view.
 */
import { seeded } from './gitexStats'
import { GITEX_PAGES } from './gitexStory'

export type FlowKind = 'source' | 'page' | 'view'

export type FlowNode = {
  id: string
  kind: FlowKind
  /** Short, for the label under the node. */
  label: string
  title: string
  /** What the node holds or shows, for its details. */
  detail: string
  x: number
  y: number
  r: number
}

export type FlowLink = { from: string; to: string }

export type DataFlow = {
  width: number
  height: number
  nodes: FlowNode[]
  links: FlowLink[]
}

type NodeSpec = Pick<FlowNode, 'id' | 'kind' | 'label' | 'detail'> & { title?: string; page?: string }

const NODES: readonly NodeSpec[] = [
  { id: 'outlines', kind: 'source', label: 'Outlines', title: 'Community outlines', detail: "communities.xlsx: DM's 224 communities" },
  { id: 'census', kind: 'source', label: 'Census', title: 'Population & housing', detail: "Residents and units, DM's dashboards (2025)" },
  { id: 'parcels', kind: 'source', label: 'Parcels', title: 'Buildings & parcels', detail: 'Building status, parcels and the housing pipeline' },
  { id: 'projects', kind: 'source', label: 'Projects', title: 'Development projects', detail: 'Projects under way and planned' },
  { id: 'land', kind: 'source', label: 'Land use', title: 'Land use & footprints', detail: "The basemap's land use and building footprints" },
  { id: 'register', kind: 'source', label: 'Asset register', title: 'Public asset register', detail: "Condition, age and useful life, DM's asset dashboard (2025)" },
  { id: 'standards', kind: 'source', label: 'Standards', title: 'Facilities & standards', detail: 'Facilities in place against planning standards' },
  { id: 'services', kind: 'source', label: 'Services', title: 'Essential services', detail: 'Everyday destinations and walking distances' },
  { id: 'prices', kind: 'source', label: 'Transactions', title: 'Sales & rents', detail: 'Price per sq ft by quarter, 2020–2026' },
  { id: 'voc', kind: 'source', label: 'Complaints', title: 'Complaints & Voice of Customer', detail: 'Complaints since September 2021, every channel' },

  { id: 'urban', kind: 'page', page: 'gitex-urban-development', label: 'Urban', detail: 'Population, density, housing stock and land use' },
  { id: 'pipeline', kind: 'page', page: 'gitex-development-pipeline', label: 'Pipeline', detail: 'Units under construction and planned, build-out' },
  { id: 'assets', kind: 'page', page: 'gitex-asset-age', label: 'Assets', detail: 'Asset condition and remaining useful life' },
  { id: 'facilities', kind: 'page', page: 'gitex-public-facilities', label: 'Facilities', detail: 'Facility fulfilment against planning standards' },
  { id: 'access', kind: 'page', page: 'gitex-accessibility', label: 'Access', detail: 'Accessibility scores and walking times' },
  { id: 'afford', kind: 'page', page: 'gitex-affordability', label: 'Affordability', detail: 'Sale prices and rents per square foot' },
  { id: 'endorse', kind: 'page', page: 'gitex-resident-endorsement', label: 'Endorsement', detail: 'Complaints, resolution and SLA compliance' },

  { id: 'map', kind: 'view', label: 'Map', title: 'Story map', detail: "Every pillar's layers over Dubai" },
  { id: 'dashboard', kind: 'view', label: 'Dashboard', title: 'Dashboard', detail: "The landing's assets, under the story's opening filters" },
]

const LINKS: readonly FlowLink[] = [
  { from: 'outlines', to: 'urban' },
  { from: 'outlines', to: 'facilities' },
  { from: 'outlines', to: 'assets' },
  { from: 'outlines', to: 'map' },
  { from: 'census', to: 'urban' },
  { from: 'parcels', to: 'urban' },
  { from: 'parcels', to: 'pipeline' },
  { from: 'projects', to: 'pipeline' },
  { from: 'land', to: 'urban' },
  { from: 'register', to: 'assets' },
  { from: 'standards', to: 'facilities' },
  { from: 'services', to: 'access' },
  { from: 'prices', to: 'afford' },
  { from: 'voc', to: 'endorse' },
  /* Pages that build on Urban Development's figures: residents and density, and housing units. */
  { from: 'urban', to: 'access' },
  { from: 'urban', to: 'afford' },
  { from: 'urban', to: 'endorse' },
  { from: 'urban', to: 'map' },
  { from: 'pipeline', to: 'map' },
  { from: 'assets', to: 'map' },
  { from: 'facilities', to: 'map' },
  { from: 'access', to: 'map' },
  { from: 'afford', to: 'map' },
  { from: 'endorse', to: 'map' },
  { from: 'urban', to: 'dashboard' },
  { from: 'pipeline', to: 'dashboard' },
]

const WIDTH = 480
const HEIGHT = 420
/** Room kept round the drawing, and under each node for its label. */
const MARGIN = 10
const LABEL_ROOM = 18
/** Of the first 300 seeds, the one whose drawing crosses and overruns the fewest links. */
const LAYOUT_SEED = 8
const STEPS = 600

type Body = { x: number; y: number; r: number; pad: number; mass: number; label: number }
type Spring = { a: number; b: number; length: number; k: number }

/**
 * A seeded force layout: bodies push each other apart, links pull their ends to a rest length, and a
 * weak pull to the middle holds the cluster together. The same seed always gives the same, loosely
 * scattered drawing.
 */
function settle(bodies: Body[], springs: Spring[]) {
  const random = seeded(LAYOUT_SEED)
  for (const body of bodies) {
    body.x = WIDTH * (0.25 + 0.5 * random())
    body.y = HEIGHT * (0.25 + 0.5 * random())
  }
  for (let step = 0; step < STEPS; step++) {
    const heat = 1 - step / STEPS
    const fx = bodies.map(() => 0)
    const fy = bodies.map(() => 0)
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const dx = bodies[j].x - bodies[i].x
        const dy = bodies[j].y - bodies[i].y
        const d2 = Math.max(dx * dx + dy * dy, 1)
        const d = Math.sqrt(d2)
        const push = (900 * bodies[i].mass * bodies[j].mass) / d2
        fx[i] -= (dx / d) * push
        fy[i] -= (dy / d) * push
        fx[j] += (dx / d) * push
        fy[j] += (dy / d) * push
      }
    }
    for (const spring of springs) {
      const a = bodies[spring.a]
      const b = bodies[spring.b]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const d = Math.max(Math.hypot(dx, dy), 1)
      const pull = (d - spring.length) * spring.k
      fx[spring.a] += (dx / d) * pull
      fy[spring.a] += (dy / d) * pull
      fx[spring.b] -= (dx / d) * pull
      fy[spring.b] -= (dy / d) * pull
    }
    bodies.forEach((body, i) => {
      fx[i] += (WIDTH / 2 - body.x) * 0.02 * body.mass
      fy[i] += (HEIGHT / 2 - body.y) * 0.026 * body.mass
      const move = Math.hypot(fx[i], fy[i])
      const most = 10 * heat + 0.5
      const scale = move > most ? most / move : 1
      body.x += (fx[i] * scale) / body.mass
      body.y += (fy[i] * scale) / body.mass
    })
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i]
        const b = bodies[j]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const d = Math.max(Math.hypot(dx, dy), 0.01)
        const least = a.r + b.r + Math.max(a.pad, b.pad)
        if (d < least) {
          const shift = (least - d) / 2
          a.x -= (dx / d) * shift
          a.y -= (dy / d) * shift
          b.x += (dx / d) * shift
          b.y += (dy / d) * shift
        }
      }
    }
  }
  /* Stretch the cluster, labels included, to fill the drawing. */
  const half = (body: Body) => Math.max(body.r, body.label / 2)
  const left = Math.min(...bodies.map((body) => body.x - half(body)))
  const right = Math.max(...bodies.map((body) => body.x + half(body)))
  const top = Math.min(...bodies.map((body) => body.y - body.r))
  const bottom = Math.max(...bodies.map((body) => body.y + body.r + LABEL_ROOM))
  const sx = (WIDTH - 2 * MARGIN) / Math.max(right - left, 1)
  const sy = (HEIGHT - 2 * MARGIN) / Math.max(bottom - top, 1)
  for (const body of bodies) {
    body.x = MARGIN + half(body) + (body.x - left - half(body)) * sx
    body.y = MARGIN + body.r + (body.y - top - body.r) * sy
  }
}

/** About how wide a label runs: 11px for pages and views, 10px for sources. */
const labelWidth = (spec: NodeSpec) => spec.label.length * (spec.kind === 'source' ? 5.8 : 6.4)

function build(): DataFlow {
  const degree = (id: string) => LINKS.filter((link) => link.from === id || link.to === id).length
  const pages = NODES.filter((spec) => spec.kind === 'page').map((spec) => degree(spec.id))
  const most = Math.max(...pages)
  const least = Math.min(...pages)
  const radius = (spec: NodeSpec) => {
    if (spec.kind === 'page') return 18 + 10 * (most > least ? (degree(spec.id) - least) / (most - least) : 1)
    if (spec.kind === 'view') return 13
    return 6 + Math.min(degree(spec.id) - 1, 3)
  }
  const bodies: Body[] = NODES.map((spec) => {
    const r = radius(spec)
    return {
      x: 0,
      y: 0,
      r,
      pad: Math.max(LABEL_ROOM + (spec.kind === 'page' ? 10 : 6), labelWidth(spec) / 2 - r + 6),
      mass: spec.kind === 'page' ? 2 : 1,
      label: labelWidth(spec),
    }
  })
  const index = new Map(NODES.map((spec, i) => [spec.id, i]))
  /* Datasets sit close by the pages they feed; pages keep apart, and the views gather them loosely. */
  const springs: Spring[] = LINKS.map((link) => {
    const a = index.get(link.from)!
    const b = index.get(link.to)!
    if (NODES[b].kind === 'view') return { a, b, length: 140, k: 0.015 }
    if (NODES[a].kind === 'page') return { a, b, length: 150, k: 0.02 }
    return { a, b, length: bodies[a].r + bodies[b].r + 30, k: 0.14 }
  })
  settle(bodies, springs)
  return {
    width: WIDTH,
    height: HEIGHT,
    nodes: NODES.map((spec, i) => ({
      id: spec.id,
      kind: spec.kind,
      label: spec.label,
      title: spec.title ?? GITEX_PAGES.find((page) => page.id === spec.page)?.title ?? spec.label,
      detail: spec.detail,
      x: bodies[i].x,
      y: bodies[i].y,
      r: bodies[i].r,
    })),
    links: [...LINKS],
  }
}

export const DATA_FLOW: DataFlow = build()

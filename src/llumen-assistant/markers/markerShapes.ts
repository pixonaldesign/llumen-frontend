/**
 * The 2D marker shapes: the 35 of the reference sheet, by the same names, and two open pins. Each is a few
 * corners with a radius, flattened once to an outline. Outlines are sized to the same visual weight rather
 * than the same width, and each knows the largest circle that fits inside it, which is where an icon goes.
 */
export type Point = readonly [number, number]
/** A corner: where it is, and how round (a radius; 0 is sharp). */
type Corner = readonly [x: number, y: number, round?: number]

const TAU = Math.PI * 2
const turn = ([x, y]: Point, angle: number): Point => [
  x * Math.cos(angle) - y * Math.sin(angle),
  x * Math.sin(angle) + y * Math.cos(angle),
]

/** Rounds a polygon's corners. Where two corners want more of an edge than it has, they share it. */
function rounded(corners: readonly Corner[]): Point[] {
  const n = corners.length
  const edge = corners.map(([x, y], i) => {
    const [nx, ny] = corners[(i + 1) % n]
    const length = Math.hypot(nx - x, ny - y) || 1e-9
    return { length, ux: (nx - x) / length, uy: (ny - y) / length }
  })
  const bend = corners.map((_, i) => {
    const a = edge[(i + n - 1) % n]
    const b = edge[i]
    const cos = Math.max(-1, Math.min(1, a.ux * b.ux + a.uy * b.uy))
    return { tan: Math.tan(Math.acos(cos) / 2), side: Math.sign(a.ux * b.uy - a.uy * b.ux) }
  })
  const wanted = corners.map(([, , round = 0], i) => round * bend[i].tan)
  const share = edge.map(({ length }, i) => Math.min(1, length / Math.max(1e-9, wanted[i] + wanted[(i + 1) % n])))
  const out: Point[] = []
  corners.forEach(([x, y], i) => {
    const cut = wanted[i] * Math.min(share[(i + n - 1) % n], share[i])
    if (cut < 1e-5 || bend[i].tan < 1e-5) {
      out.push([x, y])
      return
    }
    const a = edge[(i + n - 1) % n]
    const b = edge[i]
    const radius = cut / bend[i].tan
    const { side } = bend[i]
    const cx = x - a.ux * cut - a.uy * side * radius
    const cy = y - a.uy * cut + a.ux * side * radius
    const from = Math.atan2(y - a.uy * cut - cy, x - a.ux * cut - cx)
    let sweep = Math.atan2(y + b.uy * cut - cy, x + b.ux * cut - cx) - from
    if (side > 0 && sweep < 0) sweep += TAU
    if (side < 0 && sweep > 0) sweep -= TAU
    const steps = Math.max(2, Math.ceil(Math.abs(sweep) / 0.07))
    for (let s = 0; s <= steps; s += 1) {
      const angle = from + (sweep * s) / steps
      out.push([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)])
    }
  })
  return out
}

/** Repeats a run of corners round the centre (0.5, 0.5), every other one mirrored when `mirror` is set. */
function around(run: readonly Corner[], times: number, mirror = false): Corner[] {
  const polar = run.map(([x, y, round]) => ({
    angle: Math.atan2(y - 0.5, x - 0.5),
    reach: Math.hypot(x - 0.5, y - 0.5),
    round,
  }))
  const count = mirror ? times * 2 : times
  const section = TAU / count
  const out: Corner[] = []
  for (let i = 0; i < count; i += 1) {
    const flipped = mirror && i % 2 === 1
    for (let j = 0; j < polar.length; j += 1) {
      const k = flipped ? polar.length - 1 - j : j
      /* A mirrored run shares its first corner with its neighbour. */
      if (flipped && k === 0) continue
      const { angle, reach, round } = polar[k]
      const at = section * i + (flipped ? section - angle + 2 * polar[0].angle : angle)
      out.push([0.5 + Math.cos(at) * reach, 0.5 + Math.sin(at) * reach, round])
    }
  }
  return out
}

const star = (points: number, inner: number, round: number, angle = 0): Corner[] =>
  Array.from({ length: points * 2 }, (_, i) => {
    const reach = i % 2 ? inner : 1
    const at = angle + (Math.PI * i) / points
    return [Math.cos(at) * reach, Math.sin(at) * reach, round]
  })

const ellipse = (rx: number, ry: number, angle = 0): Point[] =>
  Array.from({ length: 96 }, (_, i) => turn([Math.cos((TAU * i) / 96) * rx, Math.sin((TAU * i) / 96) * ry], angle))

const box = (halfW: number, halfH: number, [tl, tr, br, bl]: readonly number[]): Corner[] => [
  [-halfW, -halfH, tl],
  [halfW, -halfH, tr],
  [halfW, halfH, br],
  [-halfW, halfH, bl],
]

const UP = -Math.PI / 2

const OUTLINES = {
  circle: ['Circle', () => ellipse(1, 1)],
  square: ['Square', () => rounded(box(0.5, 0.5, [0.3, 0.3, 0.3, 0.3]))],
  slanted: ['Slanted', () => rounded(around([[0.926, 0.97, 0.189], [-0.021, 0.967, 0.187]], 2))],
  arch: ['Arch', () => rounded(box(0.5, 0.5, [0.5, 0.5, 0.13, 0.13]))],
  semicircle: ['Semicircle', () => rounded(box(0.8, 0.5, [0.8, 0.8, 0.2, 0.2]))],
  oval: ['Oval', () => ellipse(1, 0.64, -Math.PI / 4)],
  pill: ['Pill', () => rounded(box(0.72, 0.5, [0.5, 0.5, 0.5, 0.5])).map((point) => turn(point, -Math.PI / 4))],
  triangle: ['Triangle', () => rounded([0, 1, 2].map((i) => [...turn([0, -1], (TAU * i) / 3), 0.2] as Corner))],
  arrow: ['Arrow', () => rounded([[0.5, 0.892, 0.313], [-0.216, 1.05, 0.207], [0.499, -0.16, 0.215], [1.225, 1.06, 0.211]])],
  fan: ['Fan', () => rounded([[1.004, 1, 0.148], [0, 1, 0.151], [0, -0.003, 0.148], [0.978, 0.02, 0.803]])],
  diamond: ['Diamond', () => rounded(around([[0.5, 1.096, 0.151], [0.04, 0.5, 0.159]], 2))],
  clamshell: ['Clamshell', () => rounded(around([[0.171, 0.841, 0.159], [-0.02, 0.5, 0.14], [0.17, 0.159, 0.159]], 2))],
  pentagon: ['Pentagon', () => rounded(around([[0.5, -0.009, 0.172]], 5))],
  gem: ['Gem', () => rounded(around([[0.499, 1.023, 0.241], [-0.005, 0.792, 0.208], [0.073, 0.258, 0.228], [0.433, 0, 0.491]], 1, true))],
  verySunny: ['Very sunny', () => rounded(around([[0.5, 1.08, 0.085], [0.358, 0.843, 0.085]], 8))],
  sunny: ['Sunny', () => rounded(star(8, 0.8, 0.15))],
  cookie4: ['4-sided cookie', () => rounded(around([[1.237, 1.236, 0.24], [0.5, 0.918, 0.6]], 4))],
  cookie6: ['6-sided cookie', () => rounded(around([[0.723, 0.884, 0.394], [0.5, 1.099, 0.398]], 6))],
  cookie7: ['7-sided cookie', () => rounded(star(7, 0.75, 0.5, UP))],
  cookie9: ['9-sided cookie', () => rounded(star(9, 0.8, 0.5, UP))],
  cookie12: ['12-sided cookie', () => rounded(star(12, 0.8, 0.5, UP))],
  clover4: ['4-leaf clover', () => rounded(around([[0.5, 0.074], [0.725, -0.099, 0.476]], 4, true))],
  clover8: ['8-leaf clover', () => rounded(around([[0.5, 0.036], [0.758, -0.101, 0.209]], 8))],
  burst: ['Burst', () => rounded(around([[0.5, -0.006, 0.006], [0.592, 0.158, 0.006]], 12))],
  softBurst: ['Soft burst', () => rounded(around([[0.193, 0.277, 0.053], [0.176, 0.055, 0.053]], 10))],
  boom: ['Boom', () => rounded(around([[0.457, 0.296, 0.007], [0.5, -0.051, 0.007]], 15))],
  softBoom: ['Soft boom', () => rounded(around([[0.733, 0.454], [0.839, 0.437, 0.532], [0.949, 0.449, 0.439], [0.998, 0.478, 0.174]], 16, true))],
  flower: ['Flower', () => rounded(around([[0.37, 0.187], [0.416, 0.049, 0.381], [0.479, 0.001, 0.095]], 8, true))],
  puffy: [
    'Puffy',
    () =>
      rounded(
        around(
          [[0.5, 0.053], [0.545, -0.04, 0.405], [0.67, -0.035, 0.426], [0.717, 0.066, 0.574], [0.722, 0.128], [0.777, 0.002, 0.36], [0.914, 0.149, 0.66], [0.926, 0.289, 0.66], [0.881, 0.346], [0.94, 0.344, 0.126], [1.003, 0.437, 0.255]],
          2,
          true,
        ),
      ).map(([x, y]) => [x, y * 0.742] as Point),
  ],
  puffyDiamond: ['Puffy diamond', () => rounded(around([[0.87, 0.13, 0.146], [0.818, 0.357], [1, 0.332, 0.853]], 4, true))],
  ghostish: ['Ghost-ish', () => rounded(around([[0.5, 0, 1], [1, 0, 1], [1, 1.14, 0.254], [0.575, 0.906, 0.253]], 1, true))],
  pixelCircle: ['Pixel circle', () => rounded(around([[0.5, 0], [0.704, 0], [0.704, 0.065], [0.843, 0.065], [0.843, 0.148], [0.926, 0.148], [0.926, 0.296], [1, 0.296]], 2, true))],
  pixelTriangle: ['Pixel triangle', () => rounded(around([[0.11, 0.5], [0.113, 0], [0.287, 0], [0.287, 0.087], [0.421, 0.087], [0.421, 0.17], [0.56, 0.17], [0.56, 0.265], [0.674, 0.265], [0.675, 0.344], [0.789, 0.344], [0.789, 0.439], [0.888, 0.439]], 1, true))],
  bun: ['Bun', () => rounded(around([[0.796, 0.5], [0.853, 0.518, 1], [0.992, 0.631, 1], [0.968, 1, 1]], 2, true))],
  heart: ['Heart', () => rounded(around([[0.5, 0.268, 0.016], [0.792, -0.066, 0.958], [1.064, 0.276, 1], [0.501, 0.946, 0.129]], 1, true))],
} satisfies Record<string, [name: string, outline: () => Point[]]>

type OutlineId = keyof typeof OUTLINES
export type ShapeId = OutlineId | 'pinRound' | 'pinSquare'

export type MarkerShape = {
  id: ShapeId
  name: string
  /** The outline round (0, 0), about 1 from the centre to the edge, y down, clockwise. */
  outline: Point[]
  /** The opening in a pin. */
  hole?: Point[]
  /** The largest circle inside it: an icon's place and room. */
  fit: { x: number; y: number; r: number }
  top: number
  bottom: number
}

/** A pin already ends in a point, so a tip would only repeat it. */
const isPin = (id: ShapeId) => id === 'pinRound' || id === 'pinSquare'
export const takesTip = (id: ShapeId) => !isPin(id)

function areaOf(points: readonly Point[]) {
  let twice = 0
  points.forEach(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length]
    twice += x * ny - nx * y
  })
  return twice / 2
}

const clockwise = (points: Point[]) => (areaOf(points) < 0 ? [...points].reverse() : points)

/** How far inside the outline a place is; negative outside. */
function depthAt(points: readonly Point[], x: number, y: number) {
  let nearest = Infinity
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [ax, ay] = points[j]
    const [bx, by] = points[i]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside
    const dx = bx - ax
    const dy = by - ay
    const along = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
    nearest = Math.min(nearest, Math.hypot(ax + dx * along - x, ay + dy * along - y))
  }
  return inside ? nearest : -nearest
}

/** The middle of an outline's surface, which a triangle holds lower than its middle height. */
function centroid(points: readonly Point[]) {
  let x = 0
  let y = 0
  points.forEach(([ax, ay], i) => {
    const [bx, by] = points[(i + 1) % points.length]
    const cross = ax * by - bx * ay
    x += (ax + bx) * cross
    y += (ay + by) * cross
  })
  const six = areaOf(points) * 6
  return { x: x / six, y: y / six }
}

/** Moving off the shape's middle costs this share of the distance, so an icon only leaves it for real room. */
const OFF_CENTRE = 0.4

/** The largest circle inside an outline that still looks centred: from the middle, ever finer steps. */
export function largestCircle(points: readonly Point[]) {
  const middle = centroid(points)
  const score = (x: number, y: number) => depthAt(points, x, y) - Math.hypot(x - middle.x, y - middle.y) * OFF_CENTRE
  let best = { ...middle, score: score(middle.x, middle.y) }
  for (let step = 0.2; step > 0.002; step /= 2) {
    for (let pass = 0; pass < 4; pass += 1) {
      const { x, y } = best
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const next = score(x + dx * step, y + dy * step)
        if (next > best.score + 1e-3) best = { x: x + dx * step, y: y + dy * step, score: next }
      }
    }
  }
  return { x: best.x, y: best.y, r: depthAt(points, best.x, best.y) }
}

/** A long, thin or spiky shape grows until it looks as heavy as the circle, but never reaches past this. */
const MAX_REACH = 1.22
/** A shape with little room inside grows a little more, so its icon stays readable. */
const ROOMY = 0.72
const MAX_BOOST = 1.12

function normalised(points: Point[]): Point[] {
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2
  const reach = Math.max(...points.map(([x, y]) => Math.hypot(x - cx, y - cy)))
  const scale = Math.min(Math.sqrt(Math.PI / Math.abs(areaOf(points))), MAX_REACH / reach)
  return clockwise(points.map(([x, y]) => [(x - cx) * scale, (y - cy) * scale]))
}

/** The two lines from a tip that just touch a circle, as a closed wedge with a softened end. */
export function wedge(circle: { x: number; y: number; r: number }, tipY: number, soft = 0.07): Point[] {
  const drop = tipY - circle.y
  const angle = Math.acos(Math.min(1, circle.r / drop))
  const right: Point = [circle.x + circle.r * Math.sin(angle), circle.y + circle.r * Math.cos(angle)]
  const left: Point = [circle.x - circle.r * Math.sin(angle), right[1]]
  return clockwise(rounded([[circle.x, circle.y], [...right], [circle.x, tipY, soft], [...left]]))
}

function pin(id: 'pinRound' | 'pinSquare'): MarkerShape {
  if (id === 'pinRound') {
    const tipY = 1.56
    const angle = Math.acos(1 / tipY)
    const outline: Point[] = []
    for (let i = 0; i <= 80; i += 1) {
      const at = Math.PI / 2 + angle + ((TAU - angle * 2) * i) / 80
      outline.push([Math.cos(at), Math.sin(at)])
    }
    const tip = rounded([[Math.sin(angle), Math.cos(angle)], [0, tipY, 0.09], [-Math.sin(angle), Math.cos(angle)]]).slice(1, -1)
    const hole = ellipse(0.6, 0.6)
    return { id, name: 'Round pin', outline: clockwise([...outline, ...tip]), hole, fit: { x: 0, y: 0, r: 0.6 }, top: -1, bottom: tipY }
  }
  const tipY = 1.62
  const outline = rounded([
    [-0.88, -0.88, 0.3],
    [0.88, -0.88, 0.3],
    [0.88, 0.88, 0.3],
    [0.4, 0.88, 0.06],
    [0, tipY, 0.07],
    [-0.4, 0.88, 0.06],
    [-0.88, 0.88, 0.3],
  ])
  const hole = rounded(box(0.5, 0.5, [0.14, 0.14, 0.14, 0.14]))
  return { id, name: 'Square pin', outline: clockwise(outline), hole, fit: { x: 0, y: 0, r: 0.5 }, top: -0.88, bottom: tipY }
}

const made = new Map<ShapeId, MarkerShape>()

export function markerShape(id: ShapeId): MarkerShape {
  const known = made.get(id)
  if (known) return known
  let shape: MarkerShape
  if (id === 'pinRound' || id === 'pinSquare') shape = pin(id)
  else {
    const [name, draw] = OUTLINES[id]
    const even = normalised(draw())
    const boost = Math.min(MAX_BOOST, Math.max(1, ROOMY / largestCircle(even).r))
    const outline = even.map(([x, y]) => [x * boost, y * boost] as Point)
    const ys = outline.map(([, y]) => y)
    shape = { id, name, outline, fit: largestCircle(outline), top: Math.min(...ys), bottom: Math.max(...ys) }
  }
  made.set(id, shape)
  return shape
}

export const SHAPE_IDS = [...(Object.keys(OUTLINES) as OutlineId[]), 'pinRound', 'pinSquare'] as readonly ShapeId[]
export const isShapeId = (id: unknown): id is ShapeId => SHAPE_IDS.includes(id as ShapeId)

/** An outline as SVG path data; the same string draws it on a canvas. */
export const pathData = (points: readonly Point[]) =>
  `M${points.map(([x, y]) => `${x.toFixed(4)} ${y.toFixed(4)}`).join('L')}Z`

/** A shape's whole drawing, its opening cut out by running the other way. */
export const shapePath = ({ outline, hole }: MarkerShape) => pathData(outline) + (hole ? pathData([...clockwise(hole)].reverse()) : '')

/**
 * A wind field drawn as streamlines: short glowing trails that drift with the wind, swaying gently
 * across the field, fading in where they start and out as they die, like a gridded wind map. A custom
 * WebGL layer, so a thousand trails redraw every frame with the camera.
 */
import mapboxgl from 'mapbox-gl'
import type { LngLat } from './estateGeo'

/**
 * Where the wind blows: `bearing` is where it blows toward, clockwise from north. With `flows`, several
 * winds share the field instead: each holds its own drifting stretch, weighed by `weight`, and they turn
 * into each other between, falling calm where they meet head on.
 */
export type EstateWind = {
  center: LngLat
  /** Half the side of the square the trails fill. */
  radiusKm: number
  bearing: number
  flows?: { toward: number; weight: number }[]
  /**
   * A tropical cyclone instead: eyes travel along `path` with winds spiralling into them, clockwise as in
   * the southern hemisphere, filling a band `widthKm` either side of the track. With `eye`, a single eye
   * stands where the storm is at each frame of the map's player, as a fraction of the way along `path`;
   * past 1 it carries on and fades out as the storm dies away.
   */
  storm?: { path: LngLat[]; widthKm: number; eye?: number[]; heat?: StormHeat }
  color: string
  group: string
}

/**
 * Draws a storm with a single eye as a swirling soft heatmap under its trails: eyewall and spiral rain
 * bands turning with its winds, coloured by intensity. `strength` is the storm's intensity at each frame
 * of the map's player (1 at its peak); `ramp` runs low to extreme.
 */
export type StormHeat = { ramp: [low: string, mid: string, high: string, extreme: string]; strength: number[] }

type StormTrack = { points: [number, number][]; at: number[]; length: number; widthKm: number; eyes: number }

const stormTracks = new WeakMap<EstateWind, StormTrack>()

/** The storm's track in km east and north of the field's centre, with the distance along it to each point. */
function trackOf(wind: EstateWind, storm: NonNullable<EstateWind['storm']>): StormTrack {
  let track = stormTracks.get(wind)
  if (!track) {
    const kmLng = 111.32 * Math.cos(rad(wind.center[1]))
    const points = storm.path.map(([lng, lat]): [number, number] => [(lng - wind.center[0]) * kmLng, (lat - wind.center[1]) * 110.57])
    const at = [0]
    for (let i = 1; i < points.length; i += 1) at.push(at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]))
    const length = at[at.length - 1]
    track = { points, at, length, widthKm: storm.widthKm, eyes: Math.max(2, Math.round(length / (2.2 * storm.widthKm))) }
    stormTracks.set(wind, track)
  }
  return track
}

/** The point `s` km along the track, and the track's direction there as a unit vector; past its end it runs on straight. */
function alongTrack(track: StormTrack, s: number): [x: number, y: number, dx: number, dy: number] {
  let i = 1
  while (i < track.at.length - 1 && track.at[i] < s) i += 1
  const [x0, y0] = track.points[i - 1]
  const [x1, y1] = track.points[i]
  const span = track.at[i] - track.at[i - 1] || 1
  const f = Math.max(0, s - track.at[i - 1]) / span
  const on = i === track.at.length - 1 ? f : Math.min(1, f)
  return [x0 + (x1 - x0) * on, y0 + (y1 - y0) * on, (x1 - x0) / span, (y1 - y0) / span]
}

/** How far past the track's end a single eye has faded out, as a fraction of the track. */
const EYE_FADE = 0.3
/** How far from a single eye its winds reach, in storm widths; further for a storm drawn as heat, whose trails cover its clouds. */
const EYE_REACH = 2.4
const HEAT_REACH = 4.4
const eyeReach = (wind: EstateWind) => (wind.storm?.heat ? HEAT_REACH : EYE_REACH)

/** Where a single eye stands at `frame` of the player (null rests on the last), as a fraction along the track. */
function eyeAt(eye: number[], frame: number | null) {
  const last = eye.length - 1
  const at = Math.max(0, Math.min(last, frame ?? last))
  const low = Math.floor(at)
  const high = Math.min(last, low + 1)
  return eye[low] + (eye[high] - eye[low]) * (at - low)
}

/**
 * A storm's single eye at `frame` of the map's player (null rests on the last): where it stands, the
 * direction it travels, how far along the track it is, and how present it is (1 on the track, fading to 0
 * as it runs past the end). Null for a storm without a single eye.
 */
export function stormEyeAt(wind: EstateWind, frame: number | null) {
  const storm = wind.storm
  if (!storm?.eye) return null
  const track = trackOf(wind, storm)
  const share = eyeAt(storm.eye, frame)
  const [x, y, dx, dy] = alongTrack(track, share * track.length)
  const kmLng = 111.32 * Math.cos(rad(wind.center[1]))
  const at: LngLat = [wind.center[0] + x / kmLng, wind.center[1] + y / 110.57]
  return { at, heading: [dx, dy] as [east: number, north: number], share, presence: 1 - smooth((share - 1) / EYE_FADE) }
}

/** How far a single eye runs on past the end of its track, in km, before it has faded out. */
export const stormOverrunKm = (wind: EstateWind) => (wind.storm ? EYE_FADE * trackOf(wind, wind.storm).length : 0)

/** How far `x`, `y` lies from the track, in km. */
function offTrack(track: StormTrack, x: number, y: number) {
  let best = Infinity
  for (let i = 1; i < track.points.length; i += 1) {
    const [x0, y0] = track.points[i - 1]
    const [x1, y1] = track.points[i]
    const dx = x1 - x0
    const dy = y1 - y0
    const f = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)))
    best = Math.min(best, Math.hypot(x - x0 - dx * f, y - y0 - dy * f))
  }
  return best
}

/** Seconds an eye takes to travel the gap to the next one. */
const EYE_GAP_S = 30
/** How strongly the winds turn in toward each eye, and drift with the storm along its track. */
const INFLOW = 0.3
const DRIFT = 0.22

/**
 * The cyclone's winds at `x`, `y`: the sum of each eye's spiral, strongest at its eyewall. With `single`,
 * a lone eye instead, and `x`, `y` are relative to it: the spiral turns in place, without drifting, so
 * the storm's travel along its track moves the whole of it.
 */
function stormAt(track: StormTrack, x: number, y: number, t: number, single: boolean): [angle: number, pace: number] {
  const wall = track.widthKm * 0.42
  let east = 0
  let north = 0
  const eyes = single ? 1 : track.eyes
  for (let eye = 0; eye < eyes; eye += 1) {
    const s = (((eye + t / EYE_GAP_S) / track.eyes) % 1) * track.length
    const [ex, ey, tx, ty] = single ? [0, 0, 0, 0] : alongTrack(track, s)
    const edge = single ? 1 : Math.min(s, track.length - s) / (0.8 * track.widthKm)
    const dx = x - ex
    const dy = y - ey
    const r = Math.hypot(dx, dy) || 0.001
    // Calm in the eye, strongest at the eyewall; a lone eye's winds then fall off slowly, as a real storm's do.
    const profile = single && r > wall ? (wall / r) ** 0.5 : (r / wall) * Math.exp(1 - r / wall)
    const strength = profile * smooth(edge)
    east += strength * (dy / r - (INFLOW * dx) / r + DRIFT * tx)
    north += strength * (-dx / r - (INFLOW * dy) / r + DRIFT * ty)
  }
  return [Math.atan2(east, north), Math.max(0.12, Math.min(1.25, Math.hypot(east, north)))]
}

/** Trails in a storm run at the storm's scale, not a street's. */
const speedScale = (wind: EstateWind) => (wind.storm ? wind.storm.widthKm * (wind.storm.heat ? 3.6 : 1.3) : 1)

const PARTICLES = 2400
/** Points kept along each trail, and how often the oldest gives way to a new one. */
const TRAIL = 14
const SAMPLE_S = 0.09
/** How fast the trails drift (km/s) and how far the field sways off the mean bearing (degrees). */
const SPEED_KMS = 0.12
const SWAY_DEG = 24
const LIFE_S = [2.6, 5.4] as const
const FADE_IN_S = 0.5
const FADE_OUT_S = 0.9
/** Half a trail's width in CSS px (its edges soften inside it), and its brightness at the head. */
const WIDTH_PX = 1.1
const HEAD_ALPHA = 0.62

const rad = (deg: number) => (deg * Math.PI) / 180
const smooth = (t: number) => {
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}

/** A slow pattern across the field, 0 to 1, drifting with time: the flows split it into bands. */
const pattern = (x: number, y: number, t: number) =>
  0.5 + 0.25 * Math.sin(2.2 * x + 1 * y + 0.06 * t) + 0.25 * Math.sin(-1.2 * x + 2.6 * y + 2.1 - 0.05 * t)
/** How far either side of a band's edge one flow turns into the next. */
const BLEND = 0.04
/** The slowest a calm, where flows meet head on, lets the trails drift. */
const CALM = 0.3

const bandEdges = new WeakMap<EstateWind, number[]>()

/** Where each flow's band ends on the pattern, so that each holds its weight's share of the field. */
function edgesOf(wind: EstateWind, flows: NonNullable<EstateWind['flows']>) {
  let edges = bandEdges.get(wind)
  if (!edges) {
    const side = 41
    const values: number[] = []
    for (let i = 0; i < side; i += 1)
      for (let j = 0; j < side; j += 1)
        values.push(pattern(wind.radiusKm * ((2 * i) / (side - 1) - 1), wind.radiusKm * ((2 * j) / (side - 1) - 1), 0))
    values.sort((a, b) => a - b)
    const total = flows.reduce((sum, flow) => sum + flow.weight, 0)
    let share = 0
    edges = flows.slice(0, -1).map((flow) => {
      share += flow.weight / total
      return values[Math.round(share * (values.length - 1))]
    })
    bandEdges.set(wind, edges)
  }
  return edges
}

/**
 * The field at `x`, `y` km from the centre, `t` s in: its direction, with a slow sway, and how fast it
 * blows there (1 inside a flow's band, slower where two meet).
 */
function flowAt(wind: EstateWind, x: number, y: number, t: number): [angle: number, pace: number] {
  if (wind.storm) return stormAt(trackOf(wind, wind.storm), x, y, t, Boolean(wind.storm.eye))
  let bearing = wind.bearing
  let pace = 1
  const flows = wind.flows
  if (flows?.length) {
    const edges = edgesOf(wind, flows)
    const at = pattern(x, y, t)
    let east = 0
    let north = 0
    let total = 0
    flows.forEach((flow, index) => {
      const from = index > 0 ? smooth((at - edges[index - 1] + BLEND) / (2 * BLEND)) : 1
      const to = index < edges.length ? 1 - smooth((at - edges[index] + BLEND) / (2 * BLEND)) : 1
      const weight = from * to
      east += weight * Math.sin(rad(flow.toward))
      north += weight * Math.cos(rad(flow.toward))
      total += weight
    })
    bearing = (Math.atan2(east, north) * 180) / Math.PI
    pace = total > 0 ? Math.max(CALM, Math.hypot(east, north) / total) : CALM
  }
  const sway =
    Math.sin(0.9 * x + 0.32 * t) * Math.cos(0.7 * y - 0.18 * t) * 0.7 + Math.sin(1.6 * y + 0.5 * x + 0.24 * t) * 0.3
  return [rad(bearing + SWAY_DEG * sway), pace]
}

function speed(x: number, y: number, t: number) {
  return SPEED_KMS * (0.7 + 0.45 * (0.5 + 0.5 * Math.sin(1.3 * x + 0.8 * y + 0.3 * t)))
}

const VERTEX = `
attribute vec2 a_corner;
attribute vec4 a_segment;
attribute vec2 a_alpha;
uniform mat4 u_matrix;
uniform vec2 u_viewport;
uniform float u_width;
varying float v_alpha;
varying float v_side;
void main() {
  vec4 a = u_matrix * vec4(a_segment.xy, 0.0, 1.0);
  vec4 b = u_matrix * vec4(a_segment.zw, 0.0, 1.0);
  vec2 sa = a.xy / a.w * u_viewport;
  vec2 sb = b.xy / b.w * u_viewport;
  vec2 dir = sb - sa;
  float len = length(dir);
  dir = len > 0.0001 ? dir / len : vec2(1.0, 0.0);
  vec4 p = mix(a, b, a_corner.x);
  p.xy += vec2(-dir.y, dir.x) * a_corner.y * u_width / u_viewport * p.w;
  gl_Position = p;
  v_alpha = mix(a_alpha.x, a_alpha.y, a_corner.x);
  v_side = a_corner.y;
}`

const FRAGMENT = `
precision mediump float;
uniform vec4 u_color;
varying float v_alpha;
varying float v_side;
void main() {
  float a = u_color.a * v_alpha * (1.0 - smoothstep(0.35, 1.0, abs(v_side)));
  gl_FragColor = vec4(u_color.rgb * a, a);
}`

/** Two triangles across a segment: along it 0 → 1, across it −1 → 1. */
const QUAD = new Float32Array([0, -1, 1, -1, 1, 1, 0, -1, 1, 1, 0, 1])

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

function parseColor(color: string): [number, number, number, number] {
  const match = color.match(/rgba?\(([^)]+)\)/)
  if (!match) return [1, 1, 1, 1]
  const [r, g, b, a = '1'] = match[1].split(',').map((part) => part.trim())
  return [Number(r) / 255, Number(g) / 255, Number(b) / 255, Number(a)]
}

export class WindField implements mapboxgl.CustomLayerInterface {
  readonly id: string
  readonly type = 'custom' as const
  readonly renderingMode = '3d' as const
  readonly slot = 'middle'
  private map: mapboxgl.Map | null = null
  private wind: EstateWind | null = null
  private grow = 0
  private program: WebGLProgram | null = null
  private vao: WebGLVertexArrayObject | null = null
  private quad: WebGLBuffer | null = null
  private segments: WebGLBuffer | null = null
  /** Each trail's points, km east and north of the centre, newest last. */
  private trails = new Float64Array(PARTICLES * TRAIL * 2)
  private ages = new Float64Array(PARTICLES)
  private lives = new Float64Array(PARTICLES)
  private sinceSample = 0
  private clock = 0
  private last = 0
  private seed = 1
  private instances = new Float32Array(PARTICLES * (TRAIL - 1) * 6)
  /** The map player's frame, for a storm's single eye; null rests on the last. */
  private frame: number | null = null

  constructor(id: string) {
    this.id = id
  }

  /** Shows `wind` at `grow` (0 hidden, 1 full), or nothing for null; a new field starts afresh. */
  set(wind: EstateWind | null, grow: number) {
    const fresh = wind !== null && (this.wind === null || this.wind.center !== wind.center || this.wind.radiusKm !== wind.radiusKm)
    this.wind = wind
    this.grow = grow
    if (fresh) this.scatter()
    this.map?.triggerRepaint()
  }

  /** Moves a storm's single eye to `frame` of the map's player, between frames included; null rests on the last. */
  setFrame(frame: number | null) {
    this.frame = frame
    this.map?.triggerRepaint()
  }

  /**
   * Where a storm's single eye stands, km east and north of the centre, or null for eyes travelling its
   * track. Its trails are kept relative to it, so they turn with the winds and travel with the eye.
   */
  private eye(): [number, number] | null {
    const storm = this.wind?.storm
    if (!storm?.eye) return null
    const track = trackOf(this.wind!, storm)
    const [x, y] = alongTrack(track, eyeAt(storm.eye, this.frame) * track.length)
    return [x, y]
  }

  /** 1 while the single eye is on its track, fading to 0 as it runs past the end. */
  private presence() {
    const storm = this.wind?.storm
    if (!storm?.eye) return 1
    return 1 - smooth((eyeAt(storm.eye, this.frame) - 1) / EYE_FADE)
  }

  onAdd(map: mapboxgl.Map, gl: WebGL2RenderingContext) {
    this.map = map
    const program = gl.createProgram()!
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(program)
    this.program = program
    this.vao = gl.createVertexArray()
    gl.bindVertexArray(this.vao)
    this.quad = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad)
    gl.bufferData(gl.ARRAY_BUFFER, QUAD, gl.STATIC_DRAW)
    const corner = gl.getAttribLocation(program, 'a_corner')
    gl.enableVertexAttribArray(corner)
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
    this.segments = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, this.segments)
    gl.bufferData(gl.ARRAY_BUFFER, this.instances.byteLength, gl.DYNAMIC_DRAW)
    const segment = gl.getAttribLocation(program, 'a_segment')
    const alpha = gl.getAttribLocation(program, 'a_alpha')
    gl.enableVertexAttribArray(segment)
    gl.vertexAttribPointer(segment, 4, gl.FLOAT, false, 24, 0)
    gl.vertexAttribDivisor(segment, 1)
    gl.enableVertexAttribArray(alpha)
    gl.vertexAttribPointer(alpha, 2, gl.FLOAT, false, 24, 16)
    gl.vertexAttribDivisor(alpha, 1)
    gl.bindVertexArray(null)
    gl.bindBuffer(gl.ARRAY_BUFFER, null)
    this.scatter()
  }

  onRemove(_map: mapboxgl.Map, gl: WebGL2RenderingContext) {
    gl.deleteProgram(this.program)
    gl.deleteVertexArray(this.vao)
    gl.deleteBuffer(this.quad)
    gl.deleteBuffer(this.segments)
    this.map = null
  }

  render(gl: WebGL2RenderingContext, matrix: number[]) {
    const wind = this.wind
    const map = this.map
    const presence = this.presence()
    if (!wind || !map || this.grow <= 0 || presence <= 0.01 || !this.program) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const now = performance.now() / 1000
    const dt = this.last ? Math.min(0.05, now - this.last) : 0
    this.last = now
    if (!reduce) this.step(wind, dt)
    const count = this.fill(reduce)

    const origin = mapboxgl.MercatorCoordinate.fromLngLat(wind.center)
    const km = origin.meterInMercatorCoordinateUnits() * 1000
    const m = Array.from(matrix)
    const local = new Float32Array(16)
    for (let row = 0; row < 4; row += 1) {
      local[row] = m[row] * km
      local[4 + row] = -m[4 + row] * km
      local[8 + row] = m[8 + row]
      local[12 + row] = origin.x * m[row] + origin.y * m[4 + row] + m[12 + row]
    }

    gl.useProgram(this.program)
    gl.bindVertexArray(this.vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.segments)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.instances, 0, count * 6)
    gl.uniformMatrix4fv(gl.getUniformLocation(this.program, 'u_matrix'), false, local)
    gl.uniform2f(gl.getUniformLocation(this.program, 'u_viewport'), gl.drawingBufferWidth / 2, gl.drawingBufferHeight / 2)
    // Over a storm's heatmap the trails are wider, so they read as streaks against the colour.
    const width = WIDTH_PX * (wind.storm?.heat ? 1.35 : 1)
    gl.uniform1f(gl.getUniformLocation(this.program, 'u_width'), width * window.devicePixelRatio)
    const [r, g, b, a] = parseColor(wind.color)
    gl.uniform4f(gl.getUniformLocation(this.program, 'u_color'), r, g, b, a * this.grow * presence)
    gl.disable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count)
    gl.bindVertexArray(null)
    gl.bindBuffer(gl.ARRAY_BUFFER, null)
    if (!reduce) map.triggerRepaint()
  }

  private random() {
    this.seed = (this.seed * 16807) % 2147483647
    return (this.seed - 1) / 2147483646
  }

  /** Starts every trail somewhere new, part way through its life so they don't all fade in at once. */
  private scatter() {
    for (let index = 0; index < PARTICLES; index += 1) this.spawn(index, this.random())
  }

  /** A trail laid out ahead of a fresh point, so even a still field shows streamlines. */
  private spawn(index: number, through = 0) {
    const wind = this.wind
    const radius = wind?.radiusKm ?? 1
    let x = (this.random() * 2 - 1) * radius
    let y = (this.random() * 2 - 1) * radius
    if (wind?.storm) {
      const track = trackOf(wind, wind.storm)
      if (wind.storm.eye) {
        const angle = this.random() * Math.PI * 2
        const r = Math.sqrt(this.random()) * track.widthKm * eyeReach(wind)
        x = Math.cos(angle) * r
        y = Math.sin(angle) * r
      } else {
        const [tx, ty, dx, dy] = alongTrack(track, this.random() * track.length)
        const off = (this.random() * 2 - 1) * track.widthKm
        x = tx - dy * off
        y = ty + dx * off
      }
    }
    const scale = wind ? speedScale(wind) : 1
    const base = index * TRAIL * 2
    for (let point = 0; point < TRAIL; point += 1) {
      this.trails[base + point * 2] = x
      this.trails[base + point * 2 + 1] = y
      if (!wind) continue
      const [angle, pace] = flowAt(wind, x, y, this.clock)
      const step = speed(x, y, this.clock) * scale * pace * SAMPLE_S
      x += Math.sin(angle) * step
      y += Math.cos(angle) * step
    }
    this.lives[index] = LIFE_S[0] + (LIFE_S[1] - LIFE_S[0]) * this.random()
    this.ages[index] = through * this.lives[index]
  }

  /** Moves each trail's head on with the wind, sheds its oldest point on each sample, and respawns the dead. */
  private step(wind: EstateWind, dt: number) {
    this.clock += dt
    this.sinceSample += dt
    const shed = this.sinceSample >= SAMPLE_S
    if (shed) this.sinceSample %= SAMPLE_S
    const { trails } = this
    const track = wind.storm ? trackOf(wind, wind.storm) : null
    const scale = speedScale(wind)
    const single = Boolean(wind.storm?.eye)
    for (let index = 0; index < PARTICLES; index += 1) {
      this.ages[index] += dt
      const base = index * TRAIL * 2
      const head = base + (TRAIL - 1) * 2
      const x = trails[head]
      const y = trails[head + 1]
      const out = single
        ? Math.hypot(x, y) > track!.widthKm * eyeReach(wind) * 1.1
        : track
          ? shed && offTrack(track, x, y) > track.widthKm * 1.25
          : Math.abs(x) > wind.radiusKm || Math.abs(y) > wind.radiusKm
      if (this.ages[index] >= this.lives[index] || out) {
        this.spawn(index)
        continue
      }
      if (shed) trails.copyWithin(base, base + 2, base + TRAIL * 2)
      const [angle, pace] = flowAt(wind, x, y, this.clock)
      const step = speed(x, y, this.clock) * scale * pace * dt
      trails[head] = x + Math.sin(angle) * step
      trails[head + 1] = y + Math.cos(angle) * step
    }
  }

  /** Writes each trail's segments, brightest at the head and faded by its age; returns how many. */
  private fill(still: boolean) {
    const { trails, instances } = this
    const [ox, oy] = this.eye() ?? [0, 0]
    let count = 0
    for (let index = 0; index < PARTICLES; index += 1) {
      const age = this.ages[index]
      const fade = still ? 1 : smooth(age / FADE_IN_S) * smooth((this.lives[index] - age) / FADE_OUT_S)
      if (fade <= 0.01) continue
      const base = index * TRAIL * 2
      for (let point = 0; point < TRAIL - 1; point += 1) {
        const at = count * 6
        instances[at] = trails[base + point * 2] + ox
        instances[at + 1] = trails[base + point * 2 + 1] + oy
        instances[at + 2] = trails[base + point * 2 + 2] + ox
        instances[at + 3] = trails[base + point * 2 + 3] + oy
        instances[at + 4] = HEAD_ALPHA * fade * (point / (TRAIL - 1)) ** 1.4
        instances[at + 5] = HEAD_ALPHA * fade * ((point + 1) / (TRAIL - 1)) ** 1.4
        count += 1
      }
    }
    return count
  }
}

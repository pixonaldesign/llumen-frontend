/**
 * A tropical cyclone drawn as the asset builder's soft heatmap: the Map 3D dust-storm layer in its Soft
 * mode, fed a field generated live instead of a file. The field is the storm's eye, eyewall and two spiral
 * rain bands, turning clockwise as southern-hemisphere storms do; the map's player moves the eye along the
 * track and sets the storm's strength. The renderer loads on first use, so maps without a storm skip it.
 */
import type { Map as MapboxMap } from 'mapbox-gl'
import type { DustStormSettings } from '../../asset-builder/map3d/types'
import type { LoadedDustField } from '../../asset-builder/map3d/dustStorm'
import type { ThreeLayerApi } from '../../asset-builder/map3d/mapboxThreeLayer'
import { stormEyeAt, stormOverrunKm, type EstateWind, type StormHeat } from './windField'

type Renderer = {
  createMapboxThreeLayer: (map: MapboxMap) => ThreeLayerApi
  defaults: DustStormSettings
  toHalf: (value: number) => number
}

let renderer: Promise<Renderer> | null = null
/** The renderer once it has loaded, for the per-frame work that can't wait on a promise. */
let loaded: Renderer | null = null
const loadRenderer = () =>
  (renderer ??= Promise.all([
    import('../../asset-builder/map3d/mapboxThreeLayer'),
    import('../../asset-builder/map3d/configIO'),
    import('three'),
  ]).then(([layer, config, three]) => ({
    createMapboxThreeLayer: layer.createMapboxThreeLayer,
    defaults: config.DEFAULT_DUST_STORM,
    toHalf: three.DataUtils.toHalfFloat,
  })).then((ready) => (loaded = ready)))

/** The asset builder's Soft heatmap defaults: a solid wash, blurred 1.25 cells, low values fading out. */
const soft = (defaults: DustStormSettings, ramp: StormHeat['ramp']): DustStormSettings => ({
  ...defaults,
  view: 'soft',
  heatmapExtruded: false,
  contourEnabled: false,
  pattern: 'solid',
  blurCells: 1.25,
  opacity: 0.92,
  opacityFromIntensity: 1,
  opacityExponent: 0.8,
  normalization: 'percentile-power',
  lowerPercentile: 0,
  upperPercentile: 100,
  playing: false,
  frame: 0,
  colorLow: ramp[0],
  colorMid: ramp[1],
  colorHigh: ramp[2],
  colorExtreme: ramp[3],
})

/* —— The storm's shape, in storm widths (`storm.widthKm`) —— */

/** Radius of maximum winds: the eyewall. */
const WALL = 0.5
/** How far the cloud shield reaches, and the field's margin around the track. */
const REACH = 4.6
/** How tightly the bands wind in: radians turned per e-fold of distance from the eye. */
const WIND_IN = 2.3
/** Seconds the storm takes to turn once. */
const TURN_S = 40
/** Where the storm's colour has faded out, in storm widths from the eye. */
const OUTER = 4
/** Field cells per storm width: about 3 km, fine enough for the bands' ragged edges to survive the blur. */
const CELLS_PER_WIDTH = 18
/** The cloud texture's side in texels, and how far past `REACH` it runs so a broadening storm still fits. */
const TEXELS = 400
const TEXTURE_REACH = REACH * 1.3
/** Regenerate the field at most this often, in ms. */
const STEP_MS = 33

const smooth = (t: number) => {
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}

/* —— Gradient noise, for cloud texture without the grid look of value noise —— */

const PERM = (() => {
  const table = Array.from({ length: 256 }, (_, i) => i)
  let seed = 20260210
  for (let i = 255; i > 0; i -= 1) {
    seed = (seed * 16807) % 2147483647
    const j = seed % (i + 1)
    ;[table[i], table[j]] = [table[j], table[i]]
  }
  return Uint8Array.from([...table, ...table])
})()

const GRAD = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [0.7071, 0.7071], [-0.7071, 0.7071], [0.7071, -0.7071], [-0.7071, -0.7071],
] as const

/** Perlin noise, roughly −1 to 1. */
function perlin(x: number, y: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const xi = ix & 255
  const yi = iy & 255
  const dot = (i: number, j: number, dx: number, dy: number) => {
    const g = GRAD[PERM[PERM[xi + i] + yi + j] & 7]
    return g[0] * dx + g[1] * dy
  }
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10)
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10)
  const a = dot(0, 0, fx, fy)
  const b = dot(1, 0, fx - 1, fy)
  const c = dot(0, 1, fx, fy - 1)
  const d = dot(1, 1, fx - 1, fy - 1)
  return 1.4 * (a + (b - a) * ux + (c - a + (a - b + d - c) * ux) * uy)
}

/** Fractal noise over `octaves`, roughly −1 to 1. */
function fbm(x: number, y: number, octaves: number) {
  let sum = 0
  let amp = 0.5
  let norm = 0
  for (let i = 0; i < octaves; i += 1) {
    sum += amp * perlin(x, y)
    norm += amp
    x = x * 2.03 + 17.1
    y = y * 2.03 - 9.4
    amp *= 0.5
  }
  return sum / norm
}

const unit = (n: number) => Math.max(0, Math.min(1, 0.5 + 0.5 * n))

/**
 * The storm's clouds at full strength, in a square `2 × half` km across centred on the eye: a ragged,
 * partly open eyewall around a clear eye, a dense overcast over the core, rain bands spiralling out that
 * break up into cells and gaps, and a thin outer shield. Built once per storm; each frame turns it.
 */
function cloudTexture(width: number) {
  const half = TEXTURE_REACH * width
  const wall = WALL * width
  const reach = REACH * width
  const data = new Float32Array(TEXELS * TEXELS)
  let peak = 0
  for (let j = 0; j < TEXELS; j += 1) {
    const y = ((j + 0.5) / TEXELS) * 2 * half - half
    for (let i = 0; i < TEXELS; i += 1) {
      const x = ((i + 0.5) / TEXELS) * 2 * half - half
      const rr = Math.hypot(x, y)
      // A broad warp and a stretch across one axis, so the storm is lopsided, never a disc.
      const sx = x * 0.86 + y * 0.18
      const sy = y * 1.08 - x * 0.12
      const px = sx + 58 * fbm(x / 210 + 3.1, y / 210 - 1.7, 3) + 22 * fbm(x / 70 - 2.4, y / 70 + 8.8, 3)
      const py = sy + 58 * fbm(x / 210 - 5.2, y / 210 + 4.3, 3) + 22 * fbm(x / 70 + 6.1, y / 70 - 0.7, 3)
      const r = Math.hypot(px, py)
      const theta = Math.atan2(py, px)
      const phase = theta - WIND_IN * Math.log(Math.max(r, wall) / wall)
      // One principal band sweeps far out into the comma's tail; shorter secondary bands wrap the core.
      const main = (0.5 + 0.5 * Math.cos(phase)) ** 3 * Math.exp(-r / (3.4 * width))
      const secondary =
        (0.5 + 0.5 * Math.cos(2 * phase + 0.9)) ** 2.5 * 0.75 * Math.exp(-r / (1.5 * width)) +
        (0.5 + 0.5 * Math.cos(4 * phase + 2.3)) ** 4 * 0.35 * Math.exp(-r / (1.1 * width))
      // One side of the storm carries more of its rain.
      const side = 0.6 + 0.4 * (0.5 + 0.5 * Math.cos(theta - 0.9))
      // Bands break into rain and gaps, and carry small bright convective cells.
      const breakup = smooth((unit(fbm(px / 36, py / 36, 5)) - 0.3) / 0.48)
      const cells = unit(fbm(x / 9 + 7.3, y / 9 - 3.9, 3)) ** 4
      const fade = smooth((reach - r) / (0.35 * reach))
      const bands = (main + secondary) * side * fade * (0.18 + 1.0 * breakup + 1.2 * cells * breakup)
      const shield = 0.12 * Math.exp(-r / (2.6 * width)) * unit(fbm(x / 85 - 2.2, y / 85 + 6.6, 4)) * fade
      const overcast = 0.6 * Math.exp(-((rr / (2.2 * wall)) ** 2)) * (0.65 + 0.5 * unit(fbm(x / 16, y / 16, 4)))
      // The eyewall wobbles in radius and thins in places, so it reads as cloud, not a ring.
      const wallAt = wall * (1 + 0.2 * fbm(x / 26 + 9.1, y / 26 - 2.6, 3))
      const eyewall =
        Math.exp(-(((rr - wallAt) / (0.38 * wall)) ** 2)) * (0.6 + 0.5 * unit(fbm(x / 11 - 4.4, y / 11 + 1.3, 3))) * (0.75 + 0.25 * side)
      const eye = smooth((rr - 0.4 * wall) / (0.5 * wall))
      const value = Math.max(eyewall, bands + shield + overcast) * eye
      data[j * TEXELS + i] = value
      peak = Math.max(peak, value)
    }
  }
  for (let i = 0; i < data.length; i += 1) data[i] = Math.min(1, data[i] / (peak * 0.92))
  return { data, half }
}

type CloudTexture = ReturnType<typeof cloudTexture>
const textures = new Map<number, CloudTexture>()
const textureFor = (width: number) => {
  let texture = textures.get(width)
  if (!texture) {
    texture = cloudTexture(width)
    textures.set(width, texture)
  }
  return texture
}

/** The cloud texture at `x`, `y` km from the eye, bilinear; clear outside it. */
function sample(texture: CloudTexture, x: number, y: number) {
  const u = ((x + texture.half) / (2 * texture.half)) * TEXELS - 0.5
  const v = ((y + texture.half) / (2 * texture.half)) * TEXELS - 0.5
  if (u < 0 || v < 0 || u >= TEXELS - 1 || v >= TEXELS - 1) return 0
  const i = Math.floor(u)
  const j = Math.floor(v)
  const fu = u - i
  const fv = v - j
  const k = j * TEXELS + i
  const d = texture.data
  const top = d[k] + (d[k + 1] - d[k]) * fu
  const bottom = d[k + TEXELS] + (d[k + TEXELS + 1] - d[k + TEXELS]) * fu
  return top + (bottom - top) * fv
}

const at = (values: number[], frame: number | null) => {
  const last = values.length - 1
  const f = Math.max(0, Math.min(last, frame ?? last))
  const low = Math.floor(f)
  const high = Math.min(last, low + 1)
  return values[low] + (values[high] - values[low]) * (f - low)
}

/** An empty field over the storm's track and everywhere its bands can reach, its eye run past the end included. */
function emptyField(wind: EstateWind): LoadedDustField & { kmLng: number } {
  const storm = wind.storm!
  const width = storm.widthKm
  const kmLng = 111.32 * Math.cos((wind.center[1] * Math.PI) / 180)
  const [lastLng, lastLat] = storm.path[storm.path.length - 1]
  const [prevLng, prevLat] = storm.path[storm.path.length - 2] ?? storm.path[0]
  const legKm = Math.hypot((lastLng - prevLng) * kmLng, (lastLat - prevLat) * 110.57) || 1
  const overrun = stormOverrunKm(wind) / legKm
  const points = [...storm.path, [lastLng + (lastLng - prevLng) * overrun, lastLat + (lastLat - prevLat) * overrun]]
  const padLng = (REACH * width) / kmLng
  const padLat = (REACH * width) / 110.57
  const bounds = {
    west: Math.min(...points.map((p) => p[0])) - padLng,
    east: Math.max(...points.map((p) => p[0])) + padLng,
    south: Math.min(...points.map((p) => p[1])) - padLat,
    north: Math.max(...points.map((p) => p[1])) + padLat,
  }
  const cellKm = width / CELLS_PER_WIDTH
  const cols = Math.max(2, Math.round(((bounds.east - bounds.west) * kmLng) / cellKm))
  const rows = Math.max(2, Math.round(((bounds.north - bounds.south) * 110.57) / cellKm))
  const lons = Float64Array.from({ length: cols }, (_, i) => bounds.west + ((bounds.east - bounds.west) * i) / (cols - 1))
  const lats = Float64Array.from({ length: rows }, (_, i) => bounds.south + ((bounds.north - bounds.south) * i) / (rows - 1))
  const linear = { levels: [0, 100], values: [0, 1] }
  return {
    rows,
    cols,
    frameCount: 1,
    lats,
    lons,
    timestamps: [''],
    bounds,
    percentiles: { pm10: linear, pm25: linear, coarse: linear },
    fieldRgba: new Uint16Array(rows * cols * 4),
    windRgba: new Uint16Array(rows * cols * 4),
    kmLng,
  }
}

/**
 * Writes the storm into `field` at `frame` of the player, `t` seconds in: 0 to 1, where 1 is the
 * eyewall at the storm's peak. The cloud texture turns clockwise about the eye, a slow drifting noise
 * makes its cells grow and fade as it goes, and a weakening storm spreads out and dims. Only the square
 * the clouds can reach is touched; the rest stays clear.
 */
function paint(
  field: ReturnType<typeof emptyField>,
  wind: EstateWind,
  heat: StormHeat,
  frame: number | null,
  t: number,
  grow: number,
  toHalf: (value: number) => number,
) {
  const data = field.fieldRgba
  data.fill(0)
  const eye = stormEyeAt(wind, frame)
  const strength = Math.min(1, at(heat.strength, frame))
  const level = eye ? strength * eye.presence * grow : 0
  if (!eye || level <= 0.005) return
  const width = wind.storm!.widthKm
  const texture = textureFor(width)
  // A weakening storm loosens: its clouds spread out from the eye.
  const spread = 1 / (1 + 0.3 * (1 - strength))
  const reach = texture.half / spread
  // Turning the texture by +spin about the eye carries the clouds round clockwise.
  const spin = (2 * Math.PI * t) / TURN_S
  const cos = Math.cos(spin) * spread
  const sin = Math.sin(spin) * spread
  const [hx, hy] = eye.heading
  const heading = Math.hypot(hx, hy) || 1
  // Southern hemisphere: the strongest winds sit left of the storm's motion.
  const leftX = -hy / heading
  const leftY = hx / heading
  const wall = WALL * width
  // A weakening storm's eye fills and its strongest winds move out.
  const wallNow = wall * (1 + 0.8 * (1 - strength))
  const { lons, lats, cols, kmLng } = field
  const [eyeLng, eyeLat] = eye.at
  const col0 = Math.max(0, Math.floor(((eyeLng - reach / kmLng - lons[0]) / (lons[cols - 1] - lons[0])) * (cols - 1)))
  const col1 = Math.min(cols - 1, Math.ceil(((eyeLng + reach / kmLng - lons[0]) / (lons[cols - 1] - lons[0])) * (cols - 1)))
  const row0 = Math.max(0, Math.floor(((eyeLat - reach / 110.57 - lats[0]) / (lats[lats.length - 1] - lats[0])) * (lats.length - 1)))
  const row1 = Math.min(lats.length - 1, Math.ceil(((eyeLat + reach / 110.57 - lats[0]) / (lats[lats.length - 1] - lats[0])) * (lats.length - 1)))
  const drift = t * 0.045
  for (let row = row0; row <= row1; row += 1) {
    const dy = (lats[row] - eyeLat) * 110.57
    for (let col = col0; col <= col1; col += 1) {
      const dx = (lons[col] - eyeLng) * kmLng
      const qx = dx * cos - dy * sin
      const qy = dx * sin + dy * cos
      const cloud = sample(texture, qx, qy)
      if (cloud <= 0.004) continue
      // Wind speed sets the colour: calm in the eye, peaking at the eyewall, then easing off slowly,
      // measured on a stretched radius so the storm is lopsided. The clouds shape it into bands.
      const ex = qx * 0.86 + qy * 0.18
      const ey = qy * 1.08 - qx * 0.12
      const re = Math.hypot(ex, ey)
      const profile = re < wallNow ? (re / wallNow) ** 1.6 : (wallNow / re) ** 0.5
      // Cells boil: a slow noise, carried with the clouds, brightens and thins them as they turn.
      const boil = 0.82 + 0.36 * unit(perlin(qx / 46 + drift, qy / 46 - drift * 0.7))
      const r = Math.hypot(dx, dy) || 1
      const side = 1 + 0.16 * ((dx * leftX + dy * leftY) / r) * smooth(r / wall)
      // Out from the core the colour follows the rain bands and fades into the gaps, with no hard rim.
      const edge = smooth((OUTER * width - re) / (0.6 * OUTER * width))
      const banding = 0.12 + 0.95 * Math.min(1, cloud * 1.8)
      const value = profile * banding * boil * side * edge * level
      const v = toHalf(Math.min(1, value))
      const i = (row * cols + col) * 4
      data[i] = v
      data[i + 1] = v
    }
  }
}

/** One map's cyclone heatmap. Mount it after every style load; the basemap swap drops its layer. */
export class CycloneHeat {
  private map: MapboxMap | null = null
  private api: ThreeLayerApi | null = null
  private before: string | undefined
  private wind: EstateWind | null = null
  private grow = 0
  private frame: number | null = null
  private field: ReturnType<typeof emptyField> | null = null
  private fieldFor: EstateWind | null = null
  private raf = 0
  private lastPaint = 0
  private clock = 0
  private lastNow = 0
  private disposed = false

  /** Adds the heatmap's layer to `map` under the layer `before`, replacing one a style change dropped. */
  mount(map: MapboxMap, before?: string) {
    if (this.map !== map) map.once('remove', () => this.forget())
    this.map = map
    this.before = before
    if (this.api && map.getLayer(this.api.layer.id)) return
    this.api?.dispose()
    this.api = null
    this.fieldFor = null
    if (this.wind) void this.attach()
  }

  /** Shows the storm in `wind` at `grow` (0 hidden, 1 full), or nothing for null or a storm without heat. */
  set(wind: EstateWind | null, grow: number) {
    const heat = wind?.storm?.eye && wind.storm.heat ? wind : null
    this.wind = heat
    this.grow = heat ? grow : 0
    if (!heat) {
      this.stop()
      this.api?.clearDustStorm()
      this.fieldFor = null
      return
    }
    if (!this.api) void this.attach()
    else this.sync()
  }

  /** Moves the eye to `frame` of the map's player, between frames included; null rests on the last. */
  setFrame(frame: number | null) {
    this.frame = frame
    if (this.api && this.wind) this.draw(performance.now(), true)
  }

  dispose() {
    this.api?.dispose()
    this.forget()
  }

  /**
   * Stops for good without touching the map: by the time `map.remove()` fires 'remove', its style is torn
   * down (and the layer's own `onRemove` has released the GPU side), so `api.dispose()` would throw.
   */
  private forget() {
    this.disposed = true
    this.stop()
    this.api = null
    this.map = null
  }

  private async attach() {
    const map = this.map
    if (!map) return
    const { createMapboxThreeLayer } = await loadRenderer()
    // `isStyleLoaded` stays false while tiles stream in; the layer it goes under shows the style is up.
    if (this.disposed || this.map !== map || this.api || !this.before || !map.getLayer(this.before)) return
    const api = createMapboxThreeLayer(map)
    // The storm stands for the weather, not the ground: it draws over the highlands, under the map's marks.
    Object.assign(api.layer, { slot: 'middle' })
    if (!map.getLayer(api.layer.id)) map.addLayer(api.layer, this.before)
    api.setDustDepthTest(false)
    this.api = api
    this.sync()
  }

  /** Builds the field for a new storm, then keeps it turning. */
  private sync() {
    const api = this.api
    const wind = this.wind
    if (!api || !wind) return
    if (!loaded) return
    const settings = soft(loaded.defaults, wind.storm!.heat!.ramp)
    if (this.fieldFor !== wind) {
      this.field = emptyField(wind)
      this.fieldFor = wind
      this.draw(performance.now(), true, false)
      api.setDustStorm({ field: this.field, settings })
    } else this.draw(performance.now(), true)
    this.start()
  }

  private start() {
    if (this.raf) return
    const tick = (now: number) => {
      this.raf = window.requestAnimationFrame(tick)
      this.draw(now, false)
    }
    this.raf = window.requestAnimationFrame(tick)
  }

  private stop() {
    window.cancelAnimationFrame(this.raf)
    this.raf = 0
  }

  private draw(now: number, force: boolean, upload = true) {
    const wind = this.wind
    const field = this.field
    if (!wind || !field || !loaded) return
    if (!force && now - this.lastPaint < STEP_MS) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduce && this.lastNow) this.clock += Math.min(0.1, (now - this.lastNow) / 1000)
    this.lastNow = now
    this.lastPaint = now
    paint(field, wind, wind.storm!.heat!, this.frame, this.clock, this.grow, loaded.toHalf)
    if (upload) this.api?.refreshDustStorm()
  }
}

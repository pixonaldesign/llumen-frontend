/**
 * Draws the risk areas in a marker design over the map. The markers are a 2D canvas on top of Mapbox's own:
 * a custom layer that draws nothing hands over each frame's matrix, and the canvas redraws in that same
 * frame, so markers stay fixed to the ground as the camera moves. Clicking one opens its details.
 */
import mapboxgl from 'mapbox-gl'
import { groupsHiddenBy, markerStyle, type MarkerFrame, type MarkerStyleId } from './markerStyles'
import { RISK_BANDS, type RiskMarker } from './riskAreas'
import './riskMarkers.css'

/** A grid cell, and the width on screen at which upright marks draw at full size. */
const CELL_M = 145
const CELL_PX = 40
const MIN_SIZE = 0.42
const MAX_SIZE = 1.9
/** A design leaves and the next arrives, rippling out from the riskiest area. */
const LEAVE_MS = 220
const ARRIVE_MS = 460
const RIPPLE_MS = 620
const FOCUS_RATE = 0.22
/** The map shrinks by each of these in turn, and drawing it back up blurs it. */
const BLUR_STEPS = [4, 14]
/** The card stands this far from its marker's centre, closer where the map's edge is near, and never past that edge. */
const STEM_PX = 94
/** The least of the stem left showing between the card and the marker's rim. */
const MIN_GAP_PX = 14
const EDGE_PX = 12

type Vec3 = [number, number, number]
type Item = {
  marker: RiskMarker
  at: Vec3
  east: Vec3
  north: Vec3
  up: Vec3
  /** 0 nearest the riskiest area, 1 farthest. */
  ripple: number
  focus: number
}
type Placed = { item: Item; depth: number; frame: MarkerFrame }

const easeOutBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2

const merc = (at: [number, number], altitude = 0): Vec3 => {
  const { x, y, z } = mapboxgl.MercatorCoordinate.fromLngLat(at, altitude)
  return [x, y, z]
}

export class RiskMarkerLayer {
  private map: mapboxgl.Map
  private canvas = document.createElement('canvas')
  private card = document.createElement('div')
  private ctx: CanvasRenderingContext2D
  private layer: mapboxgl.CustomLayerInterface
  private matrix: number[] | null = null
  private items: Item[] = []
  private markers: RiskMarker[] | undefined
  private placed: Placed[] = []
  private style: MarkerStyleId
  private next: { style: MarkerStyleId; at: number } | null = null
  private arrivedAt: number
  private grow = 0
  private hovered: string | null = null
  private selected: string | null = null
  private raf = 0
  private cardSize = [0, 0]
  private blurs = BLUR_STEPS.map(() => document.createElement('canvas'))
  private blurred = false
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  constructor(map: mapboxgl.Map, style: MarkerStyleId) {
    this.map = map
    this.style = style
    this.arrivedAt = performance.now()
    this.canvas.className = 'risk-markers'
    this.canvas.setAttribute('aria-hidden', 'true')
    this.ctx = this.canvas.getContext('2d')!
    this.card.className = 'risk-card'
    this.card.hidden = true
    this.card.setAttribute('role', 'dialog')
    this.card.addEventListener('click', (event) => {
      if ((event.target as HTMLElement).closest('button')) this.select(null)
    })
    map.getCanvasContainer().after(this.canvas, this.card)
    this.layer = {
      id: 'risk-markers-matrix',
      type: 'custom',
      renderingMode: '3d',
      render: (_gl, matrix) => {
        this.matrix = [...matrix]
      },
    }
    map.on('render', this.onRender)
    window.addEventListener('keydown', this.onKey)
  }

  /** Adds the matrix layer; call again after a style change drops it. */
  mount() {
    if (!this.map.getLayer(this.layer.id)) this.map.addLayer(this.layer)
  }

  sync(markers: RiskMarker[] | undefined, grow: number) {
    if (markers !== this.markers) {
      this.markers = markers
      const peak = markers?.length ? markers.reduce((top, item) => (item.value > top.value ? item : top)) : undefined
      const apart = (item: RiskMarker) => Math.hypot(item.at[0] - peak!.at[0], item.at[1] - peak!.at[1])
      const farthest = markers?.length ? Math.max(1e-9, ...markers.map(apart)) : 1
      this.items = (markers ?? []).map((marker) => {
        const at = merc(marker.at)
        const unit = mapboxgl.MercatorCoordinate.fromLngLat(marker.at).meterInMercatorCoordinateUnits()
        return {
          marker,
          at,
          east: [at[0] + unit, at[1], at[2]],
          north: [at[0], at[1] - unit, at[2]],
          up: merc(marker.at, 1),
          ripple: apart(marker) / farthest,
          focus: 0,
        }
      })
      if (!this.items.some((item) => item.marker.id === this.selected)) this.select(null)
    }
    if (grow > 0 && this.grow === 0) this.arrivedAt = performance.now()
    this.grow = grow
    if (!markers?.length || grow === 0) this.select(null)
    this.map.triggerRepaint()
  }

  /** The map groups its design leaves out. */
  get hiddenGroups() {
    return groupsHiddenBy(this.next?.style ?? this.style)
  }

  setStyle(style: MarkerStyleId) {
    if (style === (this.next?.style ?? this.style)) return
    this.next = { style, at: performance.now() }
    this.wake()
    if (markerStyle(style).frosted) this.map.triggerRepaint()
  }

  /** Whether a marker took the pointer, so the map's own tooltips stand aside. */
  hover(point: { x: number; y: number } | null) {
    const hit = point ? this.hit(point) : null
    if (hit !== this.hovered) {
      this.hovered = hit
      this.wake()
    }
    return hit !== null
  }

  click(point: { x: number; y: number }) {
    const hit = this.hit(point)
    this.select(hit === this.selected ? null : hit)
    return hit !== null
  }

  dispose() {
    window.cancelAnimationFrame(this.raf)
    window.removeEventListener('keydown', this.onKey)
    this.map.off('render', this.onRender)
    this.canvas.remove()
    this.card.remove()
  }

  private onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this.selected && !event.defaultPrevented) this.select(null)
  }

  private select(id: string | null) {
    if (id === this.selected) return
    this.selected = id
    const marker = this.items.find((item) => item.marker.id === id)?.marker
    this.card.hidden = !marker
    if (marker) {
      const band = RISK_BANDS[marker.band]
      this.card.setAttribute('aria-label', `Predicted risk ${marker.value}%, ${band.label}`)
      this.card.innerHTML = `<button type="button" aria-label="Close"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7m0-7l-7 7"/></svg></button>
        <p class="risk-card-title">Olaya · predicted risk by area (UC-02)</p>
        <dl><dt>Risk Band</dt><dd>${band.label}</dd><dt>Risk PCT</dt><dd>${marker.value}</dd><dt>Season Label</dt><dd>Riyadh Season</dd><dt>Hour Label</dt><dd>22:00</dd></dl>`
      this.cardSize = [this.card.offsetWidth, this.card.offsetHeight]
    }
    this.wake()
  }

  private hit({ x, y }: { x: number; y: number }) {
    for (let i = this.placed.length - 1; i >= 0; i -= 1) {
      const { item, frame } = this.placed[i]
      const { rise, radius } = markerStyle(this.style).anchor(frame)
      if (Math.hypot(frame.x - x, frame.y - rise - y) <= Math.max(7, radius)) return item.marker.id
      /* A raised mark also takes the pointer down its stem, to the ground it stands on. */
      if (rise > radius && Math.abs(frame.x - x) <= 5 && y > frame.y - rise && y <= frame.y + 3) return item.marker.id
    }
    return null
  }

  /** Draws on the next frame, for changes the map itself doesn't repaint for. */
  private wake() {
    if (!this.raf) this.raf = window.requestAnimationFrame(() => {
      this.raf = 0
      this.draw()
    })
  }

  private onRender = () => {
    this.blurMap()
    this.draw()
  }

  /** The map's pixels can only be read in the frame it draws them; later redraws reuse this copy. */
  private blurMap() {
    if (!markerStyle(this.style).frosted && !(this.next && markerStyle(this.next.style).frosted)) return
    if (this.grow <= 0 || !this.items.length) return
    let source = this.map.getCanvas()
    const { clientWidth, clientHeight } = source
    this.blurs.forEach((canvas, index) => {
      const width = Math.max(1, Math.round(clientWidth / BLUR_STEPS[index]))
      const height = Math.max(1, Math.round(clientHeight / BLUR_STEPS[index]))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      const ctx = canvas.getContext('2d')!
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(source, 0, 0, width, height)
      source = canvas
    })
    this.blurred = true
  }

  private draw = () => {
    const { ctx, canvas, matrix } = this
    const mapCanvas = this.map.getCanvas()
    const width = mapCanvas.clientWidth
    const height = mapCanvas.clientHeight
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    this.placed = []
    if (!matrix || this.grow <= 0 || !this.items.length) return

    const now = performance.now()
    const still = this.reduced.matches
    let leaving = 1
    if (this.next) {
      leaving = still ? 0 : 1 - Math.min(1, (now - this.next.at) / LEAVE_MS)
      if (leaving === 0) {
        this.style = this.next.style
        this.next = null
        this.arrivedAt = now
        leaving = 1
      }
    }
    const style = markerStyle(this.style)
    const project = ([x, y, z]: Vec3) => {
      const w = matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15]
      return [
        (((matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12]) / w + 1) / 2) * width,
        ((1 - (matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13]) / w) / 2) * height,
        w,
      ]
    }
    const blur = this.blurs[this.blurs.length - 1]
    const backdrop =
      style.frosted && this.blurred
        ? { image: blur, scale: [blur.width / width, blur.height / height] as const }
        : undefined
    let moving = this.next !== null
    for (const item of this.items) {
      const [x, y, depth] = project(item.at)
      const target = item.marker.id === this.hovered || item.marker.id === this.selected ? 1 : 0
      item.focus = still || Math.abs(target - item.focus) < 0.01 ? target : item.focus + (target - item.focus) * FOCUS_RATE
      if (item.focus !== target) moving = true
      if (depth <= 0 || x < -80 || x > width + 80 || y < -20 || y > height + 320) continue
      const [ex, ey] = project(item.east)
      const [nx, ny] = project(item.north)
      const [, uy] = project(item.up)
      const t = still ? 1 : Math.min(1, Math.max(0, (now - this.arrivedAt - item.ripple * RIPPLE_MS) / ARRIVE_MS))
      if (t < 1) moving = true
      this.placed.push({
        item,
        depth,
        frame: {
          ctx,
          marker: item.marker,
          x,
          y,
          size: Math.min(MAX_SIZE, Math.max(MIN_SIZE, (Math.hypot(ex - x, ey - y) * CELL_M) / CELL_PX)),
          east: [ex - x, ey - y],
          north: [nx - x, ny - y],
          up: y - uy,
          grow: Math.max(0, easeOutBack(t)) * leaving * this.grow,
          focus: item.focus,
          backdrop,
        },
      })
    }
    this.placed.sort((a, b) => b.depth - a.depth)
    for (const { frame } of this.placed) style.draw(frame)
    this.placeCard(style)
    if (moving) this.wake()
  }

  private placeCard(style: ReturnType<typeof markerStyle>) {
    if (!this.selected) return
    const placed = this.placed.find(({ item }) => item.marker.id === this.selected)
    this.card.style.visibility = placed ? '' : 'hidden'
    if (!placed) return
    const { rise, radius } = style.anchor(placed.frame)
    const { x, y } = placed.frame
    const [width, height] = this.cardSize
    const centre = y - rise
    const least = radius + MIN_GAP_PX
    const room = centre - height - EDGE_PX
    const below = room < least
    const stem = below ? least * 1.5 : Math.min(Math.max(STEM_PX, least), room)
    const left = Math.max(EDGE_PX, Math.min(this.map.getCanvas().clientWidth - width - EDGE_PX, x - width / 2))
    const top = below ? centre + stem : centre - stem - height
    this.card.classList.toggle('risk-card-below', below)
    this.card.style.setProperty('--stem', `${stem.toFixed(1)}px`)
    this.card.style.setProperty('--stem-x', `${Math.max(16, Math.min(width - 16, x - left)).toFixed(1)}px`)
    this.card.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`
  }
}

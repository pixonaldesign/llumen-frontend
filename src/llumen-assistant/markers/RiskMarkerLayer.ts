/**
 * Draws places as 2D or 3D markers over a map: the story's risk areas in the design its settings panel edits, or
 * an asset's points in the look the asset builder gives them. The markers are
 * canvases on top of Mapbox's own: a custom layer that draws nothing hands over each frame's matrix, and they
 * redraw in that same frame, so markers stay fixed to the ground as the camera moves. Clicking one opens its details.
 */
import mapboxgl from 'mapbox-gl'
import { drawContact, drawDisc, drawMarker, markerAnchor, type Backdrop, type MarkerPlace } from './drawMarker'
import { markerDesign, onMarkerDesign, SOLID_FORMS, withChanges, type MarkerDesign, type SolidId } from './markerDesign'
import type { SolidMarkers } from './markerSolids'
import { RISK_BANDS } from './riskAreas'
import type { LngLat } from '../realEstate/estateGeo'
import './riskMarkers.css'

/** A grid cell, and the width on screen at which upright marks draw at full size. */
const CELL_M = 145
const CELL_PX = 40
const MIN_SIZE = 0.5
const MAX_SIZE = 1.45
/** A 3D marker's radius at the standard size, px, and how far risk shrinks or grows it. */
const SOLID_PX = 19
const RISK_SIZES = [0.6, 1.5]
/** Markers arrive rippling out from the riskiest area. */
const ARRIVE_MS = 460
const RIPPLE_MS = 620
const FOCUS_RATE = 0.22
/** The card stands this far from its marker's centre, closer where the map's edge is near, and never past that edge. */
const STEM_PX = 94
/** The least of the stem left showing between the card and the marker's rim. */
const MIN_GAP_PX = 14
const EDGE_PX = 12
/** The map shrinks by each of these in turn, then is averaged with its neighbours, so bright roads blur evenly. */
const BLUR_STEPS = [4, 8, 8]
const BLUR_SPREAD = [-2, -1, 0, 1, 2].flatMap((x) => [-2, -1, 0, 1, 2].map((y) => [x, y] as const)).filter(([x, y]) => Math.hypot(x, y) < 2.5)

export type MapMarker = { id: string; at: LngLat; value: number }

/** What a marker's details card says. */
export type MarkerCard = { label: string; title?: string; rows: readonly (readonly [name: string, value: string])[] }

/** How a map draws its markers when it has a design of its own rather than the one the story's panel edits. */
export type MarkerLook = {
  design: MarkerDesign
  /** The markers that differ from it in colour, icon or size. */
  each?: ReadonlyMap<string, MarkerDesign>
  /** At a map zoom: how much larger markers and discs draw, and the share of the markers shown, highest values first. */
  atZoom?: (zoom: number) => { marker: number; disc: number; share: number }
  card: (marker: MapMarker) => MarkerCard | null
  cardOn: 'click' | 'hover'
}

type Vec3 = [number, number, number]
type Item = {
  marker: MapMarker
  /** 0 for the highest value. */
  rank: number
  at: Vec3
  east: Vec3
  north: Vec3
  /** 0 nearest the riskiest area, 1 farthest. */
  ripple: number
  focus: number
}
/** `rise` is how far above its place its middle shows, and `radius` how far it reaches from there, px. */
type Placed = { item: Item; design: MarkerDesign; depth: number; frame: MarkerPlace; rise: number; radius: number }
type Project = (at: Vec3) => number[]

const easeOutBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2

const merc = (at: [number, number], altitude = 0): Vec3 => {
  const { x, y, z } = mapboxgl.MercatorCoordinate.fromLngLat(at, altitude)
  return [x, y, z]
}

/** Px a metre covers where it lies most squarely to the viewer. */
const pxPerMetre = ({ east, north }: MarkerPlace) => {
  const sum = east[0] ** 2 + east[1] ** 2 + north[0] ** 2 + north[1] ** 2
  const area = east[0] * north[1] - east[1] * north[0]
  return Math.sqrt((sum + Math.sqrt(Math.max(0, sum ** 2 - 4 * area ** 2))) / 2)
}

const riskSize = (value: number) => RISK_SIZES[0] + (RISK_SIZES[1] - RISK_SIZES[0]) * (value / 100)

const bandOf = (value: number) => RISK_BANDS.filter(({ from }) => value >= from).at(-1)!

/** The story's card, as its own map words it. */
function riskCard({ value }: MapMarker): MarkerCard {
  const { label } = bandOf(value)
  return {
    label: `Predicted risk ${value}%, ${label}`,
    title: 'Olaya · predicted risk by area (UC-02)',
    rows: [['Risk Band', label], ['Risk PCT', String(value)], ['Season Label', 'Riyadh Season'], ['Hour Label', '22:00']],
  }
}

const textElement = (tag: string, text: string, className = '') => {
  const element = document.createElement(tag)
  element.textContent = text
  element.className = className
  return element
}

export class RiskMarkerLayer {
  private map: mapboxgl.Map
  private canvas = document.createElement('canvas')
  private card = document.createElement('div')
  private ctx: CanvasRenderingContext2D
  private layer: mapboxgl.CustomLayerInterface
  private matrix: number[] | null = null
  private items: Item[] = []
  private markers: MapMarker[] | undefined
  private look: MarkerLook | null
  private placed: Placed[] = []
  private forget: () => void
  private blurs = BLUR_STEPS.map(() => document.createElement('canvas'))
  private blurred = false
  private solids: SolidMarkers | null = null
  private solidsState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle'
  private disposed = false
  private arrivedAt: number
  private grow = 0
  private hovered: string | null = null
  private selected: string | null = null
  private raf = 0
  private cardSize = [0, 0]
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  /** Without a `look` of its own, it draws the design the story's panel edits. */
  constructor(map: mapboxgl.Map, look: MarkerLook | null = null) {
    this.map = map
    this.look = look
    this.forget = look ? () => {} : onMarkerDesign(() => map.triggerRepaint())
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

  setLook(look: MarkerLook) {
    this.look = look
    this.writeCard()
    this.map.triggerRepaint()
  }

  private get design() {
    return this.look?.design ?? markerDesign()
  }

  private designOf(marker: MapMarker) {
    return this.look?.each?.get(marker.id) ?? this.design
  }

  sync(markers: MapMarker[] | undefined, grow: number) {
    if (markers !== this.markers) {
      this.markers = markers
      const peak = markers?.length ? markers.reduce((top, item) => (item.value > top.value ? item : top)) : undefined
      const apart = (item: MapMarker) => Math.hypot(item.at[0] - peak!.at[0], item.at[1] - peak!.at[1])
      const farthest = markers?.length ? Math.max(1e-9, ...markers.map(apart)) : 1
      const ranks = new Map([...(markers ?? [])].sort((a, b) => b.value - a.value).map(({ id }, rank) => [id, rank]))
      this.items = (markers ?? []).map((marker) => {
        const at = merc(marker.at)
        const unit = mapboxgl.MercatorCoordinate.fromLngLat(marker.at).meterInMercatorCoordinateUnits()
        return {
          marker,
          rank: ranks.get(marker.id)!,
          at,
          east: [at[0] + unit, at[1], at[2]],
          north: [at[0], at[1] - unit, at[2]],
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

  /** Whether a marker took the pointer, so the map's own tooltips stand aside. */
  hover(point: { x: number; y: number } | null) {
    const hit = point ? this.hit(point) : null
    if (hit !== this.hovered) {
      this.hovered = hit
      if (this.look?.cardOn === 'hover') this.select(hit)
      this.wake()
    }
    return hit !== null
  }

  click(point: { x: number; y: number }) {
    const hit = this.hit(point)
    this.select(hit === this.selected && this.look?.cardOn !== 'hover' ? null : hit)
    return hit !== null
  }

  dispose() {
    window.cancelAnimationFrame(this.raf)
    window.removeEventListener('keydown', this.onKey)
    this.map.off('render', this.onRender)
    this.forget()
    this.disposed = true
    this.solids?.dispose()
    this.canvas.remove()
    this.card.remove()
  }

  private onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this.selected && !event.defaultPrevented) this.select(null)
  }

  private select(id: string | null) {
    if (id === this.selected) return
    this.selected = id
    this.writeCard()
    this.wake()
  }

  private writeCard() {
    const marker = this.items.find((item) => item.marker.id === this.selected)?.marker
    const content = marker && (this.look?.card ?? riskCard)(marker)
    this.card.hidden = !content
    if (!content) return
    const passing = this.look?.cardOn === 'hover'
    this.card.classList.toggle('risk-card-passing', passing)
    this.card.setAttribute('role', passing ? 'tooltip' : 'dialog')
    this.card.setAttribute('aria-label', content.label)
    const list = document.createElement('dl')
    content.rows.forEach(([name, value]) => list.append(textElement('dt', name), textElement('dd', value)))
    this.card.innerHTML = passing
      ? ''
      : '<button type="button" aria-label="Close"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7m0-7l-7 7"/></svg></button>'
    if (content.title) this.card.append(textElement('p', content.title, 'risk-card-title'))
    if (content.rows.length) this.card.append(list)
    this.cardSize = [this.card.offsetWidth, this.card.offsetHeight]
  }

  private hit({ x, y }: { x: number; y: number }) {
    for (let i = this.placed.length - 1; i >= 0; i -= 1) {
      const { item, frame, rise, radius } = this.placed[i]
      if (Math.hypot(frame.x - x, frame.y - rise - y) <= Math.max(7, radius)) return item.marker.id
      /* A raised mark also takes the pointer down its stem, to the ground it stands on. */
      if (!this.drawsSolids(this.design) && rise > radius && Math.abs(frame.x - x) <= 5 && y > frame.y - rise && y <= frame.y + 3) return item.marker.id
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
    if (this.drawsSolids(this.design) || this.design.style !== 'outline' || this.grow <= 0 || !this.items.length) return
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
      /* Each copy weighs as much as all before it share, which leaves a plain average. */
      const copies = index === this.blurs.length - 1 ? BLUR_SPREAD : [[0, 0] as const]
      copies.forEach(([x, y], copy) => {
        ctx.globalAlpha = 1 / (copy + 1)
        ctx.drawImage(source, x, y, width, height)
      })
      ctx.globalAlpha = 1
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
    const { design: base } = this
    const solid = this.drawsSolids(base)
    if (solid) this.loadSolids()
    if (this.solids) this.solids.canvas.hidden = !solid || this.grow <= 0 || !this.items.length
    if (!matrix || this.grow <= 0 || !this.items.length) return

    const now = performance.now()
    const still = this.reduced.matches
    const project: Project = ([x, y, z]) => {
      const w = matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15]
      return [
        (((matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12]) / w + 1) / 2) * width,
        ((1 - (matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13]) / w) / 2) * height,
        w,
      ]
    }
    const blur = this.blurs[this.blurs.length - 1]
    const backdrop: Backdrop | undefined = this.blurred ? { image: blur, scale: [blur.width / width, blur.height / height] as const } : undefined
    const { marker: zoomed, disc: spread, share } = this.look?.atZoom?.(this.map.getZoom()) ?? { marker: 1, disc: 1, share: 1 }
    const shown = Math.max(1, Math.round(this.items.length * share))
    let moving = false
    for (const item of this.items) {
      if (item.rank >= shown) continue
      const own = this.designOf(item.marker)
      const design = spread === 1 ? own : withChanges(own, { disc: { radius: own.disc.radius * spread } })
      const [x, y, depth] = project(item.at)
      const target = item.marker.id === this.hovered || item.marker.id === this.selected ? 1 : 0
      item.focus = still || Math.abs(target - item.focus) < 0.01 ? target : item.focus + (target - item.focus) * FOCUS_RATE
      if (item.focus !== target) moving = true
      if (depth <= 0 || x < -80 || x > width + 80 || y < -20 || y > height + 320) continue
      const [ex, ey] = project(item.east)
      const [nx, ny] = project(item.north)
      const t = still ? 1 : Math.min(1, Math.max(0, (now - this.arrivedAt - item.ripple * RIPPLE_MS) / ARRIVE_MS))
      if (t < 1) moving = true
      const frame: MarkerPlace = {
        x,
        y,
        size: Math.min(MAX_SIZE, Math.max(MIN_SIZE, (Math.hypot(ex - x, ey - y) * CELL_M) / CELL_PX)) * zoomed,
        east: [ex - x, ey - y],
        north: [nx - x, ny - y],
        grow: Math.max(0, easeOutBack(t)) * this.grow,
        focus: item.focus,
      }
      this.placed.push({ item, design, depth, frame, ...(solid ? this.solidAnchor(design, item, frame, project) : markerAnchor(design, frame.size)) })
    }
    this.placed.sort((a, b) => b.depth - a.depth)
    if (solid) this.drawSolids(base.solid.shape, matrix, width, height, dpr)
    else for (const { frame, design } of this.placed) drawMarker(ctx, design, frame, backdrop)
    this.placeCard()
    if (moving) this.wake()
  }

  /** Without WebGL to draw them, 3D markers stay 2D. */
  private drawsSolids = ({ kind }: MarkerDesign) => kind === '3d' && this.solidsState !== 'failed'

  private loadSolids() {
    if (this.solidsState !== 'idle') return
    this.solidsState = 'loading'
    import('./markerSolids')
      .then(({ SolidMarkers }) => {
        if (this.disposed) return
        this.solids = new SolidMarkers()
        this.canvas.after(this.solids.canvas)
        this.solidsState = 'ready'
        this.arrivedAt = performance.now()
      })
      .catch(() => {
        this.solidsState = 'failed'
      })
      .finally(() => {
        if (!this.disposed) this.map.triggerRepaint()
      })
  }

  /** A 3D marker's radius on the ground in metres, standing still at full size. */
  private solidRadius({ size, solid }: MarkerDesign, { marker }: Item, frame: MarkerPlace) {
    return (SOLID_PX * size * frame.size * (solid.byRisk ? riskSize(marker.value) : 1)) / pxPerMetre(frame)
  }

  private solidAnchor(design: MarkerDesign, item: Item, frame: MarkerPlace, project: Project) {
    const { scale, middle, reach } = SOLID_FORMS[design.solid.shape]
    const radius = this.solidRadius(design, item, frame) * scale
    const unit = item.east[0] - item.at[0]
    const [, y] = project([item.at[0], item.at[1], item.at[2] + radius * middle * unit])
    return { rise: frame.y - y, radius: radius * reach * pxPerMetre(frame) }
  }

  private drawSolids(shape: SolidId, matrix: number[], width: number, height: number, dpr: number) {
    if (!this.solids || !this.placed.length) return
    /* Metres around the first marker: whole-world coordinates are too coarse for the graphics card, and would shake. */
    const origin = this.items[0].at
    const unit = this.items[0].east[0] - origin[0]
    const local = [0, 1, 2, 3].flatMap((column) =>
      [0, 1, 2, 3].map((row) =>
        column === 3
          ? matrix[row] * origin[0] + matrix[4 + row] * origin[1] + matrix[8 + row] * origin[2] + matrix[12 + row]
          : matrix[column * 4 + row] * (column === 1 ? -unit : unit),
      ),
    )
    const eye = this.map.getFreeCameraOptions().position
    const places = this.placed.map(({ item, design, frame }) => ({
      east: (item.at[0] - origin[0]) / unit,
      north: (origin[1] - item.at[1]) / unit,
      radius: this.solidRadius(design, item, frame) * frame.grow * (1 + frame.focus * 0.1),
      scale: pxPerMetre(frame),
      color: design.color,
    }))
    const { scale, reach } = SOLID_FORMS[shape]
    this.placed.forEach(({ item, design, frame }, index) => {
      /* The disc spreads from the marker's edge, or a large marker would stand over all of it. */
      const edge = this.solidRadius(design, item, frame) * scale * reach
      if (design.disc.on) drawDisc(this.ctx, withChanges(design, { disc: { radius: edge + design.disc.radius } }), frame)
      if (shape !== 'dome') drawContact(this.ctx, frame, places[index].radius * scale * 1.15)
    })
    this.solids.draw({
      shape,
      matrix: local,
      camera: eye ? [(eye.x - origin[0]) / unit, (origin[1] - eye.y) / unit, (eye.z - origin[2]) / unit] : [0, 0, 1e4],
      bearing: this.map.getBearing(),
      width,
      height,
      dpr,
      places,
    })
  }

  private placeCard() {
    if (!this.selected) return
    const placed = this.placed.find(({ item }) => item.marker.id === this.selected)
    this.card.style.visibility = placed ? '' : 'hidden'
    if (!placed) return
    const { rise, radius } = placed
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

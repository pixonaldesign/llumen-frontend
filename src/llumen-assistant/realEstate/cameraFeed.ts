/**
 * A traffic camera's feed, pinned over its place on the map when the camera's point is clicked: the
 * picture, a live badge and a running clock over it, then the tooltip's rows under it. The card follows
 * its place as the map moves, and closes on its own button, on Escape or on a click elsewhere on the map.
 * Without its own `src`, the picture is an oblique aerial capture of the place from Mapbox's satellite
 * imagery, so every camera shows the junction it watches.
 */
import type { Map as MapboxMap } from 'mapbox-gl'
import type { LngLat } from './estateGeo'
import type { EstateTip } from './estateMapLayers'

export type CameraFeed = {
  /** The camera's code, read on the picture, such as `CAM 04`. */
  code: string
  /** An image or a video (`.mp4` or `.webm`) to show instead of the aerial capture. */
  src?: string
  /** The capture's heading, clockwise from north, and how far it zooms in. */
  bearing?: number
  zoom?: number
}

const PICTURE_W = 320
const PICTURE_H = 180
const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)

/** Mapbox's satellite imagery at the camera, tilted as a mast camera would look down the road. */
function aerialCapture(at: LngLat, feed: CameraFeed, token: string) {
  const [lng, lat] = at
  const view = `${lng.toFixed(5)},${lat.toFixed(5)},${(feed.zoom ?? 18.2).toFixed(2)},${Math.round(feed.bearing ?? 0)},58`
  return `https://api.mapbox.com/styles/v1/mapbox/satellite-v9/static/${view}/${PICTURE_W}x${PICTURE_H}@2x?attribution=false&logo=false&access_token=${encodeURIComponent(token)}`
}

const clock = (date: Date) => date.toLocaleTimeString('en-GB', { hour12: false })

function cardHtml(tip: EstateTip, feed: CameraFeed, at: LngLat, token: string) {
  const src = feed.src ?? aerialCapture(at, feed, token)
  const media = /\.(mp4|webm)(\?|$)/i.test(src)
    ? `<video src="${escapeHtml(src)}" autoplay muted loop playsinline></video>`
    : `<img src="${escapeHtml(src)}" alt="" draggable="false" />`
  const rows = (tip.rows ?? []).map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')
  const badge = tip.badge
    ? `<span class="estate-tip-badge" style="--badge: ${escapeHtml(tip.badge.color)}">${escapeHtml(tip.badge.label)}</span>`
    : ''
  return `
    <div class="estate-cam-picture">
      ${media}
      <span class="estate-cam-grain" aria-hidden="true"></span>
      <span class="estate-cam-live"><i></i>LIVE</span>
      <span class="estate-cam-code">${escapeHtml(feed.code)}</span>
      <span class="estate-cam-clock" data-clock>${clock(new Date())}</span>
      <button type="button" class="estate-cam-close" aria-label="Close camera">×</button>
    </div>
    <div class="estate-cam-body">
      <div class="estate-tip-head"><p class="estate-tip-title">${escapeHtml(tip.title)}</p>${badge}</div>
      ${rows ? `<dl class="estate-tip-rows">${rows}</dl>` : ''}
    </div>`
}

/** One map's pinned camera card: at most one open at a time. */
export class CameraFeedPin {
  private card: HTMLDivElement | null = null
  private at: LngLat | null = null
  private key: string | null = null
  private timer = 0
  private readonly map: MapboxMap
  private readonly token: string

  constructor(map: MapboxMap, token: string) {
    this.map = map
    this.token = token
    map.on('move', this.place)
    window.addEventListener('keydown', this.onKey)
  }

  get openKey() {
    return this.key
  }

  open(key: string, tip: EstateTip & { feed: CameraFeed }, at: LngLat) {
    this.close()
    const card = document.createElement('div')
    card.className = 'estate-cam'
    card.setAttribute('role', 'dialog')
    card.setAttribute('aria-label', `${tip.feed.code}, ${tip.title}`)
    card.innerHTML = cardHtml(tip, tip.feed, at, this.token)
    card.querySelector('.estate-cam-close')?.addEventListener('click', (event) => {
      event.stopPropagation()
      this.close()
    })
    /* The map under the card would otherwise read its clicks and drags. */
    for (const type of ['mousedown', 'click', 'dblclick', 'wheel', 'touchstart'] as const) {
      card.addEventListener(type, (event) => event.stopPropagation())
    }
    this.map.getContainer().appendChild(card)
    this.card = card
    this.at = at
    this.key = key
    this.place()
    const clockEl = card.querySelector<HTMLElement>('[data-clock]')
    this.timer = window.setInterval(() => {
      if (clockEl) clockEl.textContent = clock(new Date())
    }, 1000)
  }

  close = () => {
    window.clearInterval(this.timer)
    this.card?.remove()
    this.card = null
    this.at = null
    this.key = null
  }

  dispose() {
    this.close()
    this.map.off('move', this.place)
    window.removeEventListener('keydown', this.onKey)
  }

  private place = () => {
    if (!this.card || !this.at) return
    const point = this.map.project(this.at)
    this.card.style.left = `${point.x}px`
    this.card.style.top = `${point.y}px`
  }

  private onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') this.close()
  }
}

export const hasFeed = (tip: EstateTip): tip is EstateTip & { feed: CameraFeed } => tip.feed !== undefined

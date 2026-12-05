import type { Map as MapboxMap } from 'mapbox-gl'
import type { DemoCamera } from './types'

/**
 * Live Mapbox maps, so the recorder can note where a map ended up after a drag or zoom and the replayer can put it
 * back there. Exposed on `window` because the replayer reaches it from Playwright.
 */
type DemoMapWindow = { __LLUMEN_DEMO_MAPS__?: Set<MapboxMap>; __LLUMEN_DEMO_MAPS_LOADING__?: () => boolean }

function registry() {
  const w = window as DemoMapWindow
  w.__LLUMEN_DEMO_MAPS_LOADING__ ??= mapsLoading
  return (w.__LLUMEN_DEMO_MAPS__ ??= new Set())
}

const loadedMaps = new WeakSet<MapboxMap>()
/** GeoJSON sources reload on every `setData`, so animated layers would never look loaded; only tiles count. */
const TILED_SOURCES = new Set(['vector', 'raster', 'raster-dem', 'raster-array'])
const tiledSources = new WeakMap<MapboxMap, string[]>()
/** `isMoving()` misses cameras driven a frame at a time (`BriefingMap`'s orbit), but `move` still fires for them. */
const lastMoved = new WeakMap<MapboxMap, number>()
const MOTION_GRACE_MS = 250

/** Call right after `new mapboxgl.Map(…)`, behind `import.meta.env.DEV`. */
export function registerDemoMap(map: MapboxMap) {
  const maps = registry()
  maps.add(map)
  map.once('load', () => loadedMaps.add(map))
  map.on('styledata', () => tiledSources.delete(map))
  map.on('move', () => lastMoved.set(map, performance.now()))
  /* A removed map keeps its container, and React's dev double-mount builds the next map in that same container. */
  map.once('remove', () => maps.delete(map))
}

function onScreen(el: HTMLElement) {
  const box = el.getBoundingClientRect()
  return (
    box.width > 0 &&
    box.height > 0 &&
    box.bottom > 0 &&
    box.right > 0 &&
    box.top < window.innerHeight &&
    box.left < window.innerWidth &&
    el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  )
}

/**
 * Whether a map on screen is still drawing: its style hasn't loaded, or it has come to rest with tiles missing. A
 * moving map streams tiles the whole time, and that motion is the footage, so it never counts.
 */
function mapsLoading() {
  for (const map of registry()) {
    const container = map.getContainer()
    if (!container.isConnected || !onScreen(container)) continue
    if (!loadedMaps.has(map)) return true
    if (map.isMoving() || performance.now() - (lastMoved.get(map) ?? -Infinity) < MOTION_GRACE_MS) continue
    let ids = tiledSources.get(map)
    if (!ids) {
      try {
        ids = Object.entries(map.getStyle()?.sources ?? {})
          .filter(([, source]) => TILED_SOURCES.has(source.type))
          .map(([id]) => id)
      } catch {
        /* Mid style switch; look again on the next check. */
        continue
      }
      tiledSources.set(map, ids)
    }
    if (ids.some((id) => map.getSource(id) && !map.isSourceLoaded(id))) return true
  }
  return false
}

/** The map whose container holds `el`, if any. */
export function demoMapFor(el: Element): MapboxMap | null {
  const maps = registry()
  for (const map of maps) {
    const container = map.getContainer()
    if (!container.isConnected) maps.delete(map)
    else if (container.contains(el)) return map
  }
  return null
}

const round = (value: number, digits: number) => Number(value.toFixed(digits))

export function readCamera(map: MapboxMap): DemoCamera {
  const { lng, lat } = map.getCenter()
  return {
    center: [round(lng, 6), round(lat, 6)],
    zoom: round(map.getZoom(), 3),
    bearing: round(map.getBearing(), 2),
    pitch: round(map.getPitch(), 2),
  }
}

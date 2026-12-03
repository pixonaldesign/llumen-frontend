import type { Map as MapboxMap } from 'mapbox-gl'
import type { DemoCamera } from './types'

/**
 * Live Mapbox maps, so the recorder can note where a map ended up after a drag or zoom and the replayer can put it
 * back there. Exposed on `window` because the replayer reaches it from Playwright.
 */
type DemoMapWindow = { __LLUMEN_DEMO_MAPS__?: Set<MapboxMap> }

function registry() {
  const w = window as DemoMapWindow
  return (w.__LLUMEN_DEMO_MAPS__ ??= new Set())
}

/** Call right after `new mapboxgl.Map(…)`, behind `import.meta.env.DEV`. */
export function registerDemoMap(map: MapboxMap) {
  const maps = registry()
  maps.add(map)
  /* A removed map keeps its container, and React's dev double-mount builds the next map in that same container. */
  map.once('remove', () => maps.delete(map))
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

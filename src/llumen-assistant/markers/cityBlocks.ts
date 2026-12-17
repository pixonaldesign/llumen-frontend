/**
 * Low-rise buildings for the risk map on smaller windows. The basemap raises its buildings between zoom 15
 * and 15.5, and a window under about 1400 px tall frames the story below that, over bare streets. This draws
 * the same footprints in the basemap's own colour and light until its own buildings have risen.
 */
import type { Map as MapboxMap } from 'mapbox-gl'

const ID = 'risk-city-blocks'
const HANDOVER_ZOOM = 15.6
/** Taller buildings are landmarks with models of their own, which a plain block would hide. */
const MAX_HEIGHT_M = 45

/** For a map that also visits other cities, which keep their bare streets. */
export function showCityBlocks(map: MapboxMap, visible: boolean) {
  if (visible) mountCityBlocks(map)
  if (map.getLayer(ID)) map.setLayoutProperty(ID, 'visibility', visible ? 'visible' : 'none')
}

export function mountCityBlocks(map: MapboxMap) {
  if (map.getSource(ID)) return
  map.addSource(ID, { type: 'vector', url: 'mapbox://mapbox.mapbox-streets-v8' })
  /*
   * Tiles for this zoom leave small buildings out. Counted as half-size, the source loads the next level's
   * tiles, which have them all. Mapbox only takes 512 as an option, so it is set on the source itself.
   */
  ;(map.getSource(ID) as unknown as { tileSize: number }).tileSize = 256
  map.addLayer({
    id: ID,
    type: 'fill-extrusion',
    source: ID,
    'source-layer': 'building',
    slot: 'middle',
    minzoom: 13,
    maxzoom: HANDOVER_ZOOM,
    filter: [
      'all',
      ['==', ['get', 'extrude'], 'true'],
      ['==', ['get', 'underground'], 'false'],
      ['<=', ['get', 'height'], MAX_HEIGHT_M],
    ],
    paint: {
      'fill-extrusion-color': 'rgb(227, 227, 227)',
      'fill-extrusion-height': ['get', 'height'],
      'fill-extrusion-base': ['get', 'min_height'],
      'fill-extrusion-ambient-occlusion-intensity': 0.15,
    },
  })
}

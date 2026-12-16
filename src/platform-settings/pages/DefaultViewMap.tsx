import { useEffect, useRef } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { MAPBOX_TOKEN } from '../../mapbox'
import type { MAP_DEFAULTS } from '../data/organization'
import styles from './DefaultViewMap.module.css'

export type MapView = Pick<typeof MAP_DEFAULTS, 'latitude' | 'longitude' | 'zoom' | 'pitch' | 'bearing'>

const round = (value: number, places: number) => Math.round(value * 10 ** places) / 10 ** places

const viewOf = (map: mapboxgl.Map): MapView => {
  const center = map.getCenter()
  return {
    latitude: round(center.lat, 4),
    longitude: round(center.lng, 4),
    zoom: round(map.getZoom(), 1),
    pitch: Math.round(map.getPitch()),
    bearing: Math.round(map.getBearing()),
  }
}

const same = (a: MapView, b: MapView) => (Object.keys(a) as (keyof MapView)[]).every((key) => a[key] === b[key])

/** The view new maps open with. Moving the map fills in the fields, and editing a field moves the map. */
export function DefaultViewMap({ view, style, onChange }: { view: MapView; style: string; onChange: (view: MapView) => void }) {
  const holder = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const latest = useRef({ view, onChange })
  useEffect(() => {
    latest.current = { view, onChange }
  })

  useEffect(() => {
    const container = holder.current
    if (!container || !MAPBOX_TOKEN || !mapboxgl.supported()) return
    const { view: start } = latest.current
    mapboxgl.accessToken = MAPBOX_TOKEN
    const map = new mapboxgl.Map({
      container,
      style,
      center: [start.longitude, start.latitude],
      zoom: start.zoom,
      pitch: start.pitch,
      bearing: start.bearing,
      attributionControl: false,
    })
    map.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), 'top-right')
    // Only a move someone made by hand changes the fields; a field's own move would round its value back at it.
    map.on('moveend', (event) => {
      if (event.originalEvent) latest.current.onChange(viewOf(map))
    })
    // The compass resets the view without an original event.
    container.querySelector('.mapboxgl-ctrl-compass')?.addEventListener('click', () => map.once('moveend', () => latest.current.onChange(viewOf(map))))
    const observer = new ResizeObserver(() => map.resize())
    observer.observe(container)
    mapRef.current = map
    return () => {
      observer.disconnect()
      mapRef.current = null
      map.remove()
    }
  }, [style])

  useEffect(() => {
    const map = mapRef.current
    if (!map || map.isMoving() || same(viewOf(map), view)) return
    map.jumpTo({ center: [view.longitude, view.latitude], zoom: view.zoom, pitch: view.pitch, bearing: view.bearing })
  }, [view])

  return <div ref={holder} className={styles.map} role="region" aria-label="Default map view" />
}

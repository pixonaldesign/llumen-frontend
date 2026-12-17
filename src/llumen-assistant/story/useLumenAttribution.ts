import { useEffect, type RefObject } from 'react'
import mapboxgl from 'mapbox-gl'

export function useLumenAttribution(mapRef: RefObject<mapboxgl.Map | null>, lumen: boolean) {
  useEffect(() => {
    const map = mapRef.current
    if (!map || !lumen) return
    const attribution = new mapboxgl.AttributionControl({ compact: true })
    map.addControl(attribution, 'bottom-right')
    return () => {
      if (map.hasControl(attribution)) map.removeControl(attribution)
    }
  }, [mapRef, lumen])
}

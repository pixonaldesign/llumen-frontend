/** Small geometry helpers for the real-estate demo maps: deterministic scatter around a point. */
import { hash01 as hash, KM_PER_DEG_LAT, kmPerDegLng } from '../geoMath'

export type LngLat = [number, number]

/** Offsets a point by km east and north. */
export function offsetKm([lng, lat]: LngLat, eastKm: number, northKm: number): LngLat {
  return [lng + eastKm / kmPerDegLng(lat), lat + northKm / KM_PER_DEG_LAT]
}

/** `count` points around `center`, denser near the middle, the same for the same seed. */
export function scatter(center: LngLat, count: number, radiusKm: number, seed: number): LngLat[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = hash(index, seed) * Math.PI * 2
    const distance = radiusKm * Math.sqrt(hash(index, seed + 1)) * (0.25 + 0.75 * hash(index, seed + 2))
    return offsetKm(center, Math.cos(angle) * distance, Math.sin(angle) * distance)
  })
}

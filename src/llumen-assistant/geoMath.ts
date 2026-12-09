/** Flat-earth helpers for the demo maps, which each cover a few kilometres around one city. */
import type { ExpressionSpecification } from 'mapbox-gl'

/** Kilometres per degree of latitude. */
export const KM_PER_DEG_LAT = 110.8
/** Kilometres per degree of longitude around Abu Dhabi (about 24.5°N). */
export const KM_PER_DEG_LNG = 101.3

/** Kilometres per degree of longitude at a latitude. */
export function kmPerDegLng(lat: number) {
  return 111.32 * Math.cos((lat * Math.PI) / 180)
}

/** A repeatable pseudo-random number in [0, 1) for an index and a seed, so demo scatter looks the same every load. */
export function hash01(index: number, seed: number) {
  const s = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453
  return s - Math.floor(s)
}

/**
 * A Mapbox size expression that keeps `meters` (a number or an expression) that size on the ground at every zoom,
 * using web-mercator metres per pixel for 512px tiles at the map's latitude.
 */
export function metersToPixels(meters: ExpressionSpecification | number, latitude: number): ExpressionSpecification {
  const metersPerPxZ0 = (40075016.686 / 512) * Math.cos((latitude * Math.PI) / 180)
  const base: ExpressionSpecification = ['/', meters, metersPerPxZ0]
  return ['interpolate', ['exponential', 2], ['zoom'], 0, base, 22, ['*', base, 2 ** 22]]
}

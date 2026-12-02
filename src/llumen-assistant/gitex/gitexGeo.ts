/** Small geometry helpers for the shapes the GITEX map scatters inside communities. */
import { between } from './gitexStats'

const METRES_PER_DEGREE = 111_320

/** Whether a point lies inside a polygon ring (ray casting). */
function inside(ring: GeoJSON.Position[], x: number, y: number) {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

/** A sampler of random points inside a ring, drawn from `random`. */
export function pointsIn(ring: GeoJSON.Position[], random: () => number) {
  const xs = ring.map((point) => point[0])
  const ys = ring.map((point) => point[1])
  const [west, east, south, north] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  return (): [number, number] => {
    let lng = 0
    let lat = 0
    for (let tries = 0; tries < 40; tries++) {
      lng = between(random, west, east)
      lat = between(random, south, north)
      if (inside(ring, lng, lat)) break
    }
    return [lng, lat]
  }
}

/** A rectangle `halfX` by `halfY` metres about a point, turned by `angle` radians. */
export function rectangle(lng: number, lat: number, halfX: number, halfY: number, angle = 0): GeoJSON.Polygon {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const dLat = 1 / METRES_PER_DEGREE
  const dLng = 1 / (METRES_PER_DEGREE * Math.cos((lat * Math.PI) / 180))
  const corner = (x: number, y: number): GeoJSON.Position => [lng + (x * cos - y * sin) * dLng, lat + (x * sin + y * cos) * dLat]
  const ring = [corner(-halfX, -halfY), corner(halfX, -halfY), corner(halfX, halfY), corner(-halfX, halfY)]
  return { type: 'Polygon', coordinates: [[...ring, ring[0]]] }
}

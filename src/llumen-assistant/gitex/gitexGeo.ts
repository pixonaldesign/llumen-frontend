/** Small geometry helpers for the shapes the GITEX map scatters inside communities. */
import { between } from './gitexStats'

const METRES_PER_DEGREE = 111_320

/**
 * Where the land is along Dubai's coast: Mapbox Streets' water drawn top-down in Web Mercator over
 * `LAND_MASK_BOUNDS`, white for land, about 48 m to a pixel. Inland, outside the bounds, is all land.
 */
export const LAND_MASK_FILE = 'land-mask.png'
const LAND_MASK_BOUNDS = { west: 54.77, south: 24.614689, east: 55.75, north: 25.395277 }

export type LandMask = { width: number; height: number; land: Uint8Array }

const mercatorY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))

/** Reads the mask image into one byte per pixel (1 for land). */
export async function decodeLandMask(blob: Blob): Promise<LandMask> {
  const bitmap = await createImageBitmap(blob)
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
  const context = canvas.getContext('2d')!
  context.drawImage(bitmap, 0, 0)
  const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height)
  const land = new Uint8Array(bitmap.width * bitmap.height)
  for (let i = 0; i < land.length; i++) land[i] = data[i * 4] > 127 ? 1 : 0
  return { width: bitmap.width, height: bitmap.height, land }
}

export function isLand(mask: LandMask | null, lng: number, lat: number) {
  const { west, south, east, north } = LAND_MASK_BOUNDS
  if (!mask || lng < west || lng >= east || lat <= south || lat > north) return true
  const x = Math.floor(((lng - west) / (east - west)) * mask.width)
  const top = mercatorY(north)
  const y = Math.floor(((top - mercatorY(lat)) / (top - mercatorY(south))) * mask.height)
  return mask.land[y * mask.width + x] === 1
}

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

/**
 * A sampler of random points on land inside a ring, drawn from `random`. It gives `null` when it can't
 * find one, as in a community that is all sea, so the mark is left out rather than set on the water.
 */
export function pointsIn(ring: GeoJSON.Position[], random: () => number, land: LandMask | null) {
  const xs = ring.map((point) => point[0])
  const ys = ring.map((point) => point[1])
  const [west, east, south, north] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  return (): [number, number] | null => {
    for (let tries = 0; tries < 200; tries++) {
      const lng = between(random, west, east)
      const lat = between(random, south, north)
      if (inside(ring, lng, lat) && isLand(land, lng, lat)) return [lng, lat]
    }
    return null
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

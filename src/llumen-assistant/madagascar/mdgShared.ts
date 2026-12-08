/**
 * What the Madagascar stories share: region and district lookups, their outlines as map areas, the
 * island-wide camera and the good-to-bad colour scale. Every figure in these stories is simulated.
 */
import type { EstateArea, EstateLabel, EstateMapScene, EstateTip } from '../realEstate/estateMapLayers'
import { PALETTE, STATUS, type EstateCamera, type MapDataLayer } from '../realEstate/estateTypes'
import { MDG_DISTRICTS, MDG_REGIONS, type MdgDistrict, type MdgRegion, type MdgRegionId } from './mdgGeo'

export { toned } from '../municipality/dmShared'

export const REGION = Object.fromEntries(MDG_REGIONS.map((region) => [region.id, region])) as Record<MdgRegionId, MdgRegion>

export const districtsOf = (region: MdgRegionId): MdgDistrict[] => MDG_DISTRICTS.filter((district) => district.region === region)

export function district(id: string): MdgDistrict {
  const found = MDG_DISTRICTS.find((item) => item.id === id)
  if (!found) throw new Error(`No district ${id}`)
  return found
}

/** The whole island, clear of the cards on the left. */
export const ISLAND_CAMERA: EstateCamera = { center: [46.9, -19.3], zoom: 5.25, pitch: 28, bearing: 0 }

/** A camera over a region or district, tilted the way the island camera is. */
export function cameraOver(shape: { center: [number, number]; areaKm2: number }, tilt = 40): EstateCamera {
  const zoom = Math.min(9.4, Math.max(6.2, 10.1 - Math.log2(shape.areaKm2 / 400) * 0.53))
  return { center: shape.center, zoom, pitch: tilt, bearing: 0 }
}

/** A region or district as map areas: one per part, so Nosy Be and Sainte Marie draw with their region. */
export function shapeAreas(
  shape: { id: string; rings: [number, number][][] },
  style: { color: string; opacity?: number; outlineWidth?: number; dashed?: boolean; group: string; tip?: EstateTip },
): EstateArea[] {
  return shape.rings.map((ring, index) => ({ ...style, id: `${shape.id}-${index}`, ring }))
}

export function scene(parts: Partial<EstateMapScene>): EstateMapScene {
  return { towers: [], heat: [], heatRadiusM: 4000, heatRamp: [PALETTE.purple[0], PALETTE.purple[5]], tipStyle: 'stacked', ...parts }
}

/** Good to bad, for measures where lower is better: on target in blue, far off it in red. */
export const SCALE = [PALETTE.blue[3], PALETTE.blue[4], '#fceed6', PALETTE.categorical[5], STATUS.critical] as const

/** The scale's colour for `value`, with `edges` the four upper bounds of its first four steps. */
export function scaled(value: number, edges: readonly [number, number, number, number]): string {
  const step = edges.findIndex((edge) => value <= edge)
  return SCALE[step === -1 ? SCALE.length - 1 : step]
}

/** A Map Data entry for a stepped scale, labelled by its edges. */
export function scaleLayer(group: string, title: string, edges: readonly [number, number, number, number], unit: string): MapDataLayer {
  const labels = [`≤ ${edges[0]} ${unit}`, ...edges.slice(1).map((edge, i) => `${edges[i]}–${edge} ${unit}`), `> ${edges[3]} ${unit}`]
  return { group, title, mark: 'area', color: { items: labels.map((label, i) => ({ label, color: SCALE[i] })) } }
}

/** A thin outline of every region, so a close-up keeps its bearings. */
export function regionOutlines(except?: MdgRegionId): EstateArea[] {
  return MDG_REGIONS.filter((region) => region.id !== except).flatMap((region) =>
    shapeAreas(region, { color: 'rgba(236, 240, 255, 0.8)', opacity: 0.04, outlineWidth: 1, group: 'outlines' }),
  )
}

/** A label flat on the ground: the title, then a line of text. */
export function label(id: string, at: [number, number], title: string, text: string, color = '#ffffff'): EstateLabel {
  return { id, at, heightM: 0, color, title, text, group: 'labels' }
}

/** Tooltip rows from label and value pairs. */
export const rows = (...pairs: [string, string][]): [string, string][] => pairs

/** Three states most maps here read in: needs action, worth watching, fine. */
export const RISK = { high: STATUS.critical, watch: '#ffcf6b', ok: PALETTE.blue[3], done: PALETTE.teal[2] } as const

export const fmt = (value: number, digits = 0) =>
  value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })

/** Shares `total` out by `weights` in whole numbers that still add up to it. */
export function apportion(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0)
  const exact = weights.map((weight) => (total * weight) / sum)
  const whole = exact.map(Math.floor)
  let left = total - whole.reduce((a, b) => a + b, 0)
  for (const index of exact.map((_, i) => i).sort((a, b) => exact[b] - whole[b] - (exact[a] - whole[a]))) {
    if (left <= 0) break
    whole[index] += 1
    left -= 1
  }
  return whole
}

/** Allocated funds, MGA billions, as donut slices: spent, released but not spent, and not yet released. */
export function fundSlices(funds: { allocated: number; released: number; spent: number }) {
  const bn = (value: number) => `Ar ${fmt(value, 1)}B`
  return [
    { name: 'Spent', value: funds.spent, color: PALETTE.teal[2], display: bn(funds.spent) },
    { name: 'Released, not yet spent', value: funds.released - funds.spent, color: PALETTE.blue[3], display: bn(funds.released - funds.spent) },
    { name: 'Not yet released', value: funds.allocated - funds.released, color: 'rgba(236, 240, 255, 0.22)', display: bn(funds.allocated - funds.released) },
  ]
}

/**
 * A delivery from `from` to `to` as an arc up off the map: the straight route in enough steps to curve smoothly,
 * and a peak `rise` times its length high.
 */
export function arc(from: [number, number], to: [number, number], rise = 0.3, steps = 48): { path: [number, number][]; liftM: number } {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  const lengthM = Math.hypot(dx * 111320 * Math.cos((((from[1] + to[1]) / 2) * Math.PI) / 180), dy * 110540)
  return {
    path: Array.from({ length: steps + 1 }, (_, i) => [from[0] + (dx * i) / steps, from[1] + (dy * i) / steps]),
    liftM: Math.round(lengthM * rise),
  }
}

/** Twelve months ending in November 2026, the last complete month in these stories. */
export const MONTHS = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'] as const

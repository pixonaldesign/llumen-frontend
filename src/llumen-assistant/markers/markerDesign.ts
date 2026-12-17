/**
 * What a marker looks like, in 2D or 3D, as the settings panel edits it, and the one it starts from. One design is
 * live at a time: every map draws it, the panel writes it, and the browser remembers it.
 */
import { useSyncExternalStore } from 'react'
import { isIconName, type IconName, type IconWeight } from './markerIcons'
import { isShapeId, type ShapeId } from './markerShapes'

/**
 * The 3D shapes. `scale` evens out their weight beside each other; `middle` is how high their centre sits, and
 * `reach` how far they spread from it, both in radii.
 */
export const SOLID_FORMS = {
  icosahedron: { name: 'Regular icosahedron', scale: 1.06, middle: 0.98, reach: 1 },
  octahedron: { name: 'Octahedron', scale: 1.22, middle: 0.95, reach: 0.9 },
  sphere: { name: 'Sphere', scale: 1, middle: 1, reach: 1 },
  cube: { name: 'Cube', scale: 0.78, middle: 1, reach: 1.25 },
  dome: { name: 'Dome', scale: 1.4, middle: 0.45, reach: 0.85 },
} as const
export type SolidId = keyof typeof SOLID_FORMS
export const SOLID_IDS = Object.keys(SOLID_FORMS) as SolidId[]

export type DiscFill = 'none' | 'solid' | 'dotted'

export type MarkerDesign = {
  /** A 3D marker takes its colour, size and ground disc from here too, and the rest of its look from `solid`. */
  kind: '2d' | '3d'
  /** `byRisk` sizes each one by its area's predicted risk. */
  solid: { shape: SolidId; byRisk: boolean }
  shape: ShapeId
  /** `solid` fills the shape with its colour; `outline` makes it frosted glass, edged in that colour. */
  style: 'solid' | 'outline'
  color: string
  /** Times the standard size. */
  size: number
  /** Edge width, % of the shape's radius. */
  stroke: number
  /** The edge of a solid marker; an outlined one is edged in its own colour. */
  strokeColor: string
  /** Lies in the ground's perspective, like a disk, instead of standing up to face the screen. It has no tip then. */
  flat: boolean
  /** A point under the shape, % of its radius. */
  tip: { on: boolean; length: number }
  icon: {
    on: boolean
    name: IconName
    weight: IconWeight
    /** % of the room the space around it leaves. */
    size: number
    /** Clear space between the icon and the shape's nearest edge, % of the shape's inner radius. */
    space: number
    /** Unset, it takes whichever of dark or white reads best on the marker. */
    color: string | null
  }
  /** Lifts the marker off the ground: `length` and `width` in px at the standard size, `opacity` in %. */
  stick: { on: boolean; length: number; width: number; color: string; opacity: number }
  /** `radius` in metres on the ground, from the edge of a 3D marker or the place of a 2D one; `opacity` in %. */
  disc: { on: boolean; fill: DiscFill; color: string; radius: number; opacity: number }
}

/** Llumen's light blue. */
export const LIGHT_BLUE = '#70aeff'

/** A thin dark edge, unseen on the map until two markers touch, when it keeps them apart. */
export const SOLID_STROKE = 6
/** An outlined marker's edge is all its colour, so it is wider. */
export const OUTLINE_STROKE = 9

export const DEFAULT_DESIGN: MarkerDesign = {
  kind: '2d',
  solid: { shape: 'icosahedron', byRisk: false },
  shape: 'circle',
  style: 'solid',
  color: LIGHT_BLUE,
  size: 1,
  stroke: SOLID_STROKE,
  strokeColor: '#141a29',
  flat: false,
  tip: { on: true, length: 34 },
  icon: { on: true, name: 'ShieldCheck', weight: 'regular', size: 100, space: 30, color: null },
  stick: { on: false, length: 22, width: 1.5, color: '#ffffff', opacity: 50 },
  disc: { on: false, fill: 'solid', color: LIGHT_BLUE, radius: 90, opacity: 18 },
}

type Changes = { [K in keyof MarkerDesign]?: MarkerDesign[K] extends object ? Partial<MarkerDesign[K]> : MarkerDesign[K] }

export function withChanges(design: MarkerDesign, changes: Changes): MarkerDesign {
  return {
    ...design,
    ...changes,
    solid: { ...design.solid, ...changes.solid },
    tip: { ...design.tip, ...changes.tip },
    icon: { ...design.icon, ...changes.icon },
    stick: { ...design.stick, ...changes.stick },
    disc: { ...design.disc, ...changes.disc },
  }
}

/** The standard marker of the kind on show; what is set for the other kind alone stays. */
export const resetDesign = (design: MarkerDesign): MarkerDesign => {
  const { color, size, disc, solid } = DEFAULT_DESIGN
  return design.kind === '3d' ? { ...design, color, size, disc, solid } : { ...DEFAULT_DESIGN, solid: design.solid }
}

const KEY = 'llumen.marker-design'
const isHex = (value: unknown) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)

/** The design last edited here, else the standard one. */
function read(): MarkerDesign {
  try {
    const saved = withChanges(DEFAULT_DESIGN, JSON.parse(window.localStorage.getItem(KEY) ?? '{}'))
    /* A shape that is no longer offered leaves the rest of the design as it was. */
    if (!isShapeId(saved.shape)) saved.shape = DEFAULT_DESIGN.shape
    if (!(saved.solid.shape in SOLID_FORMS)) saved.solid.shape = DEFAULT_DESIGN.solid.shape
    const sound = isIconName(saved.icon.name) && [saved.color, saved.strokeColor, saved.stick.color, saved.disc.color].every(isHex)
    return sound ? saved : DEFAULT_DESIGN
  } catch {
    return DEFAULT_DESIGN
  }
}

let current: MarkerDesign | null = null
const listeners = new Set<() => void>()

export const markerDesign = () => (current ??= read())

export function setMarkerDesign(next: MarkerDesign) {
  current = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* Private windows may refuse storage; the design still holds until the page closes. */
  }
  listeners.forEach((listener) => listener())
}

export function onMarkerDesign(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useMarkerDesign = () => useSyncExternalStore(onMarkerDesign, markerDesign)

/** Small drawings of the 2D and 3D shapes, for the galleries they are picked from. */
import type { SolidId } from './markerDesign'
import { markerShape, shapePath, type ShapeId } from './markerShapes'

export function ShapeDrawing({ id, size = 28 }: { id: ShapeId; size?: number }) {
  const shape = markerShape(id)
  const middle = (shape.top + shape.bottom) / 2
  return (
    <svg viewBox={`-1.4 ${middle - 1.4} 2.8 2.8`} width={size} height={size} fill="currentColor" aria-hidden>
      <path d={shapePath(shape)} />
    </svg>
  )
}

/** Each solid's sides, lightest to darkest by how they take the light. */
const SOLID_SIDES: Record<SolidId, readonly (readonly [path: string, opacity: number])[]> = {
  icosahedron: [
    ['M14 3 8.2 11h11.6z', 1],
    ['M14 3 4 8.5 8.2 11z', 0.8],
    ['M14 3l10 5.5-4.2 2.5z', 0.6],
    ['M8.2 11h11.6L14 20.5z', 0.7],
    ['M4 8.5v11l4.2-8.5z', 0.6],
    ['M24 8.5v11L19.8 11z', 0.36],
    ['M8.2 11 4 19.5l10 1z', 0.5],
    ['M19.8 11 24 19.5l-10 1z', 0.36],
    ['M4 19.5 14 25v-4.5z', 0.36],
    ['M24 19.5 14 25v-4.5z', 0.24],
  ],
  octahedron: [
    ['M14 2.5 4 14l7.5 2.5z', 1],
    ['M14 2.5 24 14l-12.5 2.5z', 0.62],
    ['M4 14l7.5 2.5L14 25.5z', 0.5],
    ['M24 14l-12.5 2.5L14 25.5z', 0.3],
  ],
  sphere: [
    ['M14 3.5a10.5 10.5 0 1 0 0 21a10.5 10.5 0 1 0 0-21z', 0.45],
    ['M14 3.5a10.5 10.5 0 0 0-8.8 16.2C13 20.5 21 15 21.9 7A10.5 10.5 0 0 0 14 3.5z', 1],
  ],
  cube: [
    ['M14 3.5 4.5 8.5l9.5 5 9.5-5z', 1],
    ['M4.5 8.5v11l9.5 5v-11z', 0.62],
    ['M23.5 8.5v11l-9.5 5v-11z', 0.34],
  ],
  dome: [['M3 21a11 11 0 0 1 22 0z', 0.3]],
}
const DOME_LINES = 'M3 21a11 11 0 0 1 22 0zM14 10l-4.5 5h9zM9.5 15 3 21M9.5 15l-3-2.2M9.5 15l0 6 4.5-6 4.5 6v-6l6.5 6M18.5 15l3-2.2'

export function SolidDrawing({ id, size = 28 }: { id: SolidId; size?: number }) {
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} fill="currentColor" aria-hidden>
      {SOLID_SIDES[id].map(([path, opacity]) => (
        <path key={path} d={path} opacity={opacity} />
      ))}
      {id === 'dome' ? <path d={DOME_LINES} fill="none" stroke="currentColor" strokeWidth={1} strokeLinejoin="round" /> : null}
    </svg>
  )
}

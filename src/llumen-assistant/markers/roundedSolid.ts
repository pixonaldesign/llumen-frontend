/**
 * A convex solid with truly round edges and corners: each face moves in, and a band of cylinder joins it to each
 * neighbour, with a patch of sphere where they meet. Faces keep one flat tone, and the edges catch the light.
 */
import { BufferAttribute, BufferGeometry, Vector3 } from 'three'

/** Steps across a rounded edge. */
const STEPS = 5

const between = (from: Vector3, to: Vector3, t: number) => from.clone().lerp(to, t).normalize()

/** Rounds a solid centred on 0 whose faces are triangles, all as far from its centre. `radius` is that of its edges. */
export function roundedSolid(solid: BufferGeometry, radius: number) {
  const source = solid.getAttribute('position')
  const index = solid.getIndex()
  const count = index?.count ?? source.count
  const corners: Vector3[] = []
  const cornerAt = (at: number) => {
    const point = new Vector3().fromBufferAttribute(source, index ? index.getX(at) : at)
    const known = corners.findIndex((corner) => corner.distanceTo(point) < 1e-4)
    return known < 0 ? corners.push(point) - 1 : known
  }
  const faces = Array.from({ length: count / 3 }, (_, face) => {
    const ids = [0, 1, 2].map((corner) => cornerAt(face * 3 + corner))
    const [a, b, c] = ids.map((id) => corners[id])
    const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize()
    return { ids, normal: normal.dot(a) < 0 ? normal.negate() : normal }
  })
  const depth = faces[0].normal.dot(corners[faces[0].ids[0]])
  const inner = corners.map((corner) => corner.clone().multiplyScalar(1 - radius / depth))

  const positions: number[] = []
  const normals: number[] = []
  type Point = readonly [corner: number, normal: Vector3]
  const at = ([corner, normal]: Point) => inner[corner].clone().addScaledVector(normal, radius)
  const triangle = (...points: [Point, Point, Point]) => {
    const [a, b, c] = points.map(at)
    const facing = b.clone().sub(a).cross(c.clone().sub(a))
    if (facing.length() < 1e-9) return
    const outward = points[0][1].clone().add(points[1][1]).add(points[2][1])
    for (const point of facing.dot(outward) < 0 ? [points[0], points[2], points[1]] : points) {
      positions.push(...at(point).toArray())
      normals.push(...point[1].toArray())
    }
  }

  faces.forEach(({ ids, normal }, one) => {
    triangle([ids[0], normal], [ids[1], normal], [ids[2], normal])
    for (const other of faces.slice(one + 1)) {
      const shared = ids.filter((id) => other.ids.includes(id))
      if (shared.length !== 2) continue
      for (let step = 0; step < STEPS; step += 1) {
        const [from, to] = [step, step + 1].map((s) => between(normal, other.normal, s / STEPS))
        triangle([shared[0], from], [shared[1], from], [shared[0], to])
        triangle([shared[1], from], [shared[1], to], [shared[0], to])
        for (const id of shared) {
          const tip = corners[id].clone().normalize()
          for (let ring = 0; ring < STEPS; ring += 1) {
            const [near, far] = [ring, ring + 1].map((r) => r / STEPS)
            triangle([id, between(from, tip, near)], [id, between(to, tip, near)], [id, between(from, tip, far)])
            triangle([id, between(to, tip, near)], [id, between(to, tip, far)], [id, between(from, tip, far)])
          }
        }
      }
    }
  })

  const rounded = new BufferGeometry()
  rounded.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  rounded.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3))
  return rounded
}

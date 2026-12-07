/**
 * Lays out callouts centred on vertical stems over points on a map, so a box never overlaps another box
 * and a stem never draws over one.
 *
 * Boxes are placed one at a time, each as low as it can go without covering a box or a stem already
 * placed, so a stem can only run through a box placed before it. Two points close together leave no
 * way around that while stems stay centred; stacking by `rank`, first placed on top, sends such a stem
 * behind the box, where its blur hides it. The order is tried a few ways (nearest first, farthest first,
 * left to right, right to left), keeping the layout where stems run behind fewest boxes, then the
 * shortest stems.
 */

export type Callout = { x: number; y: number; width: number; height: number }
/**
 * `shift` moves the box sideways off its stem, only to keep it inside the area; `stem` is the stem's
 * height, point to box. `rank` is the order it was placed in.
 */
export type CalloutPlacement = { shift: number; stem: number; rank: number }
export type CalloutLayout = { placements: CalloutPlacement[]; order: number; crossings: number }

export type CalloutLayoutOptions = {
  /** Width of the area the boxes stay inside. */
  width: number
  /** Shortest stem. */
  stem: number
  /** Space kept between boxes, and between a box and another callout's stem. */
  gap: number
  /** Space kept between a box and the area's sides. */
  edge: number
  /** The last layout's order, kept while it is no worse so callouts don't jump. */
  previous?: number
}

type Box = { left: number; right: number; top: number; bottom: number }
type Stem = { x: number; top: number; bottom: number }

const ORDERS: ((callouts: Callout[]) => number[])[] = [
  (callouts) => callouts.map((_, i) => i).sort((a, b) => callouts[b].y - callouts[a].y),
  (callouts) => callouts.map((_, i) => i).sort((a, b) => callouts[a].y - callouts[b].y),
  (callouts) => callouts.map((_, i) => i).sort((a, b) => callouts[a].x - callouts[b].x),
  (callouts) => callouts.map((_, i) => i).sort((a, b) => callouts[b].x - callouts[a].x),
]

type Scored = CalloutLayout & { length: number }

export function layoutCallouts(callouts: Callout[], options: CalloutLayoutOptions): CalloutLayout {
  const layouts: Scored[] = ORDERS.map((sort, order) => ({ ...place(callouts, sort(callouts), options), order }))
  const best = layouts.reduce((a, b) => (b.crossings < a.crossings || (b.crossings === a.crossings && b.length < a.length) ? b : a))
  const kept = options.previous === undefined ? undefined : layouts[options.previous]
  return kept && kept.crossings <= best.crossings && kept.length <= best.length * 1.25 + 24 ? kept : best
}

function place(callouts: Callout[], order: number[], { width, stem: minStem, gap, edge }: CalloutLayoutOptions) {
  const boxes: Box[] = []
  const stems: Stem[] = []
  const placements: CalloutPlacement[] = callouts.map(() => ({ shift: 0, stem: minStem, rank: 0 }))
  let crossings = 0
  let length = 0

  for (const index of order) {
    const { x, y, width: w, height: h } = callouts[index]
    const shift = Math.max(edge - (x - w / 2), Math.min(0, width - edge - (x + w / 2)))
    const left = x + shift - w / 2
    const right = left + w

    let bottom = y - minStem
    for (let moved = true; moved; ) {
      moved = false
      for (const box of boxes) {
        if (left < box.right + gap && right > box.left - gap && bottom - h < box.bottom + gap && bottom > box.top - gap) {
          bottom = box.top - gap
          moved = true
        }
      }
      for (const stem of stems) {
        if (stem.x > left - gap && stem.x < right + gap && bottom - h < stem.bottom && bottom > stem.top) {
          bottom = stem.top - gap
          moved = true
        }
      }
    }

    crossings += boxes.filter((box) => x > box.left && x < box.right && box.bottom > bottom && box.top < y).length
    length += y - bottom
    boxes.push({ left, right, top: bottom - h, bottom })
    stems.push({ x, top: bottom, bottom: y })
    placements[index] = { shift, stem: y - bottom, rank: boxes.length - 1 }
  }
  return { placements, crossings, length }
}

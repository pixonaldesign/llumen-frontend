/**
 * Lays the Grid layout's cards out around the map's cell. Each card keeps the size its content needs and may
 * grow only as far as its caps allow, so a figure never stretches to fill a hole. For each width, place and
 * height of the map it searches the tilings cell by cell, and keeps the cheapest: a hole costs the most, then a
 * card widened only as a last resort (`lastCols`), an off-centre map, and a card grown within its caps.
 */

export type GridItem = {
  id: string
  cols: number
  rows: number
  maxCols?: number
  maxRows?: number
  /** Columns it may widen to when nothing else can fill a hole. */
  lastCols?: number
  /** What each cell of that widening costs, so the card that reads best wider goes first. */
  lastCost?: number
  /** What each cell it grows by costs; 1 unless set. */
  growCost?: number
}
/** Zero-based cell, and its size in cells. */
export type GridPlace = { col: number; row: number; cols: number; rows: number }
export type GridPack = { map: GridPlace | null; places: Map<string, GridPlace>; rows: number; holes: number }

const HOLE_COST = 40
const LAST_COST = 8
const OFF_CENTRE_COST = 3
/** Columns kept beside the widest map for the cards. */
const MAP_SIDE_COLUMNS = 2
/** Extra map columns tried past its fewest. */
const MAP_EXTRA_COLUMNS = 2
/** Search steps per map before it settles for the best found. */
const STEP_BUDGET = 4000

type Shape = { cols: number; rows: number; cost: number }

function shapesOf(item: GridItem, columns: number, rows: number): Shape[] {
  const base = Math.min(item.cols, columns)
  const capCols = Math.min(columns, Math.max(base, item.maxCols ?? base))
  const lastCols = Math.min(columns, Math.max(capCols, item.lastCols ?? capCols))
  const shapes: Shape[] = []
  for (let cols = base; cols <= lastCols; cols++)
    for (let tall = item.rows; tall <= Math.max(item.rows, Math.min(item.maxRows ?? item.rows, rows)); tall++) {
      const grown = cols * tall - base * item.rows
      const late = Math.max(0, cols - capCols) * tall
      shapes.push({ cols, rows: tall, cost: grown * (item.growCost ?? 1) + late * (item.lastCost ?? LAST_COST) })
    }
  return shapes.sort((a, b) => a.cost - b.cost)
}

type Best = { cost: number; mapArea: number; result: GridPack }

/** The cheapest tiling of the cards around one map place, if it beats `best`. */
function tile(items: GridItem[], columns: number, rows: number, map: GridPlace | null, baseCost: number, best: Best | undefined) {
  const owner = new Int16Array(rows * columns).fill(-1)
  const MAP = -2
  const HOLE = -3
  if (map) for (let r = map.row; r < map.row + map.rows; r++) for (let c = map.col; c < map.col + map.cols; c++) owner[r * columns + c] = MAP
  const shapes = items.map((item) => shapesOf(item, columns, rows))
  const area = items.map((item) => Math.min(item.cols, columns) * item.rows)
  /* Cards alike in every way go in their own order, so the search skips their swaps. */
  const twinOf = items.map((item, i) =>
    items.findIndex(
      (other, j) =>
        j < i &&
        other.cols === item.cols &&
        other.rows === item.rows &&
        other.maxCols === item.maxCols &&
        other.maxRows === item.maxRows &&
        other.lastCols === item.lastCols &&
        other.lastCost === item.lastCost &&
        other.growCost === item.growCost,
    ),
  )
  const places: (GridPlace | null)[] = items.map(() => null)
  const used = items.map(() => false)
  const mapArea = map ? map.cols * map.rows : 0
  let found = best
  let steps = 0

  const fits = (row: number, col: number, shape: Shape) => {
    if (row + shape.rows > rows || col + shape.cols > columns) return false
    for (let r = row; r < row + shape.rows; r++) for (let c = col; c < col + shape.cols; c++) if (owner[r * columns + c] !== -1) return false
    return true
  }
  const mark = (row: number, col: number, shape: { cols: number; rows: number }, value: number) => {
    for (let r = row; r < row + shape.rows; r++) for (let c = col; c < col + shape.cols; c++) owner[r * columns + c] = value
  }
  /** Whether a layout of this cost would beat the best so far: cheaper, or as cheap with a larger map. */
  const beats = (cost: number) => !found || cost < found.cost || (cost === found.cost && mapArea > found.mapArea)

  const search = (from: number, cost: number, left: number, free: number, holes: number) => {
    if (++steps > STEP_BUDGET || left > free || !beats(cost)) return
    let cell = from
    while (cell < owner.length && owner[cell] !== -1) cell++
    if (left === 0) {
      const total = cost + free * HOLE_COST
      if (beats(total))
        found = {
          cost: total,
          mapArea,
          result: { map, places: new Map(items.map((item, i) => [item.id, places[i]!])), rows, holes: holes + free },
        }
      return
    }
    if (cell >= owner.length) return
    const row = Math.floor(cell / columns)
    const col = cell % columns
    for (let i = 0; i < items.length; i++) {
      if (used[i] || (twinOf[i] >= 0 && !used[twinOf[i]])) continue
      if (i > 0 && !used[0]) break
      for (const shape of shapes[i]) {
        if (!fits(row, col, shape)) continue
        used[i] = true
        places[i] = { col, row, cols: shape.cols, rows: shape.rows }
        mark(row, col, shape, i)
        search(cell + 1, cost + shape.cost, left - area[i], free - shape.cols * shape.rows, holes)
        mark(row, col, shape, -1)
        places[i] = null
        used[i] = false
      }
    }
    owner[cell] = HOLE
    search(cell + 1, cost + HOLE_COST, left, free - 1, holes + 1)
    owner[cell] = -1
  }

  const free = owner.reduce((acc, value) => acc + (value === -1 ? 1 : 0), 0)
  search(0, baseCost, area.reduce((acc, value) => acc + value, 0), free, 0)
  return found
}

export function packGrid({
  items,
  columns,
  fitRows,
  map,
}: {
  items: GridItem[]
  columns: number
  /** Rows that fit on screen; the grid fills at least these. */
  fitRows: number
  /** The map's fewest columns and rows. */
  map: { cols: number; minRows: number } | null
}): GridPack {
  const needed = items.reduce((acc, item) => acc + Math.min(item.cols, columns) * item.rows, 0)
  const tallest = Math.max(1, ...items.map((item) => item.rows))
  const mapCols = map ? Math.min(map.cols, columns) : 0
  const widest = map ? Math.max(mapCols, Math.min(columns - MAP_SIDE_COLUMNS, mapCols + MAP_EXTRA_COLUMNS)) : 0
  /* The first card (the summary) leads at the top left, so the map starts to its right. */
  const leftmost = items.length && columns - mapCols >= items[0].cols ? Math.min(items[0].cols, columns) : 0
  for (let rows = Math.max(fitRows, tallest, map?.minRows ?? 0); ; rows++) {
    const places: { place: GridPlace | null; cost: number }[] = []
    if (map)
      for (let cols = mapCols; cols <= widest; cols++)
        for (let col = leftmost; col + cols <= columns; col++)
          for (let tall = Math.min(map.minRows, rows); tall <= rows; tall++)
            places.push({ place: { col, row: 0, cols, rows: tall }, cost: Math.abs(col - (columns - col - cols)) * OFF_CENTRE_COST })
    else places.push({ place: null, cost: 0 })
    places.sort((a, b) => a.cost - b.cost || (b.place ? b.place.cols * b.place.rows : 0) - (a.place ? a.place.cols * a.place.rows : 0))
    let best: Best | undefined
    for (const { place, cost } of places) {
      if (place && columns * rows - place.cols * place.rows < needed) continue
      best = tile(items, columns, rows, place, cost, best)
    }
    if (best) return best.result
  }
}

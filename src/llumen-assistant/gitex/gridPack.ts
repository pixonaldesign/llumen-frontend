/**
 * Lays the Grid layout's cards out around the map's cell with as few rows and holes as it can: it tries the
 * map at a few heights and the cards in two orders, packs each densely, then grows cards into the holes left
 * beside them (across first, then down). Cards never shrink below their own span.
 */

export type GridItem = { id: string; cols: number; rows: number; fixed?: boolean }
/** Zero-based cell, and its size in cells. */
export type GridPlace = { col: number; row: number; cols: number; rows: number }
export type GridPack = { map: GridPlace | null; places: Map<string, GridPlace>; rows: number; holes: number }

type Rect = GridPlace & { id: string; growX: boolean; growY: boolean }

const MAP_ID = '\u0000map'
/** Extra map heights tried past the rows that fit on screen. */
const MAP_ROWS_PAST_FIT = 3

function pack(items: GridItem[], columns: number, map: GridPlace | null) {
  const owner: (Rect | undefined)[][] = []
  const at = (row: number, col: number) => owner[row]?.[col]
  const claim = (rect: Rect) => {
    for (let row = rect.row; row < rect.row + rect.rows; row++) {
      owner[row] ??= []
      for (let col = rect.col; col < rect.col + rect.cols; col++) owner[row][col] = rect
    }
  }
  const rects: Rect[] = []
  if (map) {
    const rect = { ...map, id: MAP_ID, growX: false, growY: true }
    rects.push(rect)
    claim(rect)
  }
  for (const item of items) {
    const cols = Math.min(item.cols, columns)
    const fits = (row: number, col: number) => {
      for (let r = row; r < row + item.rows; r++) for (let c = col; c < col + cols; c++) if (at(r, c)) return false
      return true
    }
    let row = 0
    let col = 0
    for (; ; row++) {
      col = Array.from({ length: columns - cols + 1 }, (_, c) => c).find((c) => fits(row, c)) ?? -1
      if (col >= 0) break
    }
    const rect = { id: item.id, col, row, cols, rows: item.rows, growX: !item.fixed, growY: !item.fixed }
    rects.push(rect)
    claim(rect)
  }
  return { owner, rects, claim }
}

/** Grows rects into empty cells beside them until none can; returns how many cells stay empty. */
function fill(owner: (Rect | undefined)[][], claim: (rect: Rect) => void, columns: number, rows: number) {
  const free = (row: number, col: number) => row >= 0 && row < rows && col >= 0 && col < columns && !owner[row]?.[col]
  const stripFree = (rect: Rect, side: 'left' | 'right' | 'up' | 'down') => {
    if (side === 'left' || side === 'right') {
      const col = side === 'left' ? rect.col - 1 : rect.col + rect.cols
      return Array.from({ length: rect.rows }, (_, i) => rect.row + i).every((row) => free(row, col))
    }
    const row = side === 'up' ? rect.row - 1 : rect.row + rect.rows
    return Array.from({ length: rect.cols }, (_, i) => rect.col + i).every((col) => free(row, col))
  }
  const grow = (rect: Rect | undefined, side: 'left' | 'right' | 'up' | 'down') => {
    if (!rect || !(side === 'left' || side === 'right' ? rect.growX : rect.growY) || !stripFree(rect, side)) return false
    if (side === 'left') rect.col -= 1
    if (side === 'up') rect.row -= 1
    if (side === 'left' || side === 'right') rect.cols += 1
    else rect.rows += 1
    claim(rect)
    return true
  }
  const pass = (across: boolean) => {
    let changed = false
    for (let row = 0; row < rows; row++)
      for (let col = 0; col < columns; col++) {
        if (!free(row, col)) continue
        const grew = across
          ? grow(owner[row]?.[col - 1], 'right') || grow(owner[row]?.[col + 1], 'left')
          : grow(owner[row - 1]?.[col], 'down') || grow(owner[row + 1]?.[col], 'up')
        changed ||= grew
      }
    return changed
  }
  while (pass(true) || pass(false));
  let holes = 0
  for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) if (free(row, col)) holes++
  return holes
}

/** Fewer rows first, then fewer holes, then the taller map, then the cards' own order. */
function beats(score: number[], than: number[]) {
  const i = score.findIndex((value, j) => value !== than[j])
  return i >= 0 && score[i] < than[i]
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
  /** The map's columns, and the fewest rows it takes. */
  map: { col: number; cols: number; minRows: number } | null
}): GridPack {
  /* The first card (the summary) leads either way; the second order packs the two-row cards next. */
  const [lead, ...rest] = items
  const orders = [items, lead ? [lead, ...rest.filter((item) => item.rows > 1), ...rest.filter((item) => item.rows <= 1)] : items]
  const heights = map
    ? Array.from({ length: Math.max(1, fitRows + MAP_ROWS_PAST_FIT - map.minRows + 1) }, (_, i) => map.minRows + i)
    : [0]
  let best: { score: number[]; result: GridPack } | undefined
  for (const height of heights)
    for (const [orderIndex, order] of orders.entries()) {
      const mapPlace = map ? { col: map.col, row: 0, cols: map.cols, rows: height } : null
      const { owner, rects, claim } = pack(order, columns, mapPlace)
      const rows = Math.max(fitRows, ...rects.map((rect) => rect.row + rect.rows))
      const holes = fill(owner, claim, columns, rows)
      const mapRect = rects.find((rect) => rect.id === MAP_ID)
      const score = [rows, holes, -(mapRect?.rows ?? 0), orderIndex]
      if (best && !beats(score, best.score)) continue
      const placeOf = ({ col, row, cols, rows: tall }: Rect): GridPlace => ({ col, row, cols, rows: tall })
      best = {
        score,
        result: {
          map: mapRect ? placeOf(mapRect) : null,
          places: new Map(rects.filter((rect) => rect.id !== MAP_ID).map((rect) => [rect.id, placeOf(rect)])),
          rows,
          holes,
        },
      }
    }
  return best!.result
}

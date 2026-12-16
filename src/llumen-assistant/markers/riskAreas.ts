/**
 * The predicted-risk areas of Olaya, Riyadh: a 145 m grid over the five patrol zones, each cell holding the
 * risk the model predicts for it. Every value is an illustrative example.
 */
import type { LngLat } from '../realEstate/estateGeo'

export type RiskBand = 'low' | 'elevated' | 'high' | 'critical'

/** The bands, lowest first: where each starts (risk %), and its colour on the map and in Map Data. */
export const RISK_BANDS: readonly { id: RiskBand; label: string; from: number; color: string }[] = [
  { id: 'low', label: 'Low', from: 0, color: '#5b8def' },
  { id: 'elevated', label: 'Elevated', from: 25, color: '#a67bff' },
  { id: 'high', label: 'High', from: 45, color: '#ffa03f' },
  { id: 'critical', label: 'Critical', from: 70, color: '#ff3358' },
]

export type RiskMarker = {
  id: string
  at: LngLat
  /** Predicted risk, %. */
  value: number
  /** Index into `RISK_BANDS`. */
  band: 0 | 1 | 2 | 3
}

/** Cell (column 9, row 0) and the size of a cell, in degrees. */
const ORIGIN: LngLat = [46.678722, 24.700875]
const STEP: LngLat = [0.00143344, 0.00130952]
const FIRST_COLUMN = -9
const TOP_ROW = 16

/** One character per cell, north up: low, elevated (P), high (O), critical (R), or outside every zone. */
const CELLS = [
  '...bbbbb..........',
  '..bbPPPbbb........',
  '..bPPOPPPb........',
  '.bPPOOOPPbb.......',
  '.bPORRROPPb.......',
  '.bPORRROOPb.......',
  '.bPORRRROPb.......',
  '.bbPOOROPPb..bbb..',
  '...bPPPPb...bbbb..',
  '....bbbbb...bbbb..',
  '...........bbbbbb.',
  '.........bbbbbb...',
  '........bbbbb.....',
  '........bbPbb.....',
  '.......bbbbbb.....',
  '.......bbbbbbbb...',
  '.......bPbbbbPPbb.',
  '.......bbbbbPOOPb.',
  '..........bPOOOPb.',
  '.bbbb.....bbPOOPb.',
  'bbbbb.....bPPPPbb.',
  'bbPPbb...bPPOPPb..',
  '.bPPbb...bPOOOPb..',
  '..bbb....bPOOOPb..',
  '...b.....bbPOOPbb.',
  '..........bbPPPb..',
  '...........bbbbb..',
]

const BAND_OF: Record<string, RiskMarker['band']> = { b: 0, P: 1, O: 2, R: 3 }

/** Each cell's value sits inside its band, higher the riskier its neighbours are. */
const AREAS: (RiskMarker & { column: number; row: number })[] = CELLS.flatMap((line, rowIndex) =>
  [...line].flatMap((cell, columnIndex) => {
    const band = BAND_OF[cell]
    if (band === undefined) return []
    let around = 0
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (dx || dy) around += BAND_OF[CELLS[rowIndex + dy]?.[columnIndex + dx] ?? ''] ?? 0
      }
    }
    const from = RISK_BANDS[band].from
    const to = RISK_BANDS[band + 1]?.from ?? 100
    const share = Math.min(1, Math.max(0, 0.5 + (around / 8 - band) * 0.8))
    const column = columnIndex + FIRST_COLUMN
    const row = TOP_ROW - rowIndex
    return [
      {
        id: `${column}:${row}`,
        at: [ORIGIN[0] + column * STEP[0], ORIGIN[1] + row * STEP[1]] as LngLat,
        value: Math.round(from + 3 + (to - from - 5) * share),
        band,
        column,
        row,
      },
    ]
  }),
)

/** Cells between two markers, so each one stands clear of the next. */
const SPACING = 2.2
/** More than this and the map reads as a pattern rather than as places. */
const MOST = 35

/** The areas the map marks: the riskiest first, then the next that stands clear of those already marked. */
export const RISK_MARKERS: RiskMarker[] = [...AREAS]
  .sort((a, b) => b.value - a.value)
  .reduce<typeof AREAS>(
    (kept, area) =>
      kept.every(({ column, row }) => Math.hypot(column - area.column, row - area.row) >= SPACING) ? [...kept, area] : kept,
    [],
  )
  .slice(0, MOST)
  .map(({ id, at, value, band }) => ({ id, at, value, band }))

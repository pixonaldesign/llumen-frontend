/**
 * The story's Sidebar layout, shared with the landing: its map ends the way into the story on the
 * story map's own padding, so the story map fades in over the very same view.
 */
import type { PaddingOptions } from 'mapbox-gl'

export const SIDEBAR_COLUMN_OPTIONS = [2, 3, 4] as const
export type SidebarColumns = (typeof SIDEBAR_COLUMN_OPTIONS)[number]
export const DEFAULT_SIDEBAR_COLUMNS: SidebarColumns = 3
export const GRID_CELL_GAP = 12
export const GRID_INSET_X = 20
export const SIDEBAR_CELL = 184
/** The camera keeps clear of the header above and Map Data on the right. */
export const MAP_TOP = 150
export const MAP_RIGHT = 340
const MAP_BOTTOM = 40

export const sidebarWidth = (columns: number) => GRID_INSET_X + columns * SIDEBAR_CELL + (columns - 1) * GRID_CELL_GAP

export const sidebarMapPadding = (columns: number = DEFAULT_SIDEBAR_COLUMNS): PaddingOptions => ({
  top: MAP_TOP,
  left: sidebarWidth(columns) + GRID_INSET_X,
  right: MAP_RIGHT,
  bottom: MAP_BOTTOM,
})

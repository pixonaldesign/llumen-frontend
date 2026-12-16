import { useState } from 'react'

export type Order = { key: string; desc: boolean }

export type ListFilter<T> = { label: string; of: (row: T) => string | readonly string[] }

export const SORTS = ['Default', 'Last updated', 'Name (A-Z)', 'Name (Z-A)'] as const
type Sort = (typeof SORTS)[number]

export const PAGE_SIZES = ['25', '50', '100'] as const

const asArray = (value: string | readonly string[]) => (typeof value === 'string' ? [value] : value)

const compare = (a: string | number, b: string | number) =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true })

/**
 * Search, filters, sorting and paging over a list in memory. Any change that alters what matches goes back to the
 * first page. A column header's order and the sort menu replace each other.
 */
export function useList<T>(
  items: readonly T[],
  {
    text,
    name,
    updated,
    filters = [],
    orders = {},
  }: {
    text: (row: T) => string
    name?: (row: T) => string
    /** When each row last changed, as milliseconds. */
    updated?: (row: T) => number
    filters?: readonly ListFilter<T>[]
    orders?: Readonly<Record<string, ((row: T) => string | number) | undefined>>
  },
) {
  const [query, setQueryState] = useState('')
  const [picked, setPicked] = useState<Readonly<Record<string, readonly string[]>>>({})
  const [sort, setSortState] = useState<Sort>('Default')
  const [order, setOrderState] = useState<Order | null>(null)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSizeState] = useState<(typeof PAGE_SIZES)[number]>('25')

  const needle = query.trim().toLowerCase()
  const rows = items.filter(
    (row) =>
      (!needle || text(row).toLowerCase().includes(needle)) &&
      filters.every(({ label, of }) => !picked[label]?.length || asArray(of(row)).some((value) => picked[label].includes(value))),
  )
  const by = order ? orders[order.key] : undefined
  if (by) rows.sort((a, b) => compare(by(a), by(b)) * (order?.desc ? -1 : 1))
  else if (sort === 'Last updated' && updated) rows.sort((a, b) => updated(b) - updated(a))
  else if (sort !== 'Default' && name) rows.sort((a, b) => compare(name(a), name(b)) * (sort === 'Name (Z-A)' ? -1 : 1))

  const size = Number(pageSize)
  const pages = Math.max(1, Math.ceil(rows.length / size))
  const at = Math.min(page, pages - 1)
  const restart =
    <A,>(set: (value: A) => void) =>
    (value: A) => {
      set(value)
      setPage(0)
    }

  return {
    query,
    setQuery: restart(setQueryState),
    filters: filters.map(({ label, of }) => ({
      label,
      options: [...new Set(items.flatMap((row) => asArray(of(row))))].sort(compare),
      value: picked[label] ?? [],
      onChange: restart((value: readonly string[]) => setPicked((prev) => ({ ...prev, [label]: value }))),
    })),
    narrowed: Boolean(needle) || Object.values(picked).some((value) => value.length),
    filtered: Object.values(picked).some((value) => value.length),
    clearFilters: () => {
      setPicked({})
      setPage(0)
    },
    clear: () => {
      setQueryState('')
      setPicked({})
      setPage(0)
    },
    sort,
    sorts: SORTS.filter((option) => option !== 'Last updated' || updated),
    setSort: (next: Sort) => {
      setSortState(next)
      setOrderState(null)
    },
    order,
    /** Ascending, then descending, then back to the list's own order. */
    toggleOrder: (key: string) => {
      setSortState('Default')
      setOrderState(order?.key !== key ? { key, desc: false } : order.desc ? null : { key, desc: true })
    },
    total: rows.length,
    rows: rows.slice(at * size, (at + 1) * size),
    matches: rows,
    page: at,
    pages,
    setPage,
    pageSize,
    setPageSize: restart(setPageSizeState),
  }
}

export type ListState<T> = ReturnType<typeof useList<T>>

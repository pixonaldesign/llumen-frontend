import type { ReactNode } from 'react'
import { CaretDoubleLeft, CaretDoubleRight, CaretDown, CaretLeft, CaretRight, CaretUp, FunnelSimple } from '@phosphor-icons/react'
import { Button, Checkbox, IconButton, MultiSelect, Select } from './controls'
import { RowMenu, type RowAction } from './RowMenu'
import { PAGE_SIZES, type ListState } from './useList'
import styles from './table.module.css'

export type Column<T> = {
  header: string
  /** A CSS width. Columns without one share what is left. */
  width?: string
  cell: (row: T) => ReactNode
  /** What the column sorts by from its header; leave out where order means nothing. */
  order?: (row: T) => string | number
}

type Selection = { keys: ReadonlySet<string>; onChange: (keys: ReadonlySet<string>) => void }

export function DataTable<T>({
  label,
  columns,
  list,
  rows,
  rowKey,
  rowName,
  actions,
  inlineActions = 0,
  onOpen,
  selection,
  minWidth = 860,
  framed,
  empty,
}: {
  label: string
  columns: readonly Column<T>[]
  /** Adds sorting from headers and paging. Pass `rows` instead for a short fixed list. */
  list?: ListState<T>
  rows?: readonly T[]
  rowKey: (row: T) => string
  rowName: (row: T) => string
  actions?: (row: T) => readonly RowAction[]
  /** Draws each row's actions as this many buttons instead of a menu. */
  inlineActions?: number
  onOpen?: (row: T) => void
  selection?: Selection
  minWidth?: number
  framed?: boolean
  /** Shown when there is nothing at all, as opposed to nothing matching. */
  empty?: ReactNode
}) {
  const shown = list ? list.rows : (rows ?? [])
  if (shown.length === 0) {
    return list?.narrowed ? (
      <div className={styles.none}>
        Nothing matches your search and filters.
        <br />
        <Button size="sm" onClick={list.clear}>
          Clear all
        </Button>
      </div>
    ) : (
      (empty ?? <div className={styles.none}>Nothing here yet.</div>)
    )
  }
  const keys = shown.map(rowKey)
  const ticked = selection ? keys.filter((key) => selection.keys.has(key)).length : 0
  const set = (changed: readonly string[], on: boolean) => {
    if (!selection) return
    const next = new Set(selection.keys)
    for (const key of changed) {
      if (on) next.add(key)
      else next.delete(key)
    }
    selection.onChange(next)
  }
  return (
    <>
      <table className={styles.table} aria-label={label} style={{ minWidth }} data-framed={framed || undefined}>
        <colgroup>
          {selection ? <col style={{ width: 52 }} /> : null}
          {columns.map((column) => (
            <col key={column.header} style={{ width: column.width }} />
          ))}
          {actions ? <col style={{ width: inlineActions ? inlineActions * 36 + 20 : 64 }} /> : null}
        </colgroup>
        <thead>
          <tr>
            {selection ? (
              <th scope="col">
                <Checkbox label="Select all" checked={ticked === keys.length} mixed={ticked > 0 && ticked < keys.length} onChange={(on) => set(keys, on)} />
              </th>
            ) : null}
            {columns.map((column) => {
              const order = list?.order?.key === column.header ? list.order : null
              const sort = order ? (order.desc ? 'descending' : 'ascending') : undefined
              return (
                <th key={column.header} scope="col" aria-sort={sort}>
                  {list && column.order ? (
                    <button type="button" className={styles.sort} data-sorted={sort} onClick={() => list.toggleOrder(column.header)}>
                      {column.header}
                      {order?.desc ? <CaretDown size={12} aria-hidden /> : <CaretUp size={12} aria-hidden />}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              )
            })}
            {actions ? (
              <th scope="col" aria-label="Actions" />
            ) : null}
          </tr>
        </thead>
        <tbody>
          {shown.map((row, index) => (
            <tr key={keys[index]} data-selected={selection?.keys.has(keys[index]) || undefined} data-clickable={onOpen ? true : undefined} onClick={onOpen ? () => onOpen(row) : undefined}>
              {selection ? (
                <td>
                  <Checkbox label={`Select ${rowName(row)}`} checked={selection.keys.has(keys[index])} onChange={(on) => set([keys[index]], on)} />
                </td>
              ) : null}
              {columns.map((column) => (
                <td key={column.header}>{column.cell(row)}</td>
              ))}
              {actions ? (
                inlineActions ? (
                  <td>
                    <div className={styles.inlineActions}>
                      {actions(row).map((action) => (
                        <IconButton key={action.label} label={`${action.label} ${rowName(row)}`} title={action.label} disabled={action.disabled} onClick={action.run}>
                          {action.icon}
                        </IconButton>
                      ))}
                    </div>
                  </td>
                ) : (
                  <td className={styles.menuCell}>{actions(row).length ? <RowMenu label={rowName(row)} actions={actions(row)} /> : null}</td>
                )
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
      {list && list.total > Number(PAGE_SIZES[0]) ? <Pager list={list} /> : null}
    </>
  )
}

/** The first and last pages, and those around the current one. */
function pageNumbers(at: number, pages: number) {
  const near = [...Array(pages).keys()].filter((page) => page === 0 || page === pages - 1 || Math.abs(page - at) <= 1)
  return near.flatMap((page, index) => (index > 0 && page - near[index - 1] > 1 ? [null, page] : [page]))
}

function Pager<T>({ list }: { list: ListState<T> }) {
  const size = Number(list.pageSize)
  const first = list.page * size
  const step = (label: string, to: number, icon: ReactNode) => (
    <IconButton label={label} disabled={to < 0 || to >= list.pages || to === list.page} onClick={() => list.setPage(to)}>
      {icon}
    </IconButton>
  )
  return (
    <nav className={styles.pager} aria-label="Pages">
      <span className={styles.pageSize}>
        Items per page
        <Select inline label="Items per page" options={PAGE_SIZES} value={list.pageSize} onChange={list.setPageSize} />
      </span>
      <span>
        {first + 1}–{Math.min(first + size, list.total)} of {list.total}
      </span>
      <span className={styles.pages}>
        {step('First page', 0, <CaretDoubleLeft size={16} aria-hidden />)}
        {step('Previous page', list.page - 1, <CaretLeft size={16} aria-hidden />)}
        {pageNumbers(list.page, list.pages).map((page, index) =>
          page === null ? (
            <span key={`gap-${index}`}>…</span>
          ) : (
            <button
              key={page}
              type="button"
              className={styles.pageNumber}
              aria-label={`Page ${page + 1}`}
              aria-current={page === list.page ? 'page' : undefined}
              onClick={() => list.setPage(page)}
            >
              {page + 1}
            </button>
          ),
        )}
        {step('Next page', list.page + 1, <CaretRight size={16} aria-hidden />)}
        {step('Last page', list.pages - 1, <CaretDoubleRight size={16} aria-hidden />)}
      </span>
    </nav>
  )
}

export function ListFilters<T>({ list }: { list: ListState<T> }) {
  return (
    <>
      {list.filters.map((filter) => (
        <MultiSelect key={filter.label} inline {...filter} />
      ))}
      {list.filtered ? (
        <Button variant="flat" onClick={list.clearFilters}>
          Clear filters
        </Button>
      ) : null}
    </>
  )
}

export function SortSelect<T>({ list }: { list: ListState<T> }) {
  return (
    <Select
      inline
      align="end"
      label="Sort"
      icon={<FunnelSimple size={20} aria-hidden />}
      options={list.sorts}
      value={list.sort}
      onChange={list.setSort}
    />
  )
}

/** A row's main cell: its name, with a line about it beneath. */
export function NameCell({ name, detail, lead, onOpen }: { name: ReactNode; detail?: ReactNode; lead?: ReactNode; onOpen?: () => void }) {
  return (
    <div className={styles.name}>
      {lead}
      <div className={styles.nameText}>
        <span>
          {onOpen ? (
            <button
              type="button"
              className={styles.open}
              onClick={(event) => {
                event.stopPropagation()
                onOpen()
              }}
            >
              {name}
            </button>
          ) : (
            name
          )}
        </span>
        {detail ? <small>{detail}</small> : null}
      </div>
    </div>
  )
}

export function Mono({ children }: { children: ReactNode }) {
  return <span className={styles.mono}>{children}</span>
}

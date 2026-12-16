const DAY = 86_400_000

const DAY_LABEL = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const MONTH_LABEL = new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' })

/**
 * Groups rows by when they happened, oldest first, with empty groups kept: a day each up to a month, a week each up
 * to a quarter, a calendar month each beyond. Rows carry midnight UTC of their day.
 */
export function bucketDays<T extends { at: number }>(rows: readonly T[], days: number, now: number) {
  const today = Math.floor(now / DAY) * DAY
  if (days > 90) {
    const end = new Date(today)
    const start = new Date(today - (days - 1) * DAY)
    const months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth() + 1
    return Array.from({ length: months }, (_, index) => {
      const from = Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + index, 1)
      const to = Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + index + 1, 1)
      return { label: MONTH_LABEL.format(from), rows: rows.filter((row) => row.at >= from && row.at < to) }
    })
  }
  const size = days > 31 ? 7 : 1
  const count = Math.ceil(days / size)
  return Array.from({ length: count }, (_, index) => {
    const to = today + DAY - (count - 1 - index) * size * DAY
    const from = to - size * DAY
    return { label: DAY_LABEL.format(from), rows: rows.filter((row) => row.at >= from && row.at < to) }
  })
}

/** Totals of several measures for each name. */
export function sumBy<T, K extends string>(rows: readonly T[], name: (row: T) => string, measures: Record<K, (row: T) => number>) {
  const totals = new Map<string, { name: string } & Record<K, number>>()
  const keys = Object.keys(measures) as K[]
  for (const row of rows) {
    const key = name(row)
    let total = totals.get(key)
    if (!total) {
      total = { name: key, ...Object.fromEntries(keys.map((measure) => [measure, 0])) } as { name: string } & Record<K, number>
      totals.set(key, total)
    }
    for (const measure of keys) (total as Record<K, number>)[measure] += measures[measure](row)
  }
  return [...totals.values()]
}

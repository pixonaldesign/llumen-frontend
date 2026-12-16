/* Days as YYYY-MM-DD in UTC, the way the logs are filtered. Two of them compare as text. */

/** Whole days, both ends included. An empty end is open. */
export type DateRange = { from: string; to: string }

export const ANY_DAY: DateRange = { from: '', to: '' }

const at = (day: string) => new Date(`${day}T00:00:00Z`)

/** A date input's value for a moment, in UTC. */
export const isoDay = (moment: number) => new Date(moment).toISOString().slice(0, 10)

export const inRange = (moment: number, { from, to }: DateRange) => (!from || isoDay(moment) >= from) && (!to || isoDay(moment) <= to)

export function addDays(day: string, days: number) {
  const date = at(day)
  date.setUTCDate(date.getUTCDate() + days)
  return isoDay(date.getTime())
}

/** The same day some months away, or that month's last day when it is shorter. */
export function addMonths(day: string, months: number) {
  const date = at(day)
  const wanted = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + months)
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
  date.setUTCDate(Math.min(wanted, last))
  return isoDay(date.getTime())
}

export const monthStart = (day: string) => `${day.slice(0, 7)}-01`
const monthEnd = (day: string) => addDays(addMonths(monthStart(day), 1), -1)
/** Weeks start on Monday, as in the design. */
export const weekStart = (day: string) => addDays(day, -((at(day).getUTCDay() + 6) % 7))

/** The six weeks a month is drawn in, with the days of its neighbours that fill them. */
export function monthWeeks(month: string): string[][] {
  const first = weekStart(monthStart(month))
  return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (__, day) => addDays(first, week * 7 + day)))
}

/** The ready-made ranges. Those that include today end today: nothing is logged ahead of time. */
export function presets(today: string): readonly (readonly [label: string, range: DateRange])[] {
  const week = weekStart(today)
  const month = monthStart(today)
  const year = Number(today.slice(0, 4))
  const lastMonth = addMonths(month, -1)
  return [
    ['Today', { from: today, to: today }],
    ['Yesterday', { from: addDays(today, -1), to: addDays(today, -1) }],
    ['This week', { from: week, to: today }],
    ['Last week', { from: addDays(week, -7), to: addDays(week, -1) }],
    ['This month', { from: month, to: today }],
    ['Last month', { from: lastMonth, to: monthEnd(lastMonth) }],
    ['This year', { from: `${year}-01-01`, to: today }],
    ['Last year', { from: `${year - 1}-01-01`, to: `${year - 1}-12-31` }],
  ]
}

/** The range after a day is pressed: the first press starts one, the second ends it, whichever way round. */
export function pressDay(range: DateRange, day: string): DateRange {
  if (!range.from || range.to) return { from: day, to: '' }
  return day < range.from ? { from: day, to: range.from } : { from: range.from, to: day }
}

const DAY = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const FULL_DAY = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const MONTH = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export const formatDay = (day: string) => DAY.format(at(day))
export const formatFullDay = (day: string) => FULL_DAY.format(at(day))
export const formatMonth = (day: string) => MONTH.format(at(day))

export function formatRange({ from, to }: DateRange) {
  if (!from && !to) return 'Any date'
  if (!to) return `From ${formatDay(from)}`
  if (!from) return `Until ${formatDay(to)}`
  return from === to ? formatDay(from) : `${formatDay(from)} – ${formatDay(to)}`
}

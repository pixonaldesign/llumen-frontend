import { HIJRI_MONTHS, MONTHS, WEEKDAYS, WEEKS, type SeasonalEvent } from './catalog'
import { isoDay } from './calendar'
import { DAY } from './time'

const HIJRI = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' })

function hijriDay(at: number) {
  const parts = Object.fromEntries(HIJRI.formatToParts(at).map((part) => [part.type, parseInt(part.value, 10)]))
  return { month: parts.month - 1, day: parts.day }
}

const range = (start: number, end: number) => (start === end ? isoDay(start) : `${isoDay(start)} to ${isoDay(end)}`)

/** The first day of the month that falls on the rule's weekday, moved on to its week; "Last" counts from the end. */
function relativeDay(year: number, { month, week, weekday }: SeasonalEvent) {
  if (week === WEEKS.length - 1) {
    const last = new Date(Date.UTC(year, month + 1, 0))
    return last.getTime() - ((last.getUTCDay() - weekday + 7) % 7) * DAY
  }
  const first = new Date(Date.UTC(year, month, 1))
  return first.getTime() + (((weekday - first.getUTCDay() + 7) % 7) + week * 7) * DAY
}

/** The event's next dates from `from` on, as "2027-03-01" or "2027-03-01 to 2027-03-03". */
export function computedRanges(event: SeasonalEvent, count: number, from = Date.now()): string[] {
  const today = Date.parse(isoDay(from))
  if (event.type === 'Custom') {
    return event.instances
      .filter((item) => item.start && item.end >= item.start && Date.parse(item.end) >= today)
      .map((item) => ({ start: Date.parse(item.start), end: Date.parse(item.end) }))
      .sort((a, b) => a.start - b.start)
      .slice(0, count)
      .map(({ start, end }) => range(start, end))
  }
  const found: string[] = []
  if (event.type === 'Hijri') {
    // Day by day, since the length of a Hijri month isn't known in advance. Starts early enough to catch one under way.
    for (let at = today - 31 * DAY; found.length < count && at < today + (count + 1) * 356 * DAY; at += DAY) {
      const { month, day } = hijriDay(at)
      if (month !== event.month || day !== event.day) continue
      const wanted = at + (event.endDay - event.day) * DAY
      // Day 30 doesn't exist in a 29-day month; the range stops at the month's end.
      const end = hijriDay(wanted).month === event.month ? wanted : wanted - DAY
      if (end >= today) found.push(range(at, end))
    }
    return found
  }
  const year = new Date(today).getUTCFullYear()
  for (let next = year - 1; found.length < count && next < year + count + 8; next += 1) {
    const start = event.type === 'Relative' ? relativeDay(next, event) : Date.UTC(next, event.month, event.day)
    // February 29 in a year without one.
    if (event.type === 'Gregorian' && new Date(start).getUTCMonth() !== event.month) continue
    const end = start + (event.days - 1) * DAY
    if (end >= today) found.push(range(start, end))
  }
  return found
}

/** The rule in words, as under an event's name. */
export function eventRule(event: SeasonalEvent): string {
  const lasting = event.days > 1 ? `, ${event.days} days` : ''
  switch (event.type) {
    case 'Gregorian':
      return `${MONTHS[event.month]} ${event.day}${lasting}`
    case 'Hijri':
      return `${HIJRI_MONTHS[event.month]} ${event.day}${event.endDay > event.day ? `–${event.endDay}` : ''}`
    case 'Relative':
      return `${WEEKS[event.week]} ${WEEKDAYS[event.weekday]} of ${MONTHS[event.month]}${lasting}`
    case 'Custom':
      return event.instances.length === 1 ? '1 set of dates' : `${event.instances.length} sets of dates`
  }
}

import { describe, expect, it } from 'vitest'
import { EVENTS, type SeasonalEvent } from '../src/platform-settings/data/catalog'
import { addMonths, inRange, monthWeeks, presets, pressDay } from '../src/platform-settings/data/calendar'
import { isCron } from '../src/platform-settings/data/cron'
import { computedRanges } from '../src/platform-settings/data/eventDates'
import { USERS } from '../src/platform-settings/data/people'
import { COUNTRY_DOTS, WORLD_MAP } from '../src/platform-settings/data/worldMap'
import { bucketDays, sumBy } from '../src/platform-settings/pages/usage'
import { parseSettingsPage, SETTINGS_GROUPS } from '../src/platform-settings/settingsPages'
import { spreadLabels, ticksTo } from '../src/platform-settings/ui/chartScale'
import { toCsv } from '../src/platform-settings/ui/download'

const DAY = 86_400_000
const at = (day: string) => Date.parse(`${day}T12:00:00Z`)
const event = (change: Partial<SeasonalEvent>): SeasonalEvent => ({ ...EVENTS[0], ...change })

describe('settings pages', () => {
  it('reads a page from the URL only when it exists', () => {
    expect(parseSettingsPage('audit-logs')).toBe('audit-logs')
    expect(parseSettingsPage('nope')).toBeNull()
    expect(parseSettingsPage(null)).toBeNull()
  })

  it('gives every page its own id', () => {
    const ids = SETTINGS_GROUPS.flatMap((group) => group.pages.map((page) => page.id))
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('demo data', () => {
  // The site is public: nobody real belongs in it.
  it('only uses addresses reserved for examples', () => {
    expect(USERS.filter((user) => !user.email.endsWith('@example.com'))).toEqual([])
  })
})

describe('event dates', () => {
  it('repeats a Gregorian date each year, and keeps one under way', () => {
    const newYear = event({ type: 'Gregorian', month: 0, day: 1, days: 3 })
    expect(computedRanges(newYear, 2, at('2027-01-02'))).toEqual(['2027-01-01 to 2027-01-03', '2028-01-01 to 2028-01-03'])
  })

  it('skips years without a February 29', () => {
    expect(computedRanges(event({ type: 'Gregorian', month: 1, day: 29, days: 1 }), 2, at('2026-12-16'))).toEqual(['2028-02-29', '2032-02-29'])
  })

  it('finds the last weekday of a month', () => {
    expect(computedRanges(event({ type: 'Relative', month: 10, week: 4, weekday: 5, days: 1 }), 1, at('2026-11-01'))).toEqual(['2026-11-27'])
  })

  it('places Hijri dates with the Umm al-Qura calendar', () => {
    expect(computedRanges(event({ type: 'Hijri', month: 8, day: 1, endDay: 29 }), 1, at('2026-12-16'))).toEqual(['2027-02-08 to 2027-03-08'])
  })

  it('leaves out custom dates that are over or back to front', () => {
    const instances = [
      { start: '2027-05-04', end: '2027-05-01' },
      { start: '2027-03-01', end: '2027-03-02' },
      { start: '2020-01-01', end: '2020-01-02' },
    ]
    expect(computedRanges(event({ type: 'Custom', instances: instances as SeasonalEvent['instances'] }), 5, at('2026-12-16'))).toEqual(['2027-03-01 to 2027-03-02'])
  })
})

describe('cron expressions', () => {
  it.each(['0 2 * * *', '*/15 * * * *', '0 9-17 * * 1-5', '0,30 4 1 1,7 0'])('accepts %s', (text) => expect(isCron(text)).toBe(true))
  it.each(['', '0 2 * *', '60 2 * * *', '0 2 0 * *', '*/0 * * * *', '5-1 * * * *', 'daily'])('rejects "%s"', (text) => expect(isCron(text)).toBe(false))
})

describe('usage figures', () => {
  const now = at('2026-12-16')
  const rows = Array.from({ length: 365 }, (_, back) => ({ at: Math.floor(now / DAY) * DAY - back * DAY, tokens: 1 }))
  const sizes = (days: number) => bucketDays(rows, days, now).map((bucket) => bucket.rows.length)

  it('groups by day, week and month as the period grows', () => {
    expect(sizes(7)).toEqual(Array(7).fill(1))
    expect(sizes(90)).toEqual(Array(13).fill(7))
    expect(bucketDays(rows, 365, now).at(-1)).toMatchObject({ label: 'Dec 26' })
  })

  it('counts every row once', () => {
    expect(sizes(30).reduce((sum, size) => sum + size, 0)).toBe(30)
  })

  it('totals measures by name', () => {
    const calls = [
      { model: 'A', n: 2 },
      { model: 'B', n: 1 },
      { model: 'A', n: 3 },
    ]
    expect(sumBy(calls, (row) => row.model, { n: (row) => row.n })).toEqual([
      { name: 'A', n: 5 },
      { name: 'B', n: 1 },
    ])
  })
})

describe('chart scale', () => {
  it.each([
    [0, [0, 1]],
    [100, [0, 20, 40, 60, 80, 100]],
    [1_120_000, [0, 500_000, 1_000_000, 1_500_000]],
    [0.3, [0, 0.1, 0.2, 0.3]],
  ])('steps in round numbers up to %s', (most, ticks) => expect(ticksTo(most)).toEqual(ticks))

  it('labels the first and last place', () => {
    expect(spreadLabels(4, 6)).toEqual([0, 1, 2, 3])
    expect(spreadLabels(30, 6)).toEqual([0, 6, 12, 17, 23, 29])
  })
})

describe('CSV export', () => {
  it('quotes values and stops spreadsheets running them', () => {
    expect(toCsv(['Name', 'Note'], [['Ann "A" Lee', '=1+1']])).toBe('"Name","Note"\r\n"Ann ""A"" Lee","\'=1+1"')
  })
})

describe('date filter', () => {
  // A Wednesday, in a leap year's March.
  const today = '2028-03-01'
  const preset = (name: string) => presets(today).find(([label]) => label === name)?.[1]

  it('works out the ready-made ranges across month, year and leap day', () => {
    expect(preset('Yesterday')).toEqual({ from: '2028-02-29', to: '2028-02-29' })
    expect(preset('This week')).toEqual({ from: '2028-02-28', to: today })
    expect(preset('Last week')).toEqual({ from: '2028-02-21', to: '2028-02-27' })
    expect(preset('Last month')).toEqual({ from: '2028-02-01', to: '2028-02-29' })
    expect(preset('Last year')).toEqual({ from: '2027-01-01', to: '2027-12-31' })
  })

  it('keeps to the end of a shorter month', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28')
    expect(addMonths('2026-01-15', -1)).toBe('2025-12-15')
  })

  it('draws every month as six weeks from Monday', () => {
    const weeks = monthWeeks('2026-02-01')
    expect(weeks).toHaveLength(6)
    expect(weeks[0][0]).toBe('2026-01-26')
    expect(weeks.flat()).toContain('2026-02-28')
  })

  it('takes two presses in either order, then starts again', () => {
    const first = pressDay({ from: '', to: '' }, '2026-05-10')
    expect(pressDay(first, '2026-05-04')).toEqual({ from: '2026-05-04', to: '2026-05-10' })
    expect(pressDay({ from: '2026-05-04', to: '2026-05-10' }, '2026-06-01')).toEqual({ from: '2026-06-01', to: '' })
  })

  it('includes both end days and treats an empty end as open', () => {
    const range = { from: '2026-05-04', to: '2026-05-10' }
    expect(inRange(Date.parse('2026-05-10T23:59:59Z'), range)).toBe(true)
    expect(inRange(Date.parse('2026-05-11T00:00:00Z'), range)).toBe(false)
    expect(inRange(0, { from: '', to: '2026-05-10' })).toBe(true)
  })
})

describe('world map', () => {
  it('marks only dots that are on the map', () => {
    for (const [column, row] of Object.values(COUNTRY_DOTS).flat()) expect(WORLD_MAP[row][column]).toBe('#')
  })
})

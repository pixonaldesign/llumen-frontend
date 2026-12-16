const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR

/** The moment the settings opened. Demo dates count back from it, so the logs always look recent. */
export const NOW = Date.now()

const DATE = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const DATE_TIME = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})
const TIME = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

export const formatDate = (at: number) => DATE.format(at)
export const formatDateTime = (at: number) => DATE_TIME.format(at)
export const formatTime = (at: number) => TIME.format(at)

/** A date input's value for a moment, in UTC. */
export const isoDay = (at: number) => new Date(at).toISOString().slice(0, 10)

export function formatAgo(at: number | null) {
  if (at === null) return 'Never'
  const minutes = Math.round((Date.now() - at) / MINUTE)
  if (minutes < 1) return 'Just now'
  for (const [unit, size] of [['month', 43_200], ['week', 10_080], ['day', 1440], ['hour', 60], ['minute', 1]] as const) {
    if (minutes >= size) {
      const count = Math.floor(minutes / size)
      return `${count} ${unit}${count === 1 ? '' : 's'} ago`
    }
  }
  return 'Just now'
}

/** A repeatable stream of numbers from 0 to 1, so generated demo rows are the same on every visit. */
export function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

export const pick = <T>(random: () => number, items: readonly T[]): T => items[Math.floor(random() * items.length)]

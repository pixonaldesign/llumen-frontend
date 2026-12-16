const FIELDS: readonly [min: number, max: number][] = [
  [0, 59],
  [0, 23],
  [1, 31],
  [1, 12],
  [0, 7],
]

/** A five-field cron expression of numbers, ranges, lists and steps, with every number in its field's range. */
export function isCron(text: string) {
  const fields = text.trim().split(/\s+/)
  return (
    fields.length === FIELDS.length &&
    fields.every((field, index) => {
      const [min, max] = FIELDS[index]
      return field.split(',').every((part) => {
        const match = /^(?:\*|(\d+)(?:-(\d+))?)(?:\/(\d+))?$/.exec(part)
        if (!match) return false
        const [from, to, step] = match.slice(1).map((value) => (value === undefined ? null : Number(value)))
        return [from, to].every((value) => value === null || (value >= min && value <= max)) && (to === null || from === null || from <= to) && step !== 0
      })
    })
  )
}

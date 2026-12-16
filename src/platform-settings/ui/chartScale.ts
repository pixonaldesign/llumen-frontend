/** Round gridline values from zero to at least `most`: at most five steps of 1, 2 or 5 times a power of ten. */
export function ticksTo(most: number) {
  if (most <= 0) return [0, 1]
  const power = 10 ** Math.floor(Math.log10(most))
  const step = [0.2, 0.5, 1, 2, 5].map((size) => size * power).find((size) => most / size <= 5) ?? power * 10
  const steps = Math.ceil(most / step - 1e-9)
  return Array.from({ length: steps + 1 }, (_, index) => Number((index * step).toPrecision(12)))
}

/** Indexes of about `count` labels spread over `length` places, always with the first and last. */
export function spreadLabels(length: number, count: number) {
  if (length <= count) return Array.from({ length }, (_, index) => index)
  return Array.from({ length: count }, (_, index) => Math.round((index * (length - 1)) / (count - 1)))
}

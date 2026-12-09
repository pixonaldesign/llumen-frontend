

export type PercentileTable = {
  levels: number[];
  values: number[];
};

export type DustSignal = "pm10" | "pm25" | "coarse";

export function percentileValue(
  table: PercentileTable,
  percentile: number,
): number {
  const levels = table.levels;
  const values = table.values;
  if (!levels.length || levels.length !== values.length) return 0;
  const p = Math.min(100, Math.max(0, percentile));
  if (p <= levels[0]!) return values[0]!;
  const last = levels.length - 1;
  if (p >= levels[last]!) return values[last]!;
  for (let i = 1; i < levels.length; i += 1) {
    const hi = levels[i]!;
    if (p <= hi) {
      const lo = levels[i - 1]!;
      const span = hi - lo;
      const t = span === 0 ? 0 : (p - lo) / span;
      return values[i - 1]! + t * (values[i]! - values[i - 1]!);
    }
  }
  return values[last]!;
}

/**
 * A filled rectangle. 8 particles are 4×2, not a 3×3 with a hole.
 * A count that cannot tile (5, 7) steps up to the next square so no slot is empty.
 */
function latticeShape(count: number): { columns: number; rows: number } {
  const n = Math.max(1, Math.round(count));
  let columns = 1;
  let rows = n;
  let best = n;
  for (let candidate = 1; candidate <= n; candidate += 1) {
    if (n % candidate !== 0) continue;
    const nextRows = n / candidate;
    const score = Math.abs(candidate - nextRows);
    if (score < best) {
      best = score;
      columns = candidate;
      rows = nextRows;
    }
  }
  if (columns === 1 && n > 1) {
    const side = Math.ceil(Math.sqrt(n));
    return { columns: side, rows: side };
  }
  return { columns, rows };
}

export function latticeCount(count: number): number {
  const { columns, rows } = latticeShape(count);
  return columns * rows;
}

/** Unit position inside a cell. Every slot of the rectangle is occupied. */
export function latticeUnit(index: number, count: number): [number, number] {
  const { columns, rows } = latticeShape(count);
  const n = columns * rows;
  const i = ((Math.round(index) % n) + n) % n;
  const col = i % columns;
  const row = Math.floor(i / columns);
  return [(col + 0.5) / columns, (row + 0.5) / rows];
}

/** `#rgb`, `#rrggbb`, and `#rrggbbaa`. A missing alpha is opaque. */
export function hexToUnitRgba(
  hex: string,
): [number, number, number, number] {
  const body = hex.trim().replace("#", "");
  const full =
    body.length === 3 || body.length === 4
      ? body
          .split("")
          .map((char) => char + char)
          .join("")
      : body;
  if (full.length !== 6 && full.length !== 8) return [1, 1, 1, 1];
  const rgb = Number.parseInt(full.slice(0, 6), 16);
  const alpha =
    full.length === 8 ? Number.parseInt(full.slice(6, 8), 16) / 255 : 1;
  if (!Number.isFinite(rgb) || !Number.isFinite(alpha)) return [1, 1, 1, 1];
  return [
    ((rgb >> 16) & 255) / 255,
    ((rgb >> 8) & 255) / 255,
    (rgb & 255) / 255,
    Math.min(1, Math.max(0, alpha)),
  ];
}

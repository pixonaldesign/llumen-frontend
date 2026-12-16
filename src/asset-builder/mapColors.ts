/**
 * A map visual's colour settings, resolved to what its live layers draw. Colours keep their opacity
 * (`#rrggbbaa`), and categories follow the same label → colour rule as the Per Category swatches in
 * ColorPalette, so the map always shows what the panel shows.
 */

import { isPlaceholderStops } from "./colorPaletteModel";
import {
  BRAND,
  PALETTE,
  colorWithOpacityPercent,
  mixHex,
  opacityPercentFromColor,
  paletteColorAt,
  stripHexAlpha,
  type ColorModeConfig,
} from "./previewTheme";

export type MapColors =
  | { mode: "none"; color: string }
  | { mode: "value"; property: string; ramp: string[] }
  | { mode: "categorical"; property: string; byCategory: Record<string, string>; rest: string[] };

/** A stop at 100% keeps the opacity baked into its hex (Opacity palettes); any other value replaces it. */
export function stopColor(color: string, opacity: number): string {
  return opacity >= 99.5 ? color : colorWithOpacityPercent(color, opacity);
}

const GRADIENT_SAMPLES = 64;
const STEP_SAMPLES = 128;

/** Evenly spaced colours over the data range, honouring stop positions, opacity, steps and direction. */
export function valueRamp(palette: ColorModeConfig, range?: { min: number; max: number } | null): string[] {
  const steps = palette.style === "Steps";
  let stops = [...palette.stops].sort((a, b) => a.value - b.value);
  if (stops.length < 2 || isPlaceholderStops(stops)) {
    const last = Math.max(palette.colors.length - (steps ? 0 : 1), 1);
    stops = palette.colors.map((color, i) => ({ value: i / last, color, opacity: 100 }));
    range = { min: 0, max: 1 };
  }
  const min = range?.min ?? stops[0].value;
  const max = Math.max(range?.max ?? stops[stops.length - 1].value, min + 1e-9);
  const count = steps ? STEP_SAMPLES : GRADIENT_SAMPLES;
  const ramp = Array.from({ length: count }, (_, i) => {
    const value = min + ((steps ? i + 0.5 : i) / (steps ? count : count - 1)) * (max - min);
    let at = stops.length - 1;
    while (at > 0 && value < stops[at].value) at -= 1;
    const here = stopColor(stops[at].color, stops[at].opacity);
    const next = stops[at + 1];
    if (steps || !next || value <= stops[at].value) return here;
    const t = (value - stops[at].value) / (next.value - stops[at].value || 1);
    return mixHex(here, stopColor(next.color, next.opacity), t);
  });
  return !steps && palette.gradientReverse ? ramp.reverse() : ramp;
}

/** The Per Category colour of each label, as the palette panel lists them. */
export function paletteCategoryColors(palette: ColorModeConfig, labels: readonly string[]): Record<string, string> {
  return Object.fromEntries(
    labels.map((label, index) => {
      const stored = palette.categoryColors[label];
      const assigned = paletteColorAt(palette.colors, index);
      const opacity =
        palette.categoryOpacities[index] ?? (stored ? opacityPercentFromColor(stored) : assigned.opacity);
      return [label, colorWithOpacityPercent(stored ?? assigned.color, opacity)];
    }),
  );
}

/** A map's "Type" colours: its own categories then Other, each on its picked colour or the next default. */
export function typeColors(labels: readonly string[], picked: Record<string, string> = {}): Record<string, string> {
  const palette = PALETTE(BRAND);
  return Object.fromEntries(
    [...labels, "Other"].map((label, i) => [label, picked[label] ?? palette[i % palette.length]]),
  );
}

/** Colour of one feature, with its opacity split out for layers that take the two apart. */
export function featureColor(
  colors: MapColors,
  properties: Record<string, unknown>,
  range: { min: number; max: number } | null,
): { color: string; opacity: number } {
  let hex: string;
  if (colors.mode === "none") {
    hex = colors.color;
  } else if (colors.mode === "categorical") {
    const label = String(properties[colors.property] ?? "unknown");
    hex = colors.byCategory[label] ?? colors.byCategory.Other ?? colors.rest[0] ?? BRAND;
  } else {
    const value = Number(properties[colors.property]);
    const t =
      range && Number.isFinite(value) ? Math.max(0, Math.min(1, (value - range.min) / (range.max - range.min || 1))) : 0;
    hex = colors.ramp[Math.round(t * (colors.ramp.length - 1))] ?? BRAND;
  }
  return { color: stripHexAlpha(hex), opacity: opacityPercentFromColor(hex) / 100 };
}

export function numericRange(
  rows: readonly Record<string, unknown>[],
  property: string,
): { min: number; max: number } | null {
  let min = Infinity;
  let max = -Infinity;
  for (const row of rows) {
    const value = Number(row[property]);
    if (!Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  return min <= max ? { min, max } : null;
}

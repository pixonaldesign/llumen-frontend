/** Palette presets, stop maths and colour conversion for the colour palette control. */
import { MULTI_HUE_PALETTES } from "./heatmapPalettes";
import { DEFAULT_COLOR_MODE, hexToRgb, opacityPercentFromColor, paletteColorAt, rampColorsFor, rgbToHex, stripHexAlpha, type ColorStop, type PaletteStyle } from "./previewTheme";

export type PaletteType = "Sequential" | "Categorical" | "Diverging";

export type SequentialMode = "Shades" | "Opacity" | "Multi-hue";

export const SEQUENTIAL_MODES: SequentialMode[] = ["Shades", "Opacity", "Multi-hue"];
/** Map layers drop the Shades subtab; Shades stays a chart-only family. */
export const MAP_SEQUENTIAL_MODES: SequentialMode[] = ["Opacity", "Multi-hue"];

export interface Stop {
  id: number;
  value: number;
  color: string;
  opacity: number;
  opacityPinned?: boolean;
  /** The palette's own opacity for this stop; value-driven opacity falls back to it when switched off. */
  baseOpacity?: number;
  label?: string;
}

export interface PalettePreset {
  name: string;
  type: PaletteType;
  colors: string[];
  sequentialMode?: SequentialMode;
}

// Low values are the most transparent and high values fully opaque, the same direction as Opacity from value,
// so the low readings that cover most of a map let the basemap through.
const OPACITY_LEVELS = ["1a", "40", "66", "8c", "b3", "d9", "ff"];

const opacityPalette = (baseColor: string) =>
  OPACITY_LEVELS.map((alpha) => (alpha === "ff" ? baseColor : `${baseColor}${alpha}`));

const LLUX_CATEGORICAL = [
  "#6a9ef0",
  "#bdb6f4",
  "#26ada0",
  "#7ad488",
  "#fceed6",
  "#f38666",
  "#cac5f6",
  "#ed7986",
  "#534d8f",
  "#a8ded9",
];

export const PRESETS: PalettePreset[] = [
  // Shades run from a deep tone to a 300-level tint (OKLCH lightness ~0.36 → 0.82, up to 0.90 for Gold): wide enough
  // for rampColorsFor to blend distinct in-between steps, while the lightest color keeps its hue instead of
  // washing out to near-white.
  { name: "Blue", type: "Sequential", sequentialMode: "Shades", colors: DEFAULT_COLOR_MODE.colors },
  { name: "Purple", type: "Sequential", sequentialMode: "Shades", colors: ["#3c2686", "#5139a6", "#674cc7", "#7e5fea", "#987df1", "#b19af7", "#cbb7fd"] },
  { name: "Teal", type: "Sequential", sequentialMode: "Shades", colors: ["#004939", "#00634f", "#027e66", "#119b7e", "#37b59c", "#54d1bb", "#70eddb"] },
  { name: "Red", type: "Sequential", sequentialMode: "Shades", colors: ["#740e0f", "#941d1d", "#b62c2b", "#d93b3a", "#e76561", "#f48886", "#feaaa9"] },
  { name: "Gold", type: "Sequential", sequentialMode: "Shades", colors: ["#5c3600", "#7b4b00", "#9c6201", "#be7902", "#d59930", "#e9ba54", "#fddb77"] },
  // Every categorical palette, including its last-to-first wrap, is validated
  // at ΔE2000 >= 20.2 and WCAG contrast >= 1.51.
  { name: "Default", type: "Categorical", colors: LLUX_CATEGORICAL },
  { name: "Deep", type: "Categorical", colors: ["#557ec0", "#4a438b", "#329d93", "#24502a", "#90651d", "#f9c3b3", "#405f90", "#f19ba4", "#8b81ee", "#3ec4b8"] },
  { name: "Ember", type: "Categorical", colors: ["#823864", "#f06840", "#aa4073", "#f6bcc3", "#6f67be", "#604313", "#47a155", "#25766e", "#ecd09f", "#7b6fe8"] },
  { name: "Earth", type: "Categorical", colors: ["#cac5f6", "#47a155", "#38345f", "#90651d", "#572642", "#25766e", "#ed7986", "#a66e0d", "#a6c5f6", "#aa4073"] },
  { name: "Spectrum", type: "Categorical", colors: ["#47a155", "#f6bcc3", "#c08626", "#0f4540", "#7b6fe8", "#65d0c6", "#ae4b85", "#c3d8f9", "#dd73a6", "#533706"] },
  { name: "Red → White → Blue", type: "Diverging", colors: ["#9f1d1d", "#df3f3f", "#f7a0a0", "#f3f4f6", "#cce4fb", "#68b1ee", "#1565c0"] },
  { name: "Purple → White → Teal", type: "Diverging", colors: ["#6b21a8", "#9333c9", "#c084fc", "#f3e8ff", "#99f6e4", "#2dd4bf", "#0f766e"] },
  { name: "Purple → White → Green", type: "Diverging", colors: ["#8e00a8", "#bd00d3", "#ed75e7", "#f7f7f7", "#8bdc84", "#2dbb25", "#18851f"] },
  { name: "Blue → White → Lime", type: "Diverging", colors: ["#002cd4", "#245eeb", "#7b79f2", "#f7f7f7", "#e5e676", "#c9ca2d", "#9c9d1c"] },
];

export const OPACITY_PRESETS: PalettePreset[] = [
  { name: "Transparent → Blue", type: "Sequential", sequentialMode: "Opacity", colors: opacityPalette("#2b61f5") },
  { name: "Transparent → Purple", type: "Sequential", sequentialMode: "Opacity", colors: opacityPalette("#5a2fc7") },
  { name: "Transparent → Teal", type: "Sequential", sequentialMode: "Opacity", colors: opacityPalette("#159a7d") },
  { name: "Transparent → Red", type: "Sequential", sequentialMode: "Opacity", colors: opacityPalette("#c62828") },
  { name: "Transparent → Gold", type: "Sequential", sequentialMode: "Opacity", colors: opacityPalette("#f59e0b") },
];

export const MULTI_HUE_PRESETS: PalettePreset[] = MULTI_HUE_PALETTES.map((palette) => ({
  ...palette,
  type: "Sequential",
  sequentialMode: "Multi-hue",
}));

export function sequentialModeForSelection(name: string, colors: string[]): SequentialMode {
  if (MULTI_HUE_PRESETS.some((preset) => preset.name === name)) return "Multi-hue";
  return colors.some((color) => /^#[0-9a-f]{8}$/i.test(color))
    ? "Opacity"
    : "Shades";
}

export const toHex = (c: string) => (c.startsWith("#") ? c : "#2b61f5");

export function sameHex(a: string, b: string) {
  return toHex(a).toLowerCase() === toHex(b).toLowerCase();
}

export function swatchCheckColor(color: string) {
  const [red, green, blue] = hexToRgb(toHex(color));
  const luminance =
    (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
  return luminance > 0.62 ? "#111318" : "#ffffff";
}

export type PaletteSelection = {
  name: string;
  type: PaletteType;
  colors: string[];
};

const DEFAULT_PRESET = PRESETS[0];

export const DEFAULT_SELECTION: PaletteSelection = {
  name: DEFAULT_PRESET.name,
  type: DEFAULT_PRESET.type,
  colors: DEFAULT_PRESET.colors,
};

export type DataRange = { min: number; max: number };

export type PaletteCardinalityEdgeCase =
  | "more-values"
  | "fewer-values"
  | null;

/**
 * Which palette types the full palette offers (For Dev only). `all` is the 2×2 grid of four; the
 * other two sit in one row: `no-category` drops Per Category, `category-steps` keeps only those two.
 */
export type PaletteTypeSet = "all" | "no-category" | "category-steps";

export const PALETTE_TYPE_SETS: Record<PaletteTypeSet, PaletteStyle[]> = {
  all: ["Single", "Per Category", "Gradient", "Steps"],
  "no-category": ["Single", "Gradient", "Steps"],
  "category-steps": ["Per Category", "Steps"],
};

export const nextId = (() => {
  let uid = 0;
  return () => ++uid;
})();

export const DISTRIBUTION_OPTIONS = ["Linear", "Exponential"] as const;

export function niceNum(n: number, span: number): number {
  if (!Number.isFinite(n)) return 0;
  if (span >= 10) return Math.round(n);
  return Number(n.toFixed(2));
}

function unitAlong(i: number, count: number, distribution: string): number {
  if (count <= 1) return 0;
  const t = i / (count - 1);
  if (!distribution.toLowerCase().startsWith("exp")) return t;
  const k = 2.2;
  return (Math.exp(k * t) - 1) / (Math.exp(k) - 1);
}

export function redistributeStops(stops: Stop[], min: number, max: number, distribution: string): Stop[] {
  const ordered = [...stops].sort((a, b) => a.value - b.value);
  const span = max - min;
  return ordered.map((s, i) => ({
    ...s,
    value: niceNum(min + unitAlong(i, ordered.length, distribution) * span, span),
  }));
}

export function formatRangeNum(n: number): string {
  if (!Number.isFinite(n)) return "0";
  if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
  return String(Number(n.toFixed(2)));
}

export function isPlaceholderStops(stops: { value: number }[]): boolean {
  if (!stops.length) return true;
  const lo = Math.min(...stops.map((s) => s.value));
  const hi = Math.max(...stops.map((s) => s.value));
  return lo === 194 && hi === 600;
}

export function remapStopValues(stops: Stop[], min: number, max: number): Stop[] {
  if (!stops.length) return spreadStops(["#eff5fe", "#2b61f5"], min, max, 2);
  const span = max - min;
  const lo = Math.min(...stops.map((s) => s.value));
  const hi = Math.max(...stops.map((s) => s.value));
  if (Math.abs(hi - lo) < 1e-6) {
    return stops.map((s, i) => ({
      ...s,
      value: niceNum(min + (stops.length === 1 ? 0 : i / (stops.length - 1)) * span, span),
    }));
  }
  return stops.map((s) => ({
    ...s,
    value: niceNum(min + ((s.value - lo) / (hi - lo)) * span, span),
  }));
}

function spreadStops(
  colors: string[],
  min: number,
  max: number,
  count: number,
  distribution = "Linear",
): Stop[] {
  const ramp = colors.length ? colors : ["#eff5fe", "#2b61f5"];
  const n = Math.max(2, count);
  const span = max - min;
  return Array.from({ length: n }, (_, i) => {
    const t = unitAlong(i, n, distribution);
    const colorIndex = Math.round((n === 1 ? 0 : i / (n - 1)) * (ramp.length - 1));
    const assigned = paletteColorAt(
      [ramp[Math.min(colorIndex, ramp.length - 1)]],
      0,
    );
    return {
      id: nextId(),
      value: niceNum(min + t * span, span),
      color: assigned.color,
      opacity: assigned.opacity,
      ...(assigned.opacity < 100 ? { baseOpacity: assigned.opacity } : {}),
    };
  });
}

const MULTI_HUE_RAMPS = new Set(MULTI_HUE_PALETTES.map((p) => p.colors.join()));

const MULTI_HUE_STOP_COUNT = 5;

function isMultiHueRamp(colors: string[]): boolean {
  return MULTI_HUE_RAMPS.has(colors.join());
}

export function gradientStops(
  colors: string[],
  family: PaletteType,
  min = 0,
  max = 100,
  distribution = "Linear",
  count?: number,
): Stop[] {
  const ramp = colors.length ? colors : DEFAULT_COLOR_MODE.colors;
  const stopCount = Math.max(2, count ?? (isMultiHueRamp(ramp) ? MULTI_HUE_STOP_COUNT : 2));
  const stopColors =
    family === "Sequential"
      ? rampColorsFor(ramp, stopCount)
      : stopCount === 2
        ? [ramp[0], ramp[ramp.length - 1]]
        : [
          ramp[0],
          ...Array.from(
            { length: stopCount - 2 },
            (_, index) => ramp[(index + 1) % ramp.length],
          ),
          ramp[ramp.length - 1],
        ];
  return spreadStops(
    stopColors,
    min,
    max,
    stopCount,
    distribution,
  );
}

export function toUiStops(list: ColorStop[]): Stop[] {
  return list.map((s) => ({
    id: nextId(),
    value: s.value,
    color: s.color,
    opacity: s.opacity,
    ...(s.opacityPinned ? { opacityPinned: true } : {}),
    ...(s.baseOpacity !== undefined ? { baseOpacity: s.baseOpacity } : {}),
  }));
}

export function persistable(list: Stop[]): ColorStop[] {
  return list.map(({ value, color, opacity, opacityPinned, baseOpacity }) => ({
    value,
    color,
    opacity,
    ...(opacityPinned ? { opacityPinned: true } : {}),
    ...(baseOpacity !== undefined ? { baseOpacity } : {}),
  }));
}

/**
 * Recolor a sequential palette's stops after one was added or removed, so they keep spanning the whole ramp.
 * Stops the user recolored, or whose opacity they changed, keep what they picked.
 */
export function respreadRampStops(before: Stop[], after: Stop[], colors: string[]): Stop[] {
  const byValue = (list: Stop[]) => [...list].sort((a, b) => a.value - b.value);
  const assigned = (count: number) =>
    rampColorsFor(colors, count).map((color) => ({
      color: stripHexAlpha(color),
      opacity: opacityPercentFromColor(color),
    }));
  const previous = assigned(before.length);
  const picked = new Map(
    byValue(before).map((stop, i) => [
      stop.id,
      {
        color: !sameHex(stop.color, previous[i].color),
        opacity: Boolean(stop.opacityPinned) || stop.opacity !== previous[i].opacity,
      },
    ]),
  );
  const next = assigned(after.length);
  return byValue(after).map(({ baseOpacity, ...stop }, i) => {
    const keep = picked.get(stop.id);
    if (keep?.color) return { ...stop, ...(baseOpacity !== undefined ? { baseOpacity } : {}) };
    return {
      ...stop,
      color: next[i].color,
      opacity: keep?.opacity ? stop.opacity : next[i].opacity,
      ...(next[i].opacity < 100 ? { baseOpacity: next[i].opacity } : {}),
    };
  });
}

export function stepStops(colors: string[], family: PaletteType, min = 0, max = 100): Stop[] {
  const ramp = colors.length ? colors : DEFAULT_COLOR_MODE.colors;
  const stops = spreadStops(
    family === "Sequential" ? rampColorsFor(ramp, 2) : [ramp[0], ramp[Math.min(1, ramp.length - 1)]],
    min,
    max,
    2,
  );
  stops[1] = {
    ...stops[1],
    value: niceNum(min + (max - min) / 2, max - min),
  };
  return stops;
}

type HsvColor = { h: number; s: number; v: number };

type HslColor = { h: number; s: number; l: number };

export type ColorFormat = "HEX" | "RGB" | "HSL";

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function validHex(value: string) {
  const trimmed = value.trim();
  if (!/^#?[0-9a-f]{6}$/i.test(trimmed)) return null;
  return `#${trimmed.replace("#", "").toLowerCase()}`;
}

export function rgbToHsvColor(r: number, g: number, b: number): HsvColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  let h = 0;
  if (delta) {
    if (max === rn) h = 60 * (((gn - bn) / delta) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / delta + 2);
    else h = 60 * ((rn - gn) / delta + 4);
  }
  if (h < 0) h += 360;
  return { h, s: max === 0 ? 0 : delta / max, v: max };
}

export function hsvToHex({ h, s, v }: HsvColor) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  const [r, g, b] =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function rgbToHslColor(r: number, g: number, b: number): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;
  let h = 0;
  if (delta) {
    if (max === rn) h = 60 * (((gn - bn) / delta) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / delta + 2);
    else h = 60 * ((rn - gn) / delta + 4);
  }
  if (h < 0) h += 360;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  return { h, s, l };
}

export function hslToHex({ h, s, l }: HslColor) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function stopPercent(value: number, min: number, span: number) {
  return ((value - min) / span) * 100;
}

const TRACK_KNOB = 16;

export function knobLeft(pct: number) {
  const t = Math.max(0, Math.min(100, pct));
  return `calc(${TRACK_KNOB / 2}px + ${t} * (100% - ${TRACK_KNOB}px) / 100)`;
}

export function dragPercent(clientX: number, rect: DOMRect) {
  const inset = TRACK_KNOB / 2;
  const usable = Math.max(1, rect.width - TRACK_KNOB);
  return Math.max(0, Math.min(1, (clientX - rect.left - inset) / usable));
}

export function markAlign(index: number, count: number): "start" | "center" | "end" {
  if (index === 0) return "start";
  if (index === count - 1) return "end";
  return "center";
}

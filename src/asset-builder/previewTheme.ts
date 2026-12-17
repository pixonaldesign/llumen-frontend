/** Shared helpers so settings and the live preview interpret values the same way. */

import type { StatusTone } from "../ui/KpiGridView";

export const BRAND = "#73adf5";
export const PALETTE = (base: string) => [base, "#c6a7ff", "#ffd58a", "#7ee0c0", "#f0888c", "#9bd1ff"];

export type RepeatableRow = {
  min: string;
  max: string;
  color: string;
  label: string;
  opacity?: number;
};

export type GradientStop = { color: string; at: number };

export const DEFAULT_REPEATABLE: RepeatableRow[] = [
  { min: "0", max: "50", color: "#34d399", label: "Low" },
  { min: "51", max: "100", color: "#fbbf24", label: "High" },
];

export const DEFAULT_GRADIENT: GradientStop[] = [
  { color: "#9bd1ff", at: 0 },
  { color: "#73adf5", at: 50 },
  { color: "#1FCE7A", at: 100 },
];

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "").trim();
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16);
  if (!Number.isFinite(n)) return [115, 173, 245];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const c = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

function hexAlpha(hex: string): number {
  const normalized = hex.replace("#", "").trim();
  return normalized.length === 8
    ? parseInt(normalized.slice(6, 8), 16) / 255
    : 1;
}

export function opacityPercentFromColor(hex: string): number {
  return Math.round(hexAlpha(hex) * 100);
}

export function stripHexAlpha(hex: string): string {
  const normalized = hex.replace("#", "").trim();
  const rgb = normalized.length >= 6 ? normalized.slice(0, 6) : normalized.padEnd(6, "0").slice(0, 6);
  return `#${rgb}`;
}

export function colorWithOpacityPercent(hex: string, opacityPct: number): string {
  const base = stripHexAlpha(hex);
  const pct = Math.max(0, Math.min(100, Math.round(opacityPct)));
  if (pct >= 100) return base;
  return `${base}${Math.round((pct / 100) * 255).toString(16).padStart(2, "0")}`;
}

function isOpacityPalette(colors: string[]): boolean {
  return colors.some((color) => /^#[0-9a-f]{8}$/i.test(color));
}

/** Opacity palettes repeat the base color; only the opacity changes. */
export function paletteColorAt(
  colors: string[],
  index: number,
): { color: string; opacity: number } {
  const source = colors.length ? colors : DEFAULT_COLOR_MODE.colors;
  if (!isOpacityPalette(source)) {
    const color = source[Math.max(0, index) % source.length];
    return { color: stripHexAlpha(color), opacity: opacityPercentFromColor(color) };
  }
  const base = stripHexAlpha(source[source.length - 1]);
  const levels = source.map((color) => opacityPercentFromColor(color));
  return { color: base, opacity: levels[Math.max(0, index) % levels.length] };
}

export function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const u = Math.max(0, Math.min(1, t));
  const mixed = rgbToHex(
    ar + (br - ar) * u,
    ag + (bg - ag) * u,
    ab + (bb - ab) * u,
  );
  const alpha = hexAlpha(a) + (hexAlpha(b) - hexAlpha(a)) * u;
  if (alpha >= 0.995) return mixed;
  return `${mixed}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0")}`;
}

/** The most distinct colors a sequential palette yields; closer shades stop being tellable apart. */
export const MAX_RAMP_COLORS = 15;

function hexToOklab(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(stripHexAlpha(hex)).map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToHex([lightness, a, b]: [number, number, number]): string {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const [red, green, blue] = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));
  return rgbToHex(red, green, blue);
}

/**
 * `count` colors spread end to end over a sequential palette. Up to the palette's own length they are palette
 * colors; past it, in-between steps are blended in OKLab so they stay evenly spaced to the eye. Colors only
 * start repeating after MAX_RAMP_COLORS.
 */
export function rampColorsFor(colors: string[], count: number): string[] {
  const source = colors.length ? colors : DEFAULT_COLOR_MODE.colors;
  const total = Math.max(1, Math.round(count));
  const distinct = Math.min(total, Math.max(MAX_RAMP_COLORS, source.length));
  const last = source.length - 1;
  const ramp = Array.from({ length: distinct }, (_, i) => {
    const at = distinct === 1 ? last / 2 : (i / (distinct - 1)) * last;
    if (distinct <= source.length) return source[Math.round(at)];
    const from = Math.min(Math.floor(at), last - 1);
    const t = at - from;
    if (last === 0 || t === 0) return source[Math.max(0, from)];
    if (t === 1) return source[from + 1];
    const start = hexToOklab(source[from]);
    const end = hexToOklab(source[from + 1]);
    const blend = (x: number, y: number) => x + (y - x) * t;
    return colorWithOpacityPercent(
      oklabToHex([blend(start[0], end[0]), blend(start[1], end[1]), blend(start[2], end[2])]),
      blend(hexAlpha(source[from]), hexAlpha(source[from + 1])) * 100,
    );
  });
  return Array.from({ length: total }, (_, i) => ramp[i % distinct]);
}

function rampFromStops(stops: GradientStop[], t: number): string {
  if (!stops.length) return BRAND;
  const sorted = [...stops].sort((a, b) => a.at - b.at);
  const x = Math.max(0, Math.min(1, t)) * 100;
  if (x <= sorted[0].at) return sorted[0].color;
  for (let i = 1; i < sorted.length; i++) {
    if (x <= sorted[i].at) {
      const span = sorted[i].at - sorted[i - 1].at || 1;
      return mixHex(sorted[i - 1].color, sorted[i].color, (x - sorted[i - 1].at) / span);
    }
  }
  return sorted[sorted.length - 1].color;
}

export function asRecord(v: unknown): Record<string, string> {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, val]) => [k, String(val)]));
  }
  return {};
}

export function asStringArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === "string" && v.trim()) return v.split(/[,\n]+/).map((s) => s.trim()).filter(Boolean);
  return [];
}

export function asColorPair(v: unknown): { stroke: string; fill: string } {
  if (v && typeof v === "object") {
    const o = v as { stroke?: string; fill?: string };
    return { stroke: o.stroke || BRAND, fill: o.fill || o.stroke || BRAND };
  }
  return { stroke: BRAND, fill: BRAND };
}

export function asRepeatable(v: unknown): RepeatableRow[] {
  if (Array.isArray(v) && v.length) {
    return v.map((row, i) => {
      const r = row as Partial<RepeatableRow>;
      return {
        min: String(r.min ?? ""),
        max: String(r.max ?? ""),
        color: String(r.color ?? PALETTE(BRAND)[i % 6]),
        label: String(r.label ?? `Stop ${i + 1}`),
        opacity: Number.isFinite(Number(r.opacity)) ? Number(r.opacity) : 100,
      };
    });
  }
  return DEFAULT_REPEATABLE;
}

export const ZOOM_RATES = ["Linear", "Exponential", "Custom"] as const;
export type ZoomRate = (typeof ZOOM_RATES)[number];

export type ZoomScalingStop = { zoom: string; scale: string };
export type ZoomStyleCurveConfig = {
  dataField: string;
  rate: ZoomRate;
  stops: ZoomScalingStop[];
};
export type ZoomStyleStop = {
  zoom: string;
  curve: "linear" | "ease";
  curveConfig?: ZoomStyleCurveConfig;
};

export type ZoomScalingValue = {
  dataField: string;
  rate: ZoomRate;
  styleAcrossZoom: boolean;
  stops: ZoomScalingStop[];
  styleStops: ZoomStyleStop[];
};

export const DEFAULT_ZOOM_SCALING: ZoomScalingValue = {
  dataField: "",
  rate: "Linear",
  styleAcrossZoom: false,
  stops: [
    { zoom: "194", scale: "1" },
    { zoom: "300", scale: "5" },
    { zoom: "350", scale: "10" },
    { zoom: "600", scale: "20" },
  ],
  styleStops: [
    { zoom: "0", curve: "linear" },
    { zoom: "22", curve: "ease" },
  ],
};

export type ParsedZoomStop = { zoom: number; scale: number };

function isZoomRate(v: unknown): v is ZoomRate {
  return v === "Linear" || v === "Exponential" || v === "Custom";
}

function cloneZoomScaling(v: ZoomScalingValue): ZoomScalingValue {
  return {
    dataField: v.dataField,
    rate: v.rate,
    styleAcrossZoom: v.styleAcrossZoom,
    stops: v.stops.map((s) => ({ zoom: s.zoom, scale: s.scale })),
    styleStops: v.styleStops.map((s) => ({
      zoom: s.zoom,
      curve: s.curve,
      curveConfig: s.curveConfig
        ? {
            dataField: s.curveConfig.dataField,
            rate: s.curveConfig.rate,
            stops: s.curveConfig.stops.map((stop) => ({ ...stop })),
          }
        : undefined,
    })),
  };
}

function parseStopPair(zoom: unknown, scale: unknown): ZoomScalingStop {
  return { zoom: String(zoom ?? ""), scale: String(scale ?? "") };
}

function fromLegacyRepeatable(rows: RepeatableRow[]): ZoomScalingStop[] {
  const isStockDefault =
    rows.length === DEFAULT_REPEATABLE.length &&
    rows.every(
      (r, i) =>
        r.min === DEFAULT_REPEATABLE[i].min &&
        r.max === DEFAULT_REPEATABLE[i].max &&
        r.label === DEFAULT_REPEATABLE[i].label,
    );
  if (isStockDefault) return DEFAULT_ZOOM_SCALING.stops.map((s) => ({ ...s }));
  return rows.map((r) => parseStopPair(r.min, r.max));
}

export function asZoomScaling(v: unknown): ZoomScalingValue {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    const o = v as Partial<ZoomScalingValue> & { stops?: unknown };
    if (Array.isArray(o.stops) && o.stops.length) {
      return {
        dataField: typeof o.dataField === "string" ? o.dataField : "",
        rate: isZoomRate(o.rate) ? o.rate : "Linear",
        styleAcrossZoom: o.styleAcrossZoom === true,
        stops: o.stops.map((s, i) => {
          const row = (s ?? {}) as Partial<ZoomScalingStop> & Partial<RepeatableRow>;
          return parseStopPair(row.zoom ?? row.min ?? i, row.scale ?? row.max ?? "");
        }),
        styleStops:
          Array.isArray(o.styleStops) && o.styleStops.length
            ? o.styleStops.map((s, i) => {
                const row = (s ?? {}) as Partial<ZoomStyleStop>;
              const curveConfig = row.curveConfig;
                return {
                  zoom: String(row.zoom ?? i * 22),
                  curve: row.curve === "ease" ? "ease" : "linear",
                curveConfig:
                  curveConfig &&
                  typeof curveConfig === "object" &&
                  isZoomRate(curveConfig.rate) &&
                  Array.isArray(curveConfig.stops) &&
                  curveConfig.stops.length
                    ? {
                        dataField:
                          typeof curveConfig.dataField === "string"
                            ? curveConfig.dataField
                            : "",
                        rate: curveConfig.rate,
                        stops: curveConfig.stops.map((stop, stopIndex) =>
                          parseStopPair(stop?.zoom ?? stopIndex, stop?.scale ?? ""),
                        ),
                      }
                    : undefined,
                };
              })
            : DEFAULT_ZOOM_SCALING.styleStops.map((s) => ({ ...s })),
      };
    }
  }
  if (Array.isArray(v) && v.length) {
    const first = v[0] as Partial<ZoomScalingStop> & Partial<RepeatableRow>;
    if (first && typeof first === "object" && ("zoom" in first || "scale" in first)) {
      return {
        dataField: "",
        rate: "Linear",
        styleAcrossZoom: false,
        stops: v.map((s, i) => {
          const row = (s ?? {}) as Partial<ZoomScalingStop> & Partial<RepeatableRow>;
          return parseStopPair(row.zoom ?? row.min ?? i, row.scale ?? row.max ?? "");
        }),
        styleStops: DEFAULT_ZOOM_SCALING.styleStops.map((s) => ({ ...s })),
      };
    }
    return {
      ...cloneZoomScaling(DEFAULT_ZOOM_SCALING),
      stops: fromLegacyRepeatable(asRepeatable(v)),
    };
  }
  return cloneZoomScaling(DEFAULT_ZOOM_SCALING);
}

export function parsedZoomStops(value: ZoomScalingValue): ParsedZoomStop[] {
  return value.stops
    .map((s) => ({ zoom: Number(s.zoom), scale: Number(s.scale) }))
    .filter((s) => Number.isFinite(s.zoom) && Number.isFinite(s.scale))
    .sort((a, b) => a.zoom - b.zoom);
}

export function sampleZoomScale(value: ZoomScalingValue, zoom: number): number {
  const pts = parsedZoomStops(value);
  if (!pts.length) return 1;
  if (pts.length === 1) return pts[0].scale;
  const first = pts[0];
  const last = pts[pts.length - 1];
  if (zoom <= first.zoom) return first.scale;
  if (zoom >= last.zoom) return last.scale;

  if (value.rate === "Custom") {
    for (let i = 1; i < pts.length; i++) {
      if (zoom <= pts[i].zoom) {
        const span = pts[i].zoom - pts[i - 1].zoom || 1;
        const t = (zoom - pts[i - 1].zoom) / span;
        return pts[i - 1].scale + (pts[i].scale - pts[i - 1].scale) * t;
      }
    }
    return last.scale;
  }

  const t = (zoom - first.zoom) / (last.zoom - first.zoom || 1);
  const eased = value.rate === "Exponential" ? (8 ** t - 1) / 7 : t;
  return first.scale + (last.scale - first.scale) * eased;
}

export function repeatableToStops(rows: RepeatableRow[]): ColorStop[] {
  const sorted = [...rows].sort((a, b) => (Number(a.min) || 0) - (Number(b.min) || 0));
  const stops: ColorStop[] = sorted.map((r) => ({
    value: Number(r.min) || 0,
    color: r.color,
    opacity: Number.isFinite(Number(r.opacity)) ? Number(r.opacity) : 100,
  }));
  const last = sorted[sorted.length - 1];
  if (last) {
    const lastMin = Number(last.min) || 0;
    const lastMax = Number(last.max);
    if (Number.isFinite(lastMax) && lastMax > lastMin) {
      stops.push({
        value: lastMax,
        color: last.color,
        opacity: Number.isFinite(Number(last.opacity)) ? Number(last.opacity) : 100,
      });
    }
  }
  return stops.length ? stops : DEFAULT_COLOR_MODE.stops.map((s) => ({ ...s }));
}

export function stopsToRepeatable(stops: ColorStop[], prev: RepeatableRow[] = []): RepeatableRow[] {
  const sorted = [...stops].sort((a, b) => a.value - b.value);
  if (!sorted.length) return prev.length ? prev : DEFAULT_REPEATABLE.map((r) => ({ ...r }));
  return sorted.map((s, i) => ({
    min: String(s.value),
    max: String(i < sorted.length - 1 ? sorted[i + 1].value : s.value),
    color: s.color,
    label: prev[i]?.label || `Stop ${i + 1}`,
    opacity: s.opacity,
  }));
}

export function matchThreshold(thresholds: RepeatableRow[], value: number): RepeatableRow | undefined {
  if (!thresholds.length || !Number.isFinite(value)) return undefined;
  const sorted = [...thresholds].sort((a, b) => (Number(a.min) || 0) - (Number(b.min) || 0));
  let hit = sorted[0];
  for (const row of sorted) {
    if (value >= (Number(row.min) || 0)) hit = row;
    else break;
  }
  return hit;
}

export function asGradient(v: unknown): GradientStop[] {
  if (Array.isArray(v) && v.length) {
    return v.map((row, i) => {
      const r = row as Partial<GradientStop>;
      return { color: String(r.color ?? BRAND), at: Number(r.at ?? i * 50) };
    });
  }
  return DEFAULT_GRADIENT;
}

export function parseMinMax(raw: unknown, fallback: [number, number] = [0, 100]): [number, number] {
  const s = String(raw ?? "").trim();
  if (!s) return fallback;
  const m = s.match(/(-?\d*\.?\d*)\s*[/,–—-]\s*(-?\d*\.?\d*)/);
  if (m) {
    const lo = m[1] === "" ? fallback[0] : Number(m[1]);
    const hi = m[2] === "" ? fallback[1] : Number(m[2]);
    return [Number.isFinite(lo) ? lo : fallback[0], Number.isFinite(hi) ? hi : fallback[1]];
  }
  const n = Number(s);
  return Number.isFinite(n) ? [n, fallback[1]] : fallback;
}

export function sliderMapped(pct: unknown, lo: number, hi: number, fallback = lo): number {
  const n = Number(pct);
  if (!Number.isFinite(n)) return fallback;
  return lo + (Math.max(0, Math.min(100, n)) / 100) * (hi - lo);
}

export function formatCompactNumber(n: number): string {
  if (!Number.isFinite(n)) return "—";
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  const trim = (v: number) => {
    const digits = v >= 100 ? 0 : 1;
    const s = v.toFixed(digits);
    return String(Number(s));
  };
  if (abs >= 1_000_000_000) return `${sign}${trim(abs / 1_000_000_000)}B`;
  if (abs >= 1_000_000) return `${sign}${trim(abs / 1_000_000)}M`;
  if (abs >= 1_000) return `${sign}${trim(abs / 1_000)}K`;
  return `${sign}${trim(abs)}`;
}

function formatBySpec(n: number, spec: string): string {
  if (!Number.isFinite(n)) return "—";
  const s = spec.trim();
  if (!s) {
    const abs = Math.abs(n);
    if (abs >= 1000) return `${(n / 1000).toFixed(1)}k`;
    if (Number.isInteger(n) || Math.abs(n - Math.round(n)) < 0.05) return String(Math.round(n));
    return n.toFixed(1);
  }
  if (s.toLowerCase().includes("currency") || s.includes("$")) {
    return `$${n.toLocaleString(undefined, { maximumFractionDigits: 1 })}`;
  }
  if (s.toLowerCase().includes("percent") || s.includes("%")) {
    return `${n.toFixed(0)}%`;
  }
  if (s.toLowerCase().includes("duration")) {
    return `${Math.round(n)}m`;
  }
  const fm = s.match(/\.(\d+)f/);
  if (fm) return n.toFixed(Number(fm[1]));
  if (/,/.test(s)) return Math.round(n).toLocaleString();
  return String(Math.round(n * 10) / 10);
}

export function formatNumberByNotation(
  n: number,
  notation: string,
  spec = "",
): string {
  if (!Number.isFinite(n)) return "—";
  const mode = notation.trim().toLowerCase();
  if (mode.startsWith("compact")) {
    const compact = formatCompactNumber(n);
    if (spec.toLowerCase().includes("currency") || spec.includes("$")) {
      return `$${compact}`;
    }
    if (spec.toLowerCase().includes("percent") || spec.includes("%")) {
      return `${compact}%`;
    }
    if (spec.toLowerCase().includes("duration")) return `${compact}m`;
    return compact;
  }
  if (mode.startsWith("full")) {
    const full = n.toLocaleString(undefined, { maximumFractionDigits: 2 });
    if (spec.toLowerCase().includes("currency") || spec.includes("$")) {
      return `$${full}`;
    }
    if (spec.toLowerCase().includes("percent") || spec.includes("%")) {
      return `${full}%`;
    }
    if (spec.toLowerCase().includes("duration")) return `${full}m`;
    return full;
  }
  return formatBySpec(n, spec);
}

export function listHas(v: unknown, label: string): boolean {
  return asStringArray(v).some((x) => x.toLowerCase() === label.toLowerCase());
}

export type PaletteFamily = "Sequential" | "Categorical" | "Diverging";
export type PaletteStyle = "Single" | "Per Category" | "Gradient" | "Steps";

/**
 * `opacityPinned` marks an opacity the user set by hand; value-driven opacity leaves it alone.
 * `baseOpacity` is the palette's own opacity for the stop (Opacity presets), which the stop returns to when
 * value-driven opacity is off. Absent means 100.
 */
export type ColorStop = { value: number; color: string; opacity: number; opacityPinned?: boolean; baseOpacity?: number };

export type ValueOpacity = { strength: number; curve: number };

/** Map 3D's heat map fade: `1 - strength * (1 - t^curve)` over the data range, as a 0–100 opacity. */
export function valueOpacityAt(t: number, { strength, curve }: ValueOpacity): number {
  const u = Math.max(0, Math.min(1, t));
  const shaped = Math.pow(u, Math.max(curve, 1e-3));
  return Math.round(100 * (1 - Math.max(0, Math.min(1, strength)) * (1 - shaped)));
}

/** Returns the same array when nothing changed, so callers can skip a commit. */
export function applyValueOpacity<S extends ColorStop>(
  stops: S[],
  range: { min: number; max: number },
  fade: ValueOpacity | null,
): S[] {
  const span = range.max - range.min || 1;
  let changed = false;
  const next = stops.map((stop) => {
    if (stop.opacityPinned) return stop;
    const opacity = fade ? valueOpacityAt((stop.value - range.min) / span, fade) : stop.baseOpacity ?? 100;
    if (opacity === stop.opacity) return stop;
    changed = true;
    return { ...stop, opacity };
  });
  return changed ? next : stops;
}

export type ColorModeConfig = {
  paletteName: string;
  paletteFamily: PaletteFamily;
  colors: string[];
  style: PaletteStyle;
  color: string;
  opacity: number;
  categoryField: string;
  categoryColors: Record<string, string>;
  categoryLabels: string[];
  /** One per category, by position; a gap means the category keeps its palette opacity. */
  categoryOpacities: (number | undefined)[];
  sequentialBasis: "Value" | "Category";
  distribution: string;
  gradientAxis: "X" | "Y";
  gradientReverse: boolean;
  stops: ColorStop[];
};

export const DEFAULT_COLOR_MODE: ColorModeConfig = {
  paletteName: "Blue",
  paletteFamily: "Sequential",
  colors: ["#13328d", "#1c41ae", "#2550d1", "#2b61f5", "#4c87fa", "#74a8fd", "#a0c6ff"],
  style: "Single",
  color: "#2b61f5",
  opacity: 100,
  categoryField: "Auto",
  categoryColors: {},
  categoryLabels: [],
  categoryOpacities: [],
  sequentialBasis: "Value",
  distribution: "Linear",
  gradientAxis: "Y",
  gradientReverse: false,
  stops: [
    { value: 194, color: "#13328d", opacity: 100 },
    { value: 350, color: "#2b61f5", opacity: 100 },
    { value: 600, color: "#a0c6ff", opacity: 100 },
  ],
};

export function asColorMode(v: unknown): ColorModeConfig {
  if (typeof v === "string" && v.trim().startsWith("#")) {
    return { ...DEFAULT_COLOR_MODE, color: v.trim() };
  }
  if (v && typeof v === "object" && !Array.isArray(v)) {
    const o = v as Partial<ColorModeConfig>;
    const legacyOpacityNames: Record<string, string> = {
      Blue: "Transparent → Blue",
      Purple: "Transparent → Purple",
      Teal: "Transparent → Teal",
      Red: "Transparent → Red",
      Gold: "Transparent → Gold",
    };
    const legacyOpacityName =
      o.paletteFamily === "Sequential" &&
      Array.isArray(o.colors) &&
      o.colors.some((color) => /^#[0-9a-f]{8}$/i.test(String(color))) &&
      typeof o.paletteName === "string"
        ? legacyOpacityNames[o.paletteName]
        : undefined;
    return {
      ...DEFAULT_COLOR_MODE,
      ...o,
      paletteName:
        legacyOpacityName ??
        o.paletteName ??
        DEFAULT_COLOR_MODE.paletteName,
      colors:
        Array.isArray(o.colors) && o.colors.length
          ? o.colors
          : DEFAULT_COLOR_MODE.colors,
      categoryField:
        typeof o.categoryField === "string" && o.categoryField
          ? o.categoryField
          : DEFAULT_COLOR_MODE.categoryField,
      categoryColors:
        o.categoryColors &&
        typeof o.categoryColors === "object" &&
        !Array.isArray(o.categoryColors)
          ? Object.fromEntries(
              Object.entries(o.categoryColors).filter(
                ([, color]) => typeof color === "string",
              ),
            )
          : DEFAULT_COLOR_MODE.categoryColors,
      categoryLabels: Array.isArray(o.categoryLabels)
        ? o.categoryLabels.map(String)
        : DEFAULT_COLOR_MODE.categoryLabels,
      categoryOpacities: Array.isArray(o.categoryOpacities)
        ? Array.from(o.categoryOpacities, (opacity) =>
            opacity == null ? undefined : Math.max(0, Math.min(100, Number(opacity) || 0)),
          )
        : DEFAULT_COLOR_MODE.categoryOpacities,
      sequentialBasis:
        o.sequentialBasis === "Category" ? "Category" : "Value",
      gradientAxis: o.gradientAxis === "X" ? "X" : "Y",
      gradientReverse: Boolean(o.gradientReverse),
      stops:
        Array.isArray(o.stops) && o.stops.length
          ? o.stops
          : DEFAULT_COLOR_MODE.stops,
    };
  }
  return { ...DEFAULT_COLOR_MODE, stops: DEFAULT_COLOR_MODE.stops.map((s) => ({ ...s })) };
}

export function withOpacity(hex: string, opacityPct: number): string {
  const embedded = hexAlpha(hex);
  const requested = Math.max(0, Math.min(1, opacityPct / 100));
  // A stored 100% means "no extra fade" for older colors whose alpha lives in
  // the hex. Any explicit slider value replaces that alpha instead of stacking.
  const op = embedded < 0.995 && requested >= 0.995 ? embedded : requested;
  if (op >= 0.995) return embedded >= 0.995 ? hex : stripHexAlpha(hex);
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${op.toFixed(3)})`;
}

function fitPaletteToCount(colors: string[], count: number): string[] {
  const source = colors.length ? colors : DEFAULT_COLOR_MODE.colors;
  const targetCount = Math.max(1, Math.round(count));
  if (targetCount === source.length) return [...source];
  if (targetCount === 1) return [source[Math.floor((source.length - 1) / 2)]];
  const stops = source.map((color, index) => ({
    color,
    at: (index / Math.max(source.length - 1, 1)) * 100,
  }));
  return Array.from({ length: targetCount }, (_, index) =>
    rampFromStops(stops, index / Math.max(targetCount - 1, 1)),
  );
}

export function expandPaletteToCount(
  colors: string[],
  count: number,
  family: PaletteFamily,
): string[] {
  const source = colors.length ? colors : DEFAULT_COLOR_MODE.colors;
  const targetCount = Math.max(1, Math.round(count));
  if (isOpacityPalette(source)) {
    return Array.from({ length: targetCount }, (_, index) => {
      const assigned = paletteColorAt(source, index);
      return colorWithOpacityPercent(assigned.color, assigned.opacity);
    });
  }
  if (source.length >= targetCount) return [...source];
  if (family !== "Categorical") return fitPaletteToCount(source, targetCount);

  const expanded = [...source];
  while (expanded.length < targetCount) {
    const generatedIndex = expanded.length - source.length;
    const sourceIndex = generatedIndex % source.length;
    const cycle = Math.floor(generatedIndex / source.length);
    const mixToward = cycle % 2 === 0 ? "#ffffff" : "#0b1220";
    const amount = Math.min(0.42, 0.16 + Math.floor(cycle / 2) * 0.1);
    expanded.push(mixHex(source[sourceIndex], mixToward, amount));
  }
  return expanded;
}

export function resolveColorMode(
  mode: ColorModeConfig,
  t: number,
  index: number,
  category?: string,
  categoryCount?: number,
): string {
  const matchedCategoryIndex = category
    ? mode.categoryLabels.findIndex(
        (label) => label.toLowerCase() === category.toLowerCase(),
      )
    : -1;
  const categoryIndex =
    matchedCategoryIndex >= 0 ? matchedCategoryIndex : Math.max(0, index);
  let u = Math.max(0, Math.min(1, t));
  if (mode.style === "Gradient" && mode.sequentialBasis === "Category") {
    u =
      categoryIndex /
      Math.max(
        mode.categoryLabels.length - 1,
        (categoryCount ?? 1) - 1,
        1,
      );
  }
  if (mode.style === "Gradient" && mode.gradientReverse) u = 1 - u;
  if (mode.style === "Single") return withOpacity(mode.color, mode.opacity);
  if (mode.style === "Per Category") {
    const sourceColors = mode.colors.length ? mode.colors : DEFAULT_COLOR_MODE.colors;
    const colors =
      categoryCount && categoryCount > 0
        ? expandPaletteToCount(
            sourceColors,
            categoryCount,
            mode.paletteFamily,
          )
        : sourceColors;
    const directColor = category
      ? mode.categoryColors[category] ??
        Object.entries(mode.categoryColors).find(
          ([label]) => label.toLowerCase() === category.toLowerCase(),
        )?.[1]
      : undefined;
    const colorIndex = categoryIndex % Math.max(colors.length, 1);
    if (isOpacityPalette(sourceColors)) {
      const assigned = paletteColorAt(sourceColors, categoryIndex);
      const color = directColor ? stripHexAlpha(directColor) : assigned.color;
      return withOpacity(
        color,
        mode.categoryOpacities[categoryIndex] ??
          (directColor ? opacityPercentFromColor(directColor) : assigned.opacity),
      );
    }
    return withOpacity(
      directColor ?? colors[colorIndex] ?? mode.color,
      mode.categoryOpacities[categoryIndex] ?? mode.opacity,
    );
  }
  const stops = mode.stops.length ? [...mode.stops].sort((a, b) => a.value - b.value) : DEFAULT_COLOR_MODE.stops;
  const min = stops[0].value;
  const max = stops[stops.length - 1].value;
  const span = max - min || 1;
  if (mode.style === "Steps" || (mode.paletteFamily === "Categorical" && mode.style !== "Gradient")) {
    const i =
      mode.paletteFamily === "Categorical"
        ? index % Math.max(mode.colors.length || stops.length, 1)
        : Math.min(stops.length - 1, Math.floor(u * stops.length));
    // The stops carry the editor's colors, hand-picked ones included; categorical steps follow the palette order.
    const color =
      (mode.paletteFamily === "Categorical"
        ? mode.colors[i] ?? stops[i]?.color
        : stops[i]?.color ?? mode.colors[i]) ?? mode.color;
    return withOpacity(color, stops[i]?.opacity ?? mode.opacity);
  }
  const mapped = stops.map((s) => ({ color: s.color, at: ((s.value - min) / span) * 100 }));
  return withOpacity(rampFromStops(mapped, u), mode.opacity);
}

/** A KPI status's tone, as Studio's grids read it: "Watch" is neutral, "High" a warning. */
export function kpiStatusTone(status: string): StatusTone {
  if (/track|healthy|positive|complete/i.test(status)) return "positive";
  if (/risk|fail|critical|negative|overdue/i.test(status)) return "negative";
  if (/high|warn|review/i.test(status)) return "warning";
  return "neutral";
}

/** The badge colours in the KPI grid's styles, as the hex values the colour pickers take. */
export const KPI_TONE_COLORS: Record<StatusTone, string> = {
  positive: "#51c87d",
  warning: "#f0a830",
  negative: "#ed5151",
  neutral: "#d4d5d7",
};

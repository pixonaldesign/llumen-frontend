/**
 * Fill pattern controls shared by the Area and Heatmap visuals: the preset
 * values, reading the builder fields into real values, translating them to the
 * Map 3D pattern keys, and migrating settings saved before these controls.
 * The live map and both SVG previews read from here so they agree.
 */

type Cfg = (group: string, name: string, fallback: unknown) => unknown;

export type FillKind = "Solid" | "Lines" | "Cross" | "Dots" | "Rings";
export const FILL_KINDS: FillKind[] = ["Solid", "Lines", "Cross", "Dots", "Rings"];

/** Stored rotation values. Positive turns counter-clockwise, so 45° reads "/". */
export const LINE_ANGLES = ["0°", "45°", "90°", "-45°"];
export const CROSS_ANGLES = ["0°", "45°"];
export const ARRANGEMENTS = ["Grid", "Staggered"];

export const SIZE_STEPS = ["XS", "S", "M", "L", "XL"];
/** Stroke width in CSS pixels; Dots use it as their radius. */
export const SIZE_PX: Record<string, number> = { XS: 1, S: 2, M: 3.5, L: 5.5, XL: 8 };

export const SPACING_STEPS = ["Packed", "Normal", "Sparse"];
/** CSS pixels between repeats. */
export const SPACING_PX: Record<string, number> = { Packed: 8, Normal: 14.5, Sparse: 22 };

/** Builder field names. Both rotation fields are shown as "Rotation". */
export const FILL_FIELD = {
  fill: "Fill",
  lineAngle: "Line rotation",
  crossAngle: "Cross rotation",
  arrangement: "Arrangement",
  size: "Size",
  scaleWithData: "Scale with data",
  spacing: "Spacing",
} as const;

export const FILL_DEFAULTS = {
  fill: "Solid" as FillKind,
  lineAngle: "45°",
  crossAngle: "0°",
  arrangement: "Grid",
  size: "S",
  scaleWithData: true,
  spacing: "Normal",
};

/** The value at the bottom of the range keeps this share of the Size step. */
export const SCALE_WITH_DATA_FLOOR = 0.15;

export type FillPatternFields = {
  fill: FillKind;
  /** Degrees, counter-clockwise. 0 for Solid, Dots and Rings. */
  angle: number;
  /** Dots and Rings offset every other row by half the spacing. */
  staggered: boolean;
  /** Stroke width in CSS pixels at the top of the value range. */
  sizePx: number;
  scaleWithData: boolean;
  /** CSS pixels between repeats. */
  spacingPx: number;
};

/** Stroke scale for a 0–1 value: the floor up to 1 with Scale with data on, else 1. */
export function fillStrokeScale(scaleWithData: boolean, t: number): number {
  if (!scaleWithData) return 1;
  const v = Number.isFinite(t) ? Math.max(0, Math.min(1, t)) : 0;
  return SCALE_WITH_DATA_FLOOR + (1 - SCALE_WITH_DATA_FLOOR) * v;
}

function parseAngle(v: unknown, allowed: string[], fallback: string): number {
  const s = typeof v === "string" && allowed.includes(v) ? v : fallback;
  return parseFloat(s.replace("−", "-"));
}

export function fillPatternFields(cfg: Cfg, group: string): FillPatternFields {
  const rawFill = cfg(group, FILL_FIELD.fill, FILL_DEFAULTS.fill);
  const legacy = LEGACY_FILL[String(rawFill)];
  const fill: FillKind = legacy?.fill ?? (FILL_KINDS.includes(rawFill as FillKind) ? (rawFill as FillKind) : "Solid");
  let angle = 0;
  if (fill === "Lines") {
    angle = parseAngle(legacy?.lineAngle ?? cfg(group, FILL_FIELD.lineAngle, FILL_DEFAULTS.lineAngle), LINE_ANGLES, FILL_DEFAULTS.lineAngle);
  } else if (fill === "Cross") {
    angle = parseAngle(legacy?.crossAngle ?? cfg(group, FILL_FIELD.crossAngle, FILL_DEFAULTS.crossAngle), CROSS_ANGLES, FILL_DEFAULTS.crossAngle);
  }
  const arrangement = cfg(group, FILL_FIELD.arrangement, FILL_DEFAULTS.arrangement);
  const size = String(cfg(group, FILL_FIELD.size, FILL_DEFAULTS.size));
  const spacing = String(cfg(group, FILL_FIELD.spacing, FILL_DEFAULTS.spacing));
  const scale = cfg(group, FILL_FIELD.scaleWithData, FILL_DEFAULTS.scaleWithData);
  return {
    fill,
    angle,
    staggered: (fill === "Dots" || fill === "Rings") && arrangement === "Staggered",
    sizePx: SIZE_PX[size] ?? SIZE_PX[FILL_DEFAULTS.size],
    scaleWithData: scale === true || scale === "true",
    spacingPx: SPACING_PX[spacing] ?? SPACING_PX[FILL_DEFAULTS.spacing],
  };
}

/** The Map 3D pattern keys, shared by `areaPattern` and `dustStorm`. */
export type Map3dFillPattern = {
  pattern: "solid" | "lines" | "cross" | "dots" | "rings";
  patternAngle: number;
  patternStagger: boolean;
  patternSpacing: number;
  patternStroke: number;
  patternFromValue: boolean;
};

export function map3dFillPattern(s: FillPatternFields): Map3dFillPattern {
  return {
    pattern: s.fill.toLowerCase() as Map3dFillPattern["pattern"],
    patternAngle: s.angle,
    patternStagger: s.staggered,
    patternSpacing: s.spacingPx,
    patternStroke: s.sizePx,
    patternFromValue: s.scaleWithData,
  };
}

/* ---------- migrating settings saved before these controls ---------- */

type LegacyFill = { fill: FillKind; lineAngle?: string; crossAngle?: string };

const LEGACY_FILL: Record<string, LegacyFill> = {
  Diagonal: { fill: "Lines", lineAngle: "45°" },
  Plus: { fill: "Cross", crossAngle: "0°" },
  X: { fill: "Cross", crossAngle: "45°" },
  Circle: { fill: "Rings" },
  Dot: { fill: "Dots" },
};

/** The old pixel sliders stored 0–100 over these ranges. */
const LEGACY_SPACING_RANGE = { lo: 3, hi: 28 };
const LEGACY_STROKE_RANGE = { lo: 0.4, hi: 12 };

/** The preset whose pixel value is closest to `px`. Ties go to the smaller preset. */
export function nearestPreset(px: number, table: Record<string, number>): string {
  let best = "";
  let bestDist = Infinity;
  for (const [name, value] of Object.entries(table)) {
    const d = Math.abs(value - px);
    if (d < bestDist) {
      best = name;
      bestDist = d;
    }
  }
  return best;
}

function legacySliderPx(pct: unknown, range: { lo: number; hi: number }): number | null {
  const n = Number(pct);
  if (pct === null || pct === "" || !Number.isFinite(n)) return null;
  return range.lo + (Math.max(0, Math.min(100, n)) / 100) * (range.hi - range.lo);
}

/** Groups that hold the fill controls: Heatmap Style for the heat map, Color for areas. */
export const FILL_PATTERN_GROUPS = ["Heatmap Style", "Color"];

/**
 * Rewrites settings saved with the old Fill names and pixel sliders. New keys
 * already set win, and the old keys are dropped. Returns the same object when
 * nothing needed migrating.
 */
export function migrateFillPatternConfig<T extends Record<string, unknown>>(config: T): T {
  let next: Record<string, unknown> | null = null;
  const edit = () => (next ??= { ...config });
  for (const group of FILL_PATTERN_GROUPS) {
    const key = (name: string) => `${group}::${name}`;
    const fillKey = key(FILL_FIELD.fill);
    const legacy = LEGACY_FILL[String(config[fillKey])];
    if (legacy) {
      const out = edit();
      out[fillKey] = legacy.fill;
      if (legacy.lineAngle && out[key(FILL_FIELD.lineAngle)] === undefined) out[key(FILL_FIELD.lineAngle)] = legacy.lineAngle;
      if (legacy.crossAngle && out[key(FILL_FIELD.crossAngle)] === undefined) out[key(FILL_FIELD.crossAngle)] = legacy.crossAngle;
    }
    const oldSize = key("Size from data");
    if (oldSize in config) {
      const out = edit();
      if (out[key(FILL_FIELD.scaleWithData)] === undefined) out[key(FILL_FIELD.scaleWithData)] = config[oldSize];
      delete out[oldSize];
    }
    const oldSpacing = key("Pattern spacing (px)");
    if (oldSpacing in config) {
      const out = edit();
      const px = legacySliderPx(config[oldSpacing], LEGACY_SPACING_RANGE);
      if (px !== null && out[key(FILL_FIELD.spacing)] === undefined) out[key(FILL_FIELD.spacing)] = nearestPreset(px, SPACING_PX);
      delete out[oldSpacing];
    }
    const oldStroke = key("Max thickness (px)");
    if (oldStroke in config) {
      const out = edit();
      const px = legacySliderPx(config[oldStroke], LEGACY_STROKE_RANGE);
      if (px !== null && out[key(FILL_FIELD.size)] === undefined) out[key(FILL_FIELD.size)] = nearestPreset(px, SIZE_PX);
      delete out[oldStroke];
    }
  }
  return (next ?? config) as T;
}

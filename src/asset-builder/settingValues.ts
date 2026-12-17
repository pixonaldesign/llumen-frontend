/** Reading, defaulting and formatting the values of a visual's settings fields. */
import type { Opt } from "./chartModel";
import { defaultGradientAxisForVisual, isFieldVisible } from "./visualSettingsCatalog";
import { OPACITY_PRESETS, PRESETS, type PaletteCardinalityEdgeCase } from "./colorPaletteModel";
import { visualTypeById } from "./visualCatalog";
import { WATER_CURRENT_PALETTE, WATER_PLUME_PALETTE, WATER_SPILL_PALETTE } from "./waterPalettes";
import { allColumnNames, uniqueValues } from "./mockDataset";
import { CATEGORY_KEY, defaultMapColumn } from "./mapDummyData";
import { BRAND, DEFAULT_COLOR_MODE, DEFAULT_GRADIENT, DEFAULT_REPEATABLE, DEFAULT_ZOOM_SCALING, KPI_TONE_COLORS, asColorMode, kpiStatusTone, type ColorModeConfig, type PaletteStyle } from "./previewTheme";
import type { PreviewSeries } from "./componentPreviewProfiles";

/** Where the category column is stored. Area's is its Mapping Type, so the two fields always agree. */
export const categoryKeyOf = (visualId: string) => (visualId === "map-area" ? "Mapping::Type" : CATEGORY_KEY);

export const storeKeyOf = (o: Opt, visualId: string) =>
  keyOf(o) === CATEGORY_KEY ? categoryKeyOf(visualId) : keyOf(o);

/** The palette a visual starts on: a color per category for Area, one color for the rest. */
export function seededPalette(paletteField: Opt, visualId: string, existing?: unknown) {
  return {
    ...asColorMode(existing ?? defaultFor(paletteField, visualId)),
    style: visualId === "map-area" ? "Per Category" : "Single",
    sequentialBasis: "Value",
    gradientAxis: defaultGradientAxisForVisual(visualId),
  };
}

/**
 * Whether a palette still looks like the visual's starting one. Stops are left out: opening the Color tab
 * fits them to the data range without the user choosing anything.
 */
export function isSeedPalette(paletteField: Opt, visualId: string, value: unknown): boolean {
  const look = (palette: unknown) => {
    const p = asColorMode(palette);
    return JSON.stringify([p.paletteName, p.colors, p.style, p.color, p.opacity, p.categoryColors, p.categoryOpacities]);
  };
  return look(value) === look(seededPalette(paletteField, visualId));
}

const hasColorsOf = (palette: ColorModeConfig, start: { paletteName: string; colors: string[] }) =>
  palette.paletteName === start.paletteName && palette.colors.join() === start.colors.join();

/** Whether a map layer's colors are still starting ones, whatever palette type they are applied as. */
export function hasStartingColors(value: unknown): boolean {
  const palette = asColorMode(value);
  return (
    [VALUE_PALETTE, CATEGORY_PALETTE].some((start) => hasColorsOf(palette, start) && palette.color === start.color) &&
    !Object.keys(palette.categoryColors).length &&
    !palette.categoryOpacities.length
  );
}

/**
 * What changes with a map layer's palette type. Categories start on colors that are easy to tell apart and
 * the other types on a ramp, so a starting palette moves to the matching one. A picked palette stays.
 */
export function paletteForStyle(palette: ColorModeConfig, style: PaletteStyle): Partial<ColorModeConfig> | null {
  const toCategory = style === "Per Category";
  if (toCategory === (palette.style === "Per Category")) return null;
  const [from, to] = toCategory ? [VALUE_PALETTE, CATEGORY_PALETTE] : [CATEGORY_PALETTE, VALUE_PALETTE];
  if (!hasColorsOf(palette, from)) return null;
  return { ...to, color: palette.color === from.color ? to.color : palette.color };
}

export function isValueFilled(o: Opt, value: unknown): boolean {
  if (o.type === "toggle") return true;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return !Number.isNaN(value);
  if (value && typeof value === "object") return Object.keys(value as object).length > 0;
  return value !== undefined && value !== null && value !== "";
}

function isOptSatisfied(o: Opt, getVal: (o: Opt) => unknown): boolean {
  if (o.level !== "required") return true;
  return isValueFilled(o, getVal(o));
}

/** `allFields` resolves visibleWhen conditions that point at another tab. */
export function sectionHasErrors(fields: Opt[], getVal: (o: Opt) => unknown, allFields: Opt[] = fields): boolean {
  const getValByKey = (group: string, name: string) => {
    const dependency = allFields.find((field) => field.group === group && field.name === name);
    return dependency ? getVal(dependency) : "";
  };
  const visible = fields.filter((o) => isFieldVisible(o, getValByKey));
  if (visible.some((o) => o.level === "required" && !isOptSatisfied(o, getVal))) return true;
  const oneOfGroups = new Set(visible.flatMap((o) => (o.requiredOneOf ? [o.requiredOneOf] : [])));
  return [...oneOfGroups].some(
    (group) => !visible.some((o) => o.requiredOneOf === group && isValueFilled(o, getVal(o))),
  );
}

const SAMPLE_COLUMNS = allColumnNames();

/* config keys & defaults ------------------------------------------------ */
export type Config = Record<string, unknown>;

export const keyOf = (o: Opt) => `${o.group}::${o.name}`;

export function withPaletteCardinalityEdgeCase(
  series: PreviewSeries,
  edgeCase: PaletteCardinalityEdgeCase,
): PreviewSeries {
  if (!edgeCase) return series;
  const count = edgeCase === "more-values" ? 10 : 3;
  const sourceLabels = series.labels?.length
    ? series.labels
    : Array.from({ length: count }, (_, index) => `Category ${index + 1}`);
  const sourceValues = series.values?.length ? series.values : [62, 48, 76, 34, 68];
  const labels = Array.from(
    { length: count },
    (_, index) => sourceLabels[index] ?? `Category ${index + 1}`,
  );
  const values = Array.from(
    { length: count },
    (_, index) =>
      sourceValues[index % sourceValues.length] +
      (index >= sourceValues.length ? ((index * 7) % 19) - 9 : 0),
  );
  const next: PreviewSeries = {
    ...series,
    labels,
    values,
    colorCategories: labels,
  };

  if (series.groups?.length) {
    next.groups = Array.from({ length: count }, (_, index) => {
      const source = series.groups![index % series.groups!.length];
      return {
        ...source,
        name:
          index < series.groups!.length
            ? source.name
            : `Series ${index + 1}`,
        values: [...source.values],
      };
    });
  }
  if (series.mapPoints?.length) {
    next.mapPoints = Array.from({ length: count }, (_, index) => {
      const source = series.mapPoints![index % series.mapPoints!.length];
      const label = labels[index];
      return {
        ...source,
        id: `edge-${index}`,
        label,
        category: label,
        value: values[index],
        x: 14 + (index % 5) * 18,
        y: 24 + Math.floor(index / 5) * 42,
      };
    });
  }
  if (series.scatterPoints?.length) {
    next.scatterPoints = Array.from({ length: count }, (_, index) => ({
      ...series.scatterPoints![index % series.scatterPoints!.length],
      x: index + 1,
      y: values[index],
      category: labels[index],
    }));
  }
  if (series.polar?.length) {
    next.polar = Array.from({ length: count }, (_, index) => ({
      ...series.polar![index % series.polar!.length],
      direction: labels[index],
      colorCategory: labels[index],
    }));
  }
  if (series.ranges?.length) {
    next.ranges = Array.from({ length: count }, (_, index) => {
      const source = series.ranges![index % series.ranges!.length];
      return { ...source, label: labels[index] };
    });
  }
  if (series.availability?.length) {
    next.availability = Array.from({ length: count }, (_, index) => {
      const source = series.availability![index % series.availability!.length];
      return { ...source, label: labels[index] };
    });
  }
  if (series.kpiTiles?.length) {
    next.kpiTiles = Array.from({ length: count }, (_, index) => {
      const source = series.kpiTiles![index % series.kpiTiles!.length];
      return {
        ...source,
        label: labels[index],
        status: labels[index],
        value: String(values[index]),
      };
    });
  }
  return next;
}

/** Former Area styling fields now live under Colors; keep old keys readable. */
export const LEGACY_SETTING_KEYS: Record<string, string> = {
  "Colors::Line + Area colors": "Area styling::Line + Area colors",
  "Colors::Fill opacity": "Area styling::Fill opacity",
};

export type MarginsValue = {
  top: number;
  right: number;
  bottom: number;
  left: number;
  locked: boolean;
};

const defaultMargins = (): MarginsValue => ({
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  locked: true,
});

export function parseMargins(v: unknown): MarginsValue {
  if (v && typeof v === "object" && "top" in v && "locked" in v) {
    const m = v as MarginsValue;
    return {
      top: Number(m.top) || 0,
      right: Number(m.right) || 0,
      bottom: Number(m.bottom) || 0,
      left: Number(m.left) || 0,
      locked: Boolean(m.locked),
    };
  }
  const n = Number(v) || 0;
  return { top: n, right: n, bottom: n, left: n, locked: true };
}

export function splitMinMax(raw: unknown): { min: string; max: string } {
  const s = String(raw ?? "").trim();
  if (!s) return { min: "", max: "" };
  const m = s.match(/^(.*?)\s*(?:[/,–—]|\s-\s)\s*(.*)$/);
  if (m) return { min: m[1].trim(), max: m[2].trim() };
  return { min: s, max: "" };
}

export function joinMinMax(min: string, max: string) {
  if (!min.trim() && !max.trim()) return "";
  return `${min.trim()} / ${max.trim()}`;
}

export function isMinMaxNumber(o: Opt) {
  const n = o.name.toLowerCase();
  return n.includes("min/max") || (n.includes("range") && n.includes("min"));
}

export function isMultiToggle(o: Opt, values: string[]) {
  return (
    o.name.toLowerCase().includes("show") ||
    o.name.toLowerCase() === "content" ||
    values.some((v) => v.toLowerCase().startsWith("show "))
  );
}

export function multiChoices(o: Opt): string[] {
  return o.name === "Visible columns" ? SAMPLE_COLUMNS : o.values.length ? o.values : ["Field A", "Field B", "Field C"];
}

function defaultMulti(o: Opt): string[] {
  const values = multiChoices(o);
  if (isMultiToggle(o, values)) return [...values];
  if (o.name === "Visible columns") return [];
  return values.slice(0, Math.min(3, values.length));
}

export function isPaletteField(o: Opt): boolean {
  return o.type === "color" && o.name === "Palette" && (o.group === "Colors" || o.group === "Color");
}

function defaultSlider(o: Opt): number {
  const n = o.name.toLowerCase();
  if (n.includes("top n")) return 100;
  const range = o.desc.match(/(-?\d*\.?\d+)\s*[–—-]\s*(-?\d*\.?\d+)/);
  const def = o.desc.match(/Default\s+([\d.]+)/i);
  if (range && def) {
    const lo = parseFloat(range[1]);
    const hi = parseFloat(range[2]);
    const v = parseFloat(def[1]);
    if (hi !== lo) return ((v - lo) / (hi - lo)) * 100;
  }
  if (n.includes("opacity")) return 40;
  return 50;
}

export function isDataRangeScalingField(o: Opt) {
  return (
    (o.group === "Extrusion" && o.name === "Data range") ||
    (o.group === "Marker appearance" && o.name === "Marker size by data") ||
    (o.group === "Vehicles" && o.name === "Size stops")
  );
}

export function isZoomScalingField(o: Opt) {
  return /zoom scaling|disc scaling/i.test(o.name) || isDataRangeScalingField(o);
}

export function isUntouchedPlumePalette(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const palette = value as { style?: string; color?: string; paletteName?: string };
  return (
    palette.paletteName === WATER_PLUME_PALETTE.paletteName &&
    palette.style === WATER_PLUME_PALETTE.style &&
    palette.color?.toLowerCase() === WATER_PLUME_PALETTE.color.toLowerCase()
  );
}

function sliderPercentFor(o: Opt, value: number): number {
  const range = (o.desc ?? "").match(/(-?\d*\.?\d+)\s*[–—-]\s*(-?\d*\.?\d+)/);
  const lo = range ? parseFloat(range[1]) : 0;
  const hi = range ? parseFloat(range[2]) : 100;
  if (hi === lo) return 0;
  return Math.round(((value - lo) / (hi - lo)) * 100);
}

/** Unset Water Surfaces fields use the Plume catalog default. Spill and Current swap in their own until the control is moved. */
export function waterSurfaceModeDefault(visualId: string, mode: unknown, o: Opt): unknown {
  if (visualId !== "water-surfaces") return undefined;
  if (mode === "Current" && o.group === "Surface Style" && o.name === "Opacity") return sliderPercentFor(o, 0.3);
  if (mode === "Spill" && o.group === "Stems" && o.name === "Max height") return sliderPercentFor(o, 24000);
  if (mode === "Spill" && o.group === "Stems" && o.name === "Fade start zoom") return sliderPercentFor(o, 7);
  if (mode === "Spill" && o.group === "Stems" && o.name === "Hidden by zoom") return sliderPercentFor(o, 9.5);
  if (mode === "Current" && o.group === "Color" && o.name === "Palette") return WATER_CURRENT_PALETTE;
  if (mode === "Spill" && o.group === "Color" && o.name === "Palette") return WATER_SPILL_PALETTE;
  return undefined;
}

/** Map layers start on one color. They have no Shades subtab, so it is the matching Opacity preset. */
const VALUE_PALETTE = {
  paletteFamily: DEFAULT_COLOR_MODE.paletteFamily,
  color: DEFAULT_COLOR_MODE.color,
  paletteName: OPACITY_PRESETS[0].name,
  colors: OPACITY_PRESETS[0].colors,
};

const CATEGORICAL_PALETTE = PRESETS.find((preset) => preset.type === "Categorical")!;
/** Starting colors when a map layer opens on its categories. */
const CATEGORY_PALETTE = {
  paletteName: CATEGORICAL_PALETTE.name,
  paletteFamily: "Categorical" as const,
  colors: CATEGORICAL_PALETTE.colors,
  color: CATEGORICAL_PALETTE.colors[0],
};

function mapPaletteDefault(visualId: string | undefined) {
  if (visualId === "map-area") return { ...CATEGORY_PALETTE, style: "Per Category" as const };
  return visualTypeById(visualId ?? "")?.category === "map-layer" ? VALUE_PALETTE : null;
}

export function defaultFor(o: Opt, visualId?: string): unknown {
  if (o.defaultValue !== undefined) return o.defaultValue;
  switch (o.type) {
    case "toggle":
      return o.def !== false;
    case "segmented":
    case "tiles":
    case "steps":
      return o.values[0] ?? "";
    case "posgrid":
      return "top-left";
    case "slider":
      return defaultSlider(o);
    case "margins":
      return defaultMargins();
    case "number":
      return o.name.toLowerCase().includes("range") ? "" : "24";
    case "color":
      return isPaletteField(o)
        ? {
            ...DEFAULT_COLOR_MODE,
            ...mapPaletteDefault(visualId),
            gradientAxis: defaultGradientAxisForVisual(visualId ?? "vertical-bar"),
            stops: DEFAULT_COLOR_MODE.stops.map((s) => ({ ...s })),
          }
        : BRAND;
    case "iconList":
      return {};
    case "colorPair":
      return { stroke: BRAND, fill: BRAND };
    case "multi":
      return defaultMulti(o);
    case "repeatable":
      if (isZoomScalingField(o)) return { ...DEFAULT_ZOOM_SCALING, stops: DEFAULT_ZOOM_SCALING.stops.map((s) => ({ ...s })) };
      if (o.name === "Status → tile accent color") {
        return uniqueValues("status").map((label) => ({
          min: "",
          max: "",
          color: KPI_TONE_COLORS[kpiStatusTone(label)],
          label,
          opacity: 100,
        }));
      }
      if (o.name === "Color thresholds") {
        return [
          { min: "", max: "", color: "#f87171", label: "At risk", opacity: 100 },
          { min: "", max: "", color: "#fbbf24", label: "Watch", opacity: 100 },
          { min: "", max: "", color: "#34d399", label: "On track", opacity: 100 },
        ];
      }
      return DEFAULT_REPEATABLE.map((r) => ({ ...r }));
    case "gradient":
      return DEFAULT_GRADIENT.map((r) => ({ ...r }));
    case "dropdown":
      return o.values[0] ?? "";
    case "field":
      return defaultMapColumn(visualId, o.group, o.name) ?? "";
    case "text":
    default:
      return "";
  }
}

/* slider display value derived from the option's range description */
export function sliderScale(o: Opt): {
  lo: number;
  hi: number;
  ticks: number;
  step: number;
  unit: string;
  hasRange: boolean;
} {
  const desc = o.desc ?? "";
  const range = desc.match(/(-?\d*\.?\d+)\s*[–—-]\s*(-?\d*\.?\d+)/);
  const stepMatch = desc.match(/step\s+(-?\d*\.?\d+)/i);
  const lo = range ? parseFloat(range[1]) : 0;
  const hi = range ? parseFloat(range[2]) : 100;
  const span = hi - lo;
  let unit = "";
  if (/%/.test(desc)) unit = "%";
  else if (/\bpx\b/i.test(desc)) unit = "px";
  else if (desc.includes("°")) unit = "°";
  else if (/\(m\)/i.test(o.name) || /\bm\b/i.test(desc)) unit = "m";

  let step = stepMatch ? parseFloat(stepMatch[1]) : 0;
  /* 0–1 ranges are continuous (opacity/ratio), not a 2-stop toggle. */
  if (!step && Number.isInteger(lo) && Number.isInteger(hi) && span > 1 && span <= 12) step = 1;
  const ticks = step > 0 && span > 0 ? Math.round(span / step) + 1 : 0;
  return { lo, hi, ticks: ticks >= 2 && ticks <= 12 ? ticks : 0, step, unit, hasRange: Boolean(range) };
}

export function decimalsOf(n: number): number {
  return String(n).split(".")[1]?.length ?? 0;
}

/** Slider opacity readouts are real percentages, whatever range the desc declares. */
export function opacityPercent(o: Opt, pct: number): number {
  const { unit, hasRange } = sliderScale(o);
  if (!hasRange) return pct;
  const v = sliderValue(o, pct);
  return unit === "%" ? v : v * 100;
}

export function opacityPercentToSlider(o: Opt, percent: number): number {
  const { lo, hi, unit, hasRange } = sliderScale(o);
  if (!hasRange || hi === lo) return Math.max(0, Math.min(100, percent));
  const real = unit === "%" ? percent : percent / 100;
  return ((Math.max(lo, Math.min(hi, real)) - lo) / (hi - lo)) * 100;
}

export function sliderValue(o: Opt, pct: number): number {
  const { lo, hi, ticks, step } = sliderScale(o);
  const t = Math.max(0, Math.min(100, pct)) / 100;
  if (ticks >= 2) {
    const idx = Math.round(t * (ticks - 1));
    return lo + (idx / (ticks - 1)) * (hi - lo);
  }
  const raw = lo + t * (hi - lo);
  return step > 0 ? Math.min(hi, lo + Math.round((raw - lo) / step) * step) : raw;
}

export function sliderDisplay(o: Opt, pct: number) {
  const { lo, hi, ticks, step, unit } = sliderScale(o);
  const val = sliderValue(o, pct);
  const def = (o.desc ?? "").match(/Default\s+(-?\d*\.?\d+)/i);
  const decimals =
    step > 0
      ? decimalsOf(step)
      : Math.max(
          def ? decimalsOf(parseFloat(def[1])) : 0,
          hi <= 1 ? 2 : 0,
          ticks && (hi - lo) / (ticks - 1) < 1 ? 1 : 0,
        );
  const formatted = decimals === 0 ? String(Math.round(val)) : val.toFixed(decimals);
  if (!unit) return formatted;
  return unit === "°" || unit === "%" ? `${formatted}${unit}` : `${formatted} ${unit}`;
}

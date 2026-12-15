/**
 * Area fill pattern: the asset builder fields resolved to real values, and
 * their translation to the Map 3D `areaPattern` config. The SVG preview and
 * the live map both read from here so they agree.
 */

import type { Opt } from "./chartModel";
import type { AreaPatternSettings } from "./map3d/types";
import { fieldsForVisual } from "./visualSettingsCatalog";

type Cfg = (group: string, name: string, fallback: unknown) => unknown;

export type AreaFill = "Solid" | "Diagonal" | "Plus" | "X" | "Circle" | "Dot";

export type AreaPatternFields = {
  fill: AreaFill;
  sizeFromData: boolean;
  /** CSS pixels between repeats. */
  patternSpacing: number;
  /** CSS pixels at the top of the value range. */
  patternStroke: number;
};

const GROUP = "Color";
const FILLS: AreaFill[] = ["Solid", "Diagonal", "Plus", "X", "Circle", "Dot"];

let areaFields: Opt[] | null = null;
function field(name: string): Opt | undefined {
  areaFields ??= fieldsForVisual("map-area");
  return areaFields.find((o) => o.group === GROUP && o.name === name);
}

/** Slider fields store 0–100; the real range, step and default come from the catalog description. */
function slider(cfg: Cfg, name: string): number {
  const desc = field(name)?.desc ?? "";
  const range = desc.match(/(-?\d*\.?\d+)\s*[–—-]\s*(-?\d*\.?\d+)/);
  const def = desc.match(/Default\s+(-?[\d.]+)/i);
  const lo = range ? parseFloat(range[1]) : 0;
  const hi = range ? parseFloat(range[2]) : 100;
  const fallback = def ? parseFloat(def[1]) : lo;
  const stepMatch = desc.match(/step\s+(-?\d*\.?\d+)/i);
  const step = stepMatch ? parseFloat(stepMatch[1]) : 0;
  const pct = Number(cfg(GROUP, name, ((fallback - lo) / (hi - lo || 1)) * 100));
  if (!Number.isFinite(pct)) return fallback;
  const raw = lo + (Math.max(0, Math.min(100, pct)) / 100) * (hi - lo);
  return step > 0 ? Math.min(hi, lo + Math.round((raw - lo) / step) * step) : raw;
}

export function areaPatternFields(cfg: Cfg): AreaPatternFields {
  const fill = cfg(GROUP, "Fill", field("Fill")?.defaultValue ?? "Solid");
  const sizeOpt = field("Size from data");
  const size = cfg(GROUP, "Size from data", sizeOpt ? sizeOpt.def !== false : true);
  return {
    fill: FILLS.includes(fill as AreaFill) ? (fill as AreaFill) : "Solid",
    sizeFromData: size === true || size === "true",
    patternSpacing: slider(cfg, "Pattern spacing (px)"),
    patternStroke: slider(cfg, "Max thickness (px)"),
  };
}

export function areaPatternConfigFromSettings(cfg: Cfg): AreaPatternSettings {
  const s = areaPatternFields(cfg);
  return {
    pattern: s.fill.toLowerCase() as AreaPatternSettings["pattern"],
    patternSpacing: s.patternSpacing,
    patternStroke: s.patternStroke,
    patternFromValue: s.sizeFromData,
  };
}

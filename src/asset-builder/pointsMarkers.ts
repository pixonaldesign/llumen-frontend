/** What the Points settings draw: the story's own markers, each with the color, icon and size its data gives it. */
import { RISK_MARKERS } from "../llumen-assistant/markers/riskAreas";
import {
  DEFAULT_DESIGN,
  SOLID_FORMS,
  SOLID_IDS,
  type DiscFill,
  type MarkerDesign,
} from "../llumen-assistant/markers/markerDesign";
import { isIconName, type IconName, type IconWeight } from "../llumen-assistant/markers/markerIcons";
import { SHAPE_IDS, markerShape } from "../llumen-assistant/markers/markerShapes";
import type { MarkerLook } from "../llumen-assistant/markers/RiskMarkerLayer";
import { MOCK_DATASET, columnLabel, type MockRow } from "./mockDataset";
import { asColorMode, asRecord, asStringArray, asZoomScaling, colorWithOpacityPercent, mixHex, sampleZoomScale, type ColorModeConfig } from "./previewTheme";
import { defaultFor, sliderValue } from "./settingValues";
import { fieldsForVisual } from "./visualSettingsCatalog";
import { categoriesOf } from "./pointsDefaults";
import type { Opt } from "./chartModel";

type Cfg = (group: string, name: string, fallback: unknown) => unknown;
type Range = { min: number; max: number };

/** The story's places, carrying the sample data's rows. `share` runs from its lowest value to its highest. */
const peak = Math.max(...RISK_MARKERS.map(({ value }) => value));
const floor = Math.min(...RISK_MARKERS.map(({ value }) => value));
const SAMPLE_POINTS: { id: string; at: [number, number]; share: number; row: MockRow }[] = RISK_MARKERS.map(({ id, at, value }, i) => ({
  id,
  at: at as [number, number],
  share: (value - floor) / (peak - floor),
  row: MOCK_DATASET.rows[(i * 7) % MOCK_DATASET.rows.length],
}));
export const POINT_MARKERS = SAMPLE_POINTS.map(({ id, at, share }) => ({ id, at, value: share }));
const POINT_OF = new Map(SAMPLE_POINTS.map((point) => [point.id, point]));

let fields: Map<string, Opt> | null = null;
const field = (group: string, name: string) =>
  (fields ??= new Map(fieldsForVisual("points").map((o) => [`${o.group}::${o.name}`, o]))).get(`${group}::${name}`)!;

/** Reads a setting in its own units, or its default. */
function reader(cfg: Cfg) {
  const raw = (group: string, name: string) => cfg(group, name, defaultFor(field(group, name), "points"));
  return {
    raw,
    text: (group: string, name: string) => String(raw(group, name) ?? ""),
    on: (group: string, name: string) => [true, "true"].includes(raw(group, name) as boolean),
    number: (group: string, name: string) => sliderValue(field(group, name), Number(raw(group, name))),
  };
}
type Reader = ReturnType<typeof reader>;

const hex = (color: string, fallback: string) => (/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(color) ? color : fallback);
const iconOf = (name: string): IconName => (isIconName(name) ? name : "MapPin");

/** The design every marker shares. */
function designFrom({ text, on, number }: Reader): MarkerDesign {
  const base = DEFAULT_DESIGN;
  const color = hex(text("Color", "Marker color"), base.color);
  return {
    kind: text("Marker Shape", "Marker type") === "3D" ? "3d" : "2d",
    solid: { shape: SOLID_IDS.find((id) => SOLID_FORMS[id].name === text("Marker Shape", "3D shape")) ?? base.solid.shape, byRisk: false },
    shape: SHAPE_IDS.find((id) => markerShape(id).name === text("Marker Shape", "2D shape")) ?? base.shape,
    style: text("Marker appearance", "Style") === "Outline" ? "outline" : "solid",
    color,
    size: number("Marker appearance", "Marker size"),
    stroke: number("Marker appearance", "Stroke width"),
    strokeColor: hex(text("Color", "Stroke color"), base.strokeColor),
    flat: on("Marker Shape", "Flat perspective"),
    tip: { on: on("Marker Shape", "Pointed tip"), length: number("Marker Shape", "Tip length") },
    icon: {
      on: !on("Marker Shape", "Empty filled shape (no icon)"),
      name: iconOf(text("Marker Shape", "Icons")),
      weight: text("Marker appearance", "Icon weight").toLowerCase() as IconWeight,
      size: number("Marker appearance", "Icon size"),
      color: text("Color", "Icon color") === "Custom" ? hex(text("Color", "Custom icon color"), "#ffffff") : null,
    },
    stick: {
      on: on("Marker appearance", "Stick"),
      length: number("Marker appearance", "Stick length"),
      width: number("Marker appearance", "Stick thickness"),
      color: hex(text("Color", "Stick color"), base.stick.color),
      opacity: number("Marker appearance", "Stick opacity"),
    },
    disc: {
      on: on("Ground disc", "Show ground disc"),
      fill: text("Ground disc", "Fill style").toLowerCase() as DiscFill,
      color: text("Ground disc", "Disc color") === "Custom" ? hex(text("Ground disc", "Custom disc color"), base.disc.color) : color,
      radius: number("Ground disc", "Disc radius"),
      opacity: number("Ground disc", "Disc fill opacity"),
    },
  };
}

type Stop = { value: number; color: string; opacity: number };

/** The palette's stops in data units. One never opened has none yet, so its colors spread evenly over the data. */
function stopsOf(palette: ColorModeConfig, range: Range): Stop[] {
  if (palette.style === "Gradient" || palette.style === "Steps") return [...palette.stops].sort((a, b) => a.value - b.value);
  const last = Math.max(1, palette.colors.length - 1);
  return palette.colors.map((color, i) => ({ value: range.min + ((range.max - range.min) * i) / last, color, opacity: 100 }));
}

const faded = ({ color, opacity }: Pick<Stop, "color" | "opacity">) =>
  opacity >= 100 ? color : colorWithOpacityPercent(color.slice(0, 7), opacity);

export function colorAtValue(palette: ColorModeConfig, range: Range, value: number): string {
  const stops = stopsOf(palette, range);
  const [first, last] = [stops[0], stops[stops.length - 1]];
  if (palette.style === "Steps") return faded(stops.filter((stop) => stop.value <= value).at(-1) ?? first);
  const at = palette.gradientReverse ? first.value + last.value - value : value;
  if (at <= first.value) return faded(first);
  const next = stops.findIndex((stop) => stop.value >= at);
  if (next < 0) return faded(last);
  const [from, to] = [stops[next - 1], stops[next]];
  const t = (at - from.value) / (to.value - from.value || 1);
  return faded({ color: mixHex(from.color.slice(0, 7), to.color.slice(0, 7), t), opacity: from.opacity + (to.opacity - from.opacity) * t });
}

/** A category a list doesn't name takes its Other. */
const fromList = (list: Record<string, string>, label: string) => list[label] ?? list.Other ?? "";

/** How one marker differs from the shared design: `value` in the data's units, `share` of the way up its range. */
function markerFrom(settings: Reader, design: MarkerDesign, range: Range) {
  const { raw, text, on, number } = settings;
  const source = text("Color", "Color Source");
  const palette = asColorMode(raw("Color", "Palette"));
  const colors = asRecord(raw("Color", "Categorical color stops + Other"));
  const colorColumn = text("Color", "Color by category field");
  const iconColumn = text("Marker Shape", "Icon category field");
  const icons = asRecord(raw("Marker Shape", "Icon by category"));
  const byCategory = text("Marker Shape", "Icon mode") === "By category";
  const ownDisc = text("Ground disc", "Disc color") === "Custom";
  const sized = on("Marker appearance", "Size by data");
  const [smallest, largest] = [number("Marker appearance", "Smallest size"), number("Marker appearance", "Largest size")];
  return (share: number, category: (column: string) => string): MarkerDesign => {
    const color =
      source === "Value"
        ? colorAtValue(palette, range, range.min + share * (range.max - range.min))
        : source === "Type"
          ? hex(fromList(colors, category(colorColumn)), design.color)
          : design.color;
    return {
      ...design,
      color,
      size: design.size * (sized ? smallest + (largest - smallest) * share : 1),
      icon: byCategory ? { ...design.icon, name: iconOf(fromList(icons, category(iconColumn))) } : design.icon,
      disc: ownDisc ? design.disc : { ...design.disc, color },
    };
  };
}

export type PointsLegend = {
  title: string;
  design: MarkerDesign;
  items?: { label: string; color: string }[];
  /** Colors from the lowest value to the highest; `steps` keeps them apart. */
  ramp?: { colors: string[]; steps: boolean; from: string; to: string };
};

export type PointsView = { look: MarkerLook; legend: PointsLegend | null };

const spell = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 1 });

/** How far out the map must be before Level of distance has thinned the markers in full. */
const THIN_ZOOMS = [15.5, 13] as const;

export function pointsView(cfg: Cfg, dataRange: Range | null): PointsView {
  const settings = reader(cfg);
  const { raw, text, on, number } = settings;
  const range = dataRange ?? { min: 0, max: 100 };
  const design = designFrom(settings);
  const own = markerFrom(settings, design, range);
  const zoomScaling = asZoomScaling(raw("Zoom Scaling", "Zoom scaling"));
  const discScaling = asZoomScaling(raw("Ground disc", "Ground disc scaling"));
  const thinning = number("Advanced", "Level of distance (zoom visibility)") / 100;
  const tips = on("Tooltips", "Show tooltips") ? asStringArray(raw("Tooltips", "Tooltip content fields")) : [];
  const source = text("Color", "Color Source");

  const look: MarkerLook = {
    design,
    each: new Map(SAMPLE_POINTS.map(({ id, share, row }) => [id, own(share, (column) => String(row[column] ?? ""))])),
    atZoom: (zoom) => ({
      marker: Math.max(0.05, sampleZoomScale(zoomScaling, zoom)),
      disc: Math.max(0, sampleZoomScale(discScaling, zoom)),
      share: 1 - thinning * Math.min(1, Math.max(0, (THIN_ZOOMS[0] - zoom) / (THIN_ZOOMS[0] - THIN_ZOOMS[1]))),
    }),
    card: ({ id }) => {
      const point = POINT_OF.get(id);
      if (!point || !tips.length) return null;
      const value = range.min + point.share * (range.max - range.min);
      const whole = Number.isInteger(range.min) && Number.isInteger(range.max);
      const said = (column: string) => (column === "value" ? spell(whole ? Math.round(value) : value) : String(point.row[column] ?? ""));
      return {
        label: tips.map(said).join(", "),
        title: tips.includes("name") ? said("name") : undefined,
        rows: tips.filter((column) => column !== "name").map((column) => [columnLabel(column), said(column)] as const),
      };
    },
    cardOn: "hover",
  };

  if (!on("Map Legend", "Show legend in Map Data")) return { look, legend: null };
  if (source === "Value") {
    const palette = asColorMode(raw("Color", "Palette"));
    const steps = palette.style === "Steps";
    const colors = steps
      ? stopsOf(palette, range).map(faded)
      : Array.from({ length: 9 }, (_, i) => colorAtValue(palette, range, range.min + ((range.max - range.min) * i) / 8));
    return { look, legend: { title: columnLabel("value"), design, ramp: { colors, steps, from: spell(range.min), to: spell(range.max) } } };
  }
  if (source === "Type") {
    const column = text("Color", "Color by category field");
    const colors = asRecord(raw("Color", "Categorical color stops + Other"));
    const labels = column ? categoriesOf(column).slice(0, -1) : ["Other"];
    return {
      look,
      legend: { title: column ? columnLabel(column) : "Type", design, items: labels.map((label) => ({ label, color: fromList(colors, label) || design.color })) },
    };
  }
  return { look, legend: { title: "Points", design, items: [{ label: "Location", color: design.color }] } };
}

/** The markers of a still preview, which has points of its own. */
export function pointsDesigns(cfg: Cfg, points: readonly { value: number; category: string; status: string }[]): MarkerDesign[] {
  const settings = reader(cfg);
  const values = points.map(({ value }) => value);
  const range = { min: Math.min(...values), max: Math.max(...values) };
  const own = markerFrom(settings, designFrom(settings), range);
  return points.map(({ value, category, status }) =>
    own((value - range.min) / (range.max - range.min || 1), (column) => (column === "status" ? status : category)),
  );
}

/**
 * Builder settings → what the live map preview draws: a Map 3D playground config
 * (`llumen default 2.json` with the builder fields on top), or a flat overlay for
 * Arcs, Links, Discs, Wind and 2D points. Colors always follow the color panel.
 */

import llumenDefault from "./map3d/configs/llumen-default-2.json";
import { fillPatternFields, map3dFillPattern } from "./fillPatternSettings";
import {
  parseConfigJson,
  sanitizeAreaPattern,
  sanitizeDustStorm,
  sanitizeFlood,
  sanitizeOilSpill,
  sanitizeWaterGradient,
  DEFAULT_FLOOD,
} from "./map3d/configIO";
import type { FloodSimSource, PlaygroundConfig, PrimitiveType } from "./map3d/types";
import type { Opt } from "./chartModel";
import { heatmapConfigFromSettings } from "./heatmapSettings";
import { paletteCategoryColors, stopColor, valueRamp, type MapColors } from "./mapColors";
import type { MapDummyData } from "./mapDummyData";
import { categoryIcons } from "./markerIcons";
import type { FlatMarkers, MapOverlay } from "./mapOverlay";
import {
  asColorMode,
  asRecord,
  asZoomScaling,
  opacityPercentFromColor,
  sampleZoomScale,
  stripHexAlpha,
  type ColorModeConfig,
} from "./previewTheme";
import { asVehicleType, baseModel, VEHICLE_TYPES, type AltitudeUnit, type SpeedUnit, type VehicleLayer } from "./vehicleLayer";
import { fieldsForVisual, MODEL_SHAPES } from "./visualSettingsCatalog";
import {
  floodConfigFromSettings,
  oilSpillConfigFromSettings,
  waterGradientConfigFromSettings,
  waterSurfaceSettings,
} from "./waterSurfaceSettings";

type Cfg = (group: string, name: string, fallback: unknown) => unknown;

/** What the settings panel already derived from the visual's sample table. */
export type LiveMapData = {
  table: MapDummyData | null;
  categories: string[];
  range: { min: number; max: number } | null;
};

export type LiveMapScene = {
  /** A Map 3D dataset, or the sample table's id when `table` is set. */
  datasetId: string;
  config: PlaygroundConfig;
  /** Present for visuals that draw their sample table; null while it loads. */
  table?: MapDummyData | null;
  /** Flat layers drawn instead of the 3D scene. */
  overlay?: MapOverlay | null;
  /** What each vehicle of a Vehicles layer adds to a plain marker. */
  vehicles?: VehicleLayer;
};

const parsedDefault = parseConfigJson(llumenDefault);

/** Flag aura stays off until the Map 3D flags are finished; the JSON keeps its intended look. */
const LLUMEN_DEFAULT_CONFIG: PlaygroundConfig = {
  ...parsedDefault,
  flagAura: { ...parsedDefault.flagAura, enabled: false },
};

const fieldCache = new Map<string, Opt[]>();
function field(visualId: string, group: string, name: string): Opt | undefined {
  let fields = fieldCache.get(visualId);
  if (!fields) {
    fields = fieldsForVisual(visualId);
    fieldCache.set(visualId, fields);
  }
  return fields.find((o) => o.group === group && o.name === name);
}

/** Slider fields store 0–100; the real range and default come from the catalog description. */
function slider(visualId: string, cfg: Cfg, group: string, name: string): number {
  const desc = field(visualId, group, name)?.desc ?? "";
  const range = desc.match(/(-?\d*\.?\d+)\s*[–—-]\s*(-?\d*\.?\d+)/);
  const def = desc.match(/Default\s+(-?[\d.]+)/i);
  const lo = range ? parseFloat(range[1]) : 0;
  const hi = range ? parseFloat(range[2]) : 100;
  const fallback = def ? parseFloat(def[1]) : lo;
  const pct = Number(cfg(group, name, ((fallback - lo) / (hi - lo || 1)) * 100));
  if (!Number.isFinite(pct)) return fallback;
  return lo + (Math.max(0, Math.min(100, pct)) / 100) * (hi - lo);
}

function text(visualId: string, cfg: Cfg, group: string, name: string): string {
  const fallback = field(visualId, group, name)?.defaultValue;
  const v = cfg(group, name, fallback);
  return typeof v === "string" && v ? v : String(fallback ?? "");
}

/**
 * A mapped column the 3D file carries as a feature property, or the fallback.
 * The builder's default tables (mapDummyData) use the same property names.
 */
function liveColumn(cfg: Cfg, group: string, name: string, properties: readonly string[], fallback: string): string {
  const v = cfg(group, name, "");
  return typeof v === "string" && properties.includes(v) ? v : fallback;
}

const VEHICLE_NUMBERS = ["speed_kmh", "bearing"] as const;
const VEHICLE_CATEGORIES = ["vehicle_type", "highway", "name", "id"] as const;
const AIRCRAFT_NUMBERS = [...VEHICLE_NUMBERS, "altitude_ft", "ground_speed_kt", "vertical_speed_fpm"] as const;
const AIRCRAFT_CATEGORIES = ["vehicle_type", "aircraft_type", "name", "id"] as const;
const COUNTRY_NUMBERS = ["POP_EST", "GDP_MD"] as const;
const COUNTRY_CATEGORIES = ["CONTINENT", "SUBREGION", "INCOME_GRP", "NAME", "ADM0_A3"] as const;

/** The column a layer's categories come from, for its colors and its icons. */
const categoryColumn = (cfg: Cfg, properties: readonly string[], fallback: string) =>
  liveColumn(cfg, "Color", "Color by category field", properties, fallback);

const tableCategory = (cfg: Cfg, { dataset, geo }: MapDummyData) =>
  categoryColumn(
    cfg,
    dataset.columns.filter((column) => column.type !== "geometry").map((column) => column.name),
    geo.category,
  );

type Explicit = Record<string, unknown>;
const isSet = (explicit: Explicit, group: string, name: string) =>
  explicit[`${group}::${name}`] !== undefined;

/** Category and value colors, read from the same settings and labels the color panel shows. */
function mapColors(cfg: Cfg, data: LiveMapData, valueProperty: string, categoryProperty: string): MapColors {
  const palette = asColorMode(cfg("Color", "Palette", undefined));
  if (palette.style === "Per Category") {
    return {
      mode: "categorical",
      property: categoryProperty,
      byCategory: paletteCategoryColors(palette, data.categories),
      rest: palette.colors,
    };
  }
  if (palette.style === "Single") return { mode: "none", color: stopColor(palette.color, palette.opacity) };
  return { mode: "value", property: valueProperty, ramp: valueRamp(palette, data.range) };
}

function withColor(base: PlaygroundConfig, colors: MapColors): PlaygroundConfig {
  if (colors.mode === "none") {
    const opacity = opacityPercentFromColor(colors.color) / 100;
    return {
      ...base,
      colorMode: "none",
      colorProperty: null,
      opacityRandomMin: opacity,
      opacityRandomMax: opacity,
      material: { ...base.material, color: stripHexAlpha(colors.color) },
    };
  }
  // The material color multiplies per-feature colors, so it stays white under them.
  const material = { ...base.material, color: "#ffffff" };
  if (colors.mode === "value") {
    return { ...base, colorMode: "value", colorProperty: colors.property, colorRamp: colors.ramp, material };
  }
  return {
    ...base,
    colorMode: "categorical",
    colorProperty: colors.property,
    colorRamp: colors.rest,
    categoryColors: colors.byCategory,
    material,
  };
}

const SHAPE_PRIMITIVE: Record<string, PrimitiveType> = {
  Sphere: "icosphere",
  Cube: "pillar",
  Cone: "octahedron",
};

function markerPrimitive(cfg: Cfg): PrimitiveType {
  const shape = text("points", cfg, "Marker Shape", "3D shape");
  const kind = MODEL_SHAPES.find((option) => option.shape === shape);
  if (!kind) return SHAPE_PRIMITIVE[shape] ?? "icosphere";
  const picked = text("points", cfg, "Marker Shape", kind.setting);
  return kind.models.find(({ label }) => label === picked)?.id ?? kind.start;
}

function markerLod(visualId: string, cfg: Cfg, base: PlaygroundConfig): PlaygroundConfig["markerLod"] {
  const lod = slider(visualId, cfg, "Advanced", "Level of distance (zoom visibility)");
  if (lod <= 0) return base.markerLod;
  return { ...base.markerLod, enabled: true, maxFull3d: Math.max(50, Math.round(base.markerLod.maxFull3d * (1 - lod / 100))) };
}

const VEHICLES = "amsterdam_ground_vehicles";

function pillarsScene(cfg: Cfg, data: LiveMapData): LiveMapScene {
  const base = LLUMEN_DEFAULT_CONFIG;
  const maxHeight = slider("pillars", cfg, "Size", "Max Height");
  const valueProperty = liveColumn(cfg, "Mapping", "Value", VEHICLE_NUMBERS, "speed_kmh");
  const config: PlaygroundConfig = {
    ...withColor(base, mapColors(cfg, data, valueProperty, categoryColumn(cfg, VEHICLE_CATEGORIES, "vehicle_type"))),
    datasetId: VEHICLES,
    pointVisual: "marker",
    primitive: "pillar",
    pointScaleProfile: "local",
    valueProperty,
    localHeightScale: base.localHeightScale * (maxHeight / 3000),
  };
  return { datasetId: config.datasetId, config };
}

const pointCategory = (cfg: Cfg) => categoryColumn(cfg, VEHICLE_CATEGORIES, "vehicle_type");

function groundDisc(cfg: Cfg): FlatMarkers["groundDisc"] {
  if (cfg("Ground disc", "Show ground disc", true) === false) return null;
  const scaling = asZoomScaling(cfg("Ground disc", "Ground disc scaling", undefined));
  const growth = Math.max(0.3, Math.min(2, sampleZoomScale(scaling, 350) / 10));
  return {
    filled: text("points", cfg, "Ground disc", "Fill style") !== "None",
    radiusPx: 15 * slider("points", cfg, "Ground disc", "Disc radius multiplier") * growth,
    opacity: slider("points", cfg, "Ground disc", "Disc fill opacity"),
  };
}

function flatMarkers(cfg: Cfg, colors: MapColors, size: number, categories: string[]): FlatMarkers {
  const iconShown = cfg("Marker Shape", "Show icon", true) !== false;
  const byCategory = text("points", cfg, "Marker Shape", "Icon mode") === "By category";
  return {
    kind: "markers",
    colors,
    value: "speed_kmh",
    shape: text("points", cfg, "Marker Shape", "2D shape") as FlatMarkers["shape"],
    icon: !iconShown
      ? null
      : byCategory
        ? { property: pointCategory(cfg), byCategory: categoryIcons(categories, asRecord(cfg("Marker Shape", "Category icons", {}))) }
        : text("points", cfg, "Marker Shape", "Icons"),
    stem: parseFloat(text("points", cfg, "Marker appearance", "Stem height")) || 2,
    radiusPx: 6 + size * 4,
    sizeByData: asZoomScaling(cfg("Marker appearance", "Marker size by data", undefined)),
    groundDisc: groundDisc(cfg),
  };
}

function pointsScene(cfg: Cfg, data: LiveMapData): LiveMapScene {
  const base = LLUMEN_DEFAULT_CONFIG;
  const size = slider("points", cfg, "Marker appearance", "Point Size");
  const growth = size / 1.2;
  const primitive = markerPrimitive(cfg);
  const colors = mapColors(cfg, data, "speed_kmh", pointCategory(cfg));
  const config: PlaygroundConfig = {
    ...withColor(base, colors),
    datasetId: VEHICLES,
    pointVisual: "marker",
    primitive,
    pointScaleProfile: "local",
    valueProperty: "speed_kmh",
    localBaseScale: base.localBaseScale * growth,
    proportionalModels: false,
    clusterMarkers: false,
    markerLod: markerLod("points", cfg, base),
  };
  if (text("points", cfg, "Marker Shape", "Marker type") === "3D") return { datasetId: VEHICLES, config };
  return { datasetId: VEHICLES, config, overlay: flatMarkers(cfg, colors, size, data.categories) };
}

const VEHICLE_DATASETS = { Ground: VEHICLES, Sea: "amsterdam_watercraft", Air: "amsterdam_aircraft" } as const;

function vehicleLayer(cfg: Cfg): VehicleLayer {
  const pick = (group: string, name: string) => text("vehicles", cfg, group, name);
  const size = (group: string, name: string) => slider("vehicles", cfg, group, name);
  const isOn = (group: string, name: string, start: boolean) => cfg(group, name, start) === true;
  const column = (group: string, name: string) => String(cfg(group, name, "") ?? "");
  const type = asVehicleType(pick("Vehicles", "Type"));
  const air = type === "Air";
  const { setting, models, start } = VEHICLE_TYPES.find((option) => option.type === type)!;
  const picked = pick("Vehicles", setting);
  const indicator = pick("Grouping", air ? "Grouped aircraft indicator" : "Grouped indicator");
  return {
    type,
    model: models.find(({ label }) => label === picked)?.id ?? start,
    aircraftTypeField: air ? column("Mapping", "Aircraft type") : "",
    headingField: column("Mapping", "Heading"),
    sizeField: column("Vehicles", "Size by data"),
    sizeStops: asZoomScaling(cfg("Vehicles", "Size stops", field("vehicles", "Vehicles", "Size stops")?.defaultValue)),
    altitude:
      air && isOn("Altitude", "Use altitude", true)
        ? {
            field: column("Mapping", "Altitude"),
            unit: pick("Altitude", "Unit") as AltitudeUnit,
            scale: size("Altitude", "Altitude scale"),
            squash: isOn("Altitude", "Compress with zoom (experimental)", false),
          }
        : null,
    speed: {
      field: column("Mapping", "Ground speed"),
      unit: pick("Movement", "Speed unit") as SpeedUnit,
      moves: isOn("Movement", "Move between updates", true),
    },
    climbField: column("Mapping", "Vertical speed"),
    timeField: column("Mapping", "Position time"),
    stemMeters: !air && isOn("Stems", "Show stems", false) ? size("Stems", "Stem height") : null,
    dropLines: isOn("Altitude", "Drop lines", false),
    groundShadows: isOn("Altitude", "Ground shadows", true),
    disc:
      !air && isOn("Ground disc", "Show ground disc", true)
        ? {
            radius: size("Ground disc", "Disc radius multiplier"),
            fill: pick("Ground disc", "Fill style") as NonNullable<VehicleLayer["disc"]>["fill"],
            fillOpacity: size("Ground disc", "Disc fill opacity"),
            dashed: pick("Ground disc", "Border style") === "Dashed",
          }
        : null,
    grouping: isOn("Grouping", "Group nearby vehicles", true)
      ? {
          maxZoom: size("Grouping", "Stop grouping past zoom"),
          value: pick("Grouping", "Group value") === "Highest" ? "Highest" : "Average",
          count: indicator.toLowerCase().includes("count"),
          ring: indicator.includes("Ring"),
        }
      : null,
    avoidOverlaps: isOn("Grouping", "Avoid overlaps when enlarged", false),
  };
}

/**
 * Vehicles draw at their real size and stay readable when zoomed out, where nearby ones share a number chip.
 * Size scales how large they are out there.
 */
function vehiclesScene(cfg: Cfg, data: LiveMapData): LiveMapScene {
  const base = LLUMEN_DEFAULT_CONFIG;
  const vehicles = vehicleLayer(cfg);
  const air = vehicles.type === "Air";
  const growth = slider("vehicles", cfg, "Vehicles", "Size") / 1.2;
  const valueProperty = liveColumn(cfg, "Mapping", "Value", air ? AIRCRAFT_NUMBERS : VEHICLE_NUMBERS, "speed_kmh");
  const category = categoryColumn(cfg, air ? AIRCRAFT_CATEGORIES : VEHICLE_CATEGORIES, "vehicle_type");
  const datasetId = VEHICLE_DATASETS[vehicles.type];
  const config: PlaygroundConfig = {
    ...withColor(base, mapColors(cfg, data, valueProperty, category)),
    datasetId,
    pointVisual: "marker",
    primitive: baseModel(vehicles),
    pointScaleProfile: "local",
    valueProperty,
    proportionalModels: true,
    clusterMarkers: true,
    collisionAwareScaling: vehicles.avoidOverlaps,
    clusterRadiusPixels:
      base.clusterRadiusPixels * Math.max(1, growth) * slider("vehicles", cfg, "Grouping", "Group when closer than"),
    modelMinPixels: base.modelMinPixels * growth,
    modelMaxPixels: base.modelMaxPixels * growth,
  };
  return { datasetId, config, vehicles };
}

function areaScene(cfg: Cfg, data: LiveMapData): LiveMapScene {
  const base = LLUMEN_DEFAULT_CONFIG;
  const mode = text("map-area", cfg, "Extrusion", "Extrusion mode") || "None";
  const fixed = slider("map-area", cfg, "Extrusion", "Extrusion scaling");
  const valueProperty = liveColumn(cfg, "Mapping", "Value", COUNTRY_NUMBERS, "POP_EST");
  const categoryProperty = categoryColumn(cfg, COUNTRY_CATEGORIES, "CONTINENT");
  const config: PlaygroundConfig = {
    ...withColor(base, mapColors(cfg, data, valueProperty, categoryProperty)),
    datasetId: "countries",
    valueProperty,
    areaBaseHeight: mode === "Fixed height" ? base.areaBaseHeight * (fixed / 50) : base.areaBaseHeight,
    areaExtrusionScale: mode === "Data" ? base.areaExtrusionScale : 0,
    bevelEnabled: base.bevelEnabled,
    areaPattern: sanitizeAreaPattern(map3dFillPattern(fillPatternFields(cfg, "Color")), base.areaPattern),
  };
  return { datasetId: config.datasetId, config };
}

function heatmapScene(cfg: Cfg, explicit: Explicit): LiveMapScene {
  const base = LLUMEN_DEFAULT_CONFIG;
  const dust = sanitizeDustStorm(heatmapConfigFromSettings(cfg), base.dustStorm);
  const { colorLow, colorMid, colorHigh, colorExtreme } = base.dustStorm;
  const config: PlaygroundConfig = {
    ...base,
    datasetId: "dust_storm",
    pointVisual: "dust-storm",
    adaptiveZoomScaling: false,
    dustStorm: isSet(explicit, "Color", "Palette")
      ? dust
      : { ...dust, colorLow, colorMid, colorHigh, colorExtreme },
  };
  return { datasetId: config.datasetId, config };
}

function opaqueRamp(palette: ColorModeConfig): string[] {
  const stops = [...palette.stops].sort((a, b) => a.value - b.value).map((s) => stripHexAlpha(s.color));
  return stops.length >= 2 ? stops : palette.colors.map(stripHexAlpha);
}

const HIDDEN_STEM = { stemFadeStartZoom: 0, stemFadeEndZoom: 0.01 };

function floodSimSource(cfg: Cfg): FloodSimSource {
  const mapped = (name: string) => String(cfg("Mapping", name, "") ?? "");
  if (mapped("Rain rate")) return "rain";
  if (mapped("Inflow rate")) return "breach";
  if (mapped("Water level")) return "surge";
  return "rain";
}

function waterScene(cfg: Cfg): LiveMapScene | null {
  const base = LLUMEN_DEFAULT_CONFIG;
  const s = waterSurfaceSettings(cfg);
  if (s.mode === "Plume") {
    const w = waterGradientConfigFromSettings(cfg);
    const tinted = s.palette.style !== "Single";
    const config: PlaygroundConfig = {
      ...base,
      datasetId: "nyc_water_outfalls",
      pointVisual: "water-gradient",
      adaptiveZoomScaling: false,
      valueProperty: "of_size",
      colorMode: tinted ? "value" : "none",
      colorProperty: tinted ? "of_size" : null,
      colorRamp: tinted ? opaqueRamp(s.palette) : base.colorRamp,
      waterGradient: sanitizeWaterGradient(
        {
          ...w,
          color: w.color.slice(0, 7),
          stemMinHeightMeters: w.stemMinHeight,
          stemMaxHeightMeters: w.stemMaxHeight,
          stemFadeStartZoom: w.stemFadeStart,
          stemFadeEndZoom: w.stemFadeEnd,
          ...(w.showStem ? {} : HIDDEN_STEM),
        },
        base.waterGradient,
      ),
    };
    return { datasetId: config.datasetId, config };
  }
  if (s.mode === "Spill") {
    const o = oilSpillConfigFromSettings(cfg);
    const config: PlaygroundConfig = {
      ...base,
      datasetId: "oil_spill",
      pointVisual: "oil-spill",
      adaptiveZoomScaling: false,
      oilSpill: sanitizeOilSpill(
        {
          ...base.oilSpill,
          ...o,
          fillColor: o.fillColor.slice(0, 7),
          stemHeightMeters: o.stemHeight,
          stemFadeStartZoom: o.stemFadeStart,
          stemFadeEndZoom: o.stemFadeEnd,
        },
        base.oilSpill,
      ),
    };
    return { datasetId: config.datasetId, config };
  }
  if (s.mode === "Flood") {
    const f = floodConfigFromSettings(cfg);
    const config: PlaygroundConfig = {
      ...base,
      datasetId: "dubai_flood",
      pointVisual: "flood",
      adaptiveZoomScaling: false,
      flood: sanitizeFlood(
        { ...DEFAULT_FLOOD, ...f, simSource: floodSimSource(cfg), simRainRecorded: true },
        DEFAULT_FLOOD,
      ),
    };
    return { datasetId: config.datasetId, config };
  }
  return null;
}

/** Arcs, Links, Discs and Wind draw their sample table straight onto the map. */
function tableScene(data: LiveMapData, overlay: (table: MapDummyData) => MapOverlay): LiveMapScene {
  const { table } = data;
  return {
    datasetId: table?.dataset.id ?? "",
    config: LLUMEN_DEFAULT_CONFIG,
    table,
    overlay: table ? overlay(table) : null,
  };
}

const numberColumn = (cfg: Cfg, table: MapDummyData, name: string, fallback: string) =>
  liveColumn(
    cfg,
    "Mapping",
    name,
    table.dataset.columns.filter((column) => column.type === "number").map((column) => column.name),
    fallback,
  );

function arcsScene(cfg: Cfg, data: LiveMapData): LiveMapScene {
  return tableScene(data, (table) => ({
    kind: "arcs",
    colors: mapColors(cfg, data, table.geo.value, tableCategory(cfg, table)),
    widthPx: slider("arcs", cfg, "Color", "Border Thickness"),
    shimmer: cfg("Line Customization", "Source → Destination Indicator", false) === true,
    discScale:
      cfg("Disc ring", "Show endpoint discs", false) === true
        ? slider("arcs", cfg, "Disc ring", "Endpoint disc scaling")
        : null,
  }));
}

const FLAT_FENCE_METERS = 900;

function linksScene(cfg: Cfg, data: LiveMapData): LiveMapScene {
  const raised = cfg("Height", "Height Exaggeration", false) === true;
  return tableScene(data, (table) => ({
    kind: "links",
    colors: mapColors(cfg, data, table.geo.value, tableCategory(cfg, table)),
    heightMeters: raised ? slider("fences", cfg, "Height", "Fence height") : FLAT_FENCE_METERS,
  }));
}

function discsScene(cfg: Cfg, data: LiveMapData): LiveMapScene {
  return tableScene(data, (table) => ({
    kind: "discs",
    colors: mapColors(cfg, data, table.geo.value, tableCategory(cfg, table)),
    value: table.geo.value,
    scale: slider("discs", cfg, "Disc Scaling", "Disc radius multiplier"),
    borderOpacity: slider("discs", cfg, "Disc Scaling", "Disc border opacity"),
  }));
}

function windScene(cfg: Cfg, data: LiveMapData): LiveMapScene {
  return tableScene(data, (table) => ({
    kind: "wind",
    colors: mapColors(cfg, data, table.geo.value, tableCategory(cfg, table)),
    value: table.geo.value,
    u: numberColumn(cfg, table, "U Component (Eastward)", "u"),
    v: numberColumn(cfg, table, "V Component (Northward)", "v"),
    particles: slider("wind", cfg, "Animation", "Particle Density"),
    trail: slider("wind", cfg, "Animation", "Trail Length"),
    speed: slider("wind", cfg, "Animation", "Animation Speed"),
  }));
}

/** Null when the visual has no live renderer yet and keeps the SVG preview. */
export function liveMapScene(
  visualId: string,
  cfg: Cfg,
  explicit: Explicit,
  data: LiveMapData,
): LiveMapScene | null {
  switch (visualId) {
    case "arcs":
      return arcsScene(cfg, data);
    case "fences":
      return linksScene(cfg, data);
    case "discs":
      return discsScene(cfg, data);
    case "wind":
      return windScene(cfg, data);
    case "pillars":
      return pillarsScene(cfg, data);
    case "points":
      return pointsScene(cfg, data);
    case "vehicles":
      return vehiclesScene(cfg, data);
    case "map-area":
      return areaScene(cfg, data);
    case "heatmap":
      return heatmapScene(cfg, explicit);
    case "water-surfaces":
      return waterScene(cfg);
    default:
      return null;
  }
}

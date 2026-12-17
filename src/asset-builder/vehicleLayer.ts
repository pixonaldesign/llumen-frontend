/**
 * The Vehicles layer: which models each Type offers, and what its settings ask of each row
 * (model, size, altitude, heading, speed) when the live map draws it.
 */
import { aircraftModelForType, MARKER_MODELS } from "./map3d/modelCatalog";
import { modelSizeMeters } from "./map3d/modelSizes";
import type { GroundDisc } from "./map3d/markerGround";
import type { VehicleMarkers } from "./map3d/mapboxThreeLayer";
import type { PrimitiveType, VizPoint } from "./map3d/types";
import { sampleZoomScale, type ZoomScalingValue } from "./previewTheme";

export type VehicleType = "Ground" | "Sea" | "Air";

/** The model setting each Type shows. All three read "Model" in the panel. */
export const VEHICLE_TYPES = [
  { type: "Ground", setting: "Ground model", models: MARKER_MODELS.vehicle, start: "sedan" },
  { type: "Sea", setting: "Sea model", models: MARKER_MODELS.watercraft, start: "ship-small" },
  { type: "Air", setting: "Air model", models: MARKER_MODELS.aircraft, start: "narrow-body" },
] as const;

export const asVehicleType = (value: unknown): VehicleType =>
  VEHICLE_TYPES.find(({ type }) => type === value)?.type ?? "Ground";

export type AltitudeUnit = "Feet" | "Metres";
export type SpeedUnit = "Knots" | "km/h" | "m/s";

/** The Vehicles settings, ready to apply to rows. Column names are feature properties. */
export type VehicleLayer = {
  type: VehicleType;
  /** Draws every vehicle, or the aircraft whose type is unknown. */
  model: PrimitiveType;
  aircraftTypeField: string;
  headingField: string;
  sizeField: string;
  sizeStops: ZoomScalingValue;
  altitude: { field: string; unit: AltitudeUnit; scale: number; squash: boolean } | null;
  speed: { field: string; unit: SpeedUnit; moves: boolean };
  climbField: string;
  timeField: string;
  /** Null sits vehicles on the map. */
  stemMeters: number | null;
  dropLines: boolean;
  groundShadows: boolean;
  disc: GroundDisc | null;
  grouping: VehicleMarkers["grouping"];
  avoidOverlaps: boolean;
};

const METERS_PER_FOOT = 0.3048;
const MPS: Record<SpeedUnit, number> = { Knots: 0.514444, "km/h": 1 / 3.6, "m/s": 1 };
/** Mixed aircraft share one base size; the rest scale from it, softened so a light aircraft stays visible. */
const BASE_AIRCRAFT: PrimitiveType = "narrow-body";
/** Noses tilt on approach and departure only. */
const TILT_BELOW_METERS = 10_000 * METERS_PER_FOOT;
const MAX_TILT = Math.PI / 12;

function numberOf(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

/** The first of `names` the row has a number in. */
function read(properties: Record<string, unknown>, ...names: string[]): number | null {
  for (const name of names) {
    const value = name ? numberOf(properties[name]) : null;
    if (value !== null) return value;
  }
  return null;
}

/** The model the layer is sized by: its own, or the shared base when aircraft types vary. */
export const baseModel = (layer: VehicleLayer): PrimitiveType =>
  layer.type === "Air" && layer.aircraftTypeField ? BASE_AIRCRAFT : layer.model;

const METERS_PER_DEGREE = 111_320;

/** `point` moved on by `seconds` at `velocity`, in metres east and south. */
function movedOn(point: VizPoint, [east, south]: readonly [number, number, number], seconds: number): VizPoint {
  return {
    ...point,
    lat: point.lat - (south * seconds) / METERS_PER_DEGREE,
    lng: point.lng + (east * seconds) / (METERS_PER_DEGREE * Math.cos((point.lat * Math.PI) / 180)),
  };
}

/** Aircraft report at slightly different moments; each moves on to the latest one, so they all start together. */
function atLatestReport(points: VizPoint[], velocity: VehicleMarkers["velocity"], timeField: string): VizPoint[] {
  const times = points.map(({ properties }) => Date.parse(String(properties[timeField] ?? "")));
  const latest = Math.max(...times.filter(Number.isFinite));
  if (!velocity || !Number.isFinite(latest)) return points;
  return points.map((point, i) => {
    const late = (latest - times[i]!) / 1000;
    return late > 0 && late <= 180 ? movedOn(point, velocity[i]!, late) : point;
  });
}

/** The rows as the map draws them: where each vehicle is, and what it adds to a plain marker. */
export function vehicleMarkers(points: VizPoint[], layer: VehicleLayer): { points: VizPoint[]; vehicles: VehicleMarkers } {
  const air = layer.type === "Air";
  const base = baseModel(layer);
  const baseMeters = modelSizeMeters(base) ?? 1;
  const velocity: [number, number, number][] = [];
  const items = points.map(({ properties }) => {
    const typed = air && layer.aircraftTypeField ? String(properties[layer.aircraftTypeField] ?? "") : "";
    const model = (typed && aircraftModelForType(typed)) || layer.model;
    const size = layer.sizeField ? read(properties, layer.sizeField) : null;
    const scale =
      Math.sqrt((modelSizeMeters(model) ?? baseMeters) / baseMeters) *
      (size === null ? 1 : Math.max(0.1, sampleZoomScale(layer.sizeStops, size)));
    const bearing = read(properties, layer.headingField, "bearing", "heading", ...(air ? ["track"] : []));

    const height = layer.altitude && read(properties, layer.altitude.field, "alt", "altitude");
    const trueMeters = height ? Math.max(0, height) * (layer.altitude!.unit === "Feet" ? METERS_PER_FOOT : 1) : 0;
    const altitude = air ? trueMeters * (layer.altitude?.scale ?? 1) : (layer.stemMeters ?? 0);

    const speed = air ? (read(properties, layer.speed.field, "gspeed", "ground_speed") ?? 0) * MPS[layer.speed.unit] : 0;
    const climb = altitude > 0 ? ((read(properties, layer.climbField, "vspeed") ?? 0) * METERS_PER_FOOT) / 60 : 0;
    const turn = ((bearing ?? 0) * Math.PI) / 180;
    const moving = bearing === null ? 0 : speed;
    velocity.push([Math.sin(turn) * moving, -Math.cos(turn) * moving, climb * (layer.altitude?.scale ?? 1)]);
    const tilts = altitude > 0 && speed > 0 && trueMeters < TILT_BELOW_METERS;
    const pitch = tilts ? Math.max(-MAX_TILT, Math.min(MAX_TILT, Math.atan2(climb, speed))) : 0;
    return { model, scale, altitude, pitch, bearing };
  });
  const vehicles: VehicleMarkers = {
    items,
    velocity: air && layer.speed.moves ? velocity : null,
    line: air ? (layer.dropLines ? "drop" : null) : layer.stemMeters ? "stem" : null,
    disc: air ? null : layer.disc,
    groundShadows: air && layer.groundShadows,
    squash: air && Boolean(layer.altitude?.squash),
    avoidOverlaps: layer.avoidOverlaps,
    grouping: layer.grouping,
  };
  return { points: atLatestReport(points, vehicles.velocity, layer.timeField), vehicles };
}

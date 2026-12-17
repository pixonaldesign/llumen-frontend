/**
 * Default data for each map visual: which table it loads, how its rows sit on the map,
 * and which column each mapping field starts on, so a freshly picked map visual
 * previews real data at once. Tables live in `map3d/geo/samples` (sources in the
 * `DATA_SOURCES.md` there) and load on demand.
 */

import { useEffect, useState } from "react";
import type { MockColumn, MockDataset, MockRow } from "./mockDataset";

/** How a table's rows become map marks. Column names refer to the table. */
export type MapGeo = {
  lat: string;
  lng: string;
  /** Mark label shown in tooltips and legends. */
  label: string;
  /** Measure used when the visual has no value field mapped. */
  value: string;
  /** Category used when the visual's category falls on a location column. */
  category: string;
  /** Arcs: each row is one link between two coordinates. */
  arc?: { fromLat: string; fromLng: string; toLat: string; toLng: string };
};

type MapSample = {
  file: string;
  name: string;
  geo: MapGeo;
  /** `Group::Field` → starting column. */
  mapping: Record<string, string>;
};

const POINT = { lat: "lat", lng: "lng" };

const SAMPLES: Record<string, MapSample> = {
  arcs: {
    file: "arcs-dxb-routes",
    name: "Dubai International routes (OpenFlights)",
    geo: {
      lat: "destination_lat",
      lng: "destination_lng",
      label: "destination",
      value: "airlines",
      category: "region",
      arc: {
        fromLat: "origin_lat",
        fromLng: "origin_lng",
        toLat: "destination_lat",
        toLng: "destination_lng",
      },
    },
    mapping: { "Mapping::Origin": "origin", "Mapping::Destination": "destination" },
  },
  fences: {
    file: "links-dubai-metro-red",
    name: "Dubai Metro Red Line (OpenStreetMap)",
    geo: { ...POINT, label: "station", value: "chainage_km", category: "line" },
    mapping: { "Mapping::Coordinates (Geometry)": "geometry" },
  },
  discs: {
    file: "discs-gulf-cities",
    name: "Gulf cities (Natural Earth)",
    geo: { ...POINT, label: "city", value: "population", category: "country" },
    mapping: { "Mapping::Location field": "city" },
  },
  wind: {
    file: "wind-gulf-20240416",
    name: "Gulf wind, 16 Apr 2024 (Open-Meteo ERA5)",
    geo: { ...POINT, label: "geometry", value: "wind_speed", category: "wind_band" },
    mapping: {
      "Mapping::Coordinates": "geometry",
      "Mapping::U Component (Eastward)": "u",
      "Mapping::V Component (Northward)": "v",
    },
  },
  points: {
    file: "points-amsterdam-vehicles",
    name: "Amsterdam ground vehicles (OpenStreetMap)",
    geo: { ...POINT, label: "id", value: "speed_kmh", category: "vehicle_type" },
    mapping: { "Mapping::Location field": "geometry" },
  },
  pillars: {
    file: "points-amsterdam-vehicles",
    name: "Amsterdam ground vehicles (OpenStreetMap)",
    geo: { ...POINT, label: "id", value: "speed_kmh", category: "vehicle_type" },
    mapping: { "Mapping::Location": "geometry", "Mapping::Value": "speed_kmh" },
  },
  "map-area": {
    file: "area-countries",
    name: "Countries (Natural Earth)",
    geo: { ...POINT, label: "NAME", value: "POP_EST", category: "CONTINENT" },
    mapping: {
      "Mapping::Geometry": "geometry",
      "Mapping::Value": "POP_EST",
      "Mapping::Name": "NAME",
      "Mapping::Type": "CONTINENT",
    },
  },
  heatmap: {
    file: "heatmap-gulf-pm",
    name: "Gulf PM10 grid (llumen3Viz)",
    geo: { ...POINT, label: "geometry", value: "pm10", category: "pm10_band" },
    mapping: {
      "Mapping::Coordinates": "geometry",
      "Mapping::Intensity Value Field": "pm10",
      "Mapping::Wind direction": "wind_direction",
      "Mapping::Wind speed": "wind_speed",
    },
  },
};

/** Water Surfaces swaps its table with the Surface Style mode. */
const WATER_SAMPLES: Record<string, MapSample> = {
  Plume: {
    file: "water-plume-nyc-outfalls",
    name: "NYC outfalls (NYC Open Data, NOAA)",
    geo: { ...POINT, label: "name", value: "of_size", category: "outfall_ty" },
    mapping: {},
  },
  Spill: {
    file: "water-spill-abu-dhabi",
    name: "Abu Dhabi oil spill model (llumen3Viz)",
    geo: { ...POINT, label: "particle_id", value: "hours", category: "status" },
    mapping: {},
  },
  Current: {
    file: "water-current-gulf-20240416",
    name: "Gulf surface currents, 16 Apr 2024 (Open-Meteo Marine)",
    geo: { ...POINT, label: "geometry", value: "speed", category: "current_band" },
    mapping: {},
  },
  Flood: {
    file: "water-flood-dubai-rain",
    name: "Downtown Dubai rain, 16 Apr 2024 (Open-Meteo, NCM)",
    geo: { ...POINT, label: "timestamp", value: "rain_rate", category: "source_id" },
    mapping: {},
  },
};

/** Vehicles swaps its table with the Vehicles Type. */
const VEHICLE_SAMPLES: Record<string, MapSample> = {
  Ground: { ...SAMPLES.points, mapping: {} },
  Sea: {
    file: "vehicles-amsterdam-watercraft",
    name: "Amsterdam vessels (AIS)",
    geo: { ...POINT, label: "name", value: "speed_kmh", category: "vehicle_type" },
    mapping: {},
  },
  Air: {
    file: "vehicles-amsterdam-aircraft",
    name: "Aircraft around Schiphol (adsb.lol)",
    geo: { ...POINT, label: "name", value: "speed_kmh", category: "vehicle_type" },
    mapping: {},
  },
};

/** One mapping for every Type; only Air shows the aircraft fields. */
const VEHICLE_MAPPING: Record<string, string> = {
  "Mapping::Coordinates": "geometry",
  "Mapping::Heading": "bearing",
  "Mapping::Value": "speed_kmh",
  "Mapping::Aircraft type": "aircraft_type",
  "Mapping::Altitude": "altitude_ft",
  "Mapping::Ground speed": "ground_speed_kt",
  "Mapping::Vertical speed": "vertical_speed_fpm",
  "Mapping::Position time": "position_time",
  "Color::Color by category field": "vehicle_type",
};

/** One mapping for every mode; each mode only shows the fields it uses. */
const WATER_MAPPING: Record<string, string> = {
  "Mapping::Coordinates": "geometry",
  "Mapping::Value": "of_size",
  "Mapping::Time field": "timestamp",
  "Mapping::Rain rate": "rain_rate",
  "Mapping::Source ID": "source_id",
  "Mapping::Particle ID": "particle_id",
  "Mapping::U component": "u",
  "Mapping::V component": "v",
  "Mapping::Speed": "speed",
  "Mapping::Direction": "direction",
};

function sampleFor(visualId: string, mode?: string | null): MapSample | undefined {
  if (visualId === "water-surfaces") return WATER_SAMPLES[mode || "Plume"] ?? WATER_SAMPLES.Plume;
  if (visualId === "vehicles") return VEHICLE_SAMPLES[mode || "Ground"] ?? VEHICLE_SAMPLES.Ground;
  return SAMPLES[visualId];
}

/** The setting that names the column a layer's categories come from. */
export const CATEGORY_KEY = "Color::Color by category field";

/** The column a map visual's field starts on, or undefined to keep the field's own default. */
export function defaultMapColumn(visualId: string | undefined, group: string, name: string): string | undefined {
  if (!visualId) return undefined;
  const key = `${group}::${name}`;
  if (visualId === "water-surfaces") return WATER_MAPPING[key];
  if (visualId === "vehicles") return VEHICLE_MAPPING[key];
  if (key === CATEGORY_KEY) return SAMPLES[visualId]?.geo.category;
  return SAMPLES[visualId]?.mapping[key];
}

export type MapDummyData = { dataset: MockDataset; geo: MapGeo };

type SampleTable = { columns: MockColumn[]; rows: (string | number | boolean)[][] };

const loaders = import.meta.glob<SampleTable>("./map3d/geo/samples/*.json", { import: "default" });
const cache = new Map<string, MockDataset>();

function toDataset(file: string, name: string, table: SampleTable): MockDataset {
  return {
    id: file,
    name,
    columns: table.columns,
    rows: table.rows.map((values) => {
      const row: MockRow = {};
      table.columns.forEach((column, i) => {
        row[column.name] = values[i];
      });
      return row;
    }),
  };
}

async function loadSample(sample: MapSample): Promise<MockDataset> {
  const cached = cache.get(sample.file);
  if (cached) return cached;
  const load = loaders[`./map3d/geo/samples/${sample.file}.json`];
  if (!load) throw new Error(`Missing map sample ${sample.file}`);
  const dataset = toDataset(sample.file, sample.name, await load());
  cache.set(sample.file, dataset);
  return dataset;
}

/** The map visual's default table once loaded; null for charts and while loading. */
export function useMapDummyData(visualId: string, mode?: string | null): MapDummyData | null {
  const sample = sampleFor(visualId, mode);
  const [loaded, setLoaded] = useState<{ file: string; dataset: MockDataset } | null>(() => {
    const cached = sample && cache.get(sample.file);
    return sample && cached ? { file: sample.file, dataset: cached } : null;
  });
  useEffect(() => {
    if (!sample) return;
    let cancelled = false;
    loadSample(sample)
      .then((dataset) => {
        if (!cancelled) setLoaded({ file: sample.file, dataset });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [sample]);
  if (!sample || loaded?.file !== sample.file) return null;
  return { dataset: loaded.dataset, geo: sample.geo };
}

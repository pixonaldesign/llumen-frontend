import { createElement, useEffect, useMemo, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import { Cursor, Minus, Plus, type IconProps } from "@phosphor-icons/react";
import "mapbox-gl/dist/mapbox-gl.css";
import { createMapboxThreeLayer, type ThreeLayerApi } from "./map3d/mapboxThreeLayer";
import { getDatasetMeta } from "./map3d/geo/catalog";
import {
  applyValueProperty,
  boundsOfDataset,
  loadDatasetFromUrl,
  subsampleFeatures,
} from "./map3d/geo/loadDataset";
import { loadFloodGrid, floodSettingsForGrid, type LoadedFloodGrid } from "./map3d/flood";
import { loadDustStormField, type LoadedDustField } from "./map3d/dustStorm";
import { loadOilSpillTracks, type OilSpillTracks } from "./map3d/oilSpill";
import { groupsMarkers, resolveMarkerSizing } from "./map3d/modelSizes";
import { pointBevelFromConfig } from "./map3d/primitives";
import { publicUrl } from "./map3d/publicUrl";
import type { PlaygroundConfig, VizDataset, VizPoint } from "./map3d/types";
import type { LiveMapScene } from "./liveMapScene";
import { vehicleMarkers, type VehicleLayer } from "./vehicleLayer";
import { LiveMapOverlay, overlayBounds } from "./liveMapOverlay";
import type { MapDummyData, MapGeo } from "./mapDummyData";
import type { MapOverlay } from "./mapOverlay";
import { getPhosphorIcon } from "./phosphorIconCatalog";
import { registerDemoMap } from "../demo-recorder/demoMaps";
import { MAPBOX_TOKEN } from "../mapbox";

const TOKEN = MAPBOX_TOKEN;

type Loaded = {
  datasetId: string;
  dataset: VizDataset;
  maxPoints: number;
  flood: LoadedFloodGrid | null;
  dust: LoadedDustField | null;
  oil: OilSpillTracks | null;
  water: GeoJSON.GeoJSON | null;
  floodScenarios: PlaygroundConfig["flood"]["scenario"][];
};

/** Fields that need new geometry; everything else goes through the layer's apply* calls. */
function identityKey(cfg: PlaygroundConfig): string {
  return JSON.stringify([
    cfg.datasetId,
    cfg.pointVisual,
    cfg.primitive,
    cfg.pointScaleProfile,
    cfg.localBaseScale,
    cfg.localHeightScale,
    cfg.proportionalModels,
    cfg.clusterMarkers,
    cfg.clusterRadiusPixels,
    cfg.areaBaseHeight,
    cfg.areaExtrusionScale,
    cfg.colorMode,
    cfg.colorProperty,
    cfg.colorRamp,
    cfg.categoryColors,
    cfg.opacityRandomMin,
    cfg.opacityRandomMax,
    cfg.valueProperty,
    cfg.waterGradient.radiusFromValue,
    cfg.markerLod.enabled,
    cfg.markerLod.maxFull3d,
  ]);
}

function sceneConfig(scene: LiveMapScene, loaded: Loaded): PlaygroundConfig {
  const cfg = { ...scene.config, maxPoints: loaded.maxPoints };
  if (loaded.flood) cfg.flood = floodSettingsForGrid(cfg.flood, loaded.flood, loaded.floodScenarios);
  return cfg;
}

function build(api: ThreeLayerApi, loaded: Loaded, cfg: PlaygroundConfig, layer?: VehicleLayer) {
  const raw = loaded.dataset;
  if (raw.kind === "area") {
    api.setAreas({
      areas: subsampleFeatures(applyValueProperty(raw.areas, cfg.valueProperty), cfg.maxPoints),
      baseHeight: cfg.areaBaseHeight,
      extrusionScale: cfg.areaExtrusionScale,
      bevelEnabled: cfg.bevelEnabled,
      bevelSize: cfg.bevelSize,
      bevelSegments: cfg.bevelSegments,
      colorMode: cfg.colorMode,
      colorProperty: cfg.colorProperty,
      colorRamp: cfg.colorRamp,
      categoryColors: cfg.categoryColors,
      opacityRandomMin: cfg.opacityRandomMin,
      opacityRandomMax: cfg.opacityRandomMax,
    });
    return;
  }
  if (cfg.pointVisual === "flood" && loaded.flood) {
    api.setFlood({ grid: loaded.flood, settings: cfg.flood });
    return;
  }
  if (cfg.pointVisual === "dust-storm" && loaded.dust) {
    api.setDustStorm({ field: loaded.dust, settings: cfg.dustStorm });
    return;
  }
  if (cfg.pointVisual === "oil-spill" && loaded.oil) {
    api.setOilSpill({ tracks: loaded.oil, settings: cfg.oilSpill, fallbackWater: loaded.water });
    return;
  }
  const rows = subsampleFeatures(applyValueProperty(raw.points, cfg.valueProperty), cfg.maxPoints);
  const { points, vehicles } = layer ? vehicleMarkers(rows, layer) : { points: rows, vehicles: undefined };
  if (cfg.pointVisual === "water-gradient") {
    api.setWaterGradients({
      points,
      settings: cfg.waterGradient,
      colorMode: cfg.colorMode,
      colorProperty: cfg.colorProperty,
      colorRamp: cfg.colorRamp,
      fallbackWater: loaded.water,
    });
    return;
  }
  const bevel = pointBevelFromConfig(cfg);
  const sizing = resolveMarkerSizing(cfg);
  api.setMarkers({
    points,
    primitive: cfg.primitive,
    quality: cfg.geometryQuality,
    icosphereSubdivisions: cfg.icosphereSubdivisions,
    bevelEnabled: bevel.enabled,
    bevelSize: bevel.size,
    bevelSegments: bevel.segments,
    baseScale: sizing.baseScale,
    heightScale: sizing.heightScale,
    collisionSearchMeters: sizing.collisionSearchMeters,
    clusterRadiusPixels: groupsMarkers(cfg) ? cfg.clusterRadiusPixels : undefined,
    colorMode: cfg.colorMode,
    colorProperty: cfg.colorProperty,
    colorRamp: cfg.colorRamp,
    categoryColors: cfg.categoryColors,
    opacityRandomMin: cfg.opacityRandomMin,
    opacityRandomMax: cfg.opacityRandomMax,
    lod: cfg.markerLod,
    flagAura: cfg.flagAura,
    vehicles,
  });
}

function applyLook(api: ThreeLayerApi, cfg: PlaygroundConfig, kind: VizDataset["kind"]) {
  api.applyMaterial(cfg.material);
  api.applyLighting(cfg.lighting);
  api.applyRenderer(cfg.renderer);
  api.applyZoomScaling(resolveMarkerSizing(cfg, kind).zoomScaling);
  api.applyMarkerLod(cfg.markerLod);
  api.applyFlagAura(cfg.flagAura);
  if (cfg.pointVisual === "water-gradient") api.applyWaterGradient(cfg.waterGradient);
  if (cfg.pointVisual === "oil-spill") api.applyOilSpill(cfg.oilSpill);
  if (cfg.pointVisual === "dust-storm") api.applyDustStorm(cfg.dustStorm);
  api.applyAreaPattern(cfg.areaPattern);
  if (cfg.pointVisual === "flood") api.applyFlood(cfg.flood);
}

function densestPoint(points: { lng: number; lat: number }[]): [number, number] {
  const sample = subsampleFeatures(points, 400);
  const radius = 0.003;
  let best = sample[0]!;
  let bestCount = -1;
  for (const p of sample) {
    let count = 0;
    for (const q of sample) {
      if (Math.abs(p.lng - q.lng) < radius * 1.6 && Math.abs(p.lat - q.lat) < radius) count++;
    }
    if (count > bestCount) {
      best = p;
      bestCount = count;
    }
  }
  return [best.lng, best.lat];
}

/** Street-scale markers are metres wide, so a whole-city fit in a card would hide them. */
function frame(map: mapboxgl.Map, dataset: VizDataset, cfg: PlaygroundConfig, type?: VehicleLayer["type"]) {
  if (type === "Air") {
    const bounds = boundsOfDataset(dataset);
    if (bounds) map.fitBounds(bounds, { padding: 24, duration: 0, pitch: 50, bearing: 0 });
    return;
  }
  if (dataset.kind === "point" && cfg.pointVisual === "marker" && cfg.pointScaleProfile === "local") {
    if (!dataset.points.length) return;
    map.jumpTo({
      center: densestPoint(dataset.points),
      zoom: type === "Sea" ? 13.6 : 15.4,
      pitch: 60,
      bearing: -24,
    });
    return;
  }
  if (dataset.kind === "area") {
    map.jumpTo({ center: [14, 34], zoom: 1.6, pitch: 25, bearing: 0 });
    return;
  }
  const bounds = boundsOfDataset(dataset);
  if (bounds) map.fitBounds(bounds, { padding: 24, duration: 0, maxZoom: 15, pitch: 45 });
}

/** Tilt each table visual is first seen at: links and arcs rise off the ground, the others lie on it. */
const TABLE_PITCH: Record<MapOverlay["kind"], number> = { arcs: 22, links: 58, discs: 30, wind: 0, markers: 0 };

function frameTable(map: mapboxgl.Map, { dataset, geo }: MapDummyData, kind: MapOverlay["kind"]) {
  const bounds = overlayBounds(dataset.rows, geo);
  if (bounds) {
    map.fitBounds(bounds, {
      padding: { top: 72, bottom: 40, left: 40, right: 40 },
      duration: 0,
      pitch: TABLE_PITCH[kind],
      bearing: kind === "links" ? -24 : 0,
    });
  }
}

/** The 3D dataset's points in the shape the flat layers read. */
const POINT_GEO: MapGeo = { lat: "lat", lng: "lng", label: "id", value: "speed_kmh", category: "vehicle_type" };
const pointRows = (points: VizPoint[]) =>
  points.map(({ id, lng, lat, properties }) => ({ ...properties, id, lng, lat }));

/** The path data of each icon rendered in `host`, by icon name. */
const iconOutlines = (host: HTMLElement | null): Record<string, string[]> =>
  Object.fromEntries(
    Array.from(host?.querySelectorAll<SVGElement>("[data-icon]") ?? [], (svg) => [
      svg.dataset.icon ?? "",
      Array.from(svg.querySelectorAll("path"), (path) => path.getAttribute("d") ?? ""),
    ]),
  );

/** Stands in for a 3D build key while the points are flat and the 3D scene is empty. */
const FLAT_KEY = "flat";
const NO_POINTS: VizDataset = { kind: "point", points: [] };

async function loadScene(datasetId: string): Promise<Loaded> {
  const meta = getDatasetMeta(datasetId);
  if (!meta) throw new Error(`Unknown dataset ${datasetId}`);
  const dataset = await loadDatasetFromUrl(meta.path);
  const [flood, dust, oil, water] = await Promise.all([
    meta.floodPath ? loadFloodGrid(meta.floodPath) : null,
    meta.fieldPath ? loadDustStormField(meta.fieldPath) : null,
    meta.tracksPath && meta.surfacePath ? loadOilSpillTracks(meta.tracksPath, meta.surfacePath) : null,
    meta.waterMaskPath
      ? fetch(publicUrl(meta.waterMaskPath))
          .then((r) => (r.ok ? (r.json() as Promise<GeoJSON.GeoJSON>) : null))
          .catch(() => null)
      : null,
  ]);
  return {
    datasetId,
    dataset,
    maxPoints: meta.defaultMaxPoints ?? 50000,
    flood,
    dust,
    oil,
    water,
    floodScenarios: meta.floodScenarios ?? [],
  };
}

export function LiveMapStage({ scene }: { scene: LiveMapScene }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const apiRef = useRef<ThreeLayerApi | null>(null);
  const loadedRef = useRef<Loaded | null>(null);
  const builtKeyRef = useRef<string | null>(null);
  const flatRef = useRef<LiveMapOverlay | null>(null);
  const framedTableRef = useRef<string | null>(null);
  const iconRef = useRef<HTMLSpanElement | null>(null);
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!TOKEN || !containerRef.current) return;
    mapboxgl.accessToken = TOKEN;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: sceneRef.current.config.styleUrl,
      center: [4.9, 52.37],
      zoom: 11,
      pitch: 55,
      antialias: true,
      projection: "mercator",
      attributionControl: false,
    });
    if (import.meta.env.DEV) registerDemoMap(map);
    mapRef.current = map;
    const onStyleLoad = () => {
      // The Llumen styles ship Mapbox terrain, which occludes the sea-level Three.js surfaces
      // (dust, water, spill) wherever land rises. Only the flood scene turns terrain back on.
      map.setTerrain(null);
      apiRef.current?.dispose();
      const api = createMapboxThreeLayer(map);
      apiRef.current = api;
      if (!map.getLayer(api.layer.id)) map.addLayer(api.layer);
      flatRef.current = new LiveMapOverlay(map);
      builtKeyRef.current = null;
      framedTableRef.current = null;
      setReady(true);
    };
    const onError = (e: mapboxgl.ErrorEvent) => {
      const msg = e.error?.message ?? "";
      if (/style|unauthorized|401|403/i.test(msg)) setError(`Map style failed to load: ${msg}`);
    };
    /** A number chip stands for a group of vehicles; clicking it zooms to where the group opens. */
    const groupAt = ({ point }: mapboxgl.MapMouseEvent) => apiRef.current?.pickCluster(point.x, point.y) ?? null;
    const onClick = (event: mapboxgl.MapMouseEvent) => {
      const group = groupAt(event);
      if (group) map.easeTo({ center: [group.lng, group.lat], zoom: group.zoom, duration: 700 });
    };
    const onMouseMove = (event: mapboxgl.MapMouseEvent) => {
      map.getCanvas().style.cursor = groupAt(event) ? "pointer" : "";
    };
    const resize = new ResizeObserver(() => map.resize());
    resize.observe(containerRef.current);
    map.on("style.load", onStyleLoad);
    map.on("error", onError);
    map.on("click", onClick);
    map.on("mousemove", onMouseMove);
    return () => {
      resize.disconnect();
      map.off("style.load", onStyleLoad);
      map.off("error", onError);
      map.off("click", onClick);
      map.off("mousemove", onMouseMove);
      flatRef.current?.dispose();
      flatRef.current = null;
      apiRef.current?.dispose();
      apiRef.current = null;
      map.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, []);

  /** Table visuals get their rows handed in, so there is no file to fetch. */
  const onTable = scene.table !== undefined;

  useEffect(() => {
    let cancelled = false;
    setError(null);
    if (onTable) return;
    loadScene(scene.datasetId)
      .then((next) => {
        if (cancelled) return;
        loadedRef.current = next;
        builtKeyRef.current = null;
        setLoaded(next);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load dataset");
      });
    return () => {
      cancelled = true;
    };
  }, [scene.datasetId, onTable]);

  const cfgKey = useMemo(() => JSON.stringify(scene.config), [scene.config]);
  const overlayKey = useMemo(() => JSON.stringify(scene.overlay ?? null), [scene.overlay]);
  const vehiclesKey = useMemo(() => JSON.stringify(scene.vehicles ?? null), [scene.vehicles]);
  const { table } = scene;

  useEffect(() => {
    const api = apiRef.current;
    const map = mapRef.current;
    const flat = flatRef.current;
    const { overlay } = sceneRef.current;
    if (!ready || !api || !map || !flat) return;

    if (table !== undefined) {
      if (!table || !overlay) return;
      if (framedTableRef.current !== table.dataset.id) {
        framedTableRef.current = table.dataset.id;
        frameTable(map, table, overlay.kind);
      }
      flat.show({ overlay, rows: table.dataset.rows, geo: table.geo, iconPaths: {} });
      return;
    }

    const current = loadedRef.current;
    if (!current || current.datasetId !== sceneRef.current.datasetId) return;
    const cfg = sceneConfig(sceneRef.current, current);
    applyLook(api, cfg, current.dataset.kind);
    const isFlat = Boolean(overlay) && current.dataset.kind === "point";
    if (isFlat && overlay && current.dataset.kind === "point") {
      flat.show({
        overlay,
        rows: pointRows(current.dataset.points),
        geo: POINT_GEO,
        iconPaths: iconOutlines(iconRef.current),
      });
    }
    const { vehicles } = sceneRef.current;
    const key = isFlat ? FLAT_KEY : identityKey(cfg) + vehiclesKey;
    const last = builtKeyRef.current;
    if (key === last) return;
    builtKeyRef.current = key;
    if (!isFlat) flat.clear();
    build(api, isFlat ? { ...current, dataset: NO_POINTS } : current, cfg, isFlat ? undefined : vehicles);
    if (last === null) frame(map, current.dataset, cfg, vehicles?.type);
  }, [ready, loaded, cfgKey, overlayKey, vehiclesKey, table]);

  if (!TOKEN) {
    return (
      <div className="live-map-stage live-map-stage--empty">
        Set a Mapbox token in src/mapbox.ts to render the live map.
      </div>
    );
  }

  const icon = scene.overlay?.kind === "markers" ? scene.overlay.icon : null;
  const icons = icon && typeof icon === "object" ? [...new Set(Object.values(icon.byCategory))] : icon ? [icon] : [];

  return (
    <div className="live-map-stage">
      <div ref={containerRef} className="live-map-stage__map" />
      {/* Markers are drawn on canvas from these icons' outlines. */}
      <span ref={iconRef} hidden>
        {icons.map((name) => createElement(getPhosphorIcon(name), { key: name, weight: "fill", "data-icon": name } as IconProps))}
      </span>
      <div className="live-map-stage__controls" role="group" aria-label="Map controls">
        <button
          type="button"
          className="live-map-stage__control"
          disabled={!ready}
          aria-label="Reset map orientation"
          onClick={() => mapRef.current?.easeTo({ bearing: 0, pitch: 0, duration: 420 })}
        >
          <Cursor size={18} weight="regular" aria-hidden />
        </button>
        <button
          type="button"
          className="live-map-stage__control"
          disabled={!ready}
          aria-label="Zoom in"
          onClick={() => mapRef.current?.zoomIn({ duration: 280 })}
        >
          <Plus size={18} weight="regular" aria-hidden />
        </button>
        <button
          type="button"
          className="live-map-stage__control"
          disabled={!ready}
          aria-label="Zoom out"
          onClick={() => mapRef.current?.zoomOut({ duration: 280 })}
        >
          <Minus size={18} weight="regular" aria-hidden />
        </button>
      </div>
      {(!ready || !(onTable ? scene.table : loaded)) && !error ? <div className="live-map-stage__status">Loading map…</div> : null}
      {error ? <div className="live-map-stage__status live-map-stage__status--error">{error}</div> : null}
    </div>
  );
}

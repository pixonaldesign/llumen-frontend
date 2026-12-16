/**
 * Draws the visuals that are not 3D shapes (arcs, links, discs, wind and 2D points) with Mapbox layers
 * and one WebGL line layer, next to the Three.js scene the 3D visuals use.
 */

import type { CircleLayerSpecification, GeoJSONSource, Map as MapboxMap } from "mapbox-gl";
import { featureColor, numericRange } from "./mapColors";
import type { MapGeo } from "./mapDummyData";
import type { ArcsOverlay, DiscsOverlay, FlatMarkers, LinksOverlay, MapOverlay, WindOverlay } from "./mapOverlay";
import { drawMarker, markerFoot } from "./markerImages";
import { LineLayer } from "./map3d/lineLayer";
import {
  buildArcs,
  buildLinks,
  buildStems,
  buildWindGrid,
  buildWindTrails,
  metersPerPixelAtZoom0,
  NO_RIBBONS,
  type WindGrid,
} from "./map3d/overlayGeometry";
import { hexToRgb, parsedZoomStops, sampleZoomScale } from "./previewTheme";

type Row = Record<string, unknown>;

export type OverlayInput = {
  overlay: MapOverlay;
  rows: readonly Row[];
  geo: MapGeo;
  /** Outlines of the icons the markers use, by icon name. */
  iconPaths: Readonly<Record<string, readonly string[]>>;
};

const GROUND = "llumen-ground-discs";
const LINES = "llumen-lines";
const DISCS = "llumen-discs";
const MARKERS = "llumen-markers";
const IMAGE_PREFIX = "llumen-marker-";

const STEM_WIDTH = 2;
const ANCHOR_RADIUS = 3.5;

const EMPTY: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

const number = (row: Row, column: string) => Number(row[column]) || 0;
const position = (row: Row, geo: MapGeo) => ({ lng: number(row, geo.lng), lat: number(row, geo.lat) });

function feature(lng: number, lat: number, properties: Row): GeoJSON.Feature {
  return { type: "Feature", geometry: { type: "Point", coordinates: [lng, lat] }, properties };
}

function rgba({ color, opacity }: { color: string; opacity: number }): [number, number, number, number] {
  const [r, g, b] = hexToRgb(color);
  return [r / 255, g / 255, b / 255, opacity];
}

const collection = (features: GeoJSON.Feature[]): GeoJSON.FeatureCollection => ({ type: "FeatureCollection", features });

/** Corners of the rows on the map, arc origins included. */
export function overlayBounds(rows: readonly Row[], geo: MapGeo): [[number, number], [number, number]] | null {
  const spots = rows.flatMap((row) =>
    geo.arc ? [position(row, geo), { lng: number(row, geo.arc.fromLng), lat: number(row, geo.arc.fromLat) }] : [position(row, geo)],
  );
  if (!spots.length) return null;
  const lngs = spots.map((spot) => spot.lng);
  const lats = spots.map((spot) => spot.lat);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}

/** The hour with the strongest wind; the trails already move, so one hour is enough. */
function strongestHour(rows: readonly Row[], { u, v }: WindOverlay): readonly Row[] {
  const hours = new Map<string, Row[]>();
  for (const row of rows) {
    const hour = String(row.timestamp ?? "");
    const list = hours.get(hour);
    if (list) list.push(row);
    else hours.set(hour, [row]);
  }
  let best: readonly Row[] = rows;
  let top = -1;
  for (const list of hours.values()) {
    const mean = list.reduce((sum, row) => sum + Math.hypot(number(row, u), number(row, v)), 0) / list.length;
    if (mean > top) {
      top = mean;
      best = list;
    }
  }
  return best;
}

/** The density field counts Map 3D's GPU particles; a trail here covers the ground of about eight. */
const PARTICLES_PER_TRAIL = 8;

export class LiveMapOverlay {
  private readonly lines = new LineLayer(LINES);
  private readonly map: MapboxMap;
  private wind: { grid: WindGrid; trails: number } | null = null;
  /** The view the current wind trails were laid out for. */
  private windView: { zoom: number; west: number; east: number; south: number; north: number } | null = null;
  private images = new Set<string>();
  private stemPx = 0;

  constructor(map: MapboxMap) {
    this.map = map;
    map.addSource(GROUND, { type: "geojson", data: EMPTY });
    map.addSource(DISCS, { type: "geojson", data: EMPTY });
    map.addSource(MARKERS, { type: "geojson", data: EMPTY });
    const disc = {
      "circle-radius": ["get", "radius"],
      "circle-color": ["get", "color"],
      "circle-opacity": ["get", "opacity"],
      "circle-stroke-color": ["get", "color"],
      "circle-stroke-width": ["get", "stroke"],
      "circle-stroke-opacity": ["get", "strokeOpacity"],
      "circle-pitch-alignment": "map",
      "circle-emissive-strength": 1,
    } as CircleLayerSpecification["paint"];
    map.addLayer({ id: GROUND, type: "circle", source: GROUND, paint: disc });
    map.addLayer(this.lines);
    map.addLayer({
      id: DISCS,
      type: "circle",
      source: DISCS,
      layout: { "circle-sort-key": ["-", 0, ["get", "radius"]] },
      paint: disc,
    });
    map.addLayer({
      id: MARKERS,
      type: "symbol",
      source: MARKERS,
      layout: {
        "icon-image": ["get", "image"],
        "icon-size": ["get", "scale"],
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-z-elevate": true,
      },
      paint: {
        "icon-opacity": ["get", "opacity"],
        "icon-emissive-strength": 1,
        "symbol-z-offset-transition": { duration: 0 },
      },
    });
    map.on("moveend", this.relayWind);
    map.on("move", this.liftMarkers);
  }

  show(input: OverlayInput) {
    const { overlay } = input;
    if (overlay.kind !== "wind") this.wind = null;
    this.stemPx = 0;
    const drawn: { ground?: GeoJSON.Feature[]; discs?: GeoJSON.Feature[]; markers?: GeoJSON.Feature[] } = {};
    switch (overlay.kind) {
      case "arcs":
        drawn.discs = this.showArcs(overlay, input);
        break;
      case "links":
        drawn.discs = this.showLinks(overlay, input);
        break;
      case "wind":
        this.showWind(overlay, input);
        break;
      case "discs":
        this.lines.set(null);
        drawn.discs = this.discs(overlay, input);
        break;
      case "markers":
        Object.assign(drawn, this.showMarkers(overlay, input));
        break;
    }
    this.setData(GROUND, drawn.ground);
    this.setData(DISCS, drawn.discs);
    this.setData(MARKERS, drawn.markers);
  }

  clear() {
    this.wind = null;
    this.stemPx = 0;
    this.lines.set(null);
    for (const source of [GROUND, DISCS, MARKERS]) this.setData(source);
  }

  dispose() {
    this.map.off("moveend", this.relayWind);
    this.map.off("move", this.liftMarkers);
  }

  private setData(source: string, features: GeoJSON.Feature[] = []) {
    this.map.getSource<GeoJSONSource>(source)?.setData(collection(features));
  }

  private showArcs(overlay: ArcsOverlay, { rows, geo }: OverlayInput): GeoJSON.Feature[] {
    const { arc } = geo;
    if (!arc) return [];
    const range = numericRange(rows, geo.value);
    const arcs = rows.map((row) => {
      const look = featureColor(overlay.colors, row, range);
      return {
        from: { lng: number(row, arc.fromLng), lat: number(row, arc.fromLat) },
        to: { lng: number(row, arc.toLng), lat: number(row, arc.toLat) },
        look,
        color: rgba(look),
      };
    });
    this.lines.set({
      ribbons: buildArcs(arcs),
      widthPx: overlay.widthPx,
      motion: { kind: overlay.shimmer ? "shimmer" : "still" },
    });
    if (overlay.discScale === null) return [];
    const scale = overlay.discScale;
    const ends = new Map<string, GeoJSON.Feature>();
    for (const { from, to, look } of arcs) {
      for (const [spot, radius] of [
        [to, 4],
        [from, 6],
      ] as const) {
        ends.set(
          `${spot.lng},${spot.lat}`,
          feature(spot.lng, spot.lat, {
            color: look.color,
            opacity: Math.max(look.opacity * 0.45, 0.2),
            radius: radius * scale,
            stroke: 1.5,
            strokeOpacity: Math.max(look.opacity, 0.5),
          }),
        );
      }
    }
    return [...ends.values()];
  }

  private showLinks(overlay: LinksOverlay, { rows, geo }: OverlayInput): GeoJSON.Feature[] {
    const range = numericRange(rows, geo.value);
    const lines = new Map<string, { at: { lng: number; lat: number }; color: [number, number, number, number] }[]>();
    const stops: GeoJSON.Feature[] = [];
    for (const row of rows) {
      const at = position(row, geo);
      const look = featureColor(overlay.colors, row, range);
      const name = String(row[geo.category] ?? "");
      const post = { at, color: rgba(look) };
      const line = lines.get(name);
      if (line) line.push(post);
      else lines.set(name, [post]);
      stops.push(
        feature(at.lng, at.lat, { color: look.color, opacity: look.opacity, radius: 3, stroke: 0, strokeOpacity: 0 }),
      );
    }
    const { wall, rails } = buildLinks([...lines.values()], overlay.heightMeters);
    this.lines.set({ ribbons: rails, wall, widthPx: 2, motion: { kind: "still" } });
    return stops;
  }

  private discs(overlay: DiscsOverlay, { rows, geo }: OverlayInput): GeoJSON.Feature[] {
    const range = numericRange(rows, overlay.value);
    const top = Math.max(range?.max ?? 1, 1e-9);
    return rows.map((row) => {
      const { lng, lat } = position(row, geo);
      const { color, opacity } = featureColor(overlay.colors, row, range);
      return feature(lng, lat, {
        color,
        opacity: opacity * 0.55,
        // Area, not radius, grows with the value, so a city twice as large looks twice as large.
        radius: (5 + Math.sqrt(number(row, overlay.value) / top) * 26) * overlay.scale,
        stroke: 1.5,
        strokeOpacity: opacity * overlay.borderOpacity,
      });
    });
  }

  private showWind(overlay: WindOverlay, { rows, geo }: OverlayInput) {
    const range = numericRange(rows, overlay.value);
    const grid = buildWindGrid(
      strongestHour(rows, overlay).map((row) => ({
        ...position(row, geo),
        u: number(row, overlay.u),
        v: number(row, overlay.v),
        color: rgba(featureColor(overlay.colors, row, range)),
      })),
    );
    this.wind = { grid, trails: Math.round(overlay.particles / PARTICLES_PER_TRAIL) };
    this.windView = null;
    this.lines.set({
      ribbons: NO_RIBBONS,
      widthPx: 1.3,
      // The field runs 0.9–1: how much of a trail is left after each frame.
      motion: { kind: "trail", length: 0.15 + ((overlay.trail - 0.9) / 0.1) * 0.75, rate: overlay.speed },
    });
    this.relayWind();
  }

  /** Lays the trails out for what is in view, so they stay as dense and as long after a zoom. */
  private relayWind = () => {
    const bounds = this.map.getBounds();
    if (!this.wind || !bounds) return;
    const { grid, trails } = this.wind;
    const zoom = this.map.getZoom();
    const view = {
      west: Math.max(grid.west, bounds.getWest()),
      east: Math.min(grid.east, bounds.getEast()),
      south: Math.max(grid.south, bounds.getSouth()),
      north: Math.min(grid.north, bounds.getNorth()),
    };
    if (view.west >= view.east || view.south >= view.north) return;
    const laid = this.windView;
    if (
      laid &&
      Math.abs(laid.zoom - zoom) < 0.4 &&
      view.west >= laid.west &&
      view.east <= laid.east &&
      view.south >= laid.south &&
      view.north <= laid.north
    ) {
      return;
    }
    // Some room to drag before the trails are laid out again.
    const spareX = (view.east - view.west) * 0.15;
    const spareY = (view.north - view.south) * 0.15;
    const area = {
      west: view.west - spareX,
      east: view.east + spareX,
      south: view.south - spareY,
      north: view.north + spareY,
    };
    this.windView = { zoom, ...area };
    this.lines.setRibbons(buildWindTrails(grid, area, trails));
  };

  private groundDiscs({ groundDisc, colors, value }: FlatMarkers, { rows, geo }: OverlayInput): GeoJSON.Feature[] {
    if (!groundDisc) return [];
    const { filled, radiusPx, opacity } = groundDisc;
    const range = numericRange(rows, value);
    return rows.map((row) => {
      const { color } = featureColor(colors, row, range);
      const { lng, lat } = position(row, geo);
      return feature(lng, lat, {
        color,
        radius: radiusPx,
        opacity: filled ? opacity : 0,
        stroke: filled ? 0 : 1.5,
        strokeOpacity: filled ? 0 : 0.7,
      });
    });
  }

  /**
   * Mapbox lifts symbols in metres, so the same height on screen is a new one at each zoom. Setting it as
   * the camera moves keeps the heads on their stems; Mapbox's own zoom expressions drift between levels.
   */
  private liftMarkers = () => {
    if (!this.stemPx) return;
    const { map } = this;
    const metersPerPixel = metersPerPixelAtZoom0(map.getCenter().lat) / 2 ** map.getZoom();
    map.setPaintProperty(MARKERS, "symbol-z-offset", this.stemPx * metersPerPixel);
  };

  /** Each marker stands on a stem in its own color, with a dot where the stem meets the ground. */
  private showMarkers(overlay: FlatMarkers, input: OverlayInput) {
    const { map } = this;
    const { rows, geo, iconPaths } = input;
    const { shape, icon } = overlay;
    const range = numericRange(rows, overlay.value);
    const stops = parsedZoomStops(overlay.sizeByData);
    const low = stops[0]?.zoom ?? 0;
    const high = stops[stops.length - 1]?.zoom ?? 1;
    const peak = Math.max(...stops.map((stop) => stop.scale), 1);
    const grow = (value: number) =>
      (sampleZoomScale(overlay.sizeByData, low + (range?.max ? value / range.max : 0) * (high - low)) / peak) * 5;
    const largest = overlay.radiusPx + 5;
    this.stemPx = overlay.stem * largest * 2;

    const used = new Set<string>();
    const stems: Parameters<typeof buildStems>[0] = [];
    const anchors: GeoJSON.Feature[] = [];
    const markers = rows.map((row) => {
      const at = position(row, geo);
      const look = featureColor(overlay.colors, row, range);
      const { color, opacity } = look;
      const name =
        icon && typeof icon === "object"
          ? (icon.byCategory[String(row[icon.property] ?? "")] ?? icon.byCategory.Other ?? "")
          : (icon ?? "");
      const paths = iconPaths[name] ?? [];
      const image = IMAGE_PREFIX + [shape, name, paths.length, largest.toFixed(2), color].join("-");
      if (!used.has(image)) {
        used.add(image);
        if (!map.hasImage(image)) {
          const drawn = drawMarker({ shape, color, radiusPx: largest, iconPaths: paths });
          map.addImage(image, drawn.image, { pixelRatio: drawn.pixelRatio });
        }
      }
      stems.push({ at, color: rgba(look), heightPx: this.stemPx });
      anchors.push(feature(at.lng, at.lat, { color, opacity, radius: ANCHOR_RADIUS, stroke: 0, strokeOpacity: 0 }));
      return feature(at.lng, at.lat, {
        image,
        opacity,
        scale: (overlay.radiusPx + grow(number(row, overlay.value))) / largest,
      });
    });
    // Tiles still on screen use the last set until the new data lands, so only older pictures go.
    for (const image of map.listImages()) {
      if (image.startsWith(IMAGE_PREFIX) && !used.has(image) && !this.images.has(image)) map.removeImage(image);
    }
    this.images = used;
    this.liftMarkers();
    map.setLayoutProperty(MARKERS, "icon-offset", [0, -markerFoot(shape, largest)]);
    this.lines.set({ ribbons: buildStems(stems), widthPx: STEM_WIDTH, motion: { kind: "stem" } });
    return { ground: [...this.groundDiscs(overlay, input), ...anchors], markers };
  }
}

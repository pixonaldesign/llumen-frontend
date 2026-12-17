import { isGlbMarkerModel } from "./modelCatalog";
import type { DatasetKind, PlaygroundConfig, PrimitiveType } from "./types";
import type { AdaptiveZoomSettings } from "./zoomScaling";

/**
 * Real longest-axis size (m) of every GLB marker, as authored. The loader
 * normalises each mesh to a 1 m longest axis, so this is what restores its true
 * size. `modelSizes.test.ts` checks the table against the shipped files.
 */
export const MODEL_SIZE_M: Partial<Record<PrimitiveType, number>> = {
  // Ground vehicles
  bicycle: 1.76,
  "bicycle-rider": 1.86, // taller than long
  motorcycle: 2.07,
  "motorcycle-rider": 2.07,
  "hatchback-sports": 4.34,
  sedan: 4.84,
  police: 4.84,
  "suv-luxury": 4.99,
  van: 5.04,
  truck: 5.74,
  delivery: 6.04,
  "garbage-truck": 8.64,
  // Delivery
  "delivery-bicycle": 1.81,
  "delivery-bicycle-rider": 1.86,
  scooter: 1.93,
  "scooter-rider": 1.93,
  // Watercraft
  "buoy-flag": 2.9, // height
  buoy: 3.28, // height
  "boat-fishing-small": 6.85,
  "boat-speed-a": 8.22,
  "boat-sail-a": 13.97, // mast height
  "boat-tow-a": 15,
  "boat-tug-a": 26,
  "ship-small": 62,
  "ship-ocean-liner-small": 128,
  "ship-ocean-liner": 290,
  // Aircraft
  "light-aircraft": 11, // span
  helicopter: 12.14,
  "business-jet": 23,
  turboprop: 27,
  "regional-jet": 32,
  "narrow-body": 38,
  "wide-body": 64,
  "humpback-jumbo": 71,
  superjumbo: 80.58, // span
  // Military
  "attack-helicopter": 13.07,
  "utility-helicopter": 13.66,
  "multirole-fighter": 16,
  "strike-aircraft": 17.6, // span
  "stealth-fighter": 19,
  "long-endurance-drone": 22, // span
  "airborne-surveillance": 29, // span
  "tactical-transport": 40, // span
  "flying-wing-bomber": 50, // span
  "aerial-tanker": 55.47,
  // Telecom
  "telecom-lattice": 36, // height
  "telecom-monopole": 30, // height
};

/** A car draws at exactly the configured pixel limits; others scale from it. */
export const REFERENCE_MODEL_SIZE_M = 4.84;
/** The largest on-screen size follows the fourth root of the real size. */
const PIXEL_WEIGHT_EXPONENT = 0.25;
/**
 * Zoomed out, every model shares one readable size. Long thin ones would be
 * slivers at that length, so they get a little more.
 */
const SLENDER_BOOST: Partial<Record<PrimitiveType, number>> = {
  "boat-speed-a": 1.1,
  "ship-ocean-liner-small": 1.15,
  "ship-ocean-liner": 1.35,
  "telecom-lattice": 1.45,
  "telecom-monopole": 1.5,
};
/** Crowded markers may shrink to this share of their minimum, never further. */
export const CROWDED_MIN_PIXEL_SHARE = 0.6;
/** Far 2D ticks are glyphs; they do not need to match a close-up model's size. */
export const PROPORTIONAL_TICK_MAX_PIXELS = 22;

export const DEFAULT_MODEL_MIN_PIXELS = 32;
export const DEFAULT_MODEL_MAX_PIXELS = 320;

export function modelSizeMeters(id: PrimitiveType): number | undefined {
  return MODEL_SIZE_M[id];
}

/** Multiplier on the largest pixel size for a model of this size. 1 for a car. */
export function modelPixelWeight(sizeMeters: number): number {
  if (!Number.isFinite(sizeMeters) || sizeMeters <= 0) return 1;
  return (sizeMeters / REFERENCE_MODEL_SIZE_M) ** PIXEL_WEIGHT_EXPONENT;
}

/**
 * Pixel limits for a model drawn at its real size: one shared readable size
 * when zoomed out, easing into true scale as the map zooms in.
 */
export function modelZoomScaling(
  sizeMeters: number,
  minPixels: number,
  maxPixels: number,
  collisionAware: boolean,
  id?: PrimitiveType,
): AdaptiveZoomSettings {
  const weight = modelPixelWeight(sizeMeters);
  const min = minPixels * ((id && SLENDER_BOOST[id]) || 1);
  return {
    enabled: true,
    minPixels: min,
    maxPixels: Math.max(min, maxPixels * weight),
    easeToMeters: sizeMeters,
    collisionAware,
    crowdedMinPixels: min * CROWDED_MIN_PIXEL_SHARE,
    tickMaxPixels: PROPORTIONAL_TICK_MAX_PIXELS,
  };
}

type SizingConfig = Pick<
  PlaygroundConfig,
  | "primitive"
  | "proportionalModels"
  | "modelMinPixels"
  | "modelMaxPixels"
  | "pointScaleProfile"
  | "baseScale"
  | "heightScale"
  | "localBaseScale"
  | "localHeightScale"
  | "adaptiveZoomScaling"
  | "zoomScaleMinPixels"
  | "zoomScaleMaxPixels"
  | "collisionAwareScaling"
>;

export type MarkerSizing = {
  baseScale: number;
  heightScale: number;
  zoomScaling: AdaptiveZoomSettings;
  /** How far to look for neighbours when limiting overlap. Undefined = default. */
  collisionSearchMeters?: number;
};

export function usesProportionalSize(
  config: Pick<PlaygroundConfig, "primitive" | "proportionalModels">,
): boolean {
  return config.proportionalModels && isGlbMarkerModel(config.primitive);
}

/** Grouping applies to models. Geometric markers encode values by size. */
export function groupsMarkers(
  config: Pick<PlaygroundConfig, "primitive" | "clusterMarkers">,
): boolean {
  return config.clusterMarkers && isGlbMarkerModel(config.primitive);
}

/**
 * Size and zoom limits for the current marker. Proportional models use their
 * real size, so the base/value scale sliders and the generic pixel limits do
 * not apply to them. Everything else keeps the generic settings.
 */
export function resolveMarkerSizing(
  config: SizingConfig,
  datasetKind: DatasetKind = "point",
): MarkerSizing {
  const size = modelSizeMeters(config.primitive);
  if (datasetKind === "point" && size && usesProportionalSize(config)) {
    return {
      baseScale: size,
      heightScale: 0,
      zoomScaling: modelZoomScaling(
        size,
        config.modelMinPixels,
        config.modelMaxPixels,
        config.collisionAwareScaling,
        config.primitive,
      ),
      // Real sizes are tiny against a world dataset, so the nearest neighbour
      // can be hundreds of kilometres off and still touch at low zoom.
      collisionSearchMeters: Number.POSITIVE_INFINITY,
    };
  }
  const local = config.pointScaleProfile === "local";
  return {
    baseScale: local ? config.localBaseScale : config.baseScale,
    heightScale: local ? config.localHeightScale : config.heightScale,
    zoomScaling: {
      enabled: config.adaptiveZoomScaling,
      minPixels: config.zoomScaleMinPixels,
      maxPixels: config.zoomScaleMaxPixels,
      collisionAware: config.collisionAwareScaling,
    },
  };
}

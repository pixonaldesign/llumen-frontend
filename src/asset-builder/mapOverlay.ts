/** Settings of the flat map layers, resolved from the builder fields. Plain data, so a change is easy to spot. */

import type { MapColors } from "./mapColors";
import type { ZoomScalingValue } from "./previewTheme";

export type ArcsOverlay = {
  kind: "arcs";
  colors: MapColors;
  widthPx: number;
  /** A highlight travels from source to destination. */
  shimmer: boolean;
  /** Endpoint disc multiplier; null hides the discs. */
  discScale: number | null;
};

export type LinksOverlay = { kind: "links"; colors: MapColors; heightMeters: number };

export type DiscsOverlay = {
  kind: "discs";
  colors: MapColors;
  value: string;
  scale: number;
  borderOpacity: number;
};

export type WindOverlay = {
  kind: "wind";
  colors: MapColors;
  value: string;
  u: string;
  v: string;
  particles: number;
  trail: number;
  speed: number;
};

/** Points with the 2D marker type. */
export type FlatMarkers = {
  kind: "markers";
  colors: MapColors;
  value: string;
  shape: "Circle" | "Square" | "Diamond";
  filled: boolean;
  icon: string | null;
  radiusPx: number;
  sizeByData: ZoomScalingValue;
  groundDisc: { color: string; filled: boolean; radiusPx: number; opacity: number } | null;
};

export type MapOverlay = ArcsOverlay | LinksOverlay | DiscsOverlay | WindOverlay | FlatMarkers;

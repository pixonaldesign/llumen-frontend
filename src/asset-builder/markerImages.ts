/** Canvas pictures of the 2D point markers: an outline in the color, a lighter fill of it, and the icon. */

import { hexToRgb } from "./previewTheme";
import type { FlatMarkers } from "./mapOverlay";

const PIXEL_RATIO = 2;
/** Room around the shape for its outline. */
const MARGIN = 4;
const OUTLINE = 2;
/** The outline carries the color in full; the fill is this much of it. */
export const FILL_OPACITY = 0.8;

export type MarkerLook = Pick<FlatMarkers, "shape"> & {
  color: string;
  radiusPx: number;
  /** Outlines of the icon on Phosphor's 256-unit grid. */
  iconPaths: readonly string[];
};

function outline(ctx: CanvasRenderingContext2D, shape: MarkerLook["shape"], r: number) {
  ctx.beginPath();
  if (shape === "Square") {
    // Squares and diamonds get about the circle's area, so switching shape keeps the visual weight.
    const half = r * 0.9;
    ctx.roundRect(-half, -half, half * 2, half * 2, r * 0.22);
  } else if (shape === "Diamond") {
    ctx.rotate(Math.PI / 4);
    const half = r * 0.82;
    ctx.roundRect(-half, -half, half * 2, half * 2, r * 0.14);
    ctx.rotate(-Math.PI / 4);
  } else {
    ctx.arc(0, 0, r, 0, Math.PI * 2);
  }
  ctx.closePath();
}

/** From the middle of the shape down to its lowest edge, where the stem meets it. */
export function markerFoot(shape: MarkerLook["shape"], r: number): number {
  return r * { Circle: 1, Square: 0.9, Diamond: 1.1 }[shape] + OUTLINE / 2;
}

/** Black or white, whichever reads better on `color`. */
export function inkOn(color: string): string {
  const [r, g, b] = hexToRgb(color);
  return (r * 0.299 + g * 0.587 + b * 0.114) / 255 > 0.6 ? "#101114" : "#ffffff";
}

export function drawMarker({ shape, color, radiusPx, iconPaths }: MarkerLook): {
  image: ImageData;
  pixelRatio: number;
} {
  const size = Math.ceil((radiusPx + MARGIN) * 2 * PIXEL_RATIO);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(size / 2, size / 2);
  ctx.scale(PIXEL_RATIO, PIXEL_RATIO);
  outline(ctx, shape, radiusPx);
  ctx.fillStyle = color;
  ctx.globalAlpha = FILL_OPACITY;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = color;
  ctx.lineWidth = OUTLINE;
  ctx.stroke();
  if (iconPaths.length) {
    const scale = (radiusPx * (shape === "Circle" ? 1.25 : 1.1)) / 256;
    ctx.scale(scale, scale);
    ctx.translate(-128, -128);
    ctx.fillStyle = inkOn(color);
    for (const path of iconPaths) ctx.fill(new Path2D(path));
  }
  return { image: ctx.getImageData(0, 0, size, size), pixelRatio: PIXEL_RATIO };
}

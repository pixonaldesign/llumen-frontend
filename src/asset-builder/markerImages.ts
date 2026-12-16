/** Canvas pictures of the 2D point markers: the shape in its color with the icon on top. */

import { hexToRgb } from "./previewTheme";
import type { FlatMarkers } from "./mapOverlay";

const PIXEL_RATIO = 2;
/** Room around the shape for its outline and shadow. */
const MARGIN = 4;

export type MarkerLook = Pick<FlatMarkers, "shape" | "filled"> & {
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

/** Black or white, whichever reads better on `color`. */
function inkOn(color: string): string {
  const [r, g, b] = hexToRgb(color);
  return (r * 0.299 + g * 0.587 + b * 0.114) / 255 > 0.6 ? "#101114" : "#ffffff";
}

export function drawMarker({ shape, filled, color, radiusPx, iconPaths }: MarkerLook): {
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
  if (filled) {
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 1.25;
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
  }
  ctx.stroke();
  if (filled && iconPaths.length) {
    const scale = (radiusPx * (shape === "Circle" ? 1.25 : 1.1)) / 256;
    ctx.scale(scale, scale);
    ctx.translate(-128, -128);
    ctx.fillStyle = inkOn(color);
    for (const path of iconPaths) ctx.fill(new Path2D(path));
  }
  return { image: ctx.getImageData(0, 0, size, size), pixelRatio: PIXEL_RATIO };
}

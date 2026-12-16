/**
 * Vertex data for the flat map layers: arcs, link curtains, wind trails and stems. Positions are Mercator
 * units relative to an origin, so they keep their precision as 32-bit floats at street zoom.
 */

type Rgba = readonly [number, number, number, number];
type LngLat = { lng: number; lat: number };

/** x, y, z, line, r, g, b, a, along (0–1 from the line's start), phase. */
export const RIBBON_STRIDE = 10;
/** x, y, z, r, g, b, a. */
export const MESH_STRIDE = 7;

export type RibbonData = { origin: [number, number]; points: Float32Array; count: number };
export const NO_RIBBONS: RibbonData = { origin: [0, 0], points: new Float32Array(), count: 0 };
export type MeshData = { origin: [number, number]; vertices: Float32Array; count: number };

const EARTH_METERS = 40075016.686;

export const mercatorX = (lng: number) => (180 + lng) / 360;
export const mercatorY = (lat: number) =>
  (1 - Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, lat)) * Math.PI) / 360)) / Math.PI) / 2;
const latOf = (y: number) => (360 / Math.PI) * Math.atan(Math.exp((1 - 2 * y) * Math.PI)) - 90;
const mercatorPerMeter = (lat: number) => 1 / (EARTH_METERS * Math.cos((lat * Math.PI) / 180));

function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/** Collects the points of many lines. Each end is padded with a point of no line, see `LineLayer`. */
class RibbonWriter {
  private data: number[] = new Array(RIBBON_STRIDE).fill(-1);
  private line = 0;
  readonly origin: [number, number];
  count = 0;

  constructor(origin: [number, number]) {
    this.origin = origin;
  }

  point(x: number, y: number, z: number, color: Rgba, along: number, phase: number) {
    this.data.push(x - this.origin[0], y - this.origin[1], z, this.line, ...color, along, phase);
    this.count += 1;
  }

  endLine() {
    this.line += 1;
  }

  finish(): RibbonData {
    for (let i = 0; i < RIBBON_STRIDE; i++) this.data.push(-1);
    return { origin: this.origin, points: new Float32Array(this.data), count: this.count };
  }
}

const ARC_SEGMENTS = 40;
/** Peak height as a share of the ground distance. */
const ARC_RISE = 0.28;

/** Each arc takes the short way round and rises to a peak halfway. */
export function buildArcs(arcs: { from: LngLat; to: LngLat; color: Rgba }[]): RibbonData {
  const first = arcs[0]?.from ?? { lng: 0, lat: 0 };
  const writer = new RibbonWriter([mercatorX(first.lng), mercatorY(first.lat)]);
  const next = random(7);
  for (const { from, to, color } of arcs) {
    const x0 = mercatorX(from.lng);
    const y0 = mercatorY(from.lat);
    let dx = mercatorX(to.lng) - x0;
    if (dx > 0.5) dx -= 1;
    if (dx < -0.5) dx += 1;
    const dy = mercatorY(to.lat) - y0;
    const peak = Math.hypot(dx, dy) * ARC_RISE;
    const phase = next();
    for (let i = 0; i <= ARC_SEGMENTS; i++) {
      const t = i / ARC_SEGMENTS;
      writer.point(x0 + dx * t, y0 + dy * t, peak * 4 * t * (1 - t), color, t, phase);
    }
    writer.endLine();
  }
  return writer.finish();
}

/** An upright stem at each spot. Its height is in pixels, see the line layer's stem motion. */
export function buildStems(stems: { at: LngLat; color: Rgba; heightPx: number }[]): RibbonData {
  const first = stems[0]?.at ?? { lng: 0, lat: 0 };
  const writer = new RibbonWriter([mercatorX(first.lng), mercatorY(first.lat)]);
  for (const { at, color, heightPx } of stems) {
    const x = mercatorX(at.lng);
    const y = mercatorY(at.lat);
    // The shading bends along the stem, and it is worked out per pixel, so the two ends are enough.
    writer.point(x, y, 0, color, 0, 0);
    writer.point(x, y, heightPx, color, 1, 0);
    writer.endLine();
  }
  return writer.finish();
}

/** How many metres one pixel of height covers at zoom 0. */
export const metersPerPixelAtZoom0 = (lat: number) => 1 / (512 * mercatorPerMeter(lat));

const CURTAIN_FOOT = 0.6;
const CURTAIN_TOP = 0.16;

/** A wall along each line, fading upwards, with a rail along its foot and its top. */
export function buildLinks(
  lines: { at: LngLat; color: Rgba }[][],
  heightMeters: number,
): { wall: MeshData; rails: RibbonData } {
  const first = lines[0]?.[0]?.at ?? { lng: 0, lat: 0 };
  const origin: [number, number] = [mercatorX(first.lng), mercatorY(first.lat)];
  const writer = new RibbonWriter(origin);
  const wall: number[] = [];
  for (const line of lines) {
    const posts = line.map(({ at, color }) => ({
      x: mercatorX(at.lng),
      y: mercatorY(at.lat),
      top: heightMeters * mercatorPerMeter(at.lat),
      color,
    }));
    const corner = (post: (typeof posts)[number], up: boolean) => {
      const [r, g, b, a] = post.color;
      wall.push(
        post.x - origin[0],
        post.y - origin[1],
        up ? post.top : 0,
        r,
        g,
        b,
        a * (up ? CURTAIN_TOP : CURTAIN_FOOT),
      );
    };
    for (let i = 1; i < posts.length; i++) {
      const a = posts[i - 1]!;
      const b = posts[i]!;
      corner(a, false);
      corner(b, false);
      corner(b, true);
      corner(a, false);
      corner(b, true);
      corner(a, true);
    }
    for (const up of heightMeters > 0 ? [false, true] : [false]) {
      posts.forEach((post, i) =>
        writer.point(post.x, post.y, up ? post.top : 0, post.color, i / Math.max(1, posts.length - 1), 0),
      );
      writer.endLine();
    }
  }
  const vertices = new Float32Array(wall);
  return { wall: { origin, vertices, count: vertices.length / MESH_STRIDE }, rails: writer.finish() };
}

type WindSample = LngLat & { u: number; v: number; color: Rgba };
type Box = { west: number; east: number; south: number; north: number };

/** u, v, r, g, b, a. */
const FIELD_STRIDE = 6;

/** The scattered readings resampled onto a regular grid, so a trail step is one lookup. */
export type WindGrid = Box & {
  columns: number;
  rows: number;
  values: Float32Array;
  meanSpeed: number;
};

export function buildWindGrid(samples: WindSample[], columns = 56, rows = 40): WindGrid {
  const west = Math.min(...samples.map((s) => s.lng));
  const east = Math.max(...samples.map((s) => s.lng));
  const south = Math.min(...samples.map((s) => s.lat));
  const north = Math.max(...samples.map((s) => s.lat));
  const values = new Float32Array(columns * rows * FIELD_STRIDE);
  for (let row = 0; row < rows; row++) {
    const lat = south + ((north - south) * row) / (rows - 1);
    for (let column = 0; column < columns; column++) {
      const lng = west + ((east - west) * column) / (columns - 1);
      const sum = [0, 0, 0, 0, 0, 0];
      let total = 0;
      for (const s of samples) {
        const weight = 1 / ((s.lng - lng) ** 2 + (s.lat - lat) ** 2 + 1e-4) ** 2;
        total += weight;
        sum[0] += s.u * weight;
        sum[1] += s.v * weight;
        for (let c = 0; c < 4; c++) sum[2 + c] += s.color[c]! * weight;
      }
      const at = (row * columns + column) * FIELD_STRIDE;
      for (let k = 0; k < FIELD_STRIDE; k++) values[at + k] = sum[k]! / total;
    }
  }
  const meanSpeed = samples.reduce((sum, s) => sum + Math.hypot(s.u, s.v), 0) / samples.length;
  return { west, east, south, north, columns, rows, values, meanSpeed };
}

function sampleWind(grid: WindGrid, lng: number, lat: number, out: number[]): boolean {
  const fx = ((lng - grid.west) / (grid.east - grid.west)) * (grid.columns - 1);
  const fy = ((lat - grid.south) / (grid.north - grid.south)) * (grid.rows - 1);
  if (!(fx >= 0 && fy >= 0 && fx <= grid.columns - 1 && fy <= grid.rows - 1)) return false;
  const column = Math.min(grid.columns - 2, Math.floor(fx));
  const row = Math.min(grid.rows - 2, Math.floor(fy));
  const tx = fx - column;
  const ty = fy - row;
  const at = (row * grid.columns + column) * FIELD_STRIDE;
  const below = at + grid.columns * FIELD_STRIDE;
  for (let k = 0; k < FIELD_STRIDE; k++) {
    const near = grid.values[at + k]! * (1 - tx) + grid.values[at + FIELD_STRIDE + k]! * tx;
    const far = grid.values[below + k]! * (1 - tx) + grid.values[below + FIELD_STRIDE + k]! * tx;
    out[k] = near * (1 - ty) + far * ty;
  }
  return true;
}

const TRAIL_STEPS = 24;
/** Path of a trail in average wind, as a share of the view's width. */
const TRAIL_REACH = 0.22;

/**
 * `count` trails that start inside `view` and follow the wind. Their points are equal steps in time, so a
 * highlight moving evenly along a trail runs faster where the wind does.
 */
export function buildWindTrails(grid: WindGrid, view: Box, count: number): RibbonData {
  const west = Math.max(grid.west, view.west);
  const east = Math.min(grid.east, view.east);
  const south = Math.max(grid.south, view.south);
  const north = Math.min(grid.north, view.north);
  const writer = new RibbonWriter([mercatorX((grid.west + grid.east) / 2), mercatorY((grid.south + grid.north) / 2)]);
  if (west >= east || south >= north) return writer.finish();
  const reach = (Math.min(view.east - view.west, grid.east - grid.west) / 360) * TRAIL_REACH;
  const step = reach / TRAIL_STEPS / Math.max(grid.meanSpeed, 0.1);
  const next = random(11);
  const wind = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < count; i++) {
    let x = mercatorX(west + (east - west) * next());
    let y = mercatorY(south + (north - south) * next());
    const phase = next();
    for (let k = 0; k <= TRAIL_STEPS; k++) {
      if (!sampleWind(grid, x * 360 - 180, latOf(y), wind)) break;
      writer.point(x, y, 0, [wind[2]!, wind[3]!, wind[4]!, wind[5]!], k / TRAIL_STEPS, phase);
      x += wind[0]! * step;
      y -= wind[1]! * step;
    }
    writer.endLine();
  }
  return writer.finish();
}

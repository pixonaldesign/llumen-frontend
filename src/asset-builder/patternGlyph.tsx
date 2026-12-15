import type { ReactNode } from "react";
import type { FillKind } from "./fillPatternSettings";

/**
 * SVG fill patterns for the heat map and area previews. Same glyphs and
 * lattice as the Map 3D shader (map3d/shaders/fillPattern.ts): the lattice
 * turns counter-clockwise by `angle` degrees, so 45° lines read "/", and
 * Staggered shifts every other row by half the spacing.
 */
export type PatternLayout = {
  kind: FillKind;
  /** CSS pixels between repeats. */
  spacing: number;
  /** Degrees, counter-clockwise. */
  angle: number;
  staggered: boolean;
};

/** Unit vectors of the lattice in SVG space (y down): u runs along a row, v to the next row. */
function latticeAxes(angle: number) {
  const a = (angle * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { u: { x: c, y: -s }, v: { x: s, y: c } };
}

/** Lattice points whose glyphs can reach into the rectangle. */
export function latticePoints(x0: number, y0: number, x1: number, y1: number, layout: PatternLayout): { x: number; y: number }[] {
  const { spacing } = layout;
  if (!(spacing > 0)) return [];
  const { u, v } = latticeAxes(layout.angle);
  const stagger = layout.staggered && (layout.kind === "Dots" || layout.kind === "Rings");
  const corners = [
    [x0, y0],
    [x1, y0],
    [x0, y1],
    [x1, y1],
  ];
  const us = corners.map(([x, y]) => (x * u.x + y * u.y) / spacing);
  const vs = corners.map(([x, y]) => (x * v.x + y * v.y) / spacing);
  const iMin = Math.floor(Math.min(...us)) - 1;
  const iMax = Math.ceil(Math.max(...us)) + 1;
  const jMin = Math.floor(Math.min(...vs)) - 1;
  const jMax = Math.ceil(Math.max(...vs)) + 1;
  const reach = spacing / 2;
  const points: { x: number; y: number }[] = [];
  for (let j = jMin; j <= jMax; j += 1) {
    const shift = stagger && Math.abs(j % 2) === 1 ? 0.5 : 0;
    for (let i = iMin; i <= iMax; i += 1) {
      const pu = (i + 0.5 + shift) * spacing;
      const pv = (j + 0.5) * spacing;
      const x = pu * u.x + pv * v.x;
      const y = pu * u.y + pv * v.y;
      if (x >= x0 - reach && x <= x1 + reach && y >= y0 - reach && y <= y1 + reach) points.push({ x, y });
    }
  }
  return points;
}

/** One glyph centred on a lattice point. Lines join their neighbours into continuous strokes. */
export function patternGlyph(
  key: string,
  layout: PatternLayout,
  x: number,
  y: number,
  width: number,
  color: string,
  opacity: number,
): ReactNode {
  const { kind, spacing } = layout;
  const { u, v } = latticeAxes(layout.angle);
  const stroke = Math.min(width, spacing * 0.85);
  const common = { stroke: color, strokeWidth: stroke, strokeOpacity: opacity, strokeLinecap: "butt" as const };
  const seg = (k: string, d: { x: number; y: number }, half: number) => (
    <line key={k} x1={x - d.x * half} y1={y - d.y * half} x2={x + d.x * half} y2={y + d.y * half} {...common} />
  );
  switch (kind) {
    case "Lines":
      return seg(key, u, spacing / 2);
    case "Cross":
      return (
        <g key={key}>
          {seg("u", u, spacing * 0.36)}
          {seg("v", v, spacing * 0.36)}
        </g>
      );
    case "Dots":
      return <circle key={key} cx={x} cy={y} r={Math.min(width, spacing * 0.42)} fill={color} fillOpacity={opacity} />;
    case "Rings":
      return (
        <circle key={key} cx={x} cy={y} r={spacing * 0.3} fill="none" {...common} strokeWidth={Math.min(width, spacing * 0.25)} />
      );
    default:
      return null;
  }
}

/**
 * One repeat of a fill pattern as an SVG <pattern> tile, turned by the layout
 * angle. Staggered tiles hold two rows. Glyphs on the neighbouring lattice
 * points are drawn too, so strokes crossing the tile edge join up.
 */
export function patternTile(id: string, layout: PatternLayout, width: number, color: string): ReactNode {
  const flat: PatternLayout = { ...layout, angle: 0 };
  const w = layout.spacing;
  const h = layout.staggered && (layout.kind === "Dots" || layout.kind === "Rings") ? layout.spacing * 2 : layout.spacing;
  const glyphs = latticePoints(0, 0, w, h, flat).map((p, i) => patternGlyph(String(i), flat, p.x, p.y, width, color, 1));
  return (
    <pattern id={id} width={w} height={h} patternUnits="userSpaceOnUse" patternTransform={layout.angle ? `rotate(${-layout.angle})` : undefined}>
      {glyphs}
    </pattern>
  );
}

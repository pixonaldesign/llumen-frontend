import type { ReactNode } from "react";

/** Builder fill choices shared by the heat map and area previews. */
export type PatternFill = "Solid" | "Diagonal" | "Plus" | "X" | "Circle" | "Dot";

/** One pattern glyph centred on a lattice point; strokes join neighbours into continuous lines. */
export function patternGlyph(key: string, kind: PatternFill, x: number, y: number, spacing: number, width: number, color: string, opacity: number): ReactNode {
  const h = spacing / 2;
  const common = { stroke: color, strokeWidth: width, strokeOpacity: opacity, strokeLinecap: "butt" as const };
  switch (kind) {
    case "Diagonal":
      return <line key={key} x1={x - h} y1={y + h} x2={x + h} y2={y - h} {...common} />;
    case "Plus":
      return (
        <g key={key}>
          <line x1={x - h} y1={y} x2={x + h} y2={y} {...common} />
          <line x1={x} y1={y - h} x2={x} y2={y + h} {...common} />
        </g>
      );
    case "X":
      return (
        <g key={key}>
          <line x1={x - h * 0.7} y1={y - h * 0.7} x2={x + h * 0.7} y2={y + h * 0.7} {...common} />
          <line x1={x - h * 0.7} y1={y + h * 0.7} x2={x + h * 0.7} y2={y - h * 0.7} {...common} />
        </g>
      );
    case "Circle":
      return <circle key={key} cx={x} cy={y} r={spacing * 0.32} fill="none" {...common} />;
    case "Dot":
      return <circle key={key} cx={x} cy={y} r={width} fill={color} fillOpacity={opacity} />;
    default:
      return null;
  }
}

/**
 * One repeat of a fill pattern as an SVG <pattern> tile. Glyphs are drawn at
 * the centre and on the neighbouring lattice points so strokes that cross the
 * tile edge join up instead of leaving notches at the corners.
 */
export function patternTile(id: string, kind: PatternFill, spacing: number, width: number, color: string): ReactNode {
  const glyphs: ReactNode[] = [];
  for (let j = -1; j <= 1; j += 1) {
    for (let i = -1; i <= 1; i += 1) {
      const x = spacing / 2 + i * spacing;
      const y = spacing / 2 + j * spacing;
      glyphs.push(patternGlyph(`${i}:${j}`, kind, x, y, spacing, width, color, 1));
    }
  }
  return (
    <pattern id={id} width={spacing} height={spacing} patternUnits="userSpaceOnUse">
      {glyphs}
    </pattern>
  );
}

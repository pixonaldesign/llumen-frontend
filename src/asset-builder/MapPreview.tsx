import { createElement, useId, type MouseEvent as ReactMouseEvent } from "react";
import { fillPatternFields, fillStrokeScale } from "./fillPatternSettings";
import type { PreviewSeries } from "./componentPreviewProfiles";
import HeatmapPreview from "./HeatmapPreview";
import WaterSurfacesPreview from "./WaterSurfacesPreview";
import { valueFade } from "./heatmapSettings";
import { patternTile } from "./patternGlyph";
import { categoryIcons } from "./markerIcons";
import { FILL_OPACITY, inkOn } from "./markerImages";
import { getPhosphorIcon } from "./phosphorIconCatalog";
import {
  BRAND,
  asColorMode,
  asRecord,
  asZoomScaling,
  parsedZoomStops,
  resolveColorMode,
  sampleZoomScale,
  sliderMapped,
  valueOpacityAt,
} from "./previewTheme";

type Cfg = (group: string, name: string, fallback: unknown) => unknown;

const W = 240;
const H = 150;
const P = 16;

const str = (v: unknown, d: string) => (typeof v === "string" && v ? v : d);
const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d);

function mapPalette(cfg: Cfg) {
  return asColorMode(cfg("Color", "Palette", BRAND));
}

function mapColor(
  cfg: Cfg,
  labels: string[],
  value: number,
  max: number,
  category: string,
  index: number,
): string {
  const palette = mapPalette(cfg);
  // Labels saved for another category column match nothing here, so the drawn ones take over.
  const known = palette.categoryLabels.some((label) => labels.includes(label));
  const mode = known ? palette : { ...palette, categoryLabels: labels };
  return resolveColorMode(mode, max ? value / max : 0, index, category, mode.categoryLabels.length);
}

type Props = {
  cfg: Cfg;
  visualId: string;
  series?: PreviewSeries;
  compact?: boolean;
  onMarkEnter?: (index: number, e: ReactMouseEvent) => void;
  onMarkLeave?: () => void;
};

function markHit(
  index: number,
  onMarkEnter?: (index: number, e: ReactMouseEvent) => void,
  onMarkLeave?: () => void,
) {
  if (!onMarkEnter) return {};
  return {
    style: { cursor: "pointer" as const },
    onMouseEnter: (e: ReactMouseEvent) => onMarkEnter(index, e),
    onMouseMove: (e: ReactMouseEvent) => onMarkEnter(index, e),
    onMouseLeave: () => onMarkLeave?.(),
  };
}

const FLOOR = <ellipse cx={W / 2} cy={H - 22} rx={92} ry={10} fill="var(--background-subtle)" />;

/** Ground disc settings only exist on Points; other layers get the neutral floor. */
function Ground({ cfg }: { cfg: Cfg }) {
  const show = bool(cfg("Ground disc", "Show ground disc", true), true);
  if (!show) return FLOOR;
  const fill = str(cfg("Ground disc", "Fill style", "Solid"), "Solid");
  const color = mapPalette(cfg).color;
  const scaling = asZoomScaling(cfg("Ground disc", "Ground disc scaling", undefined));
  const zoomGrowth = Math.max(0.3, Math.min(2, sampleZoomScale(scaling, 350) / 10));
  const r = sliderMapped(cfg("Ground disc", "Disc radius multiplier", 30), 0.2, 4, 1.2) * zoomGrowth;
  const op = sliderMapped(cfg("Ground disc", "Disc fill opacity", 18), 0, 1, 0.18);
  return (
    <ellipse
      cx={W / 2}
      cy={H - 22}
      rx={86 * r}
      ry={10 * r}
      fill={fill === "None" ? "none" : color}
      stroke={color}
      strokeWidth={fill === "None" ? 1.5 : 0}
      opacity={fill === "None" ? 0.7 : op}
    />
  );
}

function MarkerIcon({ name, color, size }: { name: string; color: string; size: number }) {
  return createElement(getPhosphorIcon(name), { size, color, weight: "fill" });
}

export default function MapPreview({ cfg, visualId, series, compact, onMarkEnter, onMarkLeave }: Props) {
  const idPrefix = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const points = series?.mapPoints ?? [];
  const arcs = series?.mapArcs ?? [];
  const hubs = new Set(arcs.map((arc) => arc.from));
  const labels = Array.from(new Set(points.filter((p) => !hubs.has(p.label)).map((p) => p.category).filter(Boolean)));
  const max = Math.max(...points.map((p) => p.value), 1);
  const solid = mapPalette(cfg).color;
  const showLegend = !compact && bool(cfg("Map Legend", "Show legend in Map Data", true), true);
  const lod = sliderMapped(cfg("Advanced", "Level of distance (zoom visibility)", 0), 0, 100, 0);
  const visible = lod <= 0 ? points : points.filter((_, i) => i % Math.max(1, Math.round(lod / 25 + 1)) === 0);
  const highlight = bool(cfg("Advanced", "Highlight borders", false), false);
  const hit = (index: number) => markHit(index, onMarkEnter, onMarkLeave);
  const orig = (p: (typeof points)[number]) => Math.max(0, points.findIndex((pt) => pt.id === p.id));
  const zoomScaling = asZoomScaling(cfg("Zoom Scaling", "Zoom scaling", undefined));
  const zoomScale = sampleZoomScale(zoomScaling, 350);
  const zoomFactor = Math.max(0.5, Math.min(2, 1 + zoomScale * 0.025));
  const fade =
    visualId === "heatmap" || visualId === "water-surfaces" || !["Gradient", "Steps"].includes(mapPalette(cfg).style)
      ? null
      : valueFade(cfg);
  const faded = (base: number, value: number) =>
    fade ? base * (valueOpacityAt(max ? value / max : 0, fade) / 100) : base;

  let layer: React.ReactNode = null;

  if (visualId === "arcs") {
    const stroke = sliderMapped(cfg("Color", "Border Thickness", 40), 0, 10, 3);
    const ends = bool(cfg("Disc ring", "Show endpoint discs", false), false);
    const indicator = bool(cfg("Line Customization", "Source → Destination Indicator", false), false);
    const endScale = sliderMapped(cfg("Disc ring", "Endpoint disc scaling", 30), 0.2, 4, 1.2);
    const endR = 6 * endScale + zoomScale * 0.1;
    layer = (
      <>
        {FLOOR}
        {arcs.map((a, i) => {
          const from = points.find((p) => p.label === a.from) ?? points[i];
          const to = points.find((p) => p.label === a.to) ?? points[(i + 1) % Math.max(points.length, 1)];
          if (!from || !to) return null;
          const x1 = P + from.x * (W - 2 * P);
          const y1 = P + from.y * (H - 2 * P);
          const x2 = P + to.x * (W - 2 * P);
          const y2 = P + to.y * (H - 2 * P);
          const color = mapColor(cfg, labels, a.value, max, to.category || from.category, i);
          const d = `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.min(y1, y2) - 28} ${x2} ${y2}`;
          const sw = Math.max(1, stroke + zoomScale * 0.15);
          return (
            <g key={i} {...hit(orig(from))}>
              <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" opacity={faded(1, a.value)} />
              {indicator && (
                <path
                  className="map-arc-shimmer"
                  d={d}
                  fill="none"
                  stroke="var(--foreground-primary)"
                  strokeWidth={Math.max(1.5, sw * 0.7)}
                  strokeLinecap="round"
                  strokeDasharray="14 72"
                  opacity="0.85"
                />
              )}
              {ends && (
                <>
                  <circle cx={x1} cy={y1} r={endR} fill={color} opacity={0.85} />
                  <circle cx={x2} cy={y2} r={endR} fill={color} opacity={0.85} />
                </>
              )}
            </g>
          );
        })}
      </>
    );
  } else if (visualId === "fences") {
    const exaggerate = bool(cfg("Height", "Height Exaggeration", false), false);
    const h = sliderMapped(cfg("Height", "Fence height", 40), 0, 5000, 2000);
    const width = (exaggerate ? 10 : 6) + h / 900 + zoomScale * 0.35;
    const d = visible
      .map((p, i) => `${i ? "L" : "M"} ${P + p.x * (W - 2 * P)} ${P + p.y * (H - 2 * P)}`)
      .join(" ");
    const fenceColor = mapColor(
      cfg,
      labels,
      visible.reduce((sum, point) => sum + point.value, 0) /
        Math.max(visible.length, 1),
      max,
      visible[0]?.category ?? "",
      0,
    );
    layer = (
      <>
        {FLOOR}
        <path d={d} fill="none" stroke={fenceColor} strokeWidth={width} strokeLinecap="round" opacity={faded(0.85, visible.reduce((sum, point) => sum + point.value, 0) / Math.max(visible.length, 1))} />
        {visible.map((p) => (
          <circle
            key={p.id}
            cx={P + p.x * (W - 2 * P)}
            cy={P + p.y * (H - 2 * P)}
            r={Math.max(8, width / 2)}
            fill="transparent"
            {...hit(orig(p))}
          />
        ))}
      </>
    );
  } else if (visualId === "pillars") {
    const maxH = sliderMapped(cfg("Size", "Max Height", 38), 0, 8000, 3000);
    layer = (
      <>
        {FLOOR}
        {visible.map((p, i) => {
          const x = P + p.x * (W - 2 * P);
          const bh = (p.value / max) * (28 + maxH / 220 + zoomScale * 0.4);
          const color = mapColor(cfg, labels, p.value, max, p.category, i);
          return <rect key={p.id} x={x - 7} y={H - 32 - bh} width={14} height={bh} rx={3} fill={color} opacity={faded(0.86, p.value)} {...hit(orig(p))} />;
        })}
      </>
    );
  } else if (visualId === "discs") {
    const mult = sliderMapped(
      cfg("Disc Scaling", "Disc radius multiplier", 30),
      0.2,
      4,
      1.2,
    );
    layer = (
      <>
        {FLOOR}
        {visible.map((p, i) => {
          const x = P + p.x * (W - 2 * P);
          const y = P + p.y * (H - 2 * P);
          const r = (6 + (p.value / max) * 16 + zoomScale * 0.35) * mult;
          const color = mapColor(cfg, labels, p.value, max, p.category, i);
          return (
            <ellipse
              key={p.id}
              cx={x}
              cy={y}
              rx={r}
              ry={r * 0.38}
              fill={color}
              stroke={color}
              opacity={faded(0.7, p.value)}
              {...hit(orig(p))}
            />
          );
        })}
      </>
    );
  } else if (visualId === "map-area") {
    const extrusion = str(cfg("Extrusion", "Extrusion mode", "None"), "None");
    const extScaleRaw = Number(cfg("Extrusion", "Extrusion scaling", 50));
    const extScale = Number.isFinite(extScaleRaw) ? Math.max(0, Math.min(100, extScaleRaw)) : 50;
    const dataRange = asZoomScaling(cfg("Extrusion", "Data range", undefined));
    const pattern = fillPatternFields(cfg, "Color");
    const patterned = pattern.fill !== "Solid";
    // Same screen scale as the heat map preview; strokes scale like Map 3D.
    const layout = {
      kind: pattern.fill,
      spacing: pattern.spacingPx * 0.6 * zoomFactor,
      angle: pattern.angle,
      staggered: pattern.staggered,
    };
    const strokeAt = (t: number) =>
      Math.max(0.25, fillStrokeScale(pattern.scaleWithData, t) * pattern.sizePx * 0.45);
    layer = (
      <>
        {visible.map((p, i) => {
          const x = P + p.x * (W - 2 * P);
          const y = P + p.y * (H - 2 * P);
          const halfWidth = 28 * zoomFactor;
          const topHeight = 18 * zoomFactor;
          const bottomHeight = 16 * zoomFactor;
          const lift =
            extrusion === "None"
              ? 0
              : extrusion === "Fixed height" || extrusion === "Height"
                ? 4 + (extScale / 100) * 20
                : 4 + sampleZoomScale(dataRange, p.value) * 0.8;
          const color = mapColor(cfg, labels, p.value, max, p.category, i);
          const outline = `${x},${y - topHeight - lift} ${x + halfWidth},${y - lift} ${x},${y + bottomHeight - lift} ${x - halfWidth},${y - lift}`;
          const opacity = faded(0.45, p.value);
          if (!patterned) {
            return (
              <polygon
                key={p.id}
                points={outline}
                fill={color}
                stroke={highlight ? "var(--foreground-primary)" : "none"}
                strokeWidth={highlight ? 1.5 : 0}
                opacity={opacity}
                {...hit(orig(p))}
              />
            );
          }
          const patternId = `${idPrefix}-area-${i}`;
          return (
            <g key={p.id} {...hit(orig(p))}>
              <defs>{patternTile(patternId, layout, strokeAt(max ? p.value / max : 0), color)}</defs>
              <polygon points={outline} fill={color} fillOpacity={opacity * 0.12} />
              <polygon
                points={outline}
                fill={`url(#${patternId})`}
                stroke={highlight ? "var(--foreground-primary)" : "none"}
                strokeWidth={highlight ? 1.5 : 0}
                opacity={Math.min(1, opacity * 2)}
              />
            </g>
          );
        })}
      </>
    );
  } else if (visualId === "heatmap") {
    layer = (
      <HeatmapPreview
        cfg={cfg}
        points={visible}
        width={W}
        height={H}
        pad={P}
        zoomFactor={zoomFactor}
        hit={(i) => hit(orig(visible[i]))}
      />
    );
  } else if (visualId === "water-surfaces") {
    layer = (
      <WaterSurfacesPreview
        cfg={cfg}
        points={visible}
        width={W}
        height={H}
        pad={P}
        hit={(i) => hit(orig(visible[i]))}
      />
    );
  } else if (visualId === "wind") {
    const density = sliderMapped(cfg("Animation", "Particle Density", 50), 2000, 32000, 16384);
    const trail = sliderMapped(cfg("Animation", "Trail Length", 50), 0.9, 1, 0.996);
    const speed = sliderMapped(cfg("Animation", "Animation Speed", 50), 0.05, 0.6, 0.2);
    const count = Math.max(8, Math.round(density / 1400));
    layer = (
      <>
        {FLOOR}
        {Array.from({ length: count }).map((_, i) => {
          const p = visible[i % Math.max(visible.length, 1)];
          const x = P + (p?.x ?? 0.2 + (i % 5) * 0.15) * (W - 2 * P);
          const y = P + (p?.y ?? 0.3) * (H - 2 * P) + (i % 4) * 6;
          const len = 10 + trail * 28 + zoomScale * 0.8;
          const color = mapColor(cfg, labels, p?.value ?? 1, max, p?.category ?? "", i);
          return (
            <line
              key={i}
              className="cp-wind-particle"
              x1={x}
              y1={y}
              x2={x + len}
              y2={y - 6}
              stroke={color}
              strokeWidth={1.2 + zoomScale * 0.04}
              opacity={faded(1, p?.value ?? 1)}
              strokeLinecap="round"
              {...(p ? hit(orig(p)) : {})}
              style={{
                cursor: p ? "pointer" : undefined,
                animationDuration: `${1.6 / Math.max(speed, 0.05)}s`,
                animationDelay: `${(i % 7) * 0.12}s`,
              }}
            />
          );
        })}
      </>
    );
  } else if (visualId === "vehicles") {
    const size = sliderMapped(cfg("Vehicles", "Size", 12.8), 0.2, 8, 1.2);
    const type = str(cfg("Vehicles", "Type", "Ground"), "Ground");
    const icon = type === "Air" ? "Airplane" : type === "Sea" ? "Boat" : "Car";
    const disc = type !== "Air" && bool(cfg("Ground disc", "Show ground disc", true), true);
    const dashed = str(cfg("Ground disc", "Border style", "Dashed"), "Dashed") === "Dashed";
    const filled = str(cfg("Ground disc", "Fill style", "None"), "None") !== "None";
    const r = 3 + size * 3;
    layer = (
      <>
        {visible.map((p, i) => {
          const color = mapColor(cfg, labels, p.value, max, p.category, i);
          const x = P + p.x * (W - 2 * P);
          const y = P + p.y * (H - 2 * P);
          return (
            <g key={p.id} transform={`translate(${x} ${y})`} opacity={faded(1, p.value)} {...hit(orig(p))}>
              <circle
                r={r * 1.3}
                fill={color}
                fillOpacity={disc && filled ? 0.18 : 0}
                stroke={disc ? color : "none"}
                strokeWidth={0.75}
                strokeDasharray={dashed ? "2 1.5" : undefined}
              />
              <g transform={`translate(${-r} ${-r})`}>
                <MarkerIcon name={icon} color={color} size={r * 2} />
              </g>
            </g>
          );
        })}
      </>
    );
  } else {
    const size = sliderMapped(cfg("Marker appearance", "Point Size", 30), 0.2, 8, 1.2);
    const kind = str(cfg("Marker Shape", "Marker type", "2D"), "2D");
    const shape2d = str(cfg("Marker Shape", "2D shape", "Circle"), "Circle");
    const shape3d = str(cfg("Marker Shape", "3D shape", "Sphere"), "Sphere");
    const showIcon = bool(cfg("Marker Shape", "Show icon", true), true);
    const iconMode = str(cfg("Marker Shape", "Icon mode", "Static"), "Static");
    const icon = str(cfg("Marker Shape", "Icons", "MapPin"), "MapPin");
    const icons = categoryIcons(points.map((p) => p.category), asRecord(cfg("Marker Shape", "Category icons", {})));
    const stemSteps = parseFloat(str(cfg("Marker appearance", "Stem height", "2x"), "2x"));
    const sizeScaling = asZoomScaling(cfg("Marker appearance", "Marker size by data", undefined));
    const sizeStops = parsedZoomStops(sizeScaling);
    const sizeLo = sizeStops[0]?.zoom ?? 0;
    const sizeHi = sizeStops[sizeStops.length - 1]?.zoom ?? 1;
    const sizePeak = Math.max(...sizeStops.map((s) => s.scale), 1);
    const sizeByData = (value: number) =>
      sampleZoomScale(sizeScaling, sizeLo + (max ? value / max : 0) * (sizeHi - sizeLo)) / sizePeak;
    const radius = (value: number) => 4 + size * 2 + sizeByData(value) * 5 + zoomScale * 0.3;
    const shape = kind === "3D" ? shape3d : shape2d;
    const iconOf = (category: string) =>
      !showIcon || kind === "3D" ? null : iconMode === "By category" ? (icons[category] ?? icons.Other) : icon;
    // 2D markers stand on stems, so the points keep room above them for the tallest one.
    const stem = kind === "3D" ? 0 : stemSteps * radius(max) * 0.8;
    const top = kind === "3D" ? P : Math.min(H - P * 2, stem + radius(max) * 2.2 + 1);
    const shade = `${idPrefix}-stem`;
    layer = (
      <>
        <defs>
          <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.86} />
          </linearGradient>
        </defs>
        <Ground cfg={cfg} />
        {visible.map((p, i) => {
          const x = P + p.x * (W - 2 * P);
          const y = top + p.y * (H - P - top);
          const r = radius(p.value);
          const color = mapColor(cfg, labels, p.value, max, p.category, i);
          const name = iconOf(p.category);
          const paint = { fill: color, fillOpacity: kind === "3D" ? 1 : FILL_OPACITY, stroke: color, strokeWidth: 1 };
          const head = kind === "3D" ? 0 : -stem - r;
          return (
            <g key={p.id} transform={`translate(${x} ${y})`} opacity={faded(1, p.value)} {...hit(orig(p))}>
              {kind !== "3D" && (
                <>
                  <rect x={-0.6} y={-stem} width={1.2} height={stem} fill={color} />
                  <rect x={-0.6} y={-stem} width={1.2} height={stem} fill={`url(#${shade})`} />
                  <ellipse cx={0} cy={0} rx={1.8} ry={1} fill={color} />
                </>
              )}
              <g transform={`translate(0 ${head})`}>
                {shape === "Square" || shape === "Cube" ? (
                  <rect x={-r} y={-r - (kind === "3D" ? 3 : 0)} width={r * 2} height={r * 2} rx={1} {...paint} />
                ) : shape === "Diamond" ? (
                  <polygon points={`0,${-r * 1.1} ${r * 1.1},0 0,${r * 1.1} ${-r * 1.1},0`} {...paint} />
                ) : shape === "Cone" ? (
                  <polygon points={`0,${-r - 2} ${r},${r} ${-r},${r}`} {...paint} />
                ) : (
                  <circle cx={0} cy={0} r={r} {...paint} />
                )}
                {kind === "3D" && shape === "Sphere" && <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.25} fill="var(--foreground-primary)" opacity={0.35} />}
                {name && (
                  <g transform={`translate(${-r * 0.62} ${-r * 0.62})`}>
                    <MarkerIcon name={name} color={inkOn(color)} size={r * 1.24} />
                  </g>
                )}
              </g>
            </g>
          );
        })}
      </>
    );
  }

  return (
    <>
      {layer}
      {showLegend && (
        <g>
          <rect x={P} y={H - 12} width={9} height={9} rx={2} fill={solid} />
          <text x={P + 13} y={H - 4} fill="var(--foreground-muted)" fontSize="8">
            {series?.legend ?? "Value"}
          </text>
        </g>
      )}
    </>
  );
}

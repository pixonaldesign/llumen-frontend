/**
 * Repeating stroke fill shared by the heatmap (dust storm) and extruded areas,
 * so both draw the same pattern at the same screen size.
 *
 * Coverage is computed in ground metres. Spacing is one zoom-based ground
 * scale for the whole frame (`uPatternMeters` = metres per CSS pixel), so pitch
 * and bearing do not bend the repeat. Screen derivatives only antialias edges.
 *
 * uPattern: 0 solid, 1 diagonal, 2 plus, 3 x, 4 circle, 5 dot.
 * `fillPattern(localMeters, intensity)` returns 0–1 coverage; stroke width is
 * `uPatternStroke * intensity` pixels, so intensity 1 draws the max thickness.
 */
export const FILL_PATTERN_GLSL = /* glsl */ `
uniform float uPattern;
uniform float uPatternSpacing;
uniform float uPatternStroke;
uniform float uPatternMeters;

float fillPatternCover(float distMeters, float halfWidthMeters, float aa) {
  float band = max(aa, 0.0001);
  return 1.0 - smoothstep(halfWidthMeters - band, halfWidthMeters + band, distMeters);
}

float fillPattern(vec2 localMeters, float intensity) {
  if (uPattern < 0.5) return 1.0;
  float spacingPx = max(uPatternSpacing, 2.0);
  float metersPerPixel = max(uPatternMeters, 0.0001);
  float aa = max(fwidth(localMeters.x), fwidth(localMeters.y));
  float strokePx = min(max(uPatternStroke, 0.0) * clamp(intensity, 0.0, 1.0), spacingPx * 0.85);
  if (strokePx < 0.12) return 0.0;
  float spacing = spacingPx * metersPerPixel;
  float halfStroke = 0.5 * strokePx * metersPerPixel;
  vec2 cell = fract(localMeters / spacing) - 0.5;
  vec2 p = cell * spacing;

  if (uPattern < 1.5) {
    float along = dot(localMeters, vec2(0.70710678, -0.70710678));
    float dist = abs(fract(along / spacing) - 0.5) * spacing;
    return fillPatternCover(dist, halfStroke, aa);
  }
  float arm = spacing * 0.36;
  if (uPattern < 2.5) {
    float horiz = fillPatternCover(abs(p.y), halfStroke, aa)
      * (1.0 - smoothstep(arm, arm + aa, abs(p.x)));
    float vert = fillPatternCover(abs(p.x), halfStroke, aa)
      * (1.0 - smoothstep(arm, arm + aa, abs(p.y)));
    return max(horiz, vert);
  }
  if (uPattern < 3.5) {
    vec2 r = vec2(p.x - p.y, p.x + p.y) * 0.70710678;
    float horiz = fillPatternCover(abs(r.y), halfStroke, aa)
      * (1.0 - smoothstep(arm, arm + aa, abs(r.x)));
    float vert = fillPatternCover(abs(r.x), halfStroke, aa)
      * (1.0 - smoothstep(arm, arm + aa, abs(r.y)));
    return max(horiz, vert);
  }
  if (uPattern < 4.5) {
    float dist = abs(length(p) - spacing * 0.30);
    return fillPatternCover(dist, halfStroke, aa);
  }
  float radius = min(strokePx, spacingPx * 0.42) * metersPerPixel;
  return fillPatternCover(length(p), radius, aa);
}
`;

export type FillPattern = "solid" | "diagonal" | "plus" | "x" | "circle" | "dot";

const FILL_PATTERN_ID: Record<FillPattern, number> = {
  solid: 0,
  diagonal: 1,
  plus: 2,
  x: 3,
  circle: 4,
  dot: 5,
};

/** Value for the `uPattern` uniform. Unknown names draw solid. */
export function fillPatternId(pattern: FillPattern): number {
  return FILL_PATTERN_ID[pattern] ?? 0;
}

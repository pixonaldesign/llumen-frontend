/**
 * Repeating stroke fill shared by the heatmap (dust storm) and extruded areas,
 * so both draw the same pattern at the same screen size. The SVG previews
 * (patternGlyph.tsx) draw the same glyphs on the same lattice.
 *
 * Coverage is computed in ground metres. Spacing is one zoom-based ground
 * scale for the whole frame (`uPatternMeters` = metres per CSS pixel), so pitch
 * and bearing do not bend the repeat. Screen derivatives only antialias edges.
 *
 * uPattern: 0 solid, 1 lines, 2 cross, 3 dots, 4 rings.
 * uPatternAngle turns the lattice counter-clockwise on the map (radians), so
 * 45° lines read "/" as in the SVG. uPatternStagger offsets every other row of
 * Dots and Rings by half the spacing.
 * `fillPattern(localMeters, value)` returns 0–1 coverage. With uPatternFromValue
 * on, strokes run from 15% of `uPatternStroke` at value 0 to all of it at 1;
 * off, every stroke draws at `uPatternStroke`.
 */
export const FILL_PATTERN_GLSL = /* glsl */ `
uniform float uPattern;
uniform float uPatternSpacing;
uniform float uPatternStroke;
uniform float uPatternMeters;
uniform float uPatternAngle;
uniform float uPatternStagger;
uniform float uPatternFromValue;

float fillPatternCover(float distMeters, float halfWidthMeters, float aa) {
  float band = max(aa, 0.0001);
  return 1.0 - smoothstep(halfWidthMeters - band, halfWidthMeters + band, distMeters);
}

float fillPattern(vec2 localMeters, float value) {
  if (uPattern < 0.5) return 1.0;
  float spacingPx = max(uPatternSpacing, 2.0);
  float metersPerPixel = max(uPatternMeters, 0.0001);
  float aa = max(fwidth(localMeters.x), fwidth(localMeters.y));
  float scale = uPatternFromValue > 0.5 ? mix(0.15, 1.0, clamp(value, 0.0, 1.0)) : 1.0;
  float strokePx = min(max(uPatternStroke, 0.0) * scale, spacingPx * 0.85);
  if (strokePx < 0.12) return 0.0;
  float spacing = spacingPx * metersPerPixel;
  float halfStroke = 0.5 * strokePx * metersPerPixel;

  // Local xz has +z pointing south. Flip it so +y is north, then turn into the
  // pattern frame (rotate by -angle) so the lattice turns counter-clockwise.
  vec2 q = vec2(localMeters.x, -localMeters.y);
  float c = cos(uPatternAngle);
  float s = sin(uPatternAngle);
  vec2 r = vec2(c * q.x + s * q.y, -s * q.x + c * q.y);

  if (uPattern < 1.5) {
    float dist = abs(fract(r.y / spacing) - 0.5) * spacing;
    return fillPatternCover(dist, halfStroke, aa);
  }
  if (uPattern > 2.5 && uPatternStagger > 0.5) {
    r.x += mod(floor(r.y / spacing), 2.0) * 0.5 * spacing;
  }
  vec2 p = (fract(r / spacing) - 0.5) * spacing;
  if (uPattern < 2.5) {
    float arm = spacing * 0.36;
    float horiz = fillPatternCover(abs(p.y), halfStroke, aa)
      * (1.0 - smoothstep(arm, arm + aa, abs(p.x)));
    float vert = fillPatternCover(abs(p.x), halfStroke, aa)
      * (1.0 - smoothstep(arm, arm + aa, abs(p.y)));
    return max(horiz, vert);
  }
  if (uPattern < 3.5) {
    float radius = min(strokePx, spacingPx * 0.42) * metersPerPixel;
    return fillPatternCover(length(p), radius, aa);
  }
  float ringHalf = 0.5 * min(strokePx, spacingPx * 0.25) * metersPerPixel;
  return fillPatternCover(abs(length(p) - spacing * 0.30), ringHalf, aa);
}
`;

export type FillPattern = "solid" | "lines" | "cross" | "dots" | "rings";

const FILL_PATTERN_ID: Record<FillPattern, number> = {
  solid: 0,
  lines: 1,
  cross: 2,
  dots: 3,
  rings: 4,
};

/** Value for the `uPattern` uniform. Unknown names draw solid. */
export function fillPatternId(pattern: FillPattern): number {
  return FILL_PATTERN_ID[pattern] ?? 0;
}

/** Pattern keys shared by `areaPattern` and `dustStorm`. */
export type FillPatternSettings = {
  pattern: FillPattern;
  /** Screen spacing between repeats, in CSS pixels. Solid ignores this. */
  patternSpacing: number;
  /** Stroke width in CSS pixels at the top of the value range. Dots use it as their radius. */
  patternStroke: number;
  /** Degrees, counter-clockwise on the map. Lines and Cross only. */
  patternAngle: number;
  /** Dots and Rings offset every other row by half the spacing. */
  patternStagger: boolean;
  /** Strokes scale with the value, keeping 15% at the bottom. Off draws every stroke at `patternStroke`. */
  patternFromValue: boolean;
};

export type FillPatternUniforms = {
  uPattern: { value: number };
  uPatternSpacing: { value: number };
  uPatternStroke: { value: number };
  uPatternAngle: { value: number };
  uPatternStagger: { value: number };
  uPatternFromValue: { value: number };
};

export function createFillPatternUniforms(spacing = 14.5, stroke = 2): FillPatternUniforms {
  return {
    uPattern: { value: 0 },
    uPatternSpacing: { value: spacing },
    uPatternStroke: { value: stroke },
    uPatternAngle: { value: 0 },
    uPatternStagger: { value: 0 },
    uPatternFromValue: { value: 1 },
  };
}

export function applyFillPatternUniforms(uniforms: FillPatternUniforms, settings: FillPatternSettings): void {
  uniforms.uPattern.value = fillPatternId(settings.pattern);
  uniforms.uPatternSpacing.value = settings.patternSpacing;
  uniforms.uPatternStroke.value = settings.patternStroke;
  uniforms.uPatternAngle.value = ((settings.patternAngle ?? 0) * Math.PI) / 180;
  uniforms.uPatternStagger.value = settings.patternStagger ? 1 : 0;
  uniforms.uPatternFromValue.value = settings.patternFromValue === false ? 0 : 1;
}

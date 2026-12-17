import * as THREE from "three";
import { attachFlagAuraAttributes, setFlagAuraAdaptiveUniforms } from "./flagAura";
import type { PreparedMarkerInstance } from "./instancedMarkers";
import {
  ADAPTIVE_POINT_COLLISION_DECLARATIONS,
  ADAPTIVE_SCALE_VERTEX_DECLARATIONS,
} from "./shaders/adaptiveScale";
import type { AdaptiveZoomUniformState } from "./zoomScaling";

/** The disc under each vehicle. The radius is in half model lengths. */
export type GroundDisc = {
  radius: number;
  fill: "None" | "Solid" | "Dotted";
  fillOpacity: number;
  dashed: boolean;
};

/** What lies on the ground under a marker. */
type GroundMarkKind = "disc" | "shadow" | "ring";
export type GroundMark = { node: number; kind: GroundMarkKind; alpha: number };
/** A vertical line between the ground and a raised marker. */
export type GroundLine = "stem" | "drop";

const KIND: Record<GroundMarkKind, number> = { disc: 0, shadow: 1, ring: 2 };
const FILL: Record<GroundDisc["fill"], number> = { None: 0, Solid: 1, Dotted: 2 };
/** CSS px wide, and how opaque, each line is drawn. */
const LINE: Record<GroundLine, { width: number; opacity: number }> = {
  stem: { width: 2, opacity: 1 },
  drop: { width: 1, opacity: 0.6 },
};

const MARK_VERTEX = /* glsl */ `
${ADAPTIVE_SCALE_VERTEX_DECLARATIONS}
${ADAPTIVE_POINT_COLLISION_DECLARATIONS}
attribute vec4 markColor;
attribute float markKind;
uniform float uDiscRadius;
varying vec2 vPixel; // CSS px from the centre, at the zoom's ground scale
varying float vRadius;
varying vec4 vColor;
varying float vKind;

void main() {
  float size = length( instanceMatrix[ 0 ].xyz );
  float drawn = size * collisionAwareAdaptiveScaleFactorFor( adaptiveScaleSize );
  float radius = markKind < 0.5 ? uDiscRadius * 0.5 : markKind < 1.5 ? 0.46 : 0.78;
  float perPixel = max( uAdaptiveMetersPerPixel, 0.000001 );
  vRadius = drawn * radius / perPixel;
  vPixel = position.xy * ( vRadius + 4.0 );
  vColor = markColor;
  vKind = markKind;
  vec3 centre = instanceMatrix[ 3 ].xyz;
  vec2 ground = vPixel * perPixel;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( centre.x + ground.x, centre.y, centre.z + ground.y, 1.0 );
}
`;

const MARK_FRAGMENT = /* glsl */ `
uniform float uFill;
uniform float uFillOpacity;
uniform float uDashed;
varying vec2 vPixel;
varying float vRadius;
varying vec4 vColor;
varying float vKind;

void main() {
  float distance = length( vPixel );
  float soft = max( fwidth( distance ), 0.5 );
  float alpha;
  vec3 color = vColor.rgb;
  if ( vKind > 0.5 && vKind < 1.5 ) {
    color = vec3( 0.0 );
    alpha = 0.5 * ( 1.0 - smoothstep( 0.1, 1.0, distance / max( vRadius, 0.001 ) ) );
  } else {
    float width = vKind > 1.5 ? 1.0 : 0.75;
    float edge = 1.0 - smoothstep( width - soft * 0.5, width + soft * 0.5, abs( distance - vRadius ) );
    if ( vKind < 0.5 && uDashed > 0.5 ) {
      // Doubling the count as the disc grows keeps dashes in place while zooming.
      float dashes = 12.0 * exp2( max( 0.0, floor( log2( max( vRadius, 1.0 ) / 14.0 ) + 0.5 ) ) );
      float turn = fract( atan( vPixel.y, vPixel.x ) / 6.2831853 * dashes );
      float feather = dashes / ( 6.2831853 * max( vRadius, 1.0 ) ) * soft;
      edge *= smoothstep( 0.0, feather, turn ) * ( 1.0 - smoothstep( 0.6, 0.6 + feather, turn ) );
    }
    float inside = 1.0 - smoothstep( vRadius - soft, vRadius, distance );
    float fill = 0.0;
    if ( vKind < 0.5 && uFill > 1.5 ) {
      float dot = length( mod( vPixel, 5.0 ) - 2.5 );
      fill = uFillOpacity * ( 1.0 - smoothstep( 1.1 - soft * 0.5, 1.1 + soft * 0.5, dot ) );
    } else if ( vKind < 0.5 && uFill > 0.5 ) {
      fill = uFillOpacity;
    }
    alpha = max( edge, fill * inside );
  }
  alpha *= vColor.a;
  if ( alpha < 0.004 ) discard;
  gl_FragColor = vec4( color, alpha );
  #include <colorspace_fragment>
}
`;

const LINE_VERTEX = /* glsl */ `
attribute vec4 markColor;
uniform vec2 uCssResolution;
uniform float uWidth;
varying vec4 vColor;
varying float vUp;

void main() {
  mat4 view = projectionMatrix * modelViewMatrix * instanceMatrix;
  vec4 foot = view * vec4( 0.0, 0.0, 0.0, 1.0 );
  vec4 top = view * vec4( 0.0, 1.0, 0.0, 1.0 );
  vColor = markColor;
  vUp = position.y;
  if ( foot.w <= 0.0 || top.w <= 0.0 ) {
    gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
    return;
  }
  vec2 along = ( top.xy / top.w - foot.xy / foot.w ) * uCssResolution;
  float span = length( along );
  vec2 side = span > 0.0001 ? vec2( -along.y, along.x ) / span : vec2( 1.0, 0.0 );
  vec4 clip = mix( foot, top, position.y );
  clip.xy += side * position.x * uWidth * 2.0 / uCssResolution * clip.w;
  gl_Position = clip;
}
`;

const LINE_FRAGMENT = /* glsl */ `
varying vec4 vColor;
varying float vUp;
void main() {
  gl_FragColor = vec4( vColor.rgb * mix( 0.14, 1.0, vUp ), vColor.a );
  #include <colorspace_fragment>
}
`;

function lineGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.PlaneGeometry(1, 1);
  geometry.translate(0, 0.5, 0);
  return geometry;
}

function instanced(geometry: THREE.BufferGeometry, material: THREE.ShaderMaterial, capacity: number) {
  geometry.setAttribute("markColor", new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4));
  const mesh = new THREE.InstancedMesh(geometry, material, capacity);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.count = 0;
  return mesh;
}

/** Discs, soft shadows and group rings on the ground, and the lines up to raised vehicles. */
export class MarkerGround {
  readonly group = new THREE.Group();
  private readonly marks: THREE.InstancedMesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly lines: THREE.InstancedMesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly lineOpacity: number;
  private readonly matrix = new THREE.Matrix4();

  constructor(capacity: number, disc: GroundDisc | null, line: GroundLine | null) {
    const look = LINE[line ?? "stem"];
    this.lineOpacity = look.opacity;
    const markMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uDiscRadius: { value: disc?.radius ?? 1 },
        uFill: { value: FILL[disc?.fill ?? "None"] },
        uFillOpacity: { value: disc?.fillOpacity ?? 0 },
        uDashed: { value: disc?.dashed ? 1 : 0 },
        uAdaptiveScaleEnabled: { value: 0 },
        uAdaptiveMetersPerPixel: { value: 1 },
        uAdaptiveMinPixels: { value: 8 },
        uAdaptiveMaxPixels: { value: 64 },
        uCollisionAwareEnabled: { value: 1 },
        uCrowdedMinPixels: { value: 0 },
      },
      vertexShader: MARK_VERTEX,
      fragmentShader: MARK_FRAGMENT,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const markGeometry = new THREE.PlaneGeometry(2, 2);
    attachFlagAuraAttributes(markGeometry, capacity);
    markGeometry.setAttribute("markKind", new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1));
    this.marks = instanced(markGeometry, markMaterial, capacity) as typeof this.marks;
    this.marks.renderOrder = -1;
    this.lines = instanced(
      lineGeometry(),
      new THREE.ShaderMaterial({
        uniforms: { uCssResolution: { value: new THREE.Vector2(1, 1) }, uWidth: { value: look.width } },
        vertexShader: LINE_VERTEX,
        fragmentShader: LINE_FRAGMENT,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
      capacity,
    ) as typeof this.lines;
    this.group.add(this.marks, this.lines);
  }

  setZoom(state: AdaptiveZoomUniformState): void {
    setFlagAuraAdaptiveUniforms(this.marks.material, state);
  }

  setScreen(cssWidth: number, cssHeight: number): void {
    (this.lines.material.uniforms.uCssResolution!.value as THREE.Vector2).set(
      Math.max(1, cssWidth),
      Math.max(1, cssHeight),
    );
  }

  write(
    marks: readonly GroundMark[],
    raised: readonly number[],
    prepared: readonly PreparedMarkerInstance[],
  ): void {
    const { geometry } = this.marks;
    const sizes = geometry.getAttribute("adaptiveScaleSize");
    const caps = geometry.getAttribute("adaptiveScaleCap");
    const kinds = geometry.getAttribute("markKind");
    const colors = geometry.getAttribute("markColor");
    const markCount = Math.min(marks.length, this.marks.instanceMatrix.count);
    for (let slot = 0; slot < markCount; slot++) {
      const { node, kind, alpha } = marks[slot]!;
      const item = prepared[node]!;
      this.matrix.makeScale(item.sx, item.sx, item.sx);
      this.matrix.setPosition(item.x, 0, item.z);
      this.marks.setMatrixAt(slot, this.matrix);
      sizes.setX(slot, item.adaptiveSize);
      caps.setX(slot, item.scaleCap);
      kinds.setX(slot, KIND[kind]);
      colors.setXYZW(slot, item.colorR, item.colorG, item.colorB, alpha * item.opacity);
    }
    this.marks.count = markCount;
    this.marks.instanceMatrix.needsUpdate = true;
    for (const attribute of [sizes, caps, kinds, colors]) attribute.needsUpdate = true;

    const lineColors = this.lines.geometry.getAttribute("markColor");
    const lineCount = Math.min(raised.length, this.lines.instanceMatrix.count);
    for (let slot = 0; slot < lineCount; slot++) {
      const item = prepared[raised[slot]!]!;
      this.matrix.makeScale(1, Math.max(item.y, 0.001), 1);
      this.matrix.setPosition(item.x, 0, item.z);
      this.lines.setMatrixAt(slot, this.matrix);
      lineColors.setXYZW(slot, item.colorR, item.colorG, item.colorB, this.lineOpacity * item.opacity);
    }
    this.lines.count = lineCount;
    this.lines.instanceMatrix.needsUpdate = true;
    lineColors.needsUpdate = true;
  }

  dispose(): void {
    this.group.removeFromParent();
    for (const mesh of [this.marks, this.lines]) {
      mesh.geometry.dispose();
      mesh.material.dispose();
      mesh.dispose();
    }
  }
}

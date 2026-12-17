import * as THREE from "three";
import { attachFlagAuraAttributes } from "./flagAura";
import type { PreparedMarkerInstance } from "./instancedMarkers";
import {
  ADAPTIVE_POINT_COLLISION_DECLARATIONS,
  ADAPTIVE_SCALE_VERTEX_DECLARATIONS,
} from "./shaders/adaptiveScale";

/** One atlas cell, in CSS pixels. The pill is centred inside it. */
const CELL_WIDTH = 60;
const CELL_HEIGHT = 28;
const CELL_SCALE = 3;
const ATLAS_COLUMNS = 11;
const ATLAS_ROWS = 26;
/** The story maps' pill: 16px line, 4px above and below. */
const PILL_HEIGHT = 24;
const PILL_PADDING = 8;
/** Gap between the top of the model and the bottom of the chip, CSS px. */
const CHIP_GAP = 6;
const MAX_CHIPS = 2000;
/** The chip is drawn on canvas, so its tokens are read off the map's container. */
export type ChipLook = { fill: string; border: string; ink: string; font: string };

export function chipLook(container: HTMLElement): ChipLook {
  const style = getComputedStyle(container);
  const token = (name: string) => style.getPropertyValue(name).trim();
  return {
    fill: token("--surface-overlay"),
    border: token("--border-default"),
    ink: token("--foreground-primary"),
    font: token("--text-label-sm"),
  };
}

const VERTEX = /* glsl */ `
${ADAPTIVE_SCALE_VERTEX_DECLARATIONS}
${ADAPTIVE_POINT_COLLISION_DECLARATIONS}
attribute vec3 chipCell; // atlas column, row, opacity
uniform float uObjectTop;
uniform vec2 uCssResolution;
varying vec2 vUv;
varying float vAlpha;

void main() {
  float factor = collisionAwareAdaptiveScaleFactorFor( adaptiveScaleSize );
  vec4 anchor = instanceMatrix * vec4( 0.0, uObjectTop * factor, 0.0, 1.0 );
  vec4 clip = projectionMatrix * modelViewMatrix * anchor;
  vec2 cell = vec2( ${CELL_WIDTH.toFixed(1)}, ${CELL_HEIGHT.toFixed(1)} );
  float lift = ${(CHIP_GAP + PILL_HEIGHT / 2).toFixed(1)};
  // Land on whole pixels so the digits stay sharp.
  vec2 centre = ( clip.xy / clip.w * 0.5 + 0.5 ) * uCssResolution;
  centre = floor( centre ) + vec2( 0.0, lift );
  vec2 corner = centre + position.xy * cell * mix( 0.7, 1.0, chipCell.z );
  clip.xy = ( corner / uCssResolution * 2.0 - 1.0 ) * clip.w;
  vUv = ( chipCell.xy + vec2( uv.x, 1.0 - uv.y ) ) / vec2( ${ATLAS_COLUMNS.toFixed(1)}, ${ATLAS_ROWS.toFixed(1)} );
  vAlpha = chipCell.z;
  gl_Position = clip;
}
`;

const FRAGMENT = /* glsl */ `
uniform sampler2D uAtlas;
varying vec2 vUv;
varying float vAlpha;
void main() {
  vec4 texel = texture2D( uAtlas, vUv );
  float alpha = texel.a * vAlpha;
  if ( alpha < 0.01 ) discard;
  gl_FragColor = vec4( texel.rgb, alpha );
}
`;

export type ClusterChip = {
  node: number;
  label: string;
  alpha: number;
};

/** Screen-space number chips above grouped markers. Drawn last, over the map. */
export class ClusterChips {
  readonly scene = new THREE.Scene();
  private readonly look: ChipLook;
  private readonly canvas = document.createElement("canvas");
  private readonly texture: THREE.CanvasTexture;
  readonly material: THREE.ShaderMaterial;
  private readonly mesh: THREE.InstancedMesh;
  private readonly cells = new Map<string, number>();
  private readonly widths = new Map<string, number>();
  private readonly matrix = new THREE.Matrix4();

  /** @param onFontReady the chips were drawn before their font loaded and need writing again */
  constructor(look: ChipLook, onFontReady: () => void) {
    this.look = look;
    if (!document.fonts.check(look.font)) {
      void document.fonts.load(look.font).then(() => {
        this.resetAtlas();
        onFontReady();
      });
    }
    this.canvas.width = ATLAS_COLUMNS * CELL_WIDTH * CELL_SCALE;
    this.canvas.height = ATLAS_ROWS * CELL_HEIGHT * CELL_SCALE;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.flipY = false;
    this.texture.generateMipmaps = true;
    this.texture.minFilter = THREE.LinearMipmapLinearFilter;
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uAtlas: { value: this.texture },
        uObjectTop: { value: 1 },
        uCssResolution: { value: new THREE.Vector2(1, 1) },
        uAdaptiveScaleEnabled: { value: 0 },
        uAdaptiveMetersPerPixel: { value: 1 },
        uAdaptiveMinPixels: { value: 8 },
        uAdaptiveMaxPixels: { value: 64 },
        uCollisionAwareEnabled: { value: 1 },
        uCrowdedMinPixels: { value: 0 },
      },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const geometry = new THREE.PlaneGeometry(1, 1);
    attachFlagAuraAttributes(geometry, MAX_CHIPS);
    geometry.setAttribute(
      "chipCell",
      new THREE.InstancedBufferAttribute(new Float32Array(MAX_CHIPS * 3), 3),
    );
    this.mesh = new THREE.InstancedMesh(geometry, this.material, MAX_CHIPS);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.scene.add(this.mesh);
  }

  get count(): number {
    return this.mesh.count;
  }

  clear(): void {
    this.mesh.count = 0;
  }

  setScreen(cssWidth: number, cssHeight: number, objectTop: number): void {
    const uniforms = this.material.uniforms;
    (uniforms.uCssResolution!.value as THREE.Vector2).set(
      Math.max(1, cssWidth),
      Math.max(1, cssHeight),
    );
    uniforms.uObjectTop!.value = objectTop;
  }

  /** Later chips draw on top, so pass them farthest first. */
  write(
    chips: readonly ClusterChip[],
    prepared: readonly PreparedMarkerInstance[],
  ): void {
    const labels = new Set(chips.map((chip) => chip.label));
    let missing = 0;
    for (const label of labels) if (!this.cells.has(label)) missing += 1;
    if (this.cells.size + missing > ATLAS_COLUMNS * ATLAS_ROWS) this.resetAtlas();

    const geometry = this.mesh.geometry;
    const sizes = geometry.getAttribute("adaptiveScaleSize");
    const caps = geometry.getAttribute("adaptiveScaleCap");
    const cells = geometry.getAttribute("chipCell");
    const count = Math.min(chips.length, MAX_CHIPS);
    for (let slot = 0; slot < count; slot++) {
      const chip = chips[slot]!;
      const item = prepared[chip.node]!;
      this.matrix.makeScale(item.sx, item.sy, item.sz);
      this.matrix.setPosition(item.x, item.y, item.z);
      this.mesh.setMatrixAt(slot, this.matrix);
      sizes.setX(slot, item.adaptiveSize);
      caps.setX(slot, item.scaleCap);
      const cell = this.cellFor(chip.label);
      cells.setXYZ(
        slot,
        cell % ATLAS_COLUMNS,
        Math.floor(cell / ATLAS_COLUMNS),
        chip.alpha,
      );
    }
    this.mesh.count = count;
    this.mesh.instanceMatrix.needsUpdate = true;
    sizes.needsUpdate = true;
    caps.needsUpdate = true;
    cells.needsUpdate = true;
  }

  /** Is a CSS-pixel click on a chip whose model top projects to the anchor? */
  hit(
    label: string,
    clickX: number,
    clickY: number,
    anchorX: number,
    anchorY: number,
  ): boolean {
    const width = this.widths.get(label) ?? PILL_HEIGHT;
    const centreY = anchorY - (CHIP_GAP + PILL_HEIGHT / 2);
    return (
      Math.abs(clickX - anchorX) <= width / 2 + 3 &&
      Math.abs(clickY - centreY) <= PILL_HEIGHT / 2 + 3
    );
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.dispose();
    this.material.dispose();
    this.texture.dispose();
  }

  private resetAtlas(): void {
    this.cells.clear();
    this.canvas
      .getContext("2d")
      ?.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private cellFor(label: string): number {
    const known = this.cells.get(label);
    if (known !== undefined) return known;
    const cell = Math.min(this.cells.size, ATLAS_COLUMNS * ATLAS_ROWS - 1);
    this.cells.set(label, cell);
    const context = this.canvas.getContext("2d");
    if (!context) return cell;
    context.save();
    context.scale(CELL_SCALE, CELL_SCALE);
    context.translate(
      ((cell % ATLAS_COLUMNS) + 0.5) * CELL_WIDTH,
      (Math.floor(cell / ATLAS_COLUMNS) + 0.5) * CELL_HEIGHT,
    );
    context.font = this.look.font;
    const width = Math.min(
      CELL_WIDTH - 4,
      Math.max(PILL_HEIGHT, Math.ceil(context.measureText(label).width) + PILL_PADDING * 2),
    );
    this.widths.set(label, width);
    context.beginPath();
    context.roundRect(-width / 2, -PILL_HEIGHT / 2, width, PILL_HEIGHT, PILL_HEIGHT / 2);
    context.fillStyle = this.look.fill;
    context.fill();
    // Inside the edge, as a CSS border is.
    context.beginPath();
    context.roundRect(-width / 2 + 0.5, -PILL_HEIGHT / 2 + 0.5, width - 1, PILL_HEIGHT - 1, PILL_HEIGHT / 2);
    context.lineWidth = 1;
    context.strokeStyle = this.look.border;
    context.stroke();
    context.fillStyle = this.look.ink;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(label, 0, 0.75);
    context.restore();
    this.texture.needsUpdate = true;
    return cell;
  }
}

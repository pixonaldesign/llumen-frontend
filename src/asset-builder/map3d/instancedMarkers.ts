import * as THREE from "three";
import type { ColorMode, PrimitiveType, VizPoint } from "./types";
import type { SceneOrigin } from "./mercator";
import { lngLatToLocalMeters } from "./mercator";
import {
  createPrimitiveGeometry,
  primitiveUsesWorldBevel,
} from "./primitives";
import { isGeometricPrimitive } from "./modelCatalog";
import type { GeometryQuality } from "./types";
import {
  categoryPaletteStops,
  DEFAULT_COLOR_RAMP,
  splitRampColor,
} from "./colorRamp";
import { CONTACT_SHADOW_LAYER } from "./contactShadows";
import {
  bearingFromProperties,
  yawFromBearingDegrees,
} from "./bearing";
import { sampleFeatureOpacity } from "./featureOpacity";
import { meanYaw, type MarkerClusterTree } from "./markerClusters";
import {
  COLLISION_FOOTPRINT_PADDING_METERS,
  UNLIMITED_COLLISION_SCALE_CAP,
  collisionScaleCaps,
} from "./collisionScale";

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _pos = new THREE.Vector3();
const _rampScratch: THREE.Color[] = [];

function unitGroundHalfExtents(geometry?: THREE.BufferGeometry): {
  hx: number;
  hz: number;
} {
  if (geometry) {
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    if (box) {
      return {
        hx: Math.max(1e-4, (box.max.x - box.min.x) * 0.5),
        hz: Math.max(1e-4, (box.max.z - box.min.z) * 0.5),
      };
    }
  }
  return { hx: 0.5, hz: 0.5 };
}

function valueRange(points: VizPoint[]): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (const p of points) {
    if (typeof p.value === "number" && Number.isFinite(p.value)) {
      min = Math.min(min, p.value);
      max = Math.max(max, p.value);
    }
  }
  if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) {
    return { min: 0, max: 1 };
  }
  return { min, max };
}

/** Opacity of the last color `lerpColor` or a category wrote into `_color`. */
let _alpha = 1;
let _rampAlphas: number[] = [];

function buildRampColors(stops: string[]): THREE.Color[] {
  const source = stops.length >= 2 ? stops : [...DEFAULT_COLOR_RAMP];
  while (_rampScratch.length < source.length) {
    _rampScratch.push(new THREE.Color());
  }
  _rampAlphas = [];
  for (let i = 0; i < source.length; i++) {
    const { color, alpha } = splitRampColor(source[i]!);
    _rampScratch[i]!.set(color);
    _rampAlphas.push(alpha);
  }
  return _rampScratch.slice(0, source.length);
}

/** Piecewise lerp across N color stops for t ∈ [0, 1]. Writes into `_color` and `_alpha`. */
function lerpColor(t: number, ramp: THREE.Color[]): THREE.Color {
  const clamped = Math.min(1, Math.max(0, t));
  if (ramp.length === 1) return _color.copy(ramp[0]!);
  const segments = ramp.length - 1;
  const scaled = clamped * segments;
  const i = Math.min(segments - 1, Math.floor(scaled));
  const localT = scaled - i;
  _alpha = THREE.MathUtils.lerp(_rampAlphas[i]!, _rampAlphas[i + 1]!, localT);
  return _color.copy(ramp[i]!).lerp(ramp[i + 1]!, localT);
}

function categoryColor(
  key: string,
  cache: Map<string, { color: THREE.Color; alpha: number }>,
  palette: string[],
  byCategory?: Record<string, string>,
): THREE.Color {
  let c = cache.get(key);
  if (!c) {
    const { color, alpha } = splitRampColor(byCategory?.[key] ?? palette[cache.size % palette.length]!);
    c = { color: new THREE.Color(color), alpha };
    cache.set(key, c);
  }
  _alpha = c.alpha;
  return c.color;
}

/** What a vehicle layer sets per marker. */
export type MarkerItem = {
  /** Drawn instead of the layer's own model. */
  model?: PrimitiveType;
  /** Multiplies the layer's size. */
  scale: number;
  /** Metres above the ground. */
  altitude: number;
  /** Radians the nose points up. */
  pitch: number;
  /** Degrees clockwise from north; null reads the feature's own bearing. */
  bearing: number | null;
};

export type InstancedMarkersOptions = {
  points: VizPoint[];
  /** One per point. */
  items?: readonly MarkerItem[];
  origin: SceneOrigin;
  primitive: PrimitiveType;
  /** Preloaded GLB geometry for vehicle models. Owned/disposed by caller path. */
  geometry?: THREE.BufferGeometry;
  quality: GeometryQuality;
  icosphereSubdivisions: number;
  bevelEnabled: boolean;
  bevelSize: number;
  bevelSegments: number;
  material: THREE.MeshPhysicalMaterial;
  baseScale: number;
  heightScale: number;
  colorMode: ColorMode;
  colorProperty: string | null;
  colorRamp: string[];
  /** Category value → color. Categories it misses take `colorRamp` in order. */
  categoryColors?: Record<string, string>;
  opacityRandomMin: number;
  opacityRandomMax: number;
  frustumCulled: boolean;
  /** Neighbor search radius for the collision cap. */
  collisionSearchMeters?: number;
  skipCollisionCaps?: boolean;
};

export type PreparedMarkerInstance = {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  yaw: number;
  colorR: number;
  colorG: number;
  colorB: number;
  opacity: number;
  adaptiveSize: number;
  scaleCap: number;
  bevelRadius: number;
  /** Position on the colour ramp, when colouring by value. */
  colorValue?: number;
  model?: PrimitiveType;
  /** Metres above the ground. `y` is where it is drawn, which zoom may squash. */
  altitude?: number;
  pitch?: number;
};

export function disposeInstancedMesh(mesh: THREE.InstancedMesh | null): void {
  if (!mesh) return;
  const shadowGeometry = mesh.userData
    .contactShadowGeometry as THREE.BufferGeometry | undefined;
  if (shadowGeometry && shadowGeometry !== mesh.geometry) {
    shadowGeometry.dispose();
  }
  mesh.geometry.dispose();
  // material is shared / owned by layer — do not dispose here
  mesh.parent?.remove(mesh);
}

export function prepareMarkerInstances(
  options: InstancedMarkersOptions,
): PreparedMarkerInstance[] {
  const { points, material } = options;
  const prepared: PreparedMarkerInstance[] = new Array(points.length);
  const { min, max } = valueRange(points);
  const span = max - min || 1;
  let colorMin = min;
  let colorMax = max;
  if (options.colorMode === "value" && options.colorProperty) {
    const colorValues: number[] = [];
    for (const p of points) {
      const raw = p.properties[options.colorProperty];
      const n =
        typeof raw === "number"
          ? raw
          : typeof raw === "string"
            ? Number(raw)
            : NaN;
      if (Number.isFinite(n)) colorValues.push(n);
    }
    if (colorValues.length) {
      colorMin = Math.min(...colorValues);
      colorMax = Math.max(...colorValues);
      if (colorMin === colorMax) colorMax = colorMin + 1;
    }
  }
  const colorSpan = colorMax - colorMin || 1;
  const catCache = new Map<string, { color: THREE.Color; alpha: number }>();
  const valueRamp =
    options.colorMode === "value" ? buildRampColors(options.colorRamp) : [];
  const categoryStops =
    options.colorMode === "categorical"
      ? categoryPaletteStops(options.colorRamp)
      : [];
  const usePillarSizing = options.primitive === "pillar";
  const fallbackColor = new THREE.Color(material.color);
  let needsFeatureOpacityTransparency = false;

  for (let i = 0; i < points.length; i++) {
    const p = points[i]!;
    lngLatToLocalMeters(options.origin, p.lng, p.lat, 0, _pos);
    _alpha = 1;
    const t =
      typeof p.value === "number" && Number.isFinite(p.value)
        ? (p.value - min) / span
        : 0.35;

    let sx = options.baseScale;
    let sy = options.baseScale;
    let sz = options.baseScale;
    if (usePillarSizing) {
      sy = options.baseScale + t * options.heightScale;
    } else {
      const s = options.baseScale + t * options.heightScale * 0.5;
      sx = s;
      sy = s;
      sz = s;
    }

    let rampPosition = t;
    if (options.colorMode === "value") {
      let ct = t;
      if (options.colorProperty) {
        const raw = p.properties[options.colorProperty];
        const n =
          typeof raw === "number"
            ? raw
            : typeof raw === "string"
              ? Number(raw)
              : NaN;
        if (Number.isFinite(n)) ct = (n - colorMin) / colorSpan;
      }
      rampPosition = ct;
      lerpColor(ct, valueRamp);
    } else if (options.colorMode === "categorical" && options.colorProperty) {
      const raw = p.properties[options.colorProperty];
      _color.copy(
        categoryColor(String(raw ?? "unknown"), catCache, categoryStops, options.categoryColors),
      );
    } else {
      _color.copy(fallbackColor);
    }

    const opacity =
      _alpha * sampleFeatureOpacity(i, options.opacityRandomMin, options.opacityRandomMax);
    if (opacity < 0.999) needsFeatureOpacityTransparency = true;
    const colorValue = options.colorMode === "value" ? rampPosition : undefined;
    const item = options.items?.[i];
    const bearing = item?.bearing ?? bearingFromProperties(p.properties);
    const scale = item?.scale ?? 1;
    prepared[i] = {
      x: _pos.x,
      y: _pos.y + (item?.altitude ?? 0),
      z: _pos.z,
      sx: sx * scale,
      sy: sy * scale,
      sz: sz * scale,
      yaw: bearing == null ? 0 : yawFromBearingDegrees(bearing),
      colorR: _color.r,
      colorG: _color.g,
      colorB: _color.b,
      opacity,
      adaptiveSize: sx,
      scaleCap: UNLIMITED_COLLISION_SCALE_CAP,
      bevelRadius: options.bevelSize * options.baseScale,
      ...(colorValue === undefined ? {} : { colorValue }),
      ...(item ? { model: item.model, altitude: item.altitude, pitch: item.pitch } : {}),
    };
  }

  material.userData.needsFeatureOpacityTransparency =
    needsFeatureOpacityTransparency;
  if (needsFeatureOpacityTransparency && !material.transparent) {
    material.transparent = true;
    material.needsUpdate = true;
  }

  // Grouped markers never crowd each other, so they need no overlap cap.
  if (options.skipCollisionCaps) return prepared;
  const unit = unitGroundHalfExtents(options.geometry);
  const footprints = prepared.map((item) => ({
    x: item.x,
    z: item.z,
    yaw: item.yaw,
    hx: Math.max(1e-4, unit.hx * item.sx + COLLISION_FOOTPRINT_PADDING_METERS),
    hz: Math.max(1e-4, unit.hz * item.sz + COLLISION_FOOTPRINT_PADDING_METERS),
  }));
  const caps = collisionScaleCaps(
    footprints,
    options.collisionSearchMeters,
  );
  for (let i = 0; i < prepared.length; i++) {
    prepared[i]!.scaleCap = caps[i]!;
  }
  return prepared;
}

/**
 * Instance records for every node of a cluster tree: the markers, then the
 * groups. A group shows the mean or highest value (or the most common category),
 * the mean size and altitude, and its members' shared heading, or north when they disagree.
 */
export function prepareClusterInstances(
  leaves: readonly PreparedMarkerInstance[],
  tree: MarkerClusterTree,
  colorMode: ColorMode,
  colorRamp: string[],
  groupValue: "Average" | "Highest" = "Average",
): PreparedMarkerInstance[] {
  const nodes: PreparedMarkerInstance[] = leaves.map((leaf) => ({ ...leaf }));
  const total = tree.x.length;
  const sumCos = new Float64Array(total);
  const sumSin = new Float64Array(total);
  const sumSize = new Float64Array(total);
  const sumHeight = new Float64Array(total);
  const sumAdaptive = new Float64Array(total);
  const sumAltitude = new Float64Array(total);
  const sumOpacity = new Float64Array(total);
  const sumValue = new Float64Array(total);
  const topValue = new Float64Array(total).fill(-Infinity);
  const tallies = new Map<number, Map<string, { count: number; leaf: number }>>();
  const ramp = colorMode === "value" ? buildRampColors(colorRamp) : [];
  const colorKey = (leaf: PreparedMarkerInstance) =>
    `${leaf.colorR}|${leaf.colorG}|${leaf.colorB}`;

  for (let i = 0; i < leaves.length; i++) {
    const leaf = leaves[i]!;
    sumCos[i] = Math.cos(leaf.yaw);
    sumSin[i] = Math.sin(leaf.yaw);
    sumSize[i] = leaf.sx;
    sumHeight[i] = leaf.sy;
    sumAdaptive[i] = leaf.adaptiveSize;
    sumAltitude[i] = leaf.altitude ?? 0;
    sumOpacity[i] = leaf.opacity;
    sumValue[i] = leaf.colorValue ?? 0;
    topValue[i] = leaf.colorValue ?? 0;
  }
  // Groups are created after their members, so one forward pass is enough.
  for (let node = leaves.length; node < total; node++) {
    const members = tree.children.get(node) ?? [];
    const tally = new Map<string, { count: number; leaf: number }>();
    for (const member of members) {
      sumCos[node]! += sumCos[member]!;
      sumSin[node]! += sumSin[member]!;
      sumSize[node]! += sumSize[member]!;
      sumHeight[node]! += sumHeight[member]!;
      sumAdaptive[node]! += sumAdaptive[member]!;
      sumAltitude[node]! += sumAltitude[member]!;
      sumOpacity[node]! += sumOpacity[member]!;
      sumValue[node]! += sumValue[member]!;
      topValue[node] = Math.max(topValue[node]!, topValue[member]!);
      if (colorMode !== "categorical") continue;
      const entries =
        member < leaves.length
          ? [[colorKey(leaves[member]!), { count: 1, leaf: member }] as const]
          : tallies.get(member)!;
      for (const [key, entry] of entries) {
        const known = tally.get(key);
        if (known) known.count += entry.count;
        else tally.set(key, { ...entry });
      }
    }
    if (colorMode === "categorical") tallies.set(node, tally);

    const count = tree.count[node]!;
    const size = sumSize[node]! / count;
    let colorLeaf = members[0]!;
    while (colorLeaf >= leaves.length) colorLeaf = tree.children.get(colorLeaf)![0]!;
    let best = 0;
    for (const entry of tally.values()) {
      if (entry.count > best) {
        best = entry.count;
        colorLeaf = entry.leaf;
      }
    }
    const look = leaves[colorLeaf]!;
    if (colorMode === "value") lerpColor(groupValue === "Highest" ? topValue[node]! : sumValue[node]! / count, ramp);
    else _color.setRGB(look.colorR, look.colorG, look.colorB);
    nodes.push({
      x: tree.x[node]!,
      y: sumAltitude[node]! / count,
      z: tree.z[node]!,
      sx: size,
      sy: sumHeight[node]! / count,
      sz: size,
      yaw:
        meanYaw(sumCos[node]!, sumSin[node]!, count) ?? yawFromBearingDegrees(0),
      colorR: _color.r,
      colorG: _color.g,
      colorB: _color.b,
      opacity: sumOpacity[node]! / count,
      adaptiveSize: sumAdaptive[node]! / count,
      scaleCap: UNLIMITED_COLLISION_SCALE_CAP,
      bevelRadius: look.bevelRadius,
      model: look.model,
      altitude: sumAltitude[node]! / count,
    });
  }
  return nodes;
}

export function createInstancedMarkerMesh(
  options: InstancedMarkersOptions,
  capacity: number,
): THREE.InstancedMesh | null {
  if (capacity <= 0) return null;
  const geometry =
    options.geometry ??
    (isGeometricPrimitive(options.primitive)
      ? createPrimitiveGeometry(options.primitive, {
          quality: options.quality,
          icosphereSubdivisions: options.icosphereSubdivisions,
          bevelEnabled: options.bevelEnabled,
          bevelSize: options.bevelSize,
          bevelSegments: options.bevelSegments,
        })
      : null);
  if (!geometry) {
    throw new Error(
      `Missing geometry for marker model "${options.primitive}"`,
    );
  }
  const useWorldBevel =
    options.bevelEnabled &&
    options.bevelSize > 1e-4 &&
    primitiveUsesWorldBevel(options.primitive);
  const adaptiveSizes = new Float32Array(capacity);
  const adaptiveCaps = new Float32Array(capacity);
  adaptiveCaps.fill(UNLIMITED_COLLISION_SCALE_CAP);
  geometry.setAttribute(
    "adaptiveScaleSize",
    new THREE.InstancedBufferAttribute(adaptiveSizes, 1),
  );
  geometry.setAttribute(
    "adaptiveScaleCap",
    new THREE.InstancedBufferAttribute(adaptiveCaps, 1),
  );
  const featureOpacities = new Float32Array(capacity);
  geometry.setAttribute(
    "featureOpacity",
    new THREE.InstancedBufferAttribute(featureOpacities, 1),
  );
  geometry.setAttribute(
    "pillarColor",
    new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3),
  );
  geometry.setAttribute(
    "pillarLit",
    new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1),
  );
  if (useWorldBevel) {
    geometry.setAttribute(
      "instanceSize",
      new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3),
    );
    geometry.setAttribute(
      "instanceBevelRadius",
      new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1),
    );
  }
  const mesh = new THREE.InstancedMesh(geometry, options.material, capacity);
  mesh.layers.enable(CONTACT_SHADOW_LAYER);
  mesh.userData.contactShadowWorldBevel = useWorldBevel;
  mesh.userData.adaptiveScaleMode = "point";
  mesh.userData.useWorldBevel = useWorldBevel;
  mesh.userData.useInstanceColor = options.colorMode !== "none";
  if (
    options.primitive === "icosphere" ||
    options.primitive === "octahedron"
  ) {
    const shadowGeometry =
      options.primitive === "icosphere"
        ? new THREE.IcosahedronGeometry(0.5, 0)
        : new THREE.OctahedronGeometry(0.5, 0);
    shadowGeometry.translate(0, 0.5, 0);
    shadowGeometry.setAttribute(
      "adaptiveScaleSize",
      new THREE.InstancedBufferAttribute(adaptiveSizes, 1),
    );
    shadowGeometry.setAttribute(
      "adaptiveScaleCap",
      new THREE.InstancedBufferAttribute(adaptiveCaps, 1),
    );
    shadowGeometry.setAttribute(
      "featureOpacity",
      new THREE.InstancedBufferAttribute(featureOpacities, 1),
    );
    mesh.userData.contactShadowGeometry = shadowGeometry;
  }
  mesh.frustumCulled = options.frustumCulled;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  if (mesh.userData.useInstanceColor) {
    mesh.instanceColor = new THREE.InstancedBufferAttribute(
      new Float32Array(capacity * 3),
      3,
    );
  }
  mesh.count = 0;
  return mesh;
}

export function writePreparedMarkers(
  mesh: THREE.InstancedMesh,
  prepared: readonly PreparedMarkerInstance[],
  indices: readonly number[],
): void {
  const maxCount = mesh.instanceMatrix.count;
  const count = Math.min(indices.length, maxCount);
  const useWorldBevel = Boolean(mesh.userData.useWorldBevel);
  const useInstanceColor = Boolean(mesh.userData.useInstanceColor);
  const geometry = mesh.geometry;
  const adaptiveSizes = geometry.getAttribute("adaptiveScaleSize");
  const adaptiveCaps = geometry.getAttribute("adaptiveScaleCap");
  const featureOpacities = geometry.getAttribute("featureOpacity");
  const instanceSizes = geometry.getAttribute("instanceSize");
  const instanceBevels = geometry.getAttribute("instanceBevelRadius");

  for (let slot = 0; slot < count; slot++) {
    const item = prepared[indices[slot]!]!;
    _dummy.position.set(item.x, item.y, item.z);
    _dummy.scale.set(
      useWorldBevel ? 1 : item.sx,
      useWorldBevel ? 1 : item.sy,
      useWorldBevel ? 1 : item.sz,
    );
    _dummy.rotation.set(-(item.pitch ?? 0), item.yaw, 0, "YXZ");
    _dummy.updateMatrix();
    mesh.setMatrixAt(slot, _dummy.matrix);
    if (adaptiveSizes) adaptiveSizes.setX(slot, item.adaptiveSize);
    if (adaptiveCaps) adaptiveCaps.setX(slot, item.scaleCap);
    if (featureOpacities) featureOpacities.setX(slot, item.opacity);
    if (useWorldBevel && instanceSizes && instanceBevels) {
      instanceSizes.setXYZ(slot, item.sx, item.sy, item.sz);
      instanceBevels.setX(slot, item.bevelRadius);
    }
    if (useInstanceColor) {
      _color.setRGB(item.colorR, item.colorG, item.colorB);
      mesh.setColorAt(slot, _color);
    }
  }

  mesh.count = count;
  mesh.instanceMatrix.needsUpdate = true;
  // Frustum tests use this sphere, and Three only builds it once. Recompute
  // after the instance set changes or a later zoom/pan culls the whole batch.
  mesh.computeBoundingSphere();
  if (adaptiveSizes) adaptiveSizes.needsUpdate = true;
  if (adaptiveCaps) adaptiveCaps.needsUpdate = true;
  if (featureOpacities) featureOpacities.needsUpdate = true;
  if (instanceSizes) instanceSizes.needsUpdate = true;
  if (instanceBevels) instanceBevels.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

export function setInstancedFrustumCulled(
  mesh: THREE.InstancedMesh | null,
  culled: boolean,
): void {
  if (mesh) mesh.frustumCulled = culled;
}

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  glbMarkerKeepsAuthoredNormals,
  glbMarkerLodCount,
  glbMarkerModelUrl,
  glbMarkerYawAlign,
  isGlbMarkerModel,
} from "./modelCatalog";
import type { PrimitiveType } from "./types";
import { publicUrl } from "./publicUrl";

const loader = new GLTFLoader();
const prototypeCache = new Map<string, Promise<THREE.BufferGeometry>>();

/**
 * Keep positions only. Imported materials, UVs, and vertex colors are
 * discarded — including aircraft liveries — so the playground
 * MeshPhysicalMaterial is the only surface.
 *
 * With `keepNormals`, authored normals (smooth shading with hard pinch lines)
 * survive, and COLOR_0 is read as baked ambient occlusion (`markerAo`, a
 * lighting term, never a colour); the surface is still only the playground
 * material.
 */
function preparedPart(
  geometry: THREE.BufferGeometry,
  keepNormals: boolean,
): THREE.BufferGeometry {
  const source = geometry.index ? geometry.toNonIndexed() : geometry;
  const position = source.getAttribute("position");
  if (!position) {
    throw new Error("GLB mesh is missing position attribute");
  }
  const clean = new THREE.BufferGeometry();
  clean.setAttribute("position", position.clone());
  if (keepNormals) {
    const normal = source.getAttribute("normal");
    if (!normal) throw new Error("GLB mesh is missing authored normals");
    clean.setAttribute("normal", normal.clone());
    clean.setAttribute("markerAo", aoAttribute(source));
  }
  if (source !== geometry) source.dispose();
  return clean;
}

/** Baked AO from COLOR_0's red channel; 1 (unoccluded) when absent. */
function aoAttribute(geometry: THREE.BufferGeometry): THREE.BufferAttribute {
  const count = geometry.getAttribute("position").count;
  const color = geometry.getAttribute("color");
  const out = new Float32Array(count);
  for (let i = 0; i < count; i++) out[i] = color ? color.getX(i) : 1;
  return new THREE.BufferAttribute(out, 1);
}

/** Translate and scale that grounds `geometry` and makes its longest axis 1. */
function unitGroundMatrix(geometry: THREE.BufferGeometry): THREE.Matrix4 {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  const matrix = new THREE.Matrix4();
  if (!box) return matrix;

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const translation = new THREE.Matrix4().makeTranslation(
    -center.x,
    -box.min.y,
    -center.z,
  );
  const scale = new THREE.Matrix4().makeScale(
    1 / maxDim,
    1 / maxDim,
    1 / maxDim,
  );
  return scale.multiply(translation);
}

function finalizeGrounded(
  geometry: THREE.BufferGeometry,
  matrix: THREE.Matrix4,
): void {
  geometry.applyMatrix4(matrix);
  geometry.computeBoundingBox();
  const seated = geometry.boundingBox;
  if (seated) geometry.translate(0, -seated.min.y, 0);
  // Authored meshes carry their own normals; position-only parts get faceted ones.
  if (!geometry.getAttribute("normal")) geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

/**
 * Ground every level with the detailed mesh's size so a coarser LOD does not
 * grow to fill the unit box after its wingtips disappear.
 */
function groundMarkerLods(
  sources: readonly THREE.BufferGeometry[],
): THREE.BufferGeometry[] {
  if (!sources.length) return [];
  const matrix = unitGroundMatrix(sources[0]!);
  return sources.map((source) => {
    const geometry = source.clone();
    finalizeGrounded(geometry, matrix);
    return geometry;
  });
}

function geometriesFromScene(
  scene: THREE.Object3D,
  keepNormals: boolean,
): THREE.BufferGeometry[] {
  scene.updateMatrixWorld(true);
  const parts: THREE.BufferGeometry[] = [];
  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const prepared = preparedPart(mesh.geometry, keepNormals);
    prepared.applyMatrix4(mesh.matrixWorld);
    parts.push(prepared);
  });
  return parts;
}

export function mergedSceneGeometry(
  scene: THREE.Object3D,
  yawAlign = 0,
  keepNormals = false,
): THREE.BufferGeometry {
  const parts = geometriesFromScene(scene, keepNormals);
  if (!parts.length) {
    throw new Error("No meshes found in model");
  }
  const merged = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  if (!merged) {
    throw new Error("Failed to merge model meshes");
  }
  if (yawAlign) merged.rotateY(yawAlign);
  return merged;
}

async function loadPrototype(
  url: string,
  yawAlign: number,
  keepNormals: boolean,
): Promise<THREE.BufferGeometry> {
  const cacheKey = `${url}@${yawAlign}@${keepNormals ? "normals" : "faceted"}`;
  const cached = prototypeCache.get(cacheKey);
  if (cached) return cached;

  const pending = new Promise<THREE.BufferGeometry>((resolve, reject) => {
    loader.load(
      publicUrl(url),
      (gltf) => {
        try {
          resolve(mergedSceneGeometry(gltf.scene, yawAlign, keepNormals));
        } catch (error) {
          reject(error);
        }
      },
      undefined,
      (error) => reject(error),
    );
  });

  prototypeCache.set(cacheKey, pending);
  try {
    return await pending;
  } catch (error) {
    prototypeCache.delete(cacheKey);
    throw error;
  }
}

/**
 * Authored LOD chain, finest first. Levels share the detailed mesh's scale.
 * Models without extra LODs return a one-element list.
 */
export async function loadMarkerModelLods(
  id: PrimitiveType,
): Promise<THREE.BufferGeometry[]> {
  if (!isGlbMarkerModel(id)) {
    throw new Error(`Model "${id}" is not a GLB marker asset`);
  }
  const yaw = glbMarkerYawAlign(id);
  const count = glbMarkerLodCount(id);
  const keepNormals = glbMarkerKeepsAuthoredNormals(id);
  const prototypes = await Promise.all(
    Array.from({ length: count }, (_, level) =>
      loadPrototype(glbMarkerModelUrl(id, level), yaw, keepNormals),
    ),
  );
  return groundMarkerLods(prototypes);
}

import * as THREE from "three";

/**
 * Depth pre-pass for translucent instanced markers.
 *
 * The marker material is slightly see-through (opacity 0.9) and double-sided, so
 * one draw call blends whatever faces happen to come first in index order: the
 * far side of a hull, recess walls behind glass, parts sunk into another part all
 * ghost through the near skin as faint lines. A depth-only twin drawn in the
 * opaque pass fills the depth buffer with the nearest surface first; the colour
 * pass then only shades that outer skin (depth test LessEqual), so each marker
 * reads as one uniformly translucent shell against the map.
 *
 * The twin shares geometry, instance matrices and the shader patch (including its
 * uniform objects via shared userData) with the source, so the vertex transform
 * (adaptive scale, world bevel) is identical. A small polygon offset keeps the
 * colour pass winning ties across the two programs.
 */

type TwinState = { material: THREE.MeshPhysicalMaterial; version: number };

const twinMaterials = new WeakMap<THREE.Material, TwinState>();

function depthMaterialFor(src: THREE.MeshPhysicalMaterial): THREE.MeshPhysicalMaterial {
  let state = twinMaterials.get(src);
  if (!state) {
    const m = new THREE.MeshPhysicalMaterial();
    m.name = "marker-depth-prepass";
    m.colorWrite = false;
    m.depthWrite = true;
    m.transparent = false;
    m.polygonOffset = true;
    m.polygonOffsetFactor = 1;
    m.polygonOffsetUnits = 1;
    state = { material: m, version: -1 };
    twinMaterials.set(src, state);
  }
  const m = state.material;
  // Same uniform holders and shader patch as the source material.
  m.userData = src.userData;
  m.onBeforeCompile = src.onBeforeCompile;
  m.customProgramCacheKey = src.customProgramCacheKey;
  m.side = src.side;
  m.depthTest = src.depthTest;
  m.wireframe = src.wireframe;
  if (state.version !== src.version) {
    // The source switched shader variant (bevel / adaptive mode / AO): follow it.
    state.version = src.version;
    m.needsUpdate = true;
  }
  return m;
}

/** Whether a marker material should get the pre-pass. */
function wantsDepthPrepass(material: THREE.Material, enabled: boolean): boolean {
  return (
    enabled &&
    material instanceof THREE.MeshPhysicalMaterial &&
    material.transparent &&
    material.depthWrite &&
    material.depthTest &&
    !material.wireframe &&
    material.transmission === 0
  );
}

/** Create, update or hide the depth twin of one instanced marker mesh. */
export function syncDepthPrepass(mesh: THREE.InstancedMesh, enabled: boolean): void {
  let twin = mesh.userData.depthPrepassTwin as THREE.InstancedMesh | undefined;
  const src = mesh.material;
  if (Array.isArray(src) || !wantsDepthPrepass(src, enabled)) {
    if (twin) twin.visible = false;
    return;
  }
  const material = depthMaterialFor(src as THREE.MeshPhysicalMaterial);
  if (!twin) {
    twin = new THREE.InstancedMesh(mesh.geometry, material, 0);
    twin.name = "depth-prepass";
    twin.matrixAutoUpdate = false;
    twin.frustumCulled = false;
    twin.raycast = () => {};
    mesh.add(twin);
    mesh.userData.depthPrepassTwin = twin;
  }
  twin.geometry = mesh.geometry;
  twin.material = material;
  twin.instanceMatrix = mesh.instanceMatrix;
  twin.count = mesh.count;
  twin.visible = mesh.visible;
  twin.renderOrder = mesh.renderOrder;
}

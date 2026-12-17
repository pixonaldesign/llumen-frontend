import type { Map as MapboxMap, CustomLayerInterface } from "mapbox-gl";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type {
  AreaPatternSettings,
  FlagAuraSettings,
  VizArea,
  OilSpillSettings,
  DustStormSettings,
  FloodSettings,
  VizPoint,
  WaterGradientSettings,
} from "./types";
import type {
  ColorMode,
  GeometryQuality,
  LightingSettings,
  MarkerLodSettings,
  MaterialSettings,
  PrimitiveType,
  RendererSettings,
  ShadowMapTypeName,
  ToneMappingName,
} from "./types";
import {
  applyMaterialSettings,
  createMarkerMaterial,
  setAdaptiveScaleMode,
  setMarkerAmbientOcclusion,
  setAdaptiveZoomUniforms,
  setAreaFillPattern,
  setAreaPatternMetersPerPixel,
  setFresnelCameraPosition,
  setPillarBottomLight,
  setWorldBevelEnabled,
} from "./materials";
import {
  applyLightingSettings,
  contactShadowSettingsFromLighting,
  createSceneLights,
  DEFAULT_LIGHTING,
  getSunDirection,
  updateCameraFillLight,
  type SceneLights,
} from "./lighting";
import {
  ContactShadowAtlas,
  type ContactShadowStats,
} from "./contactShadows";
import {
  buildModelTransformMatrix,
  createSceneOrigin,
  lngLatToLocalMeters,
  localMetersToLngLat,
  mapCameraToLocalMeters,
  type SceneOrigin,
} from "./mercator";
import {
  createInstancedMarkerMesh,
  disposeInstancedMesh,
  prepareClusterInstances,
  prepareMarkerInstances,
  setInstancedFrustumCulled,
  writePreparedMarkers,
  type MarkerItem,
  type PreparedMarkerInstance,
} from "./instancedMarkers";
import {
  buildMarkerClusters,
  CLUSTER_MAX_ZOOM,
  clusterExpansionZoom,
  clusterLabel,
  clusterLevelForZoom,
  ClusterMotion,
  clusterRadiusPixels,
  type MarkerClusterTree,
} from "./markerClusters";
import { chipLook, ClusterChips, type ClusterChip } from "./clusterChips";
import { MarkerGround, type GroundDisc, type GroundLine, type GroundMark } from "./markerGround";
import {
  createBearingTriangleMaterial,
  createBearingTriangleMesh,
  disposeBearingTriangles,
  writeBearingTriangles,
} from "./bearingTriangles";
import {
  DEFAULT_MARKER_LOD,
  geometryLodLevel,
  lodRadiusMetersFromViewport,
  markerLodKey,
  partitionMarkerLod,
  renderedMarkerPixels,
  splitIndicesByGeometryLod,
  type MarkerLodPartition,
} from "./markerLod";
import { centroidOfPoints } from "./geo/loadDataset";
import { primitiveUsesWorldBevel } from "./primitives";
import { isGlbMarkerModel } from "./modelCatalog";
import { loadMarkerModelLods } from "./glbGeometry";
import { syncDepthPrepass } from "./depthPrepass";
import { FpsSampler } from "./perf";
import {
  buildExtrudedAreas,
  disposeExtrudedAreas,
  type AreaFlagSpan,
} from "./extrudedAreas";
import { centroidOfAreas } from "./geo/loadDataset";
import {
  makeAdaptiveZoomUniformState,
  markerScaleFactor,
  metersPerPixelAtLatitude,
  type AdaptiveZoomSettings,
} from "./zoomScaling";
import { DEFAULT_OIL_SPILL, DEFAULT_WATER_GRADIENT } from "./configIO";
import {
  applyFlagAuraSettings,
  applyFlagBeaconPoolSettings,
  applyFlagBeaconSettings,
  createFlagAuraMaterial,
  createFlagAuraMesh,
  createFlagBeaconMaterial,
  createFlagBeaconMesh,
  createFlagBeaconPoolMaterial,
  createFlagBeaconPoolMesh,
  createFlagMaskMaterial,
  disposeFlagAura,
  flagAuraMeshKey,
  flagAuraNeedsAnimation,
  flagAuraSourcesFromPoints,
  flagOutlineNeedsAnimation,
  flagSeverity,
  flagValueRange,
  isLookdevFlagCovered,
  setFlagAuraAdaptiveUniforms,
  setFlagAuraCameraPosition,
  setFlagAuraTime,
  setFlagBeaconFootprint,
  setFlagBeaconPoolFootprint,
  setFlagBeaconPoolStemPresence,
  setFlagBeaconScreen,
  writeFlagAura,
  writePillarBottomLight,
  DEFAULT_FLAG_AURA,
  type FlagAuraSource,
} from "./flagAura";
import {
  beaconAnchorY,
  beaconSpriteHit,
  projectSceneToCss,
  type BeaconPickTarget,
} from "./flagBeaconPick";
import {
  FlagOutline,
  createAreaMaskMaterial,
  createDiscMaskMaterial,
  setAreaMaskAdaptiveUniforms,
  setDiscMaskRadius,
  writeAreaFlagAttributes,
  writeDiscFlagAttributes,
  type FlagOutlineStats,
  type OutlineMaskDraw,
} from "./flagOutline";
import {
  FlagAuraBloom,
  type FlagAuraBloomStats,
} from "./flagAuraBloom";
import {
  applyWaterGradientSettings,
  applyWaterMaskToMaterial,
  applyWaterStemSettings,
  applyWaterStemZoom,
  buildWaterGradients,
  buildWaterStems,
  createWaterGradientMaterial,
  createWaterStemMaterial,
  disposeWaterGradientMaterial,
  disposeWaterGradients,
  disposeWaterStems,
  maskBoundsForPoints,
  setWaterGradientTime,
  waterGradientNeedsAnimation,
  WATER_GRADIENT_ALTITUDE,
} from "./waterGradients";
import {
  applyOilSpillMask,
  applyOilSpillSettings,
  createOilBlob,
  createOilSpillMaterial,
  disposeOilBlob,
  disposeOilSpillMaterial,
  oilSpillExtentPoints,
  setOilSpillCamera,
  applyOilBlobPresentation,
  setOilPathwayTime,
  setOilPathwayZoom,
  setOilParticleZoom,
  setOilStemZoom,
  setOilSpillTime,
  updateOilBlob,
  type OilBlob,
  type OilSpillTracks,
} from "./oilSpill";
import { OilSpillSmooth } from "./oilSpillSmooth";
import { DustSoftField, DustSoftFrost } from "./dustSoftPass";
import { DEFAULT_DUST_STORM } from "./configIO";
import {
  buildDustHexCellGeometry,
  buildDustHexField,
  buildDustPointGeometry,
  buildDustSoftGeometry,
  buildDustSquareCellGeometry,
  createDustCellMaterial,
  createDustHexUniforms,
  createDustPointMaterial,
  createDustSoftMaterial,
  createDustTerrainMaterial,
  createDustTextures,
  createDustUniforms,
  dustDrawCount,
  dustHexRadiusMeters,
  dustSceneOrigin,
  dustTimestampLabel,
  setDustSolidDepth,
  syncDustUniforms,
  type DustHexField,
  type DustUniforms,
  type LoadedDustField,
} from "./dustStorm";
import { DEFAULT_FLOOD } from "./configIO";
import {
  advanceFloodFrame,
  bakedBuildingHeights,
  buildFloodSurfaceGeometry,
  createFloodBuildingMaskTexture,
  createFloodBuildingTexture,
  createFloodGridTexture,
  createFloodHeatmapMaterial,
  createFloodSurfaceMaterial,
  createFloodUniforms,
  floodCellAt,
  floodLocalFrame,
  floodRainAt,
  floodRainDuration,
  floodRainTotal,
  floodScenarioHeader,
  floodSceneOrigin,
  formatFloodLabel,
  formatFloodRainTime,
  mergeBuildingHeights,
  syncFloodUniforms,
  type FloodFrameState,
  type FloodRainSeries,
  type FloodUniforms,
  type LoadedFloodGrid,
} from "./flood";
import {
  FloodSim,
  floodSimHarborLevel,
  floodSimSteps,
  type FloodSimRun,
} from "./floodSim";
import { FloodFlowLines } from "./floodFlowLines";
import { FloodDisplayField } from "./floodDisplay";
import {
  BUILDING_MASK_SCALE,
  queryMapboxBuildings,
  rasterizeBuildingFootprints,
  rasterizeBuildingMask,
} from "./buildingMask";
import {
  createEmptyWaterMaskTexture,
  createWaterMaskTexture,
  extractWaterRings,
  mercatorTileRing,
  queryMapboxWater,
  rasterizeLngLatPolygons,
  type WaterTileId,
} from "./waterMask";

/** Zoomed in, a squashed cruising altitude stays this far above the ground. */
const SQUASHED_PIXELS = 150;
const CRUISING_METERS = 12_000;
/** Movement runs this long past the last position, then starts over as if the data had refreshed. */
const DRIFT_SECONDS = 180;
/** Moving vehicles redraw once they have moved this far on screen, and regroup less often. */
const DRIFT_STEP_PIXELS = 0.15;
const REGROUP_PIXELS = 12;
const REGROUP_SECONDS = 3;

/** What a vehicle layer adds to plain markers. */
export type VehicleMarkers = {
  /** One per point. */
  items: readonly MarkerItem[];
  /** Metres per second east, south and up per point; null when nothing moves. */
  velocity: readonly (readonly [number, number, number])[] | null;
  line: GroundLine | null;
  disc: GroundDisc | null;
  /** A soft dot on the ground under each vehicle, in place of the baked contact shadow. */
  groundShadows: boolean;
  /** Squash altitudes while zooming in. */
  squash: boolean;
  avoidOverlaps: boolean;
  /** Null keeps every vehicle on its own. */
  grouping: { maxZoom: number; value: "Average" | "Highest"; count: boolean; ring: boolean } | null;
};

export type MarkerBuildParams = {
  points: VizPoint[];
  primitive: PrimitiveType;
  quality: GeometryQuality;
  icosphereSubdivisions: number;
  bevelEnabled: boolean;
  bevelSize: number;
  bevelSegments: number;
  baseScale: number;
  heightScale: number;
  /** Neighbor search radius for the collision cap. Default 4 km. */
  collisionSearchMeters?: number;
  /** Group markers closer than this on screen (CSS px). Unset = no grouping. */
  clusterRadiusPixels?: number;
  colorMode: ColorMode;
  colorProperty: string | null;
  colorRamp: string[];
  categoryColors?: Record<string, string>;
  opacityRandomMin: number;
  opacityRandomMax: number;
  lod: MarkerLodSettings;
  flagAura: FlagAuraSettings;
  /** Needs `clusterRadiusPixels`. */
  vehicles?: VehicleMarkers;
};

export type AreaBuildParams = {
  areas: VizArea[];
  baseHeight: number;
  extrusionScale: number;
  bevelEnabled: boolean;
  bevelSize: number;
  bevelSegments: number;
  colorMode: ColorMode;
  colorProperty: string | null;
  colorRamp: string[];
  categoryColors?: Record<string, string>;
  opacityRandomMin: number;
  opacityRandomMax: number;
};

export type WaterGradientBuildParams = {
  points: VizPoint[];
  settings: WaterGradientSettings;
  colorMode: ColorMode;
  colorProperty: string | null;
  colorRamp: string[];
  fallbackWater?: GeoJSON.GeoJSON | null;
};

export type OilSpillBuildParams = {
  tracks: OilSpillTracks;
  settings: OilSpillSettings;
  fallbackWater?: GeoJSON.GeoJSON | null;
};

export type DustStormBuildParams = {
  field: LoadedDustField;
  settings: DustStormSettings;
};

export type FloodBuildParams = {
  grid: LoadedFloodGrid;
  settings: FloodSettings;
};

export type FloodReadout = {
  label: string;
  /** Harbor level in `datum` meters. */
  level: number;
  datum: string;
  frame: number;
  frameCount: number;
  simSeconds: number;
  /** Cells in the building raster that came from Mapbox tiles. */
  mapboxBuildingCells: number;
  /** Overlap of the bathtub Sandy peak with the observed inundation zone. */
  validationIou: number | null;
  /** Recorded storm playback, when the cloudburst sim runs one. */
  rain: { label: string; clock: string; mmPerHour: number; totalMm: number; done: boolean } | null;
};

export type WaterMaskStatus = "idle" | "ready" | "empty";

const FLOOD_TERRAIN_SOURCE = "flood-terrain-dem";

export type ThreeLayerApi = {
  layer: CustomLayerInterface;
  setMarkers: (params: MarkerBuildParams) => void;
  setAreas: (params: AreaBuildParams) => void;
  setWaterGradients: (params: WaterGradientBuildParams) => void;
  setOilSpill: (params: OilSpillBuildParams) => void;
  setDustStorm: (params: DustStormBuildParams) => void;
  setFlood: (params: FloodBuildParams) => void;
  applyMaterial: (settings: MaterialSettings) => void;
  applyLighting: (settings: LightingSettings) => void;
  applyRenderer: (settings: RendererSettings) => void;
  applyZoomScaling: (settings: AdaptiveZoomSettings) => void;
  applyWaterGradient: (settings: WaterGradientSettings) => void;
  applyOilSpill: (settings: OilSpillSettings) => void;
  applyDustStorm: (settings: DustStormSettings) => void;
  /** Patterned fill on area tops. Markers sharing the material ignore it. */
  applyAreaPattern: (settings: AreaPatternSettings) => void;
  /** Re-uploads the dust field after its `fieldRgba` was rewritten in place, for a field generated live. */
  refreshDustStorm: () => void;
  /** Removes the dust storm, so the layer stops redrawing for it. */
  clearDustStorm: () => void;
  /**
   * Off draws the soft sheet over the basemap's terrain instead of hiding where land rises above it,
   * for a sheet that stands for the weather rather than the ground.
   */
  setDustDepthTest: (on: boolean) => void;
  applyFlood: (settings: FloodSettings) => void;
  seekFlood: (frame: number) => void;
  resetFloodSim: () => void;
  getFloodReadout: () => FloodReadout | null;
  applyMarkerLod: (settings: MarkerLodSettings) => void;
  applyFlagAura: (settings: FlagAuraSettings) => void;
  getFps: () => number;
  getInstanceCount: () => number;
  getLodStats: () => {
    full3d: number;
    lod2d: number;
    geometry?: number[];
    groups?: number;
  };
  getContactShadowStats: () => ContactShadowStats;
  getFlagAuraBloomStats: () => FlagAuraBloomStats;
  getFlagOutlineStats: () => FlagOutlineStats;
  getWaterMaskStatus: () => WaterMaskStatus;
  getOilSpillHour: () => number;
  seekOilSpill: (frame: number) => void;
  getDustStormFrame: () => number;
  getDustStormLabel: () => string;
  pickBeacon: (cssX: number, cssY: number) => { lng: number; lat: number } | null;
  /** Number chip under the cursor, and the zoom that opens its group. */
  pickCluster: (
    cssX: number,
    cssY: number,
  ) => { lng: number; lat: number; zoom: number } | null;
  dispose: () => void;
};

const TONE_MAP: Record<ToneMappingName, THREE.ToneMapping> = {
  none: THREE.NoToneMapping,
  linear: THREE.LinearToneMapping,
  reinhard: THREE.ReinhardToneMapping,
  cineon: THREE.CineonToneMapping,
  aces: THREE.ACESFilmicToneMapping,
  agx: THREE.AgXToneMapping,
  neutral: THREE.NeutralToneMapping,
};

const SHADOW_MAP: Record<ShadowMapTypeName, THREE.ShadowMapType> = {
  basic: THREE.BasicShadowMap,
  pcf: THREE.PCFShadowMap,
  pcfsoft: THREE.PCFSoftShadowMap,
  vsm: THREE.VSMShadowMap,
};

const COLOR_SPACE: Record<
  RendererSettings["outputColorSpace"],
  THREE.ColorSpace
> = {
  srgb: THREE.SRGBColorSpace,
  "srgb-linear": THREE.LinearSRGBColorSpace,
  linear: THREE.LinearSRGBColorSpace,
};

export function createMapboxThreeLayer(map: MapboxMap): ThreeLayerApi {
  const camera = new THREE.Camera();
  const scene = new THREE.Scene();
  const lights = createSceneLights();
  scene.add(
    lights.ambient,
    lights.directional,
    lights.directional2,
    lights.cameraFill,
    lights.cameraFill.target,
    lights.hemisphere,
    lights.point,
    lights.spot,
    lights.spot.target,
  );

  let renderer: THREE.WebGLRenderer | null = null;
  let markers: THREE.InstancedMesh | null = null;
  let markerLodMeshes: THREE.InstancedMesh[] = [];
  /** The markers are GLB models, whose overlapping parts need a depth pre-pass. */
  let markersAreModels = false;
  let markerTicks: THREE.InstancedMesh | null = null;
  let flagAura: THREE.InstancedMesh | null = null;
  let flagBeacon: THREE.InstancedMesh | null = null;
  let flagBeaconPool: THREE.InstancedMesh | null = null;
  let preparedMarkers: PreparedMarkerInstance[] = [];
  let markerFlagSources: FlagAuraSource[] = [];
  let markerLngLats: Array<{ lng: number; lat: number }> = [];
  let beaconPickTargets: BeaconPickTarget[] = [];
  /** Present while markers are grouped; `preparedMarkers` then holds its nodes. */
  let clusters: {
    leaves: PreparedMarkerInstance[];
    leafSources: FlagAuraSource[];
    leafLngLats: Array<{ lng: number; lat: number }>;
    radiusPixels: number;
    colorMode: ColorMode;
    colorRamp: string[];
    tree: MarkerClusterTree;
    motion: ClusterMotion;
  } | null = null;
  let clustersStale = false;
  let vehicles: VehicleMarkers | null = null;
  /** Meshes of the models a mixed layer draws besides its own, finest first. */
  const modelMeshes = new Map<PrimitiveType, THREE.InstancedMesh[]>();
  let ground: MarkerGround | null = null;
  let topSpeed = 0;
  let topAltitude = 0;
  let driftMs = 0;
  let driftedSeconds = 0;
  let driftedSinceGrouping = 0;
  let driftTimer = 0;
  let clusterChips: ClusterChips | null = null;
  let shownChips: ClusterChip[] = [];
  const reducedMotion =
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
  const _pickClip = new THREE.Vector4();
  let flagAuraSettings: FlagAuraSettings = { ...DEFAULT_FLAG_AURA };
  let markerLodSettings: MarkerLodSettings = { ...DEFAULT_MARKER_LOD };
  let lastLodKey = "";
  let lodStats: {
    full3d: number;
    lod2d: number;
    geometry?: number[];
    groups?: number;
  } = { full3d: 0, lod2d: 0 };
  let areas: THREE.Mesh | null = null;
  let waterGradients: THREE.InstancedMesh | null = null;
  let waterStems: THREE.InstancedMesh | null = null;
  let oilBlob: OilBlob | null = null;
  let oilKernelMeters = DEFAULT_OIL_SPILL.radiusMeters;
  let oilFrameCount = 1;
  let oilSimFrame = 0;
  let oilLastMs = 0;
  let oilPlaying = DEFAULT_OIL_SPILL.playing;
  let oilHoursPerSecond = DEFAULT_OIL_SPILL.hoursPerSecond;
  let dustField: LoadedDustField | null = null;
  let dustPoints: THREE.Points | null = null;
  let dustCells: THREE.Mesh | null = null;
  let dustCellsExtruded = false;
  let dustHexCells: THREE.Mesh | null = null;
  let dustHexExtruded = false;
  let dustHexField: DustHexField | null = null;
  let dustHexRadius = Number.NaN;
  let dustSoft: THREE.Mesh | null = null;
  let dustTerrain: THREE.Mesh | null = null;
  let dustPointMaterial: THREE.ShaderMaterial | null = null;
  let dustCellMaterial: THREE.ShaderMaterial | null = null;
  let dustHexMaterial: THREE.ShaderMaterial | null = null;
  let dustSoftMaterial: THREE.ShaderMaterial | null = null;
  let dustTerrainMaterial: THREE.ShaderMaterial | null = null;
  let dustFieldTex: THREE.DataArrayTexture | null = null;
  let dustWindTex: THREE.DataArrayTexture | null = null;
  let dustUniforms: DustUniforms | null = null;
  let dustFrame = 0;
  let dustLastMs = 0;
  let dustPlaying = DEFAULT_DUST_STORM.playing;
  let dustHoursPerSecond = DEFAULT_DUST_STORM.hoursPerSecond;
  let dustFrameCount = 1;
  let dustSeekFrame = DEFAULT_DUST_STORM.frame;
  let dustParticlesPerCell = DEFAULT_DUST_STORM.particlesPerCell;
  let dustPlacement = DEFAULT_DUST_STORM.placement;
  let dustSettings: DustStormSettings = { ...DEFAULT_DUST_STORM };
  let dustDepthTest = true;
  let floodGrid: LoadedFloodGrid | null = null;
  let floodSettings: FloodSettings = { ...DEFAULT_FLOOD };
  let floodUniforms: FloodUniforms | null = null;
  let floodGridTex: THREE.DataTexture | null = null;
  let floodBuildingTex: THREE.DataTexture | null = null;
  let floodHeatmap: THREE.Mesh | null = null;
  let floodSurface: THREE.Mesh | null = null;
  let floodBakedHeights: Float32Array | null = null;
  let floodMapboxHeights: Float32Array | null = null;
  let floodHeights: Float32Array | null = null;
  let floodMapboxCells = 0;
  let floodMaskData: Uint8Array | null = null;
  let floodMaskTex: THREE.DataTexture | null = null;
  let floodFrame = DEFAULT_FLOOD.frame;
  let floodSeekFrame = DEFAULT_FLOOD.frame;
  let floodLastMs = 0;
  let floodState: FloodFrameState | null = null;
  let floodSim: FloodSim | null = null;
  let floodFlowLines: FloodFlowLines | null = null;
  let floodDisplay: FloodDisplayField | null = null;
  /** Wall-clock seconds the sim advanced this frame, 0 when it held still. */
  let floodSimFrameSeconds = 0;
  let floodSimKey = "";
  let floodSimLastMs = 0;
  /** Recorded-storm clock; runs time-lapse times faster than the sim clock. */
  let floodStormSeconds = 0;
  let floodBreachCell: { col: number; row: number } | null = null;
  let floodBuildingTimer = 0;
  let floodBuildingListener = false;
  let floodTerrainOwned = false;
  let markersGeneration = 0;
  const material = createMarkerMaterial();
  const waterGradientMaterial = createWaterGradientMaterial(
    DEFAULT_WATER_GRADIENT,
  );
  const waterStemMaterial = createWaterStemMaterial(DEFAULT_WATER_GRADIENT);
  const oilSpillMaterial = createOilSpillMaterial(DEFAULT_OIL_SPILL);
  const oilScene = new THREE.Scene();
  const pathScene = new THREE.Scene();
  const oilSmooth = new OilSpillSmooth();
  const dustSoftScene = new THREE.Scene();
  const dustSoftFrost = new DustSoftFrost();
  let dustSoftField: DustSoftField | null = null;
  const flagAuraMaterial = createFlagAuraMaterial(DEFAULT_FLAG_AURA);
  const flagBeaconMaterial = createFlagBeaconMaterial(DEFAULT_FLAG_AURA);
  const flagBeaconPoolMaterial = createFlagBeaconPoolMaterial(DEFAULT_FLAG_AURA);
  const markerMaskMaterial = createFlagMaskMaterial(DEFAULT_FLAG_AURA);
  const areaMaskMaterial = createAreaMaskMaterial();
  const discMaskMaterial = createDiscMaskMaterial(
    DEFAULT_WATER_GRADIENT.radiusMeters,
    WATER_GRADIENT_ALTITUDE,
  );
  let origin: SceneOrigin = createSceneOrigin(0, 0, 0);
  let modelMatrix = buildModelTransformMatrix(origin);
  let frustumCulled = true;
  let instanceCount = 0;
  let envMap: THREE.Texture | null = null;
  let pmrem: THREE.PMREMGenerator | null = null;
  let lightingState: LightingSettings | null = null;
  let adaptiveZoomSettings: AdaptiveZoomSettings = {
    enabled: false,
    minPixels: 8,
    maxPixels: 64,
    collisionAware: true,
  };
  let lastAdaptiveKey = "";
  const fps = new FpsSampler();
  const _sunDir = new THREE.Vector3();
  const _camLocal = new THREE.Vector3();
  const _camLookAt = new THREE.Vector3();
  const _lodCenter = new THREE.Vector3();
  let fallbackWaterRings: Array<Array<[number, number]>> = [];
  let maskPoints: VizPoint[] = [];
  let maskRadiusMeters = DEFAULT_WATER_GRADIENT.radiusMeters;
  let waterMaskStatus: WaterMaskStatus = "idle";
  let maskCoverageKey = "";
  let maskListenersAttached = false;
  let maskRebuildTimer = 0;

  const contactShadows = new ContactShadowAtlas(
    contactShadowSettingsFromLighting(DEFAULT_LIGHTING),
  );
  scene.add(contactShadows.group);
  const flagAuraBloom = new FlagAuraBloom();
  const flagOutline = new FlagOutline();

  const scratchProjection = new THREE.Matrix4();
  const scratchFinal = new THREE.Matrix4();

  function ensureEnvironment(enabled: boolean, intensity: number) {
    if (!renderer) return;
    if (enabled) {
      if (!pmrem) pmrem = new THREE.PMREMGenerator(renderer);
      if (!envMap) {
        const room = new RoomEnvironment();
        envMap = pmrem.fromScene(room, 0.04).texture;
      }
      scene.environment = envMap;
      scene.environmentIntensity = intensity;
    } else {
      scene.environment = null;
      scene.environmentIntensity = 1;
    }
  }

  function syncContactFromLighting(settings: LightingSettings) {
    contactShadows.applySettings(contactShadowSettingsFromLighting(settings));
    contactShadows.setSunDirection(getSunDirection(settings, _sunDir));
  }

  function syncAdaptiveZoom(force = false) {
    const state = makeAdaptiveZoomUniformState(
      map.getZoom(),
      origin.lat,
      adaptiveZoomSettings,
    );
    const key = [
      state.enabled ? 1 : 0,
      state.metersPerPixel,
      state.minPixels,
      state.maxPixels,
      state.collisionAware ? 1 : 0,
      state.crowdedMinPixels ?? 0,
    ].join(":");
    if (!force && key === lastAdaptiveKey) return;
    lastAdaptiveKey = key;
    setAdaptiveZoomUniforms(material, state);
    setAreaPatternMetersPerPixel(material, state.metersPerPixel);
    setFlagAuraAdaptiveUniforms(flagAuraMaterial, state);
    setFlagAuraAdaptiveUniforms(flagBeaconMaterial, state);
    setFlagAuraAdaptiveUniforms(flagBeaconPoolMaterial, state);
    if (clusterChips) setFlagAuraAdaptiveUniforms(clusterChips.material, state);
    ground?.setZoom(state);
    setFlagAuraAdaptiveUniforms(markerMaskMaterial, state);
    setAreaMaskAdaptiveUniforms(areaMaskMaterial, state);
    contactShadows.setAdaptiveZoomState(state);
    if (waterStems) {
      applyWaterStemZoom(
        waterStemMaterial,
        map.getZoom(),
        state.metersPerPixel,
      );
    }
  }

  function clearWaterGradients() {
    disposeWaterGradients(waterGradients);
    waterGradients = null;
    disposeWaterStems(waterStems);
    waterStems = null;
    maskPoints = [];
    fallbackWaterRings = [];
    waterMaskStatus = "idle";
    detachMaskListeners();
    applyWaterMaskToMaterial(
      waterGradientMaterial,
      createEmptyWaterMaskTexture(),
    );
  }

  function clearDustStorm() {
    if (dustPoints) {
      scene.remove(dustPoints);
      dustPoints.geometry.dispose();
      dustPoints = null;
    }
    if (dustCells) {
      scene.remove(dustCells);
      dustCells.geometry.dispose();
      dustCells = null;
    }
    clearDustHex();
    if (dustSoft) {
      dustSoftScene.remove(dustSoft);
      dustSoft.geometry.dispose();
      dustSoft = null;
    }
    if (dustTerrain) {
      scene.remove(dustTerrain);
      dustTerrain.geometry.dispose();
      dustTerrain = null;
    }
    dustSoftField?.dispose();
    dustSoftField = null;
    dustPointMaterial?.dispose();
    dustCellMaterial?.dispose();
    dustSoftMaterial?.dispose();
    dustTerrainMaterial?.dispose();
    dustPointMaterial = null;
    dustCellMaterial = null;
    dustSoftMaterial = null;
    dustTerrainMaterial = null;
    dustFieldTex?.dispose();
    dustWindTex?.dispose();
    dustFieldTex = null;
    dustWindTex = null;
    dustUniforms = null;
    dustField = null;
    dustFrame = 0;
    dustLastMs = 0;
    dustFrameCount = 1;
  }

  function clearDustHex() {
    if (dustHexCells) {
      scene.remove(dustHexCells);
      dustHexCells.geometry.dispose();
      dustHexCells = null;
    }
    dustHexMaterial?.dispose();
    dustHexMaterial = null;
    dustHexField?.texture.dispose();
    dustHexField = null;
    dustHexRadius = Number.NaN;
  }

  function replaceDustMesh(
    current: THREE.Mesh | null,
    geometry: THREE.BufferGeometry,
    meshMaterial: THREE.ShaderMaterial,
  ): THREE.Mesh {
    if (current) {
      scene.remove(current);
      current.geometry.dispose();
    }
    const mesh = new THREE.Mesh(geometry, meshMaterial);
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    scene.add(mesh);
    return mesh;
  }

  /** Builds cell meshes on demand. Hexes rebuild only when their size changes. */
  function syncDustCells(settings: DustStormSettings) {
    if (!dustField || !dustUniforms || !dustCellMaterial) return;
    const extruded = settings.heatmapExtruded;
    const cellsOn = settings.view === "squares";
    if (!dustCells || dustCellsExtruded !== extruded) {
      dustCells = replaceDustMesh(
        dustCells,
        buildDustSquareCellGeometry(dustField, origin, extruded),
        dustCellMaterial,
      );
      dustCellsExtruded = extruded;
    }
    if (cellsOn && settings.cellShape === "hex") {
      const radius = dustHexRadiusMeters(dustField, settings.hexSizeCells);
      if (!dustHexField || Math.abs(radius - dustHexRadius) > 1e-3) {
        clearDustHex();
        dustHexField = buildDustHexField(dustField, origin, radius);
        dustHexMaterial = createDustCellMaterial(
          createDustHexUniforms(dustUniforms, dustHexField),
        );
        dustHexRadius = radius;
      }
      if (!dustHexCells || dustHexExtruded !== extruded) {
        dustHexCells = replaceDustMesh(
          dustHexCells,
          buildDustHexCellGeometry(dustHexField.layout, extruded),
          dustHexMaterial!,
        );
        dustHexExtruded = extruded;
      }
    }
    setDustSolidDepth(dustCellMaterial, extruded);
    if (dustHexMaterial) setDustSolidDepth(dustHexMaterial, extruded);
  }

  function applyDustVisibility(settings: DustStormSettings) {
    const particlesOn = settings.view === "particles";
    const cellsOn = settings.view === "squares";
    const hex = settings.cellShape === "hex";
    const softOn = settings.view === "soft";
    if (dustPoints) dustPoints.visible = particlesOn;
    if (dustCells) dustCells.visible = cellsOn && !hex;
    if (dustHexCells) dustHexCells.visible = cellsOn && hex;
    if (dustSoft) dustSoft.visible = softOn && !settings.heatmapExtruded;
    if (dustTerrain) dustTerrain.visible = softOn && settings.heatmapExtruded;
  }

  function clearOilSpillMesh() {
    disposeOilBlob(oilBlob);
    oilBlob = null;
    oilFrameCount = 1;
    oilSimFrame = 0;
    oilLastMs = 0;
    clearDustStorm();
    clearFlood();
  }

  function clearFlood() {
    detachFloodBuildingListener();
    for (const mesh of [floodHeatmap, floodSurface]) {
      if (!mesh) continue;
      scene.remove(mesh);
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }
    floodHeatmap = null;
    floodSurface = null;
    const simState = floodUniforms?.uSimState.value;
    if (simState && simState !== floodSim?.texture) simState.dispose();
    if (floodFlowLines) {
      scene.remove(floodFlowLines.mesh);
      floodFlowLines.dispose();
      floodFlowLines = null;
    }
    floodSim?.dispose();
    floodSim = null;
    floodDisplay?.dispose();
    floodDisplay = null;
    floodSimKey = "";
    floodSimLastMs = 0;
    floodUniforms = null;
    floodGridTex?.dispose();
    floodBuildingTex?.dispose();
    floodGridTex = null;
    floodBuildingTex = null;
    floodBakedHeights = null;
    floodMapboxHeights = null;
    floodMaskTex?.dispose();
    floodMaskTex = null;
    floodMaskData = null;
    floodHeights = null;
    floodMapboxCells = 0;
    floodGrid = null;
    floodState = null;
    floodLastMs = 0;
    floodBreachCell = null;
    syncFloodTerrain(false, 1);
  }

  /** Mapbox terrain is only switched on for the flood scene, and only off again if the flood turned it on. */
  function syncFloodTerrain(enabled: boolean, exaggeration: number) {
    if (enabled) {
      if (!map.getSource(FLOOD_TERRAIN_SOURCE)) {
        map.addSource(FLOOD_TERRAIN_SOURCE, {
          type: "raster-dem",
          url: "mapbox://mapbox.mapbox-terrain-dem-v1",
          tileSize: 512,
          maxzoom: 14,
        });
      }
      map.setTerrain({ source: FLOOD_TERRAIN_SOURCE, exaggeration });
      floodTerrainOwned = true;
    } else if (floodTerrainOwned) {
      map.setTerrain(null);
      floodTerrainOwned = false;
    }
  }

  function refreshFloodBuildings() {
    if (!floodGrid || !floodBakedHeights || !floodHeights || !floodBuildingTex) return;
    if (floodSettings.buildingSource !== "baked") {
      const footprints = queryMapboxBuildings(map);
      if (footprints.length > 0) {
        const buildingGrid = { cols: floodGrid.cols, rows: floodGrid.rows, ...floodGrid.bounds };
        floodMapboxHeights ??= new Float32Array(floodHeights.length);
        rasterizeBuildingFootprints(buildingGrid, footprints, floodMapboxHeights);
        floodMapboxCells = 0;
        for (const height of floodMapboxHeights) if (height > 0) floodMapboxCells += 1;
        const width = floodGrid.cols * BUILDING_MASK_SCALE;
        const height = floodGrid.rows * BUILDING_MASK_SCALE;
        floodMaskData ??= new Uint8Array(width * height * 2);
        rasterizeBuildingMask(buildingGrid, footprints, floodMapboxHeights, BUILDING_MASK_SCALE, floodMaskData);
        if (!floodMaskTex) {
          floodMaskTex = createFloodBuildingMaskTexture(floodMaskData, width, height);
          floodUniforms!.uBuildingMask.value = floodMaskTex;
        }
        floodMaskTex.needsUpdate = true;
      }
    }
    if (floodUniforms) {
      floodUniforms.uBuildingMaskOn.value =
        floodMaskTex && floodSettings.buildingSource !== "baked" ? 1 : 0;
    }
    mergeBuildingHeights(
      floodBakedHeights,
      floodMapboxHeights,
      floodSettings.buildingSource,
      floodHeights,
    );
    floodBuildingTex.needsUpdate = true;
    map.triggerRepaint();
  }

  function scheduleFloodBuildings() {
    if (!floodGrid) return;
    if (floodBuildingTimer) window.clearTimeout(floodBuildingTimer);
    floodBuildingTimer = window.setTimeout(() => {
      floodBuildingTimer = 0;
      refreshFloodBuildings();
    }, 300);
  }

  function attachFloodBuildingListener() {
    if (floodBuildingListener) return;
    floodBuildingListener = true;
    map.on("idle", scheduleFloodBuildings);
  }

  function detachFloodBuildingListener() {
    if (floodBuildingTimer) {
      window.clearTimeout(floodBuildingTimer);
      floodBuildingTimer = 0;
    }
    if (!floodBuildingListener) return;
    floodBuildingListener = false;
    map.off("idle", scheduleFloodBuildings);
  }

  function floodRecordedRain(): FloodRainSeries | null {
    return floodSettings.simSource === "rain" && floodSettings.simRainRecorded
      ? (floodGrid?.rain ?? null)
      : null;
  }

  function floodSimRun(): FloodSimRun {
    const mhhw = floodGrid?.datums.MHHW ?? 0.7;
    const source = floodSettings.simSource;
    const recorded = floodRecordedRain();
    const rainMmPerHour = recorded
      ? floodRainAt(recorded, floodStormSeconds) * floodSettings.simRainTimeLapse
      : floodSettings.simRainMmPerHour;
    return {
      harborLevel: floodSimHarborLevel(floodSettings, mhhw),
      rainMetersPerSecond: source === "rain" ? rainMmPerHour / 1000 / 3600 : 0,
      breachFlow: source === "breach" ? floodSettings.simBreachFlow : 0,
      breachCell: source === "breach" ? floodBreachCell : null,
    };
  }

  function resetFloodSim() {
    if (!floodGrid) return;
    const center = map.getCenter();
    floodBreachCell = floodCellAt(
      floodGrid,
      floodSettings.simBreachLng,
      floodSettings.simBreachLat,
    ) ??
      floodCellAt(floodGrid, center.lng, center.lat) ?? {
        col: Math.floor(floodGrid.cols / 2),
        row: Math.floor(floodGrid.rows / 2),
      };
    floodSim?.reset();
    floodFlowLines?.reset();
    floodSimLastMs = 0;
    floodStormSeconds = 0;
    map.triggerRepaint();
  }

  /** Runs in prerender so the sim passes never interrupt Mapbox's main framebuffer. */
  function stepFloodSim(activeRenderer: THREE.WebGLRenderer) {
    if (!floodGrid || !floodUniforms || !floodGridTex || !floodBuildingTex) return;
    floodSimFrameSeconds = 0;
    if (floodSettings.scenario !== "sim") {
      floodSimLastMs = 0;
      return;
    }
    if (!floodSim) {
      floodSim = new FloodSim(activeRenderer, floodGrid, floodGridTex, floodBuildingTex);
      floodSimKey = "";
    }
    const key =
      floodSettings.simSource === "breach"
        ? `breach:${floodSettings.simBreachLng}:${floodSettings.simBreachLat}`
        : floodSettings.simSource === "rain"
          ? `rain:${floodRecordedRain() ? "recorded" : "constant"}`
          : floodSettings.simSource;
    if (key !== floodSimKey) {
      floodSimKey = key;
      resetFloodSim();
    }
    const nowMs = performance.now();
    const frameSeconds =
      floodSimLastMs > 0 && floodSettings.playing
        ? Math.min(0.1, (nowMs - floodSimLastMs) / 1000)
        : 0;
    floodSimLastMs = nowMs;
    const run = floodSimRun();
    const { dt, steps } = floodSimSteps(
      frameSeconds,
      floodSettings.simSpeed,
      floodSettings.simSubsteps,
      floodSim.stableDt(run.harborLevel),
    );
    floodSim.step(activeRenderer, run, dt, steps);
    floodStormSeconds += dt * steps * floodSettings.simRainTimeLapse;
    floodSimFrameSeconds = steps > 0 ? frameSeconds : 0;
    floodUniforms.uSimState.value = floodSim.texture;
    if (floodSettings.flowLines) {
      if (!floodFlowLines) {
        floodFlowLines = new FloodFlowLines(
          activeRenderer,
          floodGrid,
          floodUniforms,
          floodLocalFrame(floodGrid, origin),
        );
        floodFlowLines.applySettings(floodSettings);
        scene.add(floodFlowLines.mesh);
      }
      floodFlowLines.update(activeRenderer, dt * steps);
    }
  }

  function updateFloodDisplay(activeRenderer: THREE.WebGLRenderer) {
    if (!floodGrid || !floodUniforms) return;
    if (!floodDisplay) {
      floodDisplay = new FloodDisplayField(activeRenderer, floodGrid, floodUniforms);
    }
    floodUniforms.uUseDisplay.value = floodSettings.edgeSmoothing > 0 ? 1 : 0;
    if (floodSettings.edgeSmoothing <= 0) return;
    const simActive = floodSettings.scenario === "sim" && floodSim !== null;
    floodDisplay.update(
      activeRenderer,
      floodUniforms,
      floodSettings.edgeSmoothing,
      simActive,
      floodSimFrameSeconds,
    );
  }

  function syncFloodFrame(nowMs: number) {
    if (!floodGrid || !floodUniforms) return;
    const dt =
      floodLastMs > 0 && floodSettings.playing
        ? Math.min(0.1, (nowMs - floodLastMs) / 1000)
        : 0;
    floodLastMs = nowMs;
    const simActive = floodSettings.scenario === "sim" && floodSim !== null;
    const header = floodScenarioHeader(floodGrid, floodSettings.scenario);
    if (!simActive && header && header.levels.length > 1 && dt > 0) {
      floodFrame = advanceFloodFrame(
        floodFrame,
        dt,
        floodSettings.hoursPerSecond,
        header.frameHours,
        header.levels.length,
      );
    }
    floodState = syncFloodUniforms(floodUniforms, {
      grid: floodGrid,
      settings: floodSettings,
      frame: floodFrame,
      zoom: map.getZoom(),
      timeSeconds: nowMs * 0.001,
      simActive,
    });
    floodUniforms.uCameraPos.value.copy(_camLocal);
    getSunDirection(lightingState ?? DEFAULT_LIGHTING, floodUniforms.uSunDir.value);
    if (floodHeatmap) floodHeatmap.visible = floodUniforms.uHeatmapAlpha.value > 0.001;
    if (floodSurface) floodSurface.visible = floodUniforms.uSurfaceAlpha.value > 0.001;
    if (floodFlowLines) floodFlowLines.mesh.visible = simActive && floodSettings.flowLines;
  }

  function floodReadout(): FloodReadout | null {
    if (!floodGrid) return null;
    const header = floodScenarioHeader(floodGrid, floodSettings.scenario);
    const sim = floodSettings.scenario === "sim";
    const simSeconds = floodSim?.simSeconds ?? 0;
    const hours = Math.floor(simSeconds / 3600);
    const minutes = Math.floor((simSeconds % 3600) / 60);
    const seconds = Math.floor(simSeconds % 60);
    const clock =
      hours > 0
        ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
        : `${minutes}:${String(seconds).padStart(2, "0")}`;
    const recorded = sim ? floodRecordedRain() : null;
    return {
      label: sim ? `Sim +${clock}` : formatFloodLabel(floodState?.label ?? ""),
      level: sim ? floodSimRun().harborLevel : (floodState?.level ?? 0),
      datum: floodGrid.datum,
      frame: floodFrame,
      frameCount: header?.levels.length ?? 1,
      simSeconds,
      mapboxBuildingCells: floodMapboxCells,
      validationIou: floodGrid.validation?.iou ?? null,
      rain: recorded
        ? {
            label: recorded.label,
            clock: formatFloodRainTime(recorded, floodStormSeconds),
            mmPerHour: floodRainAt(recorded, floodStormSeconds),
            totalMm: floodRainTotal(recorded, floodStormSeconds),
            done: floodStormSeconds >= floodRainDuration(recorded),
          }
        : null,
    };
  }

  function rebuildWaterMask() {
    if ((!waterGradients && !oilBlob) || !maskPoints.length) {
      waterMaskStatus = "idle";
      return;
    }
    const bounds = maskBoundsForPoints(origin, maskPoints, maskRadiusMeters);
    if (!bounds) {
      waterMaskStatus = "empty";
      const empty = createEmptyWaterMaskTexture();
      if (oilBlob) applyOilSpillMask(oilSpillMaterial, empty);
      else applyWaterMaskToMaterial(waterGradientMaterial, empty);
      map.triggerRepaint();
      return;
    }
    const queried =
      fallbackWaterRings.length > 0
        ? { polygons: [fallbackWaterRings], tiles: [] as WaterTileId[] }
        : queryMapboxWater(map);
    const tileKey = queried.tiles
      .map((tile) => `${tile.z}/${tile.x}/${tile.y}`)
      .sort()
      .join("|");
    const coverageKey = [
      bounds.minX.toFixed(0),
      bounds.minZ.toFixed(0),
      bounds.maxX.toFixed(0),
      bounds.maxZ.toFixed(0),
      tileKey,
    ].join(":");
    if (coverageKey === maskCoverageKey && waterMaskStatus === "ready") return;
    maskCoverageKey = coverageKey;
    const raster = rasterizeLngLatPolygons(
      queried.polygons,
      origin,
      bounds,
      undefined,
      queried.tiles.map((tile) => mercatorTileRing(tile.z, tile.x, tile.y)),
    );
    const texture = createWaterMaskTexture(raster);
    if (oilBlob) applyOilSpillMask(oilSpillMaterial, texture);
    else applyWaterMaskToMaterial(waterGradientMaterial, texture);
    waterMaskStatus = raster.hasWater ? "ready" : "empty";
    map.triggerRepaint();
  }

  function scheduleWaterMaskRebuild() {
    if (!waterGradients && !oilBlob) return;
    if (maskRebuildTimer) window.clearTimeout(maskRebuildTimer);
    maskRebuildTimer = window.setTimeout(() => {
      maskRebuildTimer = 0;
      rebuildWaterMask();
    }, 250);
  }

  function attachMaskListeners() {
    if (maskListenersAttached) return;
    maskListenersAttached = true;
    map.on("idle", scheduleWaterMaskRebuild);
  }

  function detachMaskListeners() {
    if (!maskListenersAttached) return;
    maskListenersAttached = false;
    map.off("idle", scheduleWaterMaskRebuild);
    if (maskRebuildTimer) {
      window.clearTimeout(maskRebuildTimer);
      maskRebuildTimer = 0;
    }
  }

  const layer: CustomLayerInterface = {
    id: "three-instanced-markers",
    type: "custom",
    renderingMode: "3d",
    onAdd(_map: MapboxMap, gl: WebGLRenderingContext | WebGL2RenderingContext) {
      renderer = new THREE.WebGLRenderer({
        canvas: map.getCanvas(),
        context: gl as WebGLRenderingContext,
        antialias: true,
      });
      renderer.autoClear = false;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      renderer.transmissionResolutionScale = 0.5;
      renderer.shadowMap.enabled = false;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      if (lightingState) {
        ensureEnvironment(
          lightingState.environmentEnabled,
          lightingState.environmentIntensity,
        );
        syncContactFromLighting(lightingState);
      }
    },
    prerender() {
      if (!renderer) return;
      syncAdaptiveZoom();
      applyMarkerLodPartition();
      contactShadows.prerender(
        renderer,
        scene,
        markerShadowCaster(),
        map,
        origin,
      );
      stepFloodSim(renderer);
      updateFloodDisplay(renderer);
      renderer.resetState();
    },
    render(_gl: WebGLRenderingContext | WebGL2RenderingContext, matrix: number[]) {
      if (!renderer) return;

      syncAdaptiveZoom();
      applyMarkerLodPartition();
      // Keep fresnel rim locked to the real Mapbox camera (view matrix is identity here).
      mapCameraToLocalMeters(map, origin, _camLocal);
      setFresnelCameraPosition(material, _camLocal);
      setFlagAuraCameraPosition(flagAuraMaterial, _camLocal);
      setFlagAuraCameraPosition(flagBeaconMaterial, _camLocal);
      if (lights.cameraFill.visible) {
        const center = map.getCenter();
        lngLatToLocalMeters(origin, center.lng, center.lat, 0, _camLookAt);
        updateCameraFillLight(lights.cameraFill, _camLocal, _camLookAt);
      }

      scratchProjection.fromArray(matrix);
      scratchFinal.copy(scratchProjection).multiply(modelMatrix);
      camera.projectionMatrix.copy(scratchFinal);
      if (waterGradients && waterGradientNeedsAnimation(waterGradientMaterial)) {
        setWaterGradientTime(waterGradientMaterial, performance.now() * 0.001);
      }
      if (oilBlob) {
        const nowMs = performance.now();
        const dt =
          oilLastMs > 0 && oilPlaying
            ? Math.min(0.1, (nowMs - oilLastMs) / 1000)
            : 0;
        if (dt > 0 && oilHoursPerSecond > 0) {
          oilSimFrame =
            (oilSimFrame + dt * oilHoursPerSecond) % Math.max(1, oilFrameCount);
        }
        oilLastMs = nowMs;
        updateOilBlob(
          oilBlob,
          oilSpillMaterial,
          oilSimFrame,
          oilKernelMeters,
          dt,
        );
        setOilSpillTime(oilSpillMaterial, nowMs * 0.001);
        setOilSpillCamera(oilSpillMaterial, _camLocal);
        setOilPathwayTime(oilBlob, nowMs * 0.001);
        const oilMetersPerPixel = metersPerPixelAtLatitude(
          map.getZoom(),
          origin.lat,
        );
        setOilPathwayZoom(oilBlob, oilMetersPerPixel);
        setOilStemZoom(oilBlob, map.getZoom(), oilMetersPerPixel);
        setOilParticleZoom(oilBlob, oilMetersPerPixel);
      }
      if (dustField && dustUniforms) {
        const nowMs = performance.now();
        const dt =
          dustLastMs > 0 && dustPlaying
            ? Math.min(0.1, (nowMs - dustLastMs) / 1000)
            : 0;
        if (dt > 0 && dustHoursPerSecond > 0) {
          dustFrame = (dustFrame + dt * dustHoursPerSecond) % Math.max(1, dustFrameCount);
        }
        dustLastMs = nowMs;
        const canvas = map.getCanvas();
        syncDustUniforms(
          dustUniforms,
          dustField,
          dustSettings,
          dustFrame,
          nowMs * 0.001,
          canvas.width,
          canvas.height,
          metersPerPixelAtLatitude(map.getZoom(), map.getCenter().lat),
          canvas.width / Math.max(1, canvas.clientWidth),
        );
        applyDustVisibility(dustSettings);
        const dustParticlesOn = dustSettings.view === "particles";
        if ((dustParticlesOn || dustSettings.view === "soft") && dustSoftField) {
          // Particles re-shape the blurred value with a power curve, which
          // pulls a one-cell feather back into a step. Spread a little wider
          // so a high reading falls off as a gradient.
          const fieldBlur = dustParticlesOn
            ? dustSettings.blurCells * 3.2
            : dustSettings.blurCells;
          dustSoftField.update(renderer, fieldBlur);
          dustUniforms.uSoftField.value = dustSoftField.texture;
        }
        // The frost capture has no depth buffer, so terrain skips it.
        if (
          dustSettings.view === "soft" &&
          !dustSettings.heatmapExtruded &&
          dustSoft &&
          dustSoftField &&
          dustSoftMaterial
        ) {
          dustUniforms.uReadFrost.value = 0;
          dustSoftMaterial.depthTest = false;
          dustSoftMaterial.blending = THREE.NoBlending;
          dustSoftFrost.captureAndBlur(renderer, dustSoftScene, camera);
          dustUniforms.uFrost.value = dustSoftFrost.texture;
          dustUniforms.uReadFrost.value = 1;
          dustSoftMaterial.depthTest = dustDepthTest;
          dustSoftMaterial.blending = THREE.NormalBlending;
        }
      }
      if (floodGrid) syncFloodFrame(performance.now());
      const outlineOn = outlineIsActive();
      if (flagAura) {
        flagAura.visible =
          !outlineOn && flagAuraSettings.animation !== "pillar";
      }
      syncPillarBottomLight();
      const beaconOn =
        !outlineOn && flagAuraSettings.animation === "pillar";
      if (flagBeacon) flagBeacon.visible = beaconOn;
      if (flagBeaconPool) flagBeaconPool.visible = beaconOn;
      const nowSeconds = performance.now() * 0.001;
      if (!outlineOn && flagAura && flagAuraNeedsAnimation(flagAuraSettings)) {
        setFlagAuraTime(flagAuraMaterial, nowSeconds);
        setFlagAuraTime(flagBeaconMaterial, nowSeconds);
        setFlagAuraTime(flagBeaconPoolMaterial, nowSeconds);
      }
      if (beaconOn) {
        const canvas = map.getCanvas();
        setFlagBeaconScreen(
          flagBeaconMaterial,
          flagAuraSettings.pillarBeaconSize,
          flagAuraSettings.pillarStemSize ?? 64,
          canvas.width,
          canvas.height,
          canvas.clientWidth,
        );
        setFlagBeaconPoolStemPresence(
          flagBeaconPoolMaterial,
          flagAuraSettings.pillarStemSize ?? 64,
        );
      }
      if (!outlineOn && flagAura && flagAuraSettings.bloomEnabled) {
        flagAuraBloom.captureAndBlur(
          renderer,
          scene,
          camera,
          true,
          flagAuraSettings.bloomStrength,
          flagAuraSettings.bloomRadius,
          flagAuraSettings.bloomResolution,
        );
      } else {
        flagAuraBloom.disable();
      }
      if (outlineOn) {
        setDiscMaskRadius(discMaskMaterial, maskRadiusMeters);
        flagOutline.captureAndBlur(
          renderer,
          camera,
          collectOutlineDraws(),
          flagAuraSettings,
          nowSeconds,
          map.getZoom(),
        );
      } else {
        flagOutline.disable();
      }
      renderer.resetState();
      renderer.autoClear = false;
      for (const mesh of markerMeshes()) syncDepthPrepass(mesh, markersAreModels);
      if (ground) {
        const canvas = map.getCanvas();
        ground.setScreen(canvas.clientWidth, canvas.clientHeight);
      }
      renderer.render(scene, camera);
      if (
        dustSettings.view === "soft" &&
        !dustSettings.heatmapExtruded &&
        dustSoft &&
        dustSoftField &&
        dustUniforms
      ) {
        renderer.autoClear = false;
        renderer.render(dustSoftScene, camera);
      }
      if (oilBlob) {
        oilSmooth.present(renderer, camera, oilScene);
        renderer.autoClear = false;
        renderer.render(pathScene, camera);
      }
      if (outlineOn) {
        flagOutline.composite(renderer);
      } else if (flagAura && flagAuraSettings.bloomEnabled) {
        flagAuraBloom.composite(renderer);
      }
      if (clusterChips && clusterChips.count > 0) {
        const canvas = map.getCanvas();
        clusterChips.setScreen(
          canvas.clientWidth,
          canvas.clientHeight,
          markerObjectTop(),
        );
        renderer.resetState();
        renderer.autoClear = false;
        renderer.render(clusterChips.scene, camera);
      }
      renderer.resetState();
      fps.tick();
      if (
        (waterGradients && waterGradientNeedsAnimation(waterGradientMaterial)) ||
        oilBlob !== null ||
        dustField !== null ||
        floodGrid !== null ||
        clusters?.motion.running ||
        (!outlineOn && flagAura && flagAuraNeedsAnimation(flagAuraSettings)) ||
        (outlineOn && flagOutlineNeedsAnimation(flagAuraSettings))
      ) {
        map.triggerRepaint();
      } else {
        scheduleDrift();
      }
    },
    onRemove() {
      detachMaskListeners();
      disposeInstancedMesh(markers);
      markers = null;
      disposeMarkerLodMeshes();
      clearVehicles();
      disposeBearingTriangles(markerTicks);
      markerTicks = null;
      disposeFlagAura(flagAura);
      flagAura = null;
      disposeFlagAura(flagBeacon);
      flagBeacon = null;
      disposeFlagAura(flagBeaconPool);
      flagBeaconPool = null;
      preparedMarkers = [];
      markerFlagSources = [];
      markerLngLats = [];
      beaconPickTargets = [];
      disposeExtrudedAreas(areas);
      areas = null;
      disposeWaterGradients(waterGradients);
      waterGradients = null;
      disposeWaterStems(waterStems);
      waterStems = null;
      clearOilSpillMesh();
      disposeWaterGradientMaterial(waterGradientMaterial);
      disposeOilSpillMaterial(oilSpillMaterial);
      oilSmooth.dispose();
      dustSoftFrost.dispose();
      dustSoftField?.dispose();
      dustSoftField = null;
      waterStemMaterial.dispose();
      flagAuraMaterial.dispose();
      flagBeaconMaterial.dispose();
      flagBeaconPoolMaterial.dispose();
      markerMaskMaterial.dispose();
      areaMaskMaterial.dispose();
      discMaskMaterial.dispose();
      material.dispose();
      contactShadows.dispose();
      clusterChips?.dispose();
      clusterChips = null;
      flagAuraBloom.dispose();
      flagOutline.dispose();
      envMap?.dispose();
      envMap = null;
      pmrem?.dispose();
      pmrem = null;
      renderer = null;
    },
  };

  function clearFlagBeaconMesh() {
    disposeFlagAura(flagBeacon);
    flagBeacon = null;
    disposeFlagAura(flagBeaconPool);
    flagBeaconPool = null;
  }

  function clearFlagAuraMesh() {
    disposeFlagAura(flagAura);
    flagAura = null;
    clearFlagBeaconMesh();
    beaconPickTargets = [];
  }

  function rebuildBeaconPickTargets(indices: readonly number[]) {
    beaconPickTargets = [];
    if (!flagAuraSettings.enabled || flagAuraSettings.animation !== "pillar") return;
    const coverage = flagAuraSettings.coverage ?? 1;
    for (const index of indices) {
      const item = preparedMarkers[index];
      const source = markerFlagSources[index];
      const coord = markerLngLats[index];
      if (!item || !source || !coord) continue;
      if (!isLookdevFlagCovered(source.id, coverage)) continue;
      beaconPickTargets.push({
        lng: coord.lng,
        lat: coord.lat,
        x: item.x,
        y: item.y,
        z: item.z,
        sy: item.sy,
        adaptiveSize: item.adaptiveSize,
        scaleCap: item.scaleCap,
      });
    }
  }

  function pickBeacon(
    cssX: number,
    cssY: number,
  ): { lng: number; lat: number } | null {
    if (
      !flagAuraSettings.enabled ||
      flagAuraSettings.animation !== "pillar" ||
      beaconPickTargets.length === 0
    ) {
      return null;
    }
    const canvas = map.getCanvas();
    const cssW = canvas.clientWidth || 1;
    const cssH = canvas.clientHeight || 1;
    const zoomState = makeAdaptiveZoomUniformState(
      map.getZoom(),
      origin.lat,
      adaptiveZoomSettings,
    );
    const objectTop =
      (flagBeaconMaterial.uniforms.uObjectTop as { value: number } | undefined)
        ?.value ?? 1;
    const head = flagAuraSettings.pillarBeaconSize;
    const stem = flagAuraSettings.pillarStemSize ?? 64;
    let best: { lng: number; lat: number } | null = null;
    let bestScore = Infinity;
    for (const target of beaconPickTargets) {
      const factor = markerScaleFactor(
        target.adaptiveSize,
        zoomState.metersPerPixel,
        adaptiveZoomSettings,
        target.scaleCap,
      );
      const anchorY = beaconAnchorY(target.y, target.sy, objectTop, factor);
      _pickClip.set(target.x, anchorY, target.z, 1);
      _pickClip.applyMatrix4(camera.projectionMatrix);
      const screen = projectSceneToCss(
        _pickClip.x,
        _pickClip.y,
        _pickClip.w,
        cssW,
        cssH,
      );
      if (!screen) continue;
      if (!beaconSpriteHit(cssX, cssY, screen.x, screen.y, head, stem)) continue;
      const radius = Math.max(1, head) * 0.5;
      const headY = screen.y - (Math.max(0, stem) + radius);
      const score = (cssX - screen.x) ** 2 + (cssY - headY) ** 2;
      if (score < bestScore) {
        bestScore = score;
        best = { lng: target.lng, lat: target.lat };
      }
    }
    return best;
  }

  function syncFlagAuraMesh(indices: readonly number[]) {
    if (
      !flagAuraSettings.enabled ||
      !markers ||
      preparedMarkers.length === 0 ||
      markerFlagSources.length === 0
    ) {
      clearFlagAuraMesh();
      return;
    }
    applyFlagAuraSettings(flagAuraMaterial, flagAuraSettings);
    const cap = markers.instanceMatrix.count;
    const sourceUuid = flagAuraMeshKey(
      markers.geometry.uuid,
      flagAuraSettings.animation,
    );
    if (
      !flagAura ||
      flagAura.instanceMatrix.count !== cap ||
      flagAura.userData.sourceGeometryUuid !== sourceUuid
    ) {
      clearFlagAuraMesh();
      flagAura = createFlagAuraMesh(
        flagAuraMaterial,
        cap,
        frustumCulled && !adaptiveZoomSettings.enabled,
        markers.geometry,
        flagAuraSettings.animation,
      );
      if (flagAura) scene.add(flagAura);
    }
    if (flagAura) {
      writeFlagAura(
        flagAura,
        preparedMarkers,
        markerFlagSources,
        indices,
        flagAuraSettings,
      );
    }
    rebuildBeaconPickTargets(indices);
    if (flagAuraSettings.animation === "pillar" && flagAura) {
      const auraUniforms = flagAuraMaterial.uniforms as unknown as {
        uObjectTop: { value: number };
        uPillarRadius: { value: number };
      };
      applyFlagBeaconSettings(flagBeaconMaterial, flagAuraSettings);
      applyFlagBeaconPoolSettings(flagBeaconPoolMaterial, flagAuraSettings);
      const beaconTop = markers?.userData.useWorldBevel
        ? 1
        : auraUniforms.uObjectTop.value;
      setFlagBeaconFootprint(
        flagBeaconMaterial,
        beaconTop,
        auraUniforms.uPillarRadius.value,
      );
      setFlagBeaconPoolFootprint(
        flagBeaconPoolMaterial,
        beaconTop,
        auraUniforms.uPillarRadius.value,
      );
      if (
        !flagBeacon ||
        !flagBeaconPool ||
        flagBeacon.instanceMatrix.count !== cap
      ) {
        clearFlagBeaconMesh();
        flagBeacon = createFlagBeaconMesh(
          flagBeaconMaterial,
          cap,
          frustumCulled && !adaptiveZoomSettings.enabled,
        );
        flagBeaconPool = createFlagBeaconPoolMesh(
          flagBeaconPoolMaterial,
          cap,
          frustumCulled && !adaptiveZoomSettings.enabled,
        );
        if (flagBeacon) scene.add(flagBeacon);
        if (flagBeaconPool) scene.add(flagBeaconPool);
      }
      if (flagBeacon) {
        writeFlagAura(
          flagBeacon,
          preparedMarkers,
          markerFlagSources,
          indices,
          flagAuraSettings,
        );
        flagBeacon.computeBoundingSphere();
      }
      if (flagBeaconPool) {
        writeFlagAura(
          flagBeaconPool,
          preparedMarkers,
          markerFlagSources,
          indices,
          flagAuraSettings,
        );
        flagBeaconPool.computeBoundingSphere();
      }
    } else {
      clearFlagBeaconMesh();
      beaconPickTargets = [];
    }
  }

  function disposeMarkerLodMeshes() {
    for (const mesh of markerLodMeshes) disposeInstancedMesh(mesh);
    markerLodMeshes = [];
  }

  function markerMeshes(): THREE.InstancedMesh[] {
    return [...ownMeshes(), ...[...modelMeshes.values()].flat()];
  }

  /** The layer's own model, finest first. */
  function ownMeshes(): THREE.InstancedMesh[] {
    return markers ? [markers, ...markerLodMeshes] : markerLodMeshes;
  }

  function clearVehicles() {
    for (const mesh of [...modelMeshes.values()].flat()) disposeInstancedMesh(mesh);
    modelMeshes.clear();
    ground?.dispose();
    ground = null;
    vehicles = null;
    topSpeed = 0;
    topAltitude = 0;
    driftMs = 0;
    driftedSeconds = 0;
    driftedSinceGrouping = 0;
    window.clearTimeout(driftTimer);
    driftTimer = 0;
  }

  /** Prefer a mesh that actually has instances so empty LOD buckets are skipped. */
  function markerShadowCaster(): THREE.InstancedMesh | THREE.Mesh | null {
    // Raised and mixed vehicles have no one silhouette to bake; they get soft dots instead.
    if (vehicles && (vehicles.groundShadows || topAltitude > 0 || modelMeshes.size > 0)) return null;
    for (const mesh of markerMeshes()) {
      if (mesh.count > 0) return mesh;
    }
    return areas;
  }

  function setMarkerMeshesFrustumCulled(culled: boolean) {
    for (const mesh of markerMeshes()) {
      setInstancedFrustumCulled(mesh, culled);
    }
  }

  function clearMarkerMeshes() {
    disposeInstancedMesh(markers);
    markers = null;
    disposeMarkerLodMeshes();
    clearVehicles();
    disposeBearingTriangles(markerTicks);
    markerTicks = null;
    clearFlagAuraMesh();
    preparedMarkers = [];
    markerFlagSources = [];
    markerLngLats = [];
    beaconPickTargets = [];
    clusters = null;
    clustersStale = false;
    shownChips = [];
    clusterChips?.clear();
    lastLodKey = "";
    lodStats = { full3d: 0, lod2d: 0 };
  }

  function markerObjectTop(): number {
    const geometry = markers?.geometry;
    if (!geometry) return 1;
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    return Math.max(geometry.boundingBox?.max.y ?? 1, 0.05);
  }

  /** (Re)group the markers for the current size settings. */
  function buildClusters(
    source: Pick<
      NonNullable<typeof clusters>,
      | "leaves"
      | "leafSources"
      | "leafLngLats"
      | "radiusPixels"
      | "colorMode"
      | "colorRamp"
    >,
  ) {
    const { leaves } = source;
    const meanSize =
      leaves.reduce((sum, leaf) => sum + leaf.adaptiveSize, 0) /
      Math.max(1, leaves.length);
    const grouping = vehicles?.grouping;
    const radiusAt = (zoom: number) => {
      if (grouping && zoom >= grouping.maxZoom) return 0;
      const metersPerPixel = metersPerPixelAtLatitude(zoom, origin.lat);
      const pixels = renderedMarkerPixels(
        meanSize,
        metersPerPixel,
        adaptiveZoomSettings,
      );
      return clusterRadiusPixels(pixels, source.radiusPixels) * metersPerPixel;
    };
    const tree = buildMarkerClusters(leaves, grouping === null ? null : radiusAt);
    const nodes = prepareClusterInstances(
      leaves,
      tree,
      source.colorMode,
      source.colorRamp,
      grouping?.value,
    );
    const motion = new ClusterMotion(
      tree,
      nodes,
      nodes.map((node) => node.yaw),
      clusterLevelForZoom(map.getZoom()),
    );
    preparedMarkers = nodes;
    clusters = { ...source, tree, motion };
    clustersStale = false;
    driftedSinceGrouping = 0;
    markerLngLats = nodes.map((node, i) =>
      i < leaves.length ? source.leafLngLats[i]! : localMetersToLngLat(origin, node.x, node.z),
    );
    assignClusterFlags();
    if (!clusterChips) {
      clusterChips = new ClusterChips(chipLook(map.getContainer()), () => {
        lastLodKey = "";
        map.triggerRepaint();
      });
      lastAdaptiveKey = "";
    }
  }

  /** A group carries the flag of its most serious member. */
  function assignClusterFlags() {
    if (!clusters) return;
    const { tree, leafSources } = clusters;
    const range =
      flagAuraSettings.assignMode === "value" ? flagValueRange(leafSources) : null;
    const severity = leafSources.map((source) =>
      flagSeverity(source, flagAuraSettings, range),
    );
    const sources = leafSources.slice();
    for (let node = tree.leafCount; node < tree.x.length; node++) {
      let worst = tree.children.get(node)![0]!;
      for (const member of tree.children.get(node)!) {
        if (severity[member]! > severity[worst]!) worst = member;
      }
      sources.push(sources[worst]!);
      severity.push(severity[worst]!);
    }
    markerFlagSources = sources;
  }

  /** Seconds between two redraws of moving vehicles, or null when nothing moves. */
  function driftInterval(): number | null {
    if (!clusters || !vehicles?.velocity || topSpeed <= 0 || reducedMotion?.matches) return null;
    const metersPerPixel = metersPerPixelAtLatitude(map.getZoom(), origin.lat);
    return Math.min(1, (DRIFT_STEP_PIXELS * metersPerPixel) / topSpeed);
  }

  function scheduleDrift() {
    const interval = driftInterval();
    if (interval === null || driftTimer) return;
    driftTimer = window.setTimeout(() => {
      driftTimer = 0;
      map.triggerRepaint();
    }, interval * 1000);
  }

  /** Flies moving vehicles on along their heading. Returns true when they moved. */
  function driftVehicles(now: number): boolean {
    const interval = driftInterval();
    if (interval === null || !clusters || !vehicles?.velocity) return false;
    if (!driftMs) {
      driftMs = now;
      return false;
    }
    const seconds = Math.min(1, (now - driftMs) / 1000);
    if (seconds < interval * 0.9) return false;
    driftMs = now;
    const { velocity, items } = vehicles;
    const { leaves, motion } = clusters;
    driftedSeconds += seconds;
    if (driftedSeconds > DRIFT_SECONDS) {
      const back = driftedSeconds - seconds;
      driftedSeconds = 0;
      motion.drift((leaf) => {
        const [east, south] = velocity[leaf]!;
        return [-east * back, -south * back, items[leaf]!.altitude - (leaves[leaf]!.altitude ?? 0)];
      });
      for (let i = 0; i < leaves.length; i++) leaves[i]!.altitude = items[i]!.altitude;
      driftedSinceGrouping = Infinity;
    } else {
      motion.drift((leaf) => {
        const [east, south, up] = velocity[leaf]!;
        const item = leaves[leaf]!;
        const climb = Math.max(up * seconds, -(item.altitude ?? 0));
        item.altitude = (item.altitude ?? 0) + climb;
        return [east * seconds, south * seconds, climb];
      });
      driftedSinceGrouping += seconds;
    }
    const metersPerPixel = metersPerPixelAtLatitude(map.getZoom(), origin.lat);
    if (
      vehicles.grouping &&
      !motion.running &&
      driftedSinceGrouping > REGROUP_SECONDS &&
      driftedSinceGrouping * topSpeed > REGROUP_PIXELS * metersPerPixel
    ) {
      clustersStale = true;
    }
    return true;
  }

  /** Share of their true altitude vehicles are drawn at. */
  function altitudeScale(metersPerPixel: number): number {
    return vehicles?.squash ? Math.min(1, (SQUASHED_PIXELS * metersPerPixel) / CRUISING_METERS) : 1;
  }

  /** The discs, shadows, rings and lines that go with the drawn markers. */
  function writeGround(drawn: readonly number[]) {
    if (!ground || !vehicles || !clusters) return;
    const { tree, motion } = clusters;
    const marks: GroundMark[] = [];
    for (const node of drawn) {
      if (vehicles.groundShadows) marks.push({ node, kind: "shadow", alpha: 1 });
      if (vehicles.disc) marks.push({ node, kind: "disc", alpha: 1 });
      if (vehicles.grouping?.ring && tree.count[node]! > 1) {
        marks.push({ node, kind: "ring", alpha: motion.chipAlpha(node) });
      }
    }
    ground.write(marks, vehicles.line ? drawn.filter((node) => preparedMarkers[node]!.y > 0) : [], preparedMarkers);
  }

  function applyClusterPartition(force: boolean) {
    if (!clusters) return;
    const drifted = driftVehicles(performance.now());
    if (clustersStale) {
      // Moving vehicles regroup from where they are now.
      clusters.leaves.forEach((leaf, i) => {
        leaf.x = clusters!.tree.x[i]!;
        leaf.z = clusters!.tree.z[i]!;
      });
      buildClusters(clusters);
      syncAdaptiveZoom(true);
      force = true;
    }
    const { tree, motion } = clusters;
    const now = performance.now();
    const zoomState = makeAdaptiveZoomUniformState(
      map.getZoom(),
      origin.lat,
      adaptiveZoomSettings,
    );
    const mpp = zoomState.metersPerPixel;
    // Ground rectangle on screen, padded so nothing pops in at the edges.
    const sample = preparedMarkers[0]!;
    const squash = altitudeScale(mpp);
    const pad =
      (120 + renderedMarkerPixels(sample.adaptiveSize, mpp, adaptiveZoomSettings)) * mpp +
      topAltitude * squash * 1.5;
    const bounds = map.getBounds();
    let minX = -Infinity;
    let maxX = Infinity;
    let minZ = -Infinity;
    let maxZ = Infinity;
    if (bounds) {
      const sw = lngLatToLocalMeters(origin, bounds.getWest(), bounds.getSouth(), 0, _lodCenter);
      minX = sw.x - pad;
      maxZ = sw.z + pad;
      const ne = lngLatToLocalMeters(origin, bounds.getEast(), bounds.getNorth(), 0, _lodCenter);
      maxX = ne.x + pad;
      minZ = ne.z - pad;
    }
    const inView = (x: number, z: number) =>
      x >= minX && x <= maxX && z >= minZ && z <= maxZ;

    motion.setTarget(
      clusterLevelForZoom(map.getZoom(), motion.targetLevel),
      now,
      inView,
      !reducedMotion?.matches,
    );
    const moved = motion.step(now);
    const cell = mpp * 48;
    const key = [
      motion.level,
      Math.round(minX / cell),
      Math.round(maxX / cell),
      Math.round(minZ / cell),
      Math.round(maxZ / cell),
      Math.round(Math.log2(mpp) * 8),
      Math.round(map.getBearing() / 10),
      squash,
    ].join(":");
    if (!force && !moved && !drifted && key === lastLodKey) return;
    lastLodKey = key;
    if (vehicles) for (const item of preparedMarkers) item.y = (item.altitude ?? 0) * squash;

    let full3d = tree.levels[motion.level]!.filter((id) =>
      inView(preparedMarkers[id]!.x, preparedMarkers[id]!.z),
    );
    let lod2d: number[] = [];
    const limit = Math.max(1, markerLodSettings.maxFull3d);
    if (full3d.length > limit) {
      const centerX = (minX + maxX) / 2;
      const centerZ = (minZ + maxZ) / 2;
      const distance = (id: number) =>
        (preparedMarkers[id]!.x - centerX) ** 2 +
        (preparedMarkers[id]!.z - centerZ) ** 2;
      full3d.sort((a, b) => distance(a) - distance(b));
      lod2d = full3d.slice(limit);
      full3d = full3d.slice(0, limit);
    }
    // Far to near along the view, so nearer chips cover farther ones.
    const bearing = (map.getBearing() * Math.PI) / 180;
    const depth = (id: number) =>
      preparedMarkers[id]!.x * Math.sin(bearing) -
      preparedMarkers[id]!.z * Math.cos(bearing);
    const counted = vehicles?.grouping?.count !== false;
    shownChips = full3d
      .filter((id) => counted && tree.count[id]! > 1)
      .sort((a, b) => depth(b) - depth(a))
      .map((node) => ({
        node,
        label: clusterLabel(tree.count[node]!),
        alpha: motion.chipAlpha(node),
      }));
    clusterChips?.write(shownChips, preparedMarkers);
    writeMarkerPartition({ full3d, lod2d }, zoomState);
    writeGround(full3d);
    lodStats.groups = shownChips.length;
    contactShadows.markDirty();
  }

  function pickCluster(
    cssX: number,
    cssY: number,
  ): { lng: number; lat: number; zoom: number } | null {
    if (!clusters || !clusterChips) return null;
    const canvas = map.getCanvas();
    const metersPerPixel = metersPerPixelAtLatitude(map.getZoom(), origin.lat);
    const objectTop = markerObjectTop();
    // Nearest chips are last and drawn on top.
    for (let i = shownChips.length - 1; i >= 0; i--) {
      const chip = shownChips[i]!;
      const item = preparedMarkers[chip.node]!;
      const factor = markerScaleFactor(
        item.adaptiveSize,
        metersPerPixel,
        adaptiveZoomSettings,
        item.scaleCap,
      );
      _pickClip.set(item.x, item.y + item.sy * objectTop * factor, item.z, 1);
      _pickClip.applyMatrix4(camera.projectionMatrix);
      const screen = projectSceneToCss(
        _pickClip.x,
        _pickClip.y,
        _pickClip.w,
        canvas.clientWidth || 1,
        canvas.clientHeight || 1,
      );
      if (!screen || !clusterChips.hit(chip.label, cssX, cssY, screen.x, screen.y)) {
        continue;
      }
      const coord = vehicles?.velocity
        ? localMetersToLngLat(origin, item.x, item.z)
        : markerLngLats[chip.node]!;
      return {
        ...coord,
        zoom: Math.max(
          map.getZoom(),
          clusterExpansionZoom(clusters.tree, chip.node) ?? CLUSTER_MAX_ZOOM,
        ),
      };
    }
    return null;
  }

  function applyMarkerLodPartition(force = false) {
    if (!markers || preparedMarkers.length === 0) return;
    if (clusters) {
      applyClusterPartition(force);
      return;
    }
    const center = map.getCenter();
    lngLatToLocalMeters(origin, center.lng, center.lat, 0, _lodCenter);
    const zoomState = makeAdaptiveZoomUniformState(
      map.getZoom(),
      origin.lat,
      adaptiveZoomSettings,
    );
    const canvas = map.getCanvas();
    const canvasW = canvas.clientWidth || canvas.width || 1;
    const canvasH = canvas.clientHeight || canvas.height || 1;
    const radiusMeters = lodRadiusMetersFromViewport(
      markerLodSettings.viewportCoverage,
      canvasW,
      canvasH,
      zoomState.metersPerPixel,
    );
    const key = markerLodKey(
      _lodCenter.x,
      _lodCenter.z,
      zoomState.metersPerPixel,
      markerLodSettings,
      Math.min(canvasW, canvasH),
      radiusMeters,
    );
    if (!force && key === lastLodKey) return;
    lastLodKey = key;
    const part = partitionMarkerLod(
      preparedMarkers,
      _lodCenter.x,
      _lodCenter.z,
      markerLodSettings,
      radiusMeters,
    );
    writeMarkerPartition(part, zoomState);
  }

  /** Fill the instance buffers: 3D models by detail level, the rest as ticks. */
  function writeMarkerPartition(
    part: MarkerLodPartition,
    zoomState: ReturnType<typeof makeAdaptiveZoomUniformState>,
  ) {
    const writeModel = (meshes: THREE.InstancedMesh[], shown: number[]) => {
      const levels =
        meshes.length <= 1
          ? [shown]
          : splitIndicesByGeometryLod(
              shown,
              (index) => {
                const item = preparedMarkers[index];
                if (!item) return meshes.length - 1;
                return geometryLodLevel(
                  (renderedMarkerPixels(
                    item.adaptiveSize,
                    zoomState.metersPerPixel,
                    adaptiveZoomSettings,
                    item.scaleCap,
                  ) *
                    item.sx) /
                    item.adaptiveSize,
                );
              },
              meshes.length,
            );
      for (let level = 0; level < meshes.length; level++) {
        const mesh = meshes[level]!;
        const indices = levels[level] ?? [];
        writePreparedMarkers(mesh, preparedMarkers, indices);
        writePillarBottomLight(
          mesh,
          markerFlagSources,
          indices,
          flagAuraSettings,
        );
      }
      return levels;
    };
    const modelOf = (index: number) => preparedMarkers[index]!.model;
    const isOwn = (index: number) => {
      const model = modelOf(index);
      return !model || !modelMeshes.has(model);
    };
    const levels = writeModel(ownMeshes(), modelMeshes.size ? part.full3d.filter(isOwn) : part.full3d);
    for (const [model, meshes] of modelMeshes) {
      writeModel(meshes, part.full3d.filter((index) => modelOf(index) === model));
    }
    syncFlagAuraMesh(part.full3d);
    if (markerTicks) {
      writeBearingTriangles(
        markerTicks,
        preparedMarkers,
        part.lod2d,
        zoomState,
      );
    }
    lodStats = {
      full3d: part.full3d.length,
      lod2d: part.lod2d.length,
      ...(levels.length > 1
        ? { geometry: levels.map((indices) => indices.length) }
        : {}),
    };
    instanceCount = lodStats.full3d + lodStats.lod2d;
  }

  function setMarkers(params: MarkerBuildParams) {
    const generation = ++markersGeneration;
    disposeExtrudedAreas(areas);
    areas = null;
    clearWaterGradients();
    clearOilSpillMesh();

    if (!params.points.length) {
      clearMarkerMeshes();
      instanceCount = 0;
      contactShadows.markDirty();
      map.triggerRepaint();
      return;
    }

    const c = centroidOfPoints(params.points) ?? { lng: 0, lat: 0 };
    origin = createSceneOrigin(c.lng, c.lat, 0);
    modelMatrix = buildModelTransformMatrix(origin);
    material.vertexColors = false;
    setWorldBevelEnabled(
      material,
      params.bevelEnabled &&
        params.bevelSize > 1e-4 &&
        primitiveUsesWorldBevel(params.primitive),
    );
    setAdaptiveScaleMode(material, "point");
    setMarkerAmbientOcclusion(material, false);

    const mixed = [...new Set(params.vehicles?.items.map((item) => item.model))].filter(
      (model): model is PrimitiveType => model !== undefined && model !== params.primitive,
    );

    const commitMarkers = (geometries?: THREE.BufferGeometry[], mixedGeometries: THREE.BufferGeometry[][] = []) => {
      if (generation !== markersGeneration) {
        for (const geometry of [...(geometries ?? []), ...mixedGeometries.flat()]) geometry.dispose();
        return;
      }

      // In-house models carry baked ambient occlusion per vertex.
      setMarkerAmbientOcclusion(
        material,
        Boolean(geometries?.length) &&
          geometries!.every((geometry) => geometry.getAttribute("markerAo")),
      );
      markersAreModels = Boolean(geometries?.length);

      markerLodSettings = { ...params.lod };
      flagAuraSettings = { ...(params.flagAura ?? DEFAULT_FLAG_AURA) };
      const markerOptions = {
        points: params.points,
        items: params.vehicles?.items,
        origin,
        primitive: params.primitive,
        quality: params.quality,
        icosphereSubdivisions: params.icosphereSubdivisions,
        bevelEnabled: params.bevelEnabled,
        bevelSize: params.bevelSize,
        bevelSegments: params.bevelSegments,
        material,
        baseScale: params.baseScale,
        heightScale: params.heightScale,
        collisionSearchMeters: params.collisionSearchMeters,
        colorMode: params.colorMode,
        colorProperty: params.colorProperty,
        colorRamp: params.colorRamp,
        categoryColors: params.categoryColors,
        opacityRandomMin: params.opacityRandomMin,
        opacityRandomMax: params.opacityRandomMax,
        frustumCulled: frustumCulled && !adaptiveZoomSettings.enabled,
      };
      const grouped = params.clusterRadiusPixels !== undefined;
      const prepared = prepareMarkerInstances({
        ...markerOptions,
        geometry: geometries?.[0],
        skipCollisionCaps: params.vehicles ? !params.vehicles.avoidOverlaps : grouped,
      });
      const cap = markerLodSettings.enabled || grouped
        ? Math.min(markerLodSettings.maxFull3d, prepared.length)
        : prepared.length;
      const geometryList = geometries?.length ? geometries : [undefined];
      const nextMeshes: THREE.InstancedMesh[] = [];
      for (const geometry of geometryList) {
        const mesh = createInstancedMarkerMesh(
          { ...markerOptions, geometry },
          cap,
        );
        if (mesh) nextMeshes.push(mesh);
      }
      const nextMixed = mixedGeometries.map((lods, i) => {
        const drawn = params.vehicles!.items.filter((item) => item.model === mixed[i]).length;
        return lods
          .map((geometry) =>
            createInstancedMarkerMesh({ ...markerOptions, primitive: mixed[i]!, geometry }, Math.min(cap, drawn)),
          )
          .filter((mesh) => mesh !== null);
      });
      const next = nextMeshes[0] ?? null;
      const ticks = markerLodSettings.enabled || grouped
        ? createBearingTriangleMesh(
            createBearingTriangleMaterial(`#${material.color.getHexString()}`),
            prepared.length,
            params.colorMode !== "none",
          )
        : null;

      if (generation !== markersGeneration) {
        for (const mesh of [...nextMeshes, ...nextMixed.flat()]) disposeInstancedMesh(mesh);
        disposeBearingTriangles(ticks);
        return;
      }

      clearMarkerMeshes();
      preparedMarkers = prepared;
      markerFlagSources = flagAuraSourcesFromPoints(params.points);
      markerLngLats = params.points.map((point) => ({
        lng: point.lng,
        lat: point.lat,
      }));
      markers = next;
      markerLodMeshes = nextMeshes.slice(1);
      markerTicks = ticks;
      instanceCount = prepared.length;
      if (params.vehicles) {
        vehicles = params.vehicles;
        nextMixed.forEach((meshes, i) => modelMeshes.set(mixed[i]!, meshes));
        topAltitude = vehicles.items.reduce((top, item) => Math.max(top, item.altitude), 0);
        topSpeed = vehicles.velocity?.reduce((top, [east, south]) => Math.max(top, Math.hypot(east, south)), 0) ?? 0;
        // Each vehicle may carry both a shadow and a group ring.
        ground = new MarkerGround(cap * 2, vehicles.disc, vehicles.line);
        scene.add(ground.group);
      }
      if (params.clusterRadiusPixels !== undefined) {
        buildClusters({
          leaves: prepared,
          leafSources: markerFlagSources,
          leafLngLats: markerLngLats,
          radiusPixels: params.clusterRadiusPixels,
          colorMode: params.colorMode,
          colorRamp: params.colorRamp,
        });
      }
      for (const mesh of [...nextMeshes, ...nextMixed.flat()]) scene.add(mesh);
      if (markerTicks) scene.add(markerTicks);
      lastAdaptiveKey = "";
      lastLodKey = "";
      syncAdaptiveZoom(true);
      applyMarkerLodPartition(true);
      contactShadows.markDirty();
      map.triggerRepaint();
    };

    if (isGlbMarkerModel(params.primitive)) {
      void Promise.all([params.primitive, ...mixed].map(loadMarkerModelLods))
        .then(([geometries, ...mixedGeometries]) => commitMarkers(geometries, mixedGeometries))
        .catch((error) => {
          console.error(
            `[map-3d] Failed to load marker model "${params.primitive}"`,
            error,
          );
        });
      return;
    }

    commitMarkers();
  }

  function setAreas(params: AreaBuildParams) {
    markersGeneration += 1;
    clearMarkerMeshes();
    disposeExtrudedAreas(areas);
    areas = null;
    clearWaterGradients();
    clearOilSpillMesh();
    instanceCount = 0;

    if (!params.areas.length) {
      contactShadows.markDirty();
      map.triggerRepaint();
      return;
    }

    const center = centroidOfAreas(params.areas) ?? { lng: 0, lat: 0 };
    origin = createSceneOrigin(center.lng, center.lat, 0);
    modelMatrix = buildModelTransformMatrix(origin);
    setWorldBevelEnabled(material, false);
    setAdaptiveScaleMode(material, "area");
    areas = buildExtrudedAreas({
      areas: params.areas,
      origin,
      material,
      baseHeight: params.baseHeight,
      extrusionScale: params.extrusionScale,
      bevelEnabled: params.bevelEnabled,
      bevelSize: params.bevelSize,
      bevelSegments: params.bevelSegments,
      colorMode: params.colorMode,
      colorProperty: params.colorProperty,
      colorRamp: params.colorRamp,
      categoryColors: params.categoryColors,
      opacityRandomMin: params.opacityRandomMin,
      opacityRandomMax: params.opacityRandomMax,
      frustumCulled: frustumCulled && !adaptiveZoomSettings.enabled,
    });
    if (areas) {
      scene.add(areas);
      refreshFlagAttributes();
      instanceCount = params.areas.length;
    }
    lastAdaptiveKey = "";
    syncAdaptiveZoom(true);
    contactShadows.markDirty();
    map.triggerRepaint();
  }

  function setWaterGradients(params: WaterGradientBuildParams) {
    markersGeneration += 1;
    clearMarkerMeshes();
    disposeExtrudedAreas(areas);
    areas = null;
    disposeWaterGradients(waterGradients);
    waterGradients = null;
    disposeWaterStems(waterStems);
    waterStems = null;
    clearOilSpillMesh();
    instanceCount = 0;
    contactShadows.markDirty();

    if (!params.points.length) {
      fallbackWaterRings = [];
      maskPoints = [];
      waterMaskStatus = "idle";
      detachMaskListeners();
      applyWaterMaskToMaterial(
        waterGradientMaterial,
        createEmptyWaterMaskTexture(),
      );
      map.triggerRepaint();
      return;
    }

    const c = centroidOfPoints(params.points) ?? { lng: 0, lat: 0 };
    origin = createSceneOrigin(c.lng, c.lat, 0);
    modelMatrix = buildModelTransformMatrix(origin);
    maskPoints = params.points;
    maskRadiusMeters = params.settings.radiusMeters;
    fallbackWaterRings = params.fallbackWater
      ? extractWaterRings(params.fallbackWater)
      : [];

    applyWaterGradientSettings(waterGradientMaterial, params.settings);
    waterGradients = buildWaterGradients({
      points: params.points,
      origin,
      material: waterGradientMaterial,
      settings: params.settings,
      colorMode: params.colorMode,
      colorProperty: params.colorProperty,
      colorRamp: params.colorRamp,
      frustumCulled,
    });
    waterStems = buildWaterStems({
      points: params.points,
      origin,
      material: waterGradientMaterial,
      stemMaterial: waterStemMaterial,
      settings: params.settings,
      colorMode: params.colorMode,
      colorProperty: params.colorProperty,
      colorRamp: params.colorRamp,
      frustumCulled: false,
    });
    if (waterGradients) {
      scene.add(waterGradients);
      refreshFlagAttributes();
      instanceCount = waterGradients.count;
    }
    if (waterStems) {
      scene.add(waterStems);
    }
    lastAdaptiveKey = "";
    syncAdaptiveZoom(true);
    attachMaskListeners();
    rebuildWaterMask();
    map.triggerRepaint();
  }

  function applyWaterGradient(settings: WaterGradientSettings) {
    applyWaterGradientSettings(waterGradientMaterial, settings);
    applyWaterStemSettings(waterStemMaterial, settings);
    const radiusChanged = settings.radiusMeters !== maskRadiusMeters;
    maskRadiusMeters = settings.radiusMeters;
    if (waterGradients && radiusChanged) {
      rebuildWaterMask();
    }
    if (waterStems) {
      applyWaterStemZoom(
        waterStemMaterial,
        map.getZoom(),
        metersPerPixelAtLatitude(map.getZoom(), origin.lat),
      );
    }
    map.triggerRepaint();
  }

  function applyMarkerLod(settings: MarkerLodSettings) {
    markerLodSettings = { ...settings };
    lastLodKey = "";
    applyMarkerLodPartition(true);
    map.triggerRepaint();
  }

  function outlineIsActive(): boolean {
    return flagAuraSettings.enabled && flagAuraSettings.animation === "outline";
  }

  function areaFlagSpans(): AreaFlagSpan[] {
    const spans = areas?.userData.areaFlagSpans;
    return Array.isArray(spans) ? (spans as AreaFlagSpan[]) : [];
  }

  function refreshFlagAttributes(): void {
    if (areas) writeAreaFlagAttributes(areas.geometry, areaFlagSpans(), flagAuraSettings);
    if (waterGradients) {
      writeDiscFlagAttributes(waterGradients, maskPoints, flagAuraSettings);
    }
  }

  function collectOutlineDraws(): OutlineMaskDraw[] {
    const draws: OutlineMaskDraw[] = [];
    if (markers && flagAura && flagAura.count > 0) {
      draws.push({ mesh: flagAura, material: markerMaskMaterial });
    }
    if (areas && areaFlagSpans().length > 0) {
      draws.push({ mesh: areas, material: areaMaskMaterial });
    }
    if (waterGradients && waterGradients.count > 0) {
      draws.push({ mesh: waterGradients, material: discMaskMaterial });
    }
    return draws;
  }

  function syncPillarBottomLight() {
    let bottom = -0.5;
    let top = 0.5;
    const box = markers?.geometry.boundingBox;
    if (markers) {
      if (!box) markers.geometry.computeBoundingBox();
      const next = markers.geometry.boundingBox;
      if (next) {
        bottom = next.min.y;
        top = next.max.y;
      }
    }
    const enabled =
      flagAuraSettings.enabled &&
      flagAuraSettings.animation === "pillar" &&
      flagAuraSettings.pillarBase !== false &&
      Boolean(markers);
    setPillarBottomLight(material, {
      enabled,
      intensity: flagAuraSettings.pillarLight ?? 1.15,
      reach: flagAuraSettings.pillarHeight,
      bottom,
      top,
    });
  }

  function applyFlagAura(settings: FlagAuraSettings) {
    flagAuraSettings = { ...settings };
    applyFlagAuraSettings(flagAuraMaterial, settings);
    syncPillarBottomLight();
    refreshFlagAttributes();
    assignClusterFlags();
    lastLodKey = "";
    applyMarkerLodPartition(true);
    map.triggerRepaint();
  }

  function applyMaterial(settings: MaterialSettings) {
    applyMaterialSettings(material, settings);
    if (markerTicks) {
      const tickMaterial = markerTicks.material as THREE.MeshBasicMaterial;
      tickMaterial.color.set(settings.color);
      tickMaterial.opacity = settings.opacity;
      tickMaterial.transparent = settings.transparent || settings.opacity < 1;
    }
    // Material opacity participates in the silhouette bake.
    contactShadows.setCasterObjectOpacity(settings.opacity);
    contactShadows.markDirty();
    map.triggerRepaint();
  }

  function applyLighting(settings: LightingSettings) {
    lightingState = settings;
    applyLightingSettings(lights as SceneLights, settings);
    ensureEnvironment(settings.environmentEnabled, settings.environmentIntensity);
    syncContactFromLighting(settings);
    map.triggerRepaint();
  }

  function applyRenderer(settings: RendererSettings) {
    if (!renderer) return;
    renderer.toneMapping = TONE_MAP[settings.toneMapping];
    renderer.toneMappingExposure = settings.exposure;
    renderer.transmissionResolutionScale = THREE.MathUtils.clamp(
      settings.transmissionResolutionScale,
      0.1,
      1,
    );
    // Shadow maps on a shared Mapbox GL context corrupt the framebuffer —
    // contact shadows are the supported path. Keep this off.
    renderer.shadowMap.enabled = false;
    renderer.shadowMap.type = SHADOW_MAP[settings.shadowMapType];
    renderer.outputColorSpace = COLOR_SPACE[settings.outputColorSpace];
    lights.directional.castShadow = false;
    frustumCulled = settings.frustumCulled;
    setMarkerMeshesFrustumCulled(
      frustumCulled && !adaptiveZoomSettings.enabled,
    );
    setInstancedFrustumCulled(
      flagAura,
      frustumCulled && !adaptiveZoomSettings.enabled,
    );
    setInstancedFrustumCulled(
      flagBeacon,
      frustumCulled && !adaptiveZoomSettings.enabled,
    );
    setInstancedFrustumCulled(
      flagBeaconPool,
      frustumCulled && !adaptiveZoomSettings.enabled,
    );
    setInstancedFrustumCulled(markerTicks, false);
    if (areas) {
      areas.frustumCulled = frustumCulled && !adaptiveZoomSettings.enabled;
    }
    if (waterGradients) {
      waterGradients.frustumCulled = frustumCulled;
    }
    map.triggerRepaint();
  }

  function applyZoomScaling(settings: AdaptiveZoomSettings) {
    // Which markers overlap depends on how large they are drawn.
    if (
      clusters &&
      JSON.stringify(settings) !== JSON.stringify(adaptiveZoomSettings)
    ) {
      clustersStale = true;
    }
    adaptiveZoomSettings = { ...settings };
    lastAdaptiveKey = "";
    lastLodKey = "";
    setMarkerMeshesFrustumCulled(
      frustumCulled && !adaptiveZoomSettings.enabled,
    );
    setInstancedFrustumCulled(
      flagAura,
      frustumCulled && !adaptiveZoomSettings.enabled,
    );
    setInstancedFrustumCulled(
      flagBeacon,
      frustumCulled && !adaptiveZoomSettings.enabled,
    );
    setInstancedFrustumCulled(
      flagBeaconPool,
      frustumCulled && !adaptiveZoomSettings.enabled,
    );
    if (areas) {
      areas.frustumCulled = frustumCulled && !adaptiveZoomSettings.enabled;
    }
    syncAdaptiveZoom(true);
    map.triggerRepaint();
  }

  function setOilSpill(params: OilSpillBuildParams) {
    markersGeneration += 1;
    clearMarkerMeshes();
    disposeExtrudedAreas(areas);
    areas = null;
    clearWaterGradients();
    clearOilSpillMesh();
    instanceCount = 0;
    contactShadows.markDirty();

    const tracks = params.tracks;
    if (tracks.particleCount < 1) {
      map.triggerRepaint();
      return;
    }

    const extent = oilSpillExtentPoints(tracks);
    const center = centroidOfPoints(extent) ?? { lng: 53.3, lat: 25.3 };
    origin = createSceneOrigin(center.lng, center.lat, 0);
    modelMatrix = buildModelTransformMatrix(origin);
    applyOilSpillSettings(oilSpillMaterial, params.settings);
    oilPlaying = params.settings.playing;
    oilHoursPerSecond = params.settings.hoursPerSecond;
    oilKernelMeters = params.settings.radiusMeters;
    oilFrameCount = tracks.frameCount;
    oilSimFrame = 0;
    oilLastMs = 0;

    oilBlob = createOilBlob(
      tracks,
      origin,
      oilSpillMaterial,
      params.settings.radiusMeters,
    );
    if (oilBlob) {
      oilScene.add(oilBlob.mesh);
      pathScene.add(
        oilBlob.pathRibbon,
        oilBlob.pathNodes,
        oilBlob.stem,
        oilBlob.particles,
      );
      applyOilBlobPresentation(oilBlob, params.settings);
      instanceCount = 1;
    }
    maskPoints = extent;
    maskRadiusMeters = params.settings.radiusMeters;
    fallbackWaterRings = params.fallbackWater
      ? extractWaterRings(params.fallbackWater)
      : [];
    attachMaskListeners();
    rebuildWaterMask();
    map.triggerRepaint();
  }

  function seekOilSpill(frame: number) {
    if (!oilBlob) return;
    const maxFrame = Math.max(0, oilFrameCount - 1);
    oilSimFrame = Math.min(maxFrame, Math.max(0, frame));
    oilLastMs = performance.now();
    updateOilBlob(oilBlob, oilSpillMaterial, oilSimFrame, oilKernelMeters, 0);
    map.triggerRepaint();
  }

  function applyOilSpill(settings: OilSpillSettings) {
    applyOilSpillSettings(oilSpillMaterial, settings);
    if (oilBlob && settings.showParticles && !oilBlob.particles.visible) {
      oilBlob.lastFrame = Number.NaN;
    }
    if (oilBlob) applyOilBlobPresentation(oilBlob, settings);
    oilPlaying = settings.playing;
    oilHoursPerSecond = settings.hoursPerSecond;
    oilKernelMeters = settings.radiusMeters;
    const radiusChanged = settings.radiusMeters !== maskRadiusMeters;
    maskRadiusMeters = settings.radiusMeters;
    if (oilBlob && radiusChanged) {
      oilBlob.lastKernel = Number.NaN;
      rebuildWaterMask();
    }
    map.triggerRepaint();
  }

  function syncDustPresentation(settings: DustStormSettings) {
    dustSettings = settings;
    dustPlaying = settings.playing;
    dustHoursPerSecond = settings.hoursPerSecond;
    if (Math.abs(settings.frame - dustSeekFrame) > 1e-4) {
      dustFrame = settings.frame;
      dustSeekFrame = settings.frame;
      dustLastMs = 0;
    }
    if (
      dustField &&
      dustPointMaterial &&
      (settings.particlesPerCell !== dustParticlesPerCell ||
        settings.placement !== dustPlacement)
    ) {
      dustParticlesPerCell = settings.particlesPerCell;
      dustPlacement = settings.placement;
      const geometry = buildDustPointGeometry(
        dustField,
        origin,
        dustParticlesPerCell,
        dustPlacement,
      );
      if (dustPoints) {
        scene.remove(dustPoints);
        dustPoints.geometry.dispose();
      }
      dustPoints = new THREE.Points(geometry, dustPointMaterial);
      dustPoints.frustumCulled = false;
      dustPoints.renderOrder = 2;
      scene.add(dustPoints);
      instanceCount = dustDrawCount(
        dustField.rows * dustField.cols,
        dustSettings,
      );
    }
    syncDustCells(settings);
    applyDustVisibility(settings);
    if (dustField && dustUniforms) {
      const canvas = map.getCanvas();
      syncDustUniforms(
        dustUniforms,
        dustField,
        dustSettings,
        dustFrame,
        performance.now() * 0.001,
        canvas.width,
        canvas.height,
        metersPerPixelAtLatitude(map.getZoom(), map.getCenter().lat),
        canvas.width / Math.max(1, canvas.clientWidth),
      );
    }
  }

  function setDustStorm(params: DustStormBuildParams) {
    markersGeneration += 1;
    clearMarkerMeshes();
    disposeExtrudedAreas(areas);
    areas = null;
    clearWaterGradients();
    clearOilSpillMesh();
    instanceCount = 0;
    contactShadows.markDirty();

    const field = params.field;
    if (field.frameCount < 1 || field.rows < 1 || field.cols < 1) {
      map.triggerRepaint();
      return;
    }

    origin = dustSceneOrigin(field, (lng, lat) => createSceneOrigin(lng, lat, 0));
    modelMatrix = buildModelTransformMatrix(origin);
    const textures = createDustTextures(field);
    dustFieldTex = textures.fieldTex;
    dustWindTex = textures.windTex;
    dustUniforms = createDustUniforms(field, dustFieldTex, dustWindTex, origin);
    dustPointMaterial = createDustPointMaterial(dustUniforms);
    dustCellMaterial = createDustCellMaterial(dustUniforms);
    dustSoftMaterial = createDustSoftMaterial(dustUniforms);
    dustTerrainMaterial = createDustTerrainMaterial(dustUniforms);
    dustSoftField = new DustSoftField(dustUniforms, field.cols, field.rows);
    dustField = field;
    dustFrameCount = field.frameCount;
    dustParticlesPerCell = params.settings.particlesPerCell;
    dustPlacement = params.settings.placement;
    dustFrame = params.settings.frame;
    dustSeekFrame = params.settings.frame;
    dustLastMs = 0;

    const points = new THREE.Points(
      buildDustPointGeometry(
        field,
        origin,
        dustParticlesPerCell,
        dustPlacement,
      ),
      dustPointMaterial,
    );
    points.frustumCulled = false;
    points.renderOrder = 2;
    dustPoints = points;
    scene.add(points);

    const soft = new THREE.Mesh(
      buildDustSoftGeometry(field, origin),
      dustSoftMaterial,
    );
    soft.frustumCulled = false;
    soft.renderOrder = 1;
    dustSoft = soft;
    dustSoftScene.add(soft);

    dustTerrain = replaceDustMesh(
      null,
      buildDustSoftGeometry(field, origin),
      dustTerrainMaterial,
    );

    syncDustPresentation(params.settings);
    instanceCount = dustDrawCount(field.rows * field.cols, params.settings);
    map.triggerRepaint();
  }

  function applyAreaPattern(settings: AreaPatternSettings) {
    setAreaFillPattern(material, settings);
    map.triggerRepaint();
  }

  function applyDustStorm(settings: DustStormSettings) {
    if (!dustField) return;
    syncDustPresentation(settings);
    instanceCount = dustDrawCount(dustField.rows * dustField.cols, settings);
    map.triggerRepaint();
  }

  function setFlood(params: FloodBuildParams) {
    markersGeneration += 1;
    clearMarkerMeshes();
    disposeExtrudedAreas(areas);
    areas = null;
    clearWaterGradients();
    clearOilSpillMesh();
    instanceCount = 0;
    contactShadows.markDirty();

    const grid = params.grid;
    if (grid.cols < 1 || grid.rows < 1) {
      map.triggerRepaint();
      return;
    }
    origin = floodSceneOrigin(grid, (lng, lat) => createSceneOrigin(lng, lat, 0));
    modelMatrix = buildModelTransformMatrix(origin);
    floodGrid = grid;
    floodGridTex = createFloodGridTexture(grid);
    floodBakedHeights = bakedBuildingHeights(grid);
    floodHeights = Float32Array.from(floodBakedHeights);
    floodBuildingTex = createFloodBuildingTexture(floodHeights, grid.cols, grid.rows);
    floodUniforms = createFloodUniforms(grid, floodGridTex, floodBuildingTex);
    const frame = floodLocalFrame(grid, origin);
    const heatmap = new THREE.Mesh(
      buildFloodSurfaceGeometry(grid, frame, 2),
      createFloodHeatmapMaterial(floodUniforms),
    );
    heatmap.frustumCulled = false;
    heatmap.renderOrder = 1;
    const surface = new THREE.Mesh(
      buildFloodSurfaceGeometry(grid, frame, 1),
      createFloodSurfaceMaterial(floodUniforms),
    );
    surface.frustumCulled = false;
    surface.renderOrder = 2;
    floodHeatmap = heatmap;
    floodSurface = surface;
    scene.add(heatmap, surface);
    floodFrame = params.settings.frame;
    floodSeekFrame = params.settings.frame;
    instanceCount = grid.cols * grid.rows;
    applyFlood(params.settings);
    attachFloodBuildingListener();
    scheduleFloodBuildings();
    map.triggerRepaint();
  }

  function applyFlood(settings: FloodSettings) {
    if (!floodGrid) return;
    const previous = floodSettings;
    floodSettings = settings;
    if (Math.abs(settings.frame - floodSeekFrame) > 1e-4) {
      floodFrame = settings.frame;
      floodSeekFrame = settings.frame;
      floodLastMs = 0;
    }
    if (settings.scenario !== previous.scenario) {
      const count = floodScenarioHeader(floodGrid, settings.scenario)?.levels.length ?? 1;
      floodFrame = Math.min(floodFrame, Math.max(0, count - 1));
    }
    if (settings.buildingSource !== previous.buildingSource) refreshFloodBuildings();
    if (
      settings.terrain !== floodTerrainOwned ||
      (settings.terrain && settings.terrainExaggeration !== previous.terrainExaggeration)
    ) {
      syncFloodTerrain(settings.terrain, settings.terrainExaggeration);
    }
    if (settings.scenario === "sim" && previous.scenario !== "sim") floodSimKey = "";
    floodFlowLines?.applySettings(settings);
    if (settings.flowLines && !previous.flowLines) floodFlowLines?.reset();
    syncFloodFrame(performance.now());
    map.triggerRepaint();
  }

  function seekFlood(frame: number) {
    if (!floodGrid) return;
    const count = floodScenarioHeader(floodGrid, floodSettings.scenario)?.levels.length ?? 1;
    floodFrame = Math.min(Math.max(0, count - 1), Math.max(0, frame));
    floodSeekFrame = floodFrame;
    floodLastMs = 0;
    map.triggerRepaint();
  }

  return {
    layer,
    setMarkers,
    setAreas,
    setWaterGradients,
    setOilSpill,
    setDustStorm,
    setFlood,
    applyMaterial,
    applyLighting,
    applyRenderer,
    applyZoomScaling,
    applyWaterGradient,
    applyOilSpill,
    applyDustStorm,
    applyAreaPattern,
    applyFlood,
    seekFlood,
    resetFloodSim,
    getFloodReadout: floodReadout,
    applyMarkerLod,
    applyFlagAura,
    getFps: () => fps.value,
    getInstanceCount: () => instanceCount,
    getLodStats: () => lodStats,
    getContactShadowStats: () => contactShadows.getStats(),
    getFlagAuraBloomStats: () => flagAuraBloom.getStats(),
    getFlagOutlineStats: () => flagOutline.getStats(),
    getWaterMaskStatus: () => {
      if (!waterGradients && !oilBlob) return "idle";
      return waterMaskStatus === "ready" ? "ready" : "empty";
    },
    getOilSpillHour: () =>
      oilBlob ? Math.min(oilFrameCount, Math.floor(oilSimFrame) + 1) : 0,
    seekOilSpill,
    refreshDustStorm: () => {
      if (!dustFieldTex) return;
      dustFieldTex.needsUpdate = true;
      map.triggerRepaint();
    },
    clearDustStorm: () => {
      clearDustStorm();
      map.triggerRepaint();
    },
    setDustDepthTest: (on) => {
      dustDepthTest = on;
      if (dustSoftMaterial) dustSoftMaterial.depthTest = on;
      map.triggerRepaint();
    },
    getDustStormFrame: () => (dustField ? dustFrame : 0),
    getDustStormLabel: () =>
      dustField ? dustTimestampLabel(dustField, dustFrame) : "",
    pickBeacon,
    pickCluster,
    dispose: () => {
      markersGeneration += 1;
      detachMaskListeners();
      disposeInstancedMesh(markers);
      markers = null;
      disposeMarkerLodMeshes();
      clearVehicles();
      disposeBearingTriangles(markerTicks);
      markerTicks = null;
      disposeFlagAura(flagAura);
      flagAura = null;
      disposeFlagAura(flagBeacon);
      flagBeacon = null;
      disposeFlagAura(flagBeaconPool);
      flagBeaconPool = null;
      preparedMarkers = [];
      markerFlagSources = [];
      markerLngLats = [];
      beaconPickTargets = [];
      disposeExtrudedAreas(areas);
      areas = null;
      disposeWaterGradients(waterGradients);
      waterGradients = null;
      disposeWaterStems(waterStems);
      waterStems = null;
      if (map.getLayer(layer.id)) {
        map.removeLayer(layer.id);
      }
      clearOilSpillMesh();
      disposeWaterGradientMaterial(waterGradientMaterial);
      disposeOilSpillMaterial(oilSpillMaterial);
      oilSmooth.dispose();
      dustSoftFrost.dispose();
      dustSoftField?.dispose();
      dustSoftField = null;
      waterStemMaterial.dispose();
      flagAuraMaterial.dispose();
      flagBeaconMaterial.dispose();
      flagBeaconPoolMaterial.dispose();
      markerMaskMaterial.dispose();
      areaMaskMaterial.dispose();
      discMaskMaterial.dispose();
      material.dispose();
      contactShadows.dispose();
      clusterChips?.dispose();
      clusterChips = null;
      flagAuraBloom.dispose();
      flagOutline.dispose();
      envMap?.dispose();
      envMap = null;
      pmrem?.dispose();
      pmrem = null;
      renderer = null;
    },
  };
}

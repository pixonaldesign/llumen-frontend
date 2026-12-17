import { describe, expect, it } from "vitest";
import { DEFAULT_FLAG_AURA, flagSeverity } from "../src/asset-builder/map3d/flagAura";
import {
  prepareClusterInstances,
  type PreparedMarkerInstance,
} from "../src/asset-builder/map3d/instancedMarkers";
import {
  buildMarkerClusters,
  CHIP_FADE_MS,
  clusterAncestor,
  clusterExpansionZoom,
  clusterLabel,
  clusterLevelForZoom,
  clusterLevelZoom,
  ClusterMotion,
  clusterRadiusPixels,
  FURL_MS,
  meanYaw,
  UNFURL_MS,
  type ClusterPose,
} from "../src/asset-builder/map3d/markerClusters";
import { metersPerPixelAtLatitude } from "../src/asset-builder/map3d/zoomScaling";

const radiusAt = (zoom: number) => 44 * metersPerPixelAtLatitude(zoom, 0);

/** Deterministic scatter: tight knots plus loners over ~40 km. */
function scatter(count: number): ClusterPose[] {
  let seed = 7;
  const random = () => (seed = (seed * 16_807) % 2_147_483_647) / 2_147_483_647;
  return Array.from({ length: count }, (_, i) => {
    const knot = i % 5;
    const spread = knot === 0 ? 40_000 : 300;
    return {
      x: (knot * 7_000) + (random() - 0.5) * spread,
      z: (random() - 0.5) * spread,
      yaw: random() * 6,
    };
  });
}

const all = () => true;

describe("cluster tree", () => {
  const points = scatter(600);
  const tree = buildMarkerClusters(points, radiusAt);

  it("accounts for every marker exactly once at every level", () => {
    for (const ids of tree.levels) {
      expect(ids.reduce((sum, id) => sum + tree.count[id]!, 0)).toBe(600);
    }
  });

  it("only merges as the map zooms out and fully separates zoomed in", () => {
    for (let level = 1; level < tree.levels.length; level++) {
      expect(tree.levels[level]!.length).toBeGreaterThanOrEqual(
        tree.levels[level - 1]!.length,
      );
    }
    expect(tree.levels[0]!.length).toBe(1);
    expect(tree.levels.at(-1)!.length).toBe(600);
  });

  it("gives every drawn node an ancestor that is drawn at each coarser level", () => {
    for (let level = 4; level < tree.levels.length; level += 6) {
      const coarse = new Set(tree.levels[level - 4]!);
      for (const id of tree.levels[level]!) {
        expect(coarse.has(clusterAncestor(tree, id, level - 4))).toBe(true);
      }
    }
  });

  it("places a group at the middle of its members", () => {
    const pair = buildMarkerClusters(
      [{ x: 0, z: 0 }, { x: 10, z: 4 }, { x: 5, z: 8 }],
      radiusAt,
    );
    const root = pair.levels[0]![0]!;
    expect(pair.count[root]).toBe(3);
    expect(pair.x[root]).toBeCloseTo(5);
    expect(pair.z[root]).toBeCloseTo(4);
  });

  it("breaks a group up at its expansion zoom instead of shedding one marker", () => {
    for (const id of tree.levels[16]!.filter((n) => tree.count[n]! > 1)) {
      const level = clusterLevelForZoom(clusterExpansionZoom(tree, id)!);
      const parts = tree.levels[level]!.filter(
        (n) => clusterAncestor(tree, n, 16) === id,
      );
      expect(parts.length).toBeGreaterThan(1);
      const largest = Math.max(...parts.map((n) => tree.count[n]!));
      expect(largest).toBeLessThanOrEqual(Math.max(1, tree.count[id]! * 0.6));
    }
  });

  it("keeps markers on one spot together at every zoom", () => {
    const stacked = buildMarkerClusters([{ x: 1, z: 1 }, { x: 1, z: 1 }], radiusAt);
    expect(stacked.levels.every((ids) => ids.length === 1)).toBe(true);
    expect(clusterExpansionZoom(stacked, stacked.levels[0]![0]!)).toBeNull();
  });

  it("handles the 50k stress set quickly", () => {
    const many = scatter(50_000);
    const start = performance.now();
    buildMarkerClusters(many, radiusAt);
    expect(performance.now() - start).toBeLessThan(6000);
  });
});

describe("cluster helpers", () => {
  it("uses the larger of the group distance and the model, up to a limit", () => {
    expect(clusterRadiusPixels(32, 44)).toBe(44);
    expect(clusterRadiusPixels(60, 44)).toBe(54);
    expect(clusterRadiusPixels(500, 44)).toBe(60);
    expect(clusterRadiusPixels(500, 90)).toBe(90);
  });

  it("does not flicker when resting on a step", () => {
    expect(clusterLevelForZoom(clusterLevelZoom(20) - 0.001, 20)).toBe(20);
    expect(clusterLevelForZoom(clusterLevelZoom(20) - 0.1, 20)).toBe(19);
    expect(clusterLevelForZoom(clusterLevelZoom(21) + 0.001, 20)).toBe(20);
    expect(clusterLevelForZoom(clusterLevelZoom(21) + 0.1, 20)).toBe(21);
  });

  it("formats labels", () => {
    expect([2, 999, 1000, 1240, 9960, 45_300, 1_300_000].map(clusterLabel)).toEqual([
      "2", "999", "1k", "1.2k", "10k", "45k", "1.3m",
    ]);
  });

  it("averages headings only when they agree", () => {
    expect(meanYaw(Math.cos(0.1) + Math.cos(0.3), Math.sin(0.1) + Math.sin(0.3), 2)).toBeCloseTo(0.2);
    expect(meanYaw(Math.cos(0) + Math.cos(Math.PI), Math.sin(0) + Math.sin(Math.PI), 2)).toBeNull();
  });

  it("ranks flags by seriousness", () => {
    const settings = { ...DEFAULT_FLAG_AURA, coverage: 1, assignMode: "value" as const };
    const range = { min: 0, max: 1 };
    const at = (value: number) => flagSeverity({ id: "a", value }, settings, range);
    expect([at(1), at(0.5), at(0)]).toEqual([1, 2, 3]);
    expect(flagSeverity({ id: "a" }, { ...settings, coverage: 0 }, range)).toBe(0);
  });
});

describe("cluster motion", () => {
  const points = [
    { x: 0, z: 0, yaw: 0 },
    { x: 100, z: 0, yaw: 0 },
  ];
  const tree = buildMarkerClusters(points, radiusAt);
  const group = tree.levels[0]![0]!;
  const split = tree.finest[group]! + 1;
  const start = (level: number) => {
    const poses: ClusterPose[] = tree.x.map((x, i) => ({ x, z: tree.z[i]!, yaw: 0 }));
    return { poses, motion: new ClusterMotion(tree, poses, poses.map(() => 0), level) };
  };

  it("slides members out of the group when opening", () => {
    const { poses, motion } = start(split - 1);
    motion.setTarget(split, 0, all);
    expect(motion.level).toBe(split);
    expect(poses[0]!.x).toBeCloseTo(50);
    expect(poses[1]!.x).toBeCloseTo(50);
    motion.step(UNFURL_MS / 2);
    expect(poses[0]!.x).toBeGreaterThan(0);
    expect(poses[0]!.x).toBeLessThan(50);
    motion.step(UNFURL_MS);
    expect(poses[0]!.x).toBe(0);
    expect(poses[1]!.x).toBe(100);
    expect(motion.running).toBe(false);
  });

  it("slides members in, then swaps to the group and fades its chip in", () => {
    const { poses, motion } = start(split);
    motion.setTarget(split - 1, 0, all);
    expect(motion.level).toBe(split);
    motion.step(FURL_MS);
    expect(motion.level).toBe(split - 1);
    expect(motion.chipAlpha(group)).toBe(0);
    expect(poses[group]!.x).toBeCloseTo(50);
    motion.step(FURL_MS + CHIP_FADE_MS);
    expect(motion.chipAlpha(group)).toBe(1);
    expect(motion.running).toBe(false);
  });

  it("reverses from where it is when the zoom changes direction", () => {
    const { poses, motion } = start(split);
    motion.setTarget(split - 1, 0, all);
    motion.step(FURL_MS / 4);
    const x = poses[0]!.x;
    expect(x).toBeGreaterThan(0);
    motion.setTarget(split, FURL_MS / 4, all);
    expect(poses[0]!.x).toBeCloseTo(x);
    motion.step(FURL_MS / 4 + UNFURL_MS);
    expect(poses[0]!.x).toBe(0);
    expect(motion.level).toBe(split);
    expect(motion.running).toBe(false);
  });

  it("jumps without animating for reduced motion and offscreen markers", () => {
    const still = start(split - 1);
    still.motion.setTarget(split, 0, all, false);
    expect(still.motion.running).toBe(false);
    expect(still.poses[1]!.x).toBe(100);
    const offscreen = start(split - 1);
    offscreen.motion.setTarget(split, 0, () => false);
    expect(offscreen.poses[1]!.x).toBe(100);
  });

  it("lands every marker home after an erratic zoom", () => {
    const many = scatter(300);
    const big = buildMarkerClusters(many, radiusAt);
    const poses: ClusterPose[] = big.x.map((x, i) => ({ x, z: big.z[i]!, yaw: 0 }));
    const motion = new ClusterMotion(big, poses, poses.map(() => 0), 20);
    let now = 0;
    for (const level of [24, 23, 30, 12, 13, 40, 8, 26, 25, 33]) {
      motion.setTarget(level, now, all);
      motion.step((now += 90));
    }
    for (let i = 0; i < 20; i++) motion.step((now += 100));
    expect(motion.running).toBe(false);
    expect(motion.level).toBe(33);
    for (const id of big.levels[33]!) {
      expect(poses[id]!.x).toBe(big.x[id]);
      expect(poses[id]!.z).toBe(big.z[id]);
    }
  });
});

describe("group appearance", () => {
  const leaf = (patch: Partial<PreparedMarkerInstance>): PreparedMarkerInstance => ({
    x: 0, y: 0, z: 0, sx: 1, sy: 1, sz: 1, yaw: 0,
    colorR: 0, colorG: 0, colorB: 0,
    opacity: 1, adaptiveSize: 1, scaleCap: 1, bevelRadius: 0,
    ...patch,
  });

  it("takes the most common category", () => {
    const leaves = [
      leaf({ colorR: 1 }),
      leaf({ x: 2, colorG: 1 }),
      leaf({ x: 4, colorG: 1 }),
    ];
    const tree = buildMarkerClusters(leaves, radiusAt);
    const nodes = prepareClusterInstances(leaves, tree, "categorical", []);
    const root = nodes[tree.levels[0]![0]!]!;
    expect([root.colorR, root.colorG]).toEqual([0, 1]);
  });

  it("takes the mean value on the colour ramp", () => {
    const leaves = [leaf({ colorValue: 0 }), leaf({ x: 2, colorValue: 1 })];
    const tree = buildMarkerClusters(leaves, radiusAt);
    const nodes = prepareClusterInstances(leaves, tree, "value", ["#000000", "#ff0000", "#ffffff"]);
    const root = nodes[tree.levels[0]![0]!]!;
    expect(root.colorR).toBeCloseTo(1);
    expect(root.colorG).toBeCloseTo(0);
  });
});

/**
 * Groups markers that would overlap on screen, one grouping per half zoom
 * step, and moves them between groupings so a group visibly opens into its
 * members as the map zooms in and closes again as it zooms out.
 *
 * The grouping is a tree. Nodes `0..leafCount-1` are the markers themselves;
 * later nodes are groups. Going to a coarser level only ever merges nodes, so
 * every node has exactly one ancestor at each coarser level.
 */

/** Zoom distance between two groupings. */
export const CLUSTER_ZOOM_STEP = 0.5;
export const CLUSTER_MAX_ZOOM = 22;
const TOP_LEVEL = Math.round(CLUSTER_MAX_ZOOM / CLUSTER_ZOOM_STEP);
/** Markers closer than this share a spot; no zoom can separate them. */
export const COINCIDENT_METERS = 0.3;
/** A zoom must pass a step by this much before the grouping changes. */
const LEVEL_HYSTERESIS = 0.04;

export const DEFAULT_CLUSTER_RADIUS_PIXELS = 44;
/** Models larger than this on screen still separate at this centre distance. */
const LARGE_MODEL_RADIUS_PIXELS = 60;

export const UNFURL_MS = 420;
export const FURL_MS = 300;
export const CHIP_FADE_MS = 160;

export type ClusterPoint = { x: number; z: number };

export type MarkerClusterTree = {
  leafCount: number;
  /** Home position per node: the marker itself, or the mean of its members. */
  x: number[];
  z: number[];
  /** Markers in this node. 1 for a marker. */
  count: number[];
  /** Enclosing group, or -1 at the root. */
  parent: number[];
  children: Map<number, number[]>;
  /** Finest / coarsest level at which the node is drawn. Coarsest > finest = never. */
  finest: number[];
  coarsest: number[];
  /** Node ids drawn at each level, coarsest first. */
  levels: number[][];
};

export function clusterLevelForZoom(zoom: number, current?: number): number {
  const raw = Number.isFinite(zoom) ? zoom / CLUSTER_ZOOM_STEP : 0;
  const level = Math.min(TOP_LEVEL, Math.max(0, Math.floor(raw)));
  if (current === undefined || level === current) return level;
  // Resting exactly on a step must not flicker between two groupings.
  const edge = level > current ? raw - level : current - raw;
  if (Math.abs(level - current) === 1 && edge < LEVEL_HYSTERESIS) return current;
  return level;
}

export function clusterLevelZoom(level: number): number {
  return level * CLUSTER_ZOOM_STEP;
}

/** Screen distance between centres below which two markers are grouped. */
export function clusterRadiusPixels(
  modelPixels: number,
  minRadiusPixels = DEFAULT_CLUSTER_RADIUS_PIXELS,
): number {
  return Math.min(
    Math.max(LARGE_MODEL_RADIUS_PIXELS, minRadiusPixels),
    Math.max(minRadiusPixels, modelPixels * 0.9),
  );
}

function mergePass(
  tree: MarkerClusterTree,
  active: number[],
  radius: number,
  level: number,
): number[] {
  const { x, z, count, parent, finest, coarsest, children } = tree;
  const cellOf = (value: number) => Math.floor(value / radius);
  const key = (ix: number, iz: number) => ix * 67_108_864 + iz;
  const grid = new Map<number, number[]>();
  for (const id of active) {
    const k = key(cellOf(x[id]!), cellOf(z[id]!));
    const bucket = grid.get(k);
    if (bucket) bucket.push(id);
    else grid.set(k, [id]);
  }
  // Big groups absorb first, so they stay put while small ones join them.
  const order = active.slice().sort((a, b) => count[b]! - count[a]! || a - b);
  const taken = new Set<number>();
  const next: number[] = [];
  const radiusSq = radius * radius;
  for (const id of order) {
    if (taken.has(id)) continue;
    taken.add(id);
    const ix = cellOf(x[id]!);
    const iz = cellOf(z[id]!);
    const members = [id];
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (const other of grid.get(key(ix + dx, iz + dz)) ?? []) {
          if (taken.has(other)) continue;
          const ex = x[other]! - x[id]!;
          const ez = z[other]! - z[id]!;
          if (ex * ex + ez * ez > radiusSq) continue;
          taken.add(other);
          members.push(other);
        }
      }
    }
    if (members.length === 1) {
      next.push(id);
      continue;
    }
    const node = x.length;
    let total = 0;
    let sumX = 0;
    let sumZ = 0;
    for (const member of members) {
      const n = count[member]!;
      total += n;
      sumX += x[member]! * n;
      sumZ += z[member]! * n;
      parent[member] = node;
    }
    x.push(sumX / total);
    z.push(sumZ / total);
    count.push(total);
    parent.push(-1);
    finest.push(level);
    coarsest.push(level + 1);
    children.set(node, members);
    next.push(node);
  }
  return next;
}

/** @param radiusMetersAt ground radius for grouping at a given zoom; null keeps every marker apart */
export function buildMarkerClusters(
  points: readonly ClusterPoint[],
  radiusMetersAt: ((zoom: number) => number) | null,
): MarkerClusterTree {
  const n = points.length;
  const tree: MarkerClusterTree = {
    leafCount: n,
    x: points.map((p) => p.x),
    z: points.map((p) => p.z),
    count: new Array<number>(n).fill(1),
    parent: new Array<number>(n).fill(-1),
    children: new Map(),
    finest: new Array<number>(n).fill(TOP_LEVEL),
    coarsest: new Array<number>(n).fill(TOP_LEVEL + 1),
    levels: new Array<number[]>(TOP_LEVEL + 1),
  };
  let active = points.map((_, i) => i);
  for (let level = TOP_LEVEL; level >= 0; level--) {
    const radius =
      level === TOP_LEVEL
        ? COINCIDENT_METERS
        : Math.max(COINCIDENT_METERS, radiusMetersAt?.(clusterLevelZoom(level)) ?? 0);
    // Merging moves centres, which can bring groups into each other's reach.
    for (let pass = 0; radiusMetersAt && pass < 3; pass++) {
      const next = mergePass(tree, active, radius, level);
      const merged = next.length < active.length;
      active = next;
      if (!merged) break;
    }
    for (const id of active) tree.coarsest[id] = level;
    tree.levels[level] = active;
  }
  return tree;
}

/** The node that stands for `node` at a level no finer than its own. */
export function clusterAncestor(
  tree: MarkerClusterTree,
  node: number,
  level: number,
): number {
  let id = node;
  while (tree.coarsest[id]! > level && tree.parent[id]! >= 0) {
    id = tree.parent[id]!;
  }
  return id;
}

/** A click should break a group up, not just shed one marker from it. */
const OPENED_SHARE = 0.6;

/**
 * Zoom at which a group has properly opened: no single part still holds more
 * than 60% of it. Null when its markers share one spot.
 */
export function clusterExpansionZoom(
  tree: MarkerClusterTree,
  node: number,
): number | null {
  const total = tree.count[node]!;
  let largest = node;
  let level: number | null = null;
  while (tree.count[largest]! > total * OPENED_SHARE || largest === node) {
    if (tree.finest[largest]! >= TOP_LEVEL) break;
    level = tree.finest[largest]! + 1;
    // Skip groups that were only a step in a larger merge at one level.
    do {
      const members = tree.children.get(largest)!;
      largest = members.reduce((best, id) =>
        tree.count[id]! > tree.count[best]! ? id : best,
      );
    } while (tree.finest[largest]! < level);
  }
  return level === null
    ? null
    : clusterLevelZoom(level) + CLUSTER_ZOOM_STEP * 0.2;
}

/** Mean heading, or null when the members do not broadly agree. */
export function meanYaw(sumCos: number, sumSin: number, count: number): number | null {
  if (count <= 0 || Math.hypot(sumCos, sumSin) / count < 0.6) return null;
  return Math.atan2(sumSin, sumCos);
}

/** Short label for a chip: 2, 999, 1.2k, 45k, 1.3m. */
export function clusterLabel(count: number): string {
  if (count < 1000) return String(count);
  const thousands = count / 1000;
  if (thousands < 9.95) return `${thousands.toFixed(1).replace(/\.0$/, "")}k`;
  if (thousands < 999.5) return `${Math.round(thousands)}k`;
  return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}m`;
}

/** Live position of a node. The renderer's own instance records satisfy this. */
export type ClusterPose = { x: number; z: number; yaw: number; altitude?: number };

type Move = {
  node: number;
  end: number;
  fromX: number;
  fromZ: number;
  fromYaw: number;
  fromAltitude: number;
  toX: number;
  toZ: number;
  toYaw: number;
  toAltitude: number;
};

type Phase = "idle" | "unfurl" | "furl" | "fade";

const PHASE_MS: Record<Phase, number> = {
  idle: 0,
  unfurl: UNFURL_MS,
  furl: FURL_MS,
  fade: CHIP_FADE_MS,
};

function shortestTurn(from: number, to: number): number {
  const turn = (to - from) % (Math.PI * 2);
  if (turn > Math.PI) return turn - Math.PI * 2;
  if (turn < -Math.PI) return turn + Math.PI * 2;
  return turn;
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * Drives `poses` between groupings. Opening: the members start at their group
 * and slide home. Closing: the members stay on screen and slide into the group,
 * which replaces them at the end.
 */
export class ClusterMotion {
  /** Level currently drawn. While closing this is still the finer one. */
  level: number;
  private readonly tree: MarkerClusterTree;
  private readonly poses: ClusterPose[];
  private readonly homeYaw: readonly number[];
  private readonly homeAltitude: number[];
  private target: number;
  private phase: Phase = "idle";
  private startMs = 0;
  private progress = 1;
  private moves: Move[] = [];
  private changed = new Set<number>();

  constructor(
    tree: MarkerClusterTree,
    poses: ClusterPose[],
    homeYaw: readonly number[],
    level: number,
  ) {
    this.tree = tree;
    this.poses = poses;
    this.homeYaw = homeYaw;
    this.homeAltitude = poses.map((pose) => pose.altitude ?? 0);
    this.level = level;
    this.target = level;
    this.settle(level);
  }

  get running(): boolean {
    return this.phase !== "idle";
  }

  get targetLevel(): number {
    return this.target;
  }

  /** Moves every marker on by `metersOf` (east, south, up); groups follow the mean of their members. */
  drift(metersOf: (leaf: number) => readonly [number, number, number]): void {
    const { tree, poses, homeAltitude } = this;
    const total = tree.x.length;
    const dx = new Float64Array(total);
    const dz = new Float64Array(total);
    const dy = new Float64Array(total);
    for (let node = 0; node < total; node++) {
      if (node < tree.leafCount) {
        const [x, z, y] = metersOf(node);
        dx[node] = x;
        dz[node] = z;
        dy[node] = Math.max(y, -homeAltitude[node]!);
      } else {
        for (const member of tree.children.get(node)!) {
          const share = tree.count[member]! / tree.count[node]!;
          dx[node]! += dx[member]! * share;
          dz[node]! += dz[member]! * share;
          dy[node]! += dy[member]! * share;
        }
      }
      const pose = poses[node]!;
      tree.x[node]! += dx[node]!;
      tree.z[node]! += dz[node]!;
      homeAltitude[node]! += dy[node]!;
      pose.x += dx[node]!;
      pose.z += dz[node]!;
      pose.altitude = (pose.altitude ?? 0) + dy[node]!;
    }
    for (const move of this.moves) {
      move.fromX += dx[move.node]!;
      move.fromZ += dz[move.node]!;
      move.fromAltitude += dy[move.node]!;
      move.toX += dx[move.end]!;
      move.toZ += dz[move.end]!;
      move.toAltitude += dy[move.end]!;
    }
  }

  /** Opacity of a node's chip during the current move. */
  chipAlpha(node: number): number {
    if (this.phase === "idle" || !this.changed.has(node)) return 1;
    return this.phase === "furl" ? 1 - this.progress : this.progress;
  }

  /**
   * @param visible only these nodes are worth animating; the rest jump
   * @param animate false for reduced motion
   */
  setTarget(
    target: number,
    nowMs: number,
    visible: (x: number, z: number) => boolean,
    animate = true,
  ): void {
    if (target === this.target) return;
    const { tree, poses, homeYaw } = this;
    const opening = target > this.level;
    this.target = target;
    if (!animate) {
      this.settle(target);
      return;
    }
    // A fast zoom-out would otherwise keep drawing a far finer grouping.
    if (this.level - target > 3) this.settle(target + 3);

    const fromLevel = this.level;
    const drawn = opening ? target : fromLevel;
    const starts = opening
      ? new Map(
          tree.levels[fromLevel]!.map((id) => [id, { ...poses[id]! }] as const),
        )
      : null;
    this.moves = [];
    this.changed = new Set();
    for (const node of tree.levels[drawn]!) {
      const other = clusterAncestor(tree, node, opening ? fromLevel : target);
      const from = starts ? starts.get(other)! : poses[node]!;
      const end = opening ? node : other;
      const toX = tree.x[end]!;
      const toZ = tree.z[end]!;
      const toYaw = homeYaw[end]!;
      const toAltitude = this.homeAltitude[end]!;
      const still = from.x === toX && from.z === toZ && from.yaw === toYaw;
      if (!still && (visible(from.x, from.z) || visible(toX, toZ))) {
        this.moves.push({
          node,
          end,
          fromX: from.x,
          fromZ: from.z,
          fromYaw: from.yaw,
          fromAltitude: from.altitude ?? 0,
          toX,
          toZ,
          toYaw,
          toAltitude,
        });
        if (other !== node) this.changed.add(node);
      } else {
        poses[node]!.x = toX;
        poses[node]!.z = toZ;
        poses[node]!.yaw = toYaw;
        poses[node]!.altitude = toAltitude;
      }
    }
    this.level = drawn;
    this.begin(opening ? "unfurl" : "furl", nowMs);
  }

  /** Advance. Returns true when anything on screen changed. */
  step(nowMs: number): boolean {
    if (this.phase === "idle") return false;
    const t = Math.min(1, Math.max(0, (nowMs - this.startMs) / PHASE_MS[this.phase]));
    this.progress = easeOut(t);
    for (const move of this.moves) {
      const pose = this.poses[move.node]!;
      pose.x = move.fromX + (move.toX - move.fromX) * this.progress;
      pose.z = move.fromZ + (move.toZ - move.fromZ) * this.progress;
      pose.yaw =
        move.fromYaw + shortestTurn(move.fromYaw, move.toYaw) * this.progress;
      pose.altitude = move.fromAltitude + (move.toAltitude - move.fromAltitude) * this.progress;
    }
    if (t < 1) return true;
    // Land exactly, without interpolation rounding.
    for (const { node, toX, toZ, toYaw, toAltitude } of this.moves) {
      Object.assign(this.poses[node]!, { x: toX, z: toZ, yaw: toYaw, altitude: toAltitude });
    }
    if (this.phase === "furl" && this.level !== this.target) {
      const before = this.level;
      this.settle(this.target);
      this.changed = new Set(
        this.tree.levels[this.level]!.filter((id) => this.tree.finest[id]! < before),
      );
      this.begin("fade", nowMs);
      return true;
    }
    this.finish();
    return true;
  }

  private begin(phase: Phase, nowMs: number): void {
    this.phase = phase;
    this.startMs = nowMs;
    this.progress = 0;
    if (phase === "fade") this.moves = [];
    else this.step(nowMs);
  }

  private finish(): void {
    this.phase = "idle";
    this.progress = 1;
    this.moves = [];
    this.changed = new Set();
  }

  private settle(level: number): void {
    this.level = level;
    for (const id of this.tree.levels[level]!) {
      const pose = this.poses[id]!;
      pose.x = this.tree.x[id]!;
      pose.z = this.tree.z[id]!;
      pose.yaw = this.homeYaw[id]!;
      pose.altitude = this.homeAltitude[id]!;
    }
    this.finish();
  }
}

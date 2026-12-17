/**
 * Draws lines of any width, and the walls under them, straight onto the map: arcs, links, wind trails and stems.
 * One raw WebGL layer, because Mapbox lines neither rise off the ground nor carry a moving highlight.
 */

import type { CustomLayerInterface, Map as MapboxMap } from "mapbox-gl";
import { MESH_STRIDE, RIBBON_STRIDE, type MeshData, type RibbonData } from "./overlayGeometry";

export type RibbonMotion =
  | { kind: "still" }
  /** A highlight runs along each line over its steady color. */
  | { kind: "shimmer" }
  /** Only a moving piece of each line shows. `length` is its share of the line, `rate` runs per second. */
  | { kind: "trail"; length: number; rate: number }
  /**
   * Upright stems, lit like the outfall stems: the color at the tip, dark at the foot. Their heights are in
   * screen pixels, so they keep their size as the map zooms.
   */
  | { kind: "stem" };

export type LineScene = {
  ribbons: RibbonData;
  widthPx: number;
  motion: RibbonMotion;
  wall?: MeshData;
};

/*
 * One instance per segment. It reads four neighbouring points from the same buffer, so both of its ends
 * can be cut along the angle to the next segment and see-through lines neither gap nor overlap at bends.
 * The `line` of each point tells where a line starts and ends.
 */
const RIBBON_VERTEX = `#version 300 es
in vec2 a_corner;
in vec4 a_before;
in vec4 a_from;
in vec4 a_to;
in vec4 a_after;
in vec4 a_fromColor;
in vec4 a_toColor;
in vec2 a_fromAlong;
in vec2 a_toAlong;
uniform mat4 u_matrix;
uniform vec2 u_viewport;
uniform float u_half;
uniform float u_rise;
out vec4 v_color;
out vec2 v_along;
out float v_side;

vec2 screen(vec4 clip) { return clip.xy / clip.w * u_viewport; }
vec4 project(vec4 point) { return u_matrix * vec4(point.xy, point.z * u_rise, 1.0); }

void main() {
  vec4 from = project(a_from);
  vec4 to = project(a_to);
  if (a_from.w != a_to.w || from.w <= 0.0 || to.w <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  bool end = a_corner.x > 0.5;
  vec4 here = end ? to : from;
  vec2 along = screen(to) - screen(from);
  along = length(along) > 1e-4 ? normalize(along) : vec2(1.0, 0.0);
  vec4 other = end ? a_after : a_before;
  vec2 bend = along;
  if (other.w == a_from.w) {
    vec4 clip = project(other);
    vec2 step = end ? screen(clip) - screen(to) : screen(from) - screen(clip);
    if (clip.w > 0.0 && length(step) > 1e-4) {
      vec2 sum = along + normalize(step);
      if (length(sum) > 1e-2) bend = normalize(sum);
    }
  }
  vec2 normal = vec2(-bend.y, bend.x);
  float reach = (u_half + 1.0) / max(dot(normal, vec2(-along.y, along.x)), 0.5);
  gl_Position = here;
  gl_Position.xy += normal * a_corner.y * reach / u_viewport * here.w;
  v_color = end ? a_toColor : a_fromColor;
  v_along = end ? a_toAlong : a_fromAlong;
  v_side = a_corner.y * (u_half + 1.0);
}`;

const RIBBON_FRAGMENT = `#version 300 es
precision highp float;
in vec4 v_color;
in vec2 v_along;
in float v_side;
uniform float u_half;
uniform float u_time;
uniform int u_motion;
uniform float u_trail;
uniform float u_rate;
out vec4 fragColor;

void main() {
  float alpha = v_color.a * clamp(u_half + 0.5 - abs(v_side), 0.0, 1.0);
  vec3 color = v_color.rgb;
  if (u_motion == 1) {
    float head = fract(u_time * u_rate + v_along.y) * 1.3 - 0.15;
    float glow = exp(-pow((v_along.x - head) / 0.07, 2.0));
    color = mix(color, vec3(1.0), glow * 0.75);
    alpha *= mix(0.55, 1.0, glow);
  } else if (u_motion == 2) {
    float behind = fract(u_time * u_rate + v_along.y) * (1.0 + u_trail) - v_along.x;
    alpha *= behind < 0.0 || behind > u_trail ? 0.0 : pow(1.0 - behind / u_trail, 1.4);
  } else if (u_motion == 3) {
    color = min(color * mix(0.14, 1.08, pow(v_along.x, 0.55)), vec3(1.0));
    alpha *= mix(0.78, 1.0, v_along.x);
  }
  if (alpha < 0.004) discard;
  fragColor = vec4(color * alpha, alpha);
}`;

const WALL_VERTEX = `#version 300 es
in vec3 a_position;
in vec4 a_color;
uniform mat4 u_matrix;
out vec4 v_color;
void main() {
  v_color = a_color;
  gl_Position = u_matrix * vec4(a_position, 1.0);
}`;

const WALL_FRAGMENT = `#version 300 es
precision highp float;
in vec4 v_color;
out vec4 fragColor;
void main() { fragColor = vec4(v_color.rgb * v_color.a, v_color.a); }`;

const CORNERS = new Float32Array([0, -1, 1, -1, 1, 1, 0, -1, 1, 1, 0, 1]);
const MOTION = { still: 0, shimmer: 1, trail: 2, stem: 3 } as const;
const SHIMMER_RATE = 0.32;

function link(gl: WebGL2RenderingContext, vertex: string, fragment: string): WebGLProgram {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Line layer shader: ${gl.getProgramInfoLog(program)}`);
  }
  return program;
}

/** The map's matrix for positions relative to `origin`, worked out in doubles. */
function localMatrix(matrix: ArrayLike<number>, [x, y]: [number, number]): Float32Array {
  const local = new Float32Array(16);
  for (let i = 0; i < 12; i++) local[i] = matrix[i]!;
  for (let row = 0; row < 4; row++) {
    local[12 + row] = x * matrix[row]! + y * matrix[4 + row]! + matrix[12 + row]!;
  }
  return local;
}

type Part = { program: WebGLProgram; vao: WebGLVertexArrayObject; buffer: WebGLBuffer };

export class LineLayer implements CustomLayerInterface {
  readonly id: string;
  readonly type = "custom";
  private map: MapboxMap | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private corners: WebGLBuffer | null = null;
  private ribbon: Part | null = null;
  private wall: Part | null = null;
  private scene: LineScene | null = null;
  private readonly still = window.matchMedia("(prefers-reduced-motion: reduce)");

  constructor(id: string) {
    this.id = id;
  }

  set(scene: LineScene | null) {
    const { gl } = this;
    this.scene = scene;
    if (gl && this.ribbon && this.wall) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.ribbon.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, scene?.ribbons.points ?? new Float32Array(), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.wall.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, scene?.wall?.vertices ?? new Float32Array(), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
    }
    this.map?.triggerRepaint();
  }

  /** Swaps the points of the lines and keeps how they look. */
  setRibbons(ribbons: RibbonData) {
    if (this.scene) this.set({ ...this.scene, ribbons });
  }

  onAdd(map: MapboxMap, gl: WebGL2RenderingContext) {
    this.map = map;
    this.gl = gl;
    this.corners = gl.createBuffer();
    this.ribbon = this.ribbonPart(gl);
    this.wall = this.wallPart(gl);
    gl.bindVertexArray(null);
    this.set(this.scene);
  }

  private ribbonPart(gl: WebGL2RenderingContext): Part {
    const program = link(gl, RIBBON_VERTEX, RIBBON_FRAGMENT);
    const vao = gl.createVertexArray()!;
    const buffer = gl.createBuffer()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.corners);
    gl.bufferData(gl.ARRAY_BUFFER, CORNERS, gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "a_corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const stride = RIBBON_STRIDE * 4;
    for (const [name, size, point, offset] of [
      ["a_before", 4, 0, 0],
      ["a_from", 4, 1, 0],
      ["a_to", 4, 2, 0],
      ["a_after", 4, 3, 0],
      ["a_fromColor", 4, 1, 4],
      ["a_toColor", 4, 2, 4],
      ["a_fromAlong", 2, 1, 8],
      ["a_toAlong", 2, 2, 8],
    ] as const) {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, point * stride + offset * 4);
      gl.vertexAttribDivisor(at, 1);
    }
    return { program, vao, buffer };
  }

  private wallPart(gl: WebGL2RenderingContext): Part {
    const program = link(gl, WALL_VERTEX, WALL_FRAGMENT);
    const vao = gl.createVertexArray()!;
    const buffer = gl.createBuffer()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [name, size, offset] of [
      ["a_position", 3, 0],
      ["a_color", 4, 3],
    ] as const) {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, MESH_STRIDE * 4, offset * 4);
    }
    return { program, vao, buffer };
  }

  onRemove(_map: MapboxMap, gl: WebGL2RenderingContext) {
    for (const part of [this.ribbon, this.wall]) {
      if (!part) continue;
      gl.deleteProgram(part.program);
      gl.deleteVertexArray(part.vao);
      gl.deleteBuffer(part.buffer);
    }
    gl.deleteBuffer(this.corners);
    this.ribbon = null;
    this.wall = null;
    this.map = null;
    this.gl = null;
  }

  render(gl: WebGL2RenderingContext, matrix: number[]) {
    const { scene, ribbon, wall, map } = this;
    if (!scene || !ribbon || !wall || !map) return;
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    if (scene.wall?.count) {
      gl.useProgram(wall.program);
      gl.bindVertexArray(wall.vao);
      gl.uniformMatrix4fv(gl.getUniformLocation(wall.program, "u_matrix"), false, localMatrix(matrix, scene.wall.origin));
      gl.drawArrays(gl.TRIANGLES, 0, scene.wall.count);
    }

    const { motion, ribbons } = scene;
    const moving = (motion.kind === "shimmer" || motion.kind === "trail") && !this.still.matches;
    if (ribbons.count > 1 && scene.widthPx > 0) {
      const { program } = ribbon;
      const uniform = (name: string) => gl.getUniformLocation(program, name);
      gl.useProgram(program);
      gl.bindVertexArray(ribbon.vao);
      gl.uniformMatrix4fv(uniform("u_matrix"), false, localMatrix(matrix, ribbons.origin));
      gl.uniform2f(uniform("u_viewport"), gl.drawingBufferWidth / 2, gl.drawingBufferHeight / 2);
      // The map is 512 pixels wide at zoom 0, and heights use the same unit as widths.
      gl.uniform1f(uniform("u_rise"), motion.kind === "stem" ? 1 / (512 * 2 ** map.getZoom()) : 1);
      gl.uniform1f(uniform("u_half"), (scene.widthPx * window.devicePixelRatio) / 2);
      // Without motion a trail still shows as the piece it would start on; a shimmer has nothing to add.
      gl.uniform1i(uniform("u_motion"), motion.kind === "shimmer" && !moving ? MOTION.still : MOTION[motion.kind]);
      gl.uniform1f(uniform("u_time"), moving ? (performance.now() / 1000) % 3600 : 0);
      gl.uniform1f(uniform("u_trail"), motion.kind === "trail" ? motion.length : 0);
      gl.uniform1f(uniform("u_rate"), motion.kind === "trail" ? motion.rate : SHIMMER_RATE);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, ribbons.count - 1);
    }
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    if (moving) map.triggerRepaint();
  }
}

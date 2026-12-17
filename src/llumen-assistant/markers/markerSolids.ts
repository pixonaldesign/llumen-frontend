/**
 * Draws the 3D markers on a canvas of their own over the map: matte solids in the map's own perspective, with
 * rounded edges, and the geodesic dome. Loaded the first time a 3D marker is shown, since it brings three.js.
 */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { SOLID_FORMS, type SolidId } from './markerDesign'
import { roundedSolid } from './roundedSolid'

export type SolidPlace = {
  /** Metres east and north of the scene's origin. */
  east: number
  north: number
  /** Metres. */
  radius: number
  /** Px on screen per metre there. */
  scale: number
  /** `#rrggbb`, or with its opacity after it. */
  color: string
}

export type SolidScene = {
  shape: SolidId
  /** Takes metres around the origin to the screen. */
  matrix: readonly number[]
  /** The viewer, in metres around the origin. */
  camera: readonly [number, number, number]
  /** Which way the viewer faces, degrees from north. */
  bearing: number
  width: number
  height: number
  dpr: number
  /** Farthest first. */
  places: readonly SolidPlace[]
}

/** How far round each solid is turned, so the story's opening view shows two unequal sides rather than one face on. */
const TURN: Partial<Record<SolidId, number>> = { cube: 1.02, octahedron: 0.86, icosahedron: 0.2 }
/** Width of the dome's lines, px. */
const WIRE_PX = 1.1

const icosahedron = (detail: number) =>
  new THREE.IcosahedronGeometry(1, detail).applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, (1 + Math.sqrt(5)) / 2).normalize(), new THREE.Vector3(0, 0, 1)),
  )

/** Rows of triangles across each face of the solid the dome is made from. Every second line is a main one. */
const ROWS = 4
/** Radii on screen, px, between which the dome's finer lines come in: on a small dome they would only fill it. */
const FINE_PX = [26, 44]

/** The upper half of a geodesic sphere. Standing on a corner, its triangles meet the ground without being cut. */
function domeGeometry() {
  const solid = icosahedron(0)
  const from = solid.getAttribute('position')
  const positions: number[] = []
  const corners: number[] = []
  const fine: number[] = []
  for (let face = 0; face < from.count; face += 3) {
    const [a, b, c] = [0, 1, 2].map((at) => new THREE.Vector3().fromBufferAttribute(from, face + at))
    const add = (...cells: [number, number][]) => {
      const steps = cells.map(([i, j]) => [i, j, ROWS - i - j])
      const points = steps.map(([i, j, k]) =>
        new THREE.Vector3().addScaledVector(a, i).addScaledVector(b, j).addScaledVector(c, k).normalize(),
      )
      if (points.some(({ z }) => z < -1e-4)) return
      /* The side across from a corner runs along one row of the face, the step its two ends share. */
      const sides = [0, 1, 2].map((corner) => {
        const [one, two] = [steps[(corner + 1) % 3], steps[(corner + 2) % 3]]
        return one[one.findIndex((step, axis) => step === two[axis])] % 2
      })
      points.forEach(({ x, y, z }) => {
        positions.push(x, y, z)
        fine.push(...sides)
      })
      corners.push(1, 0, 0, 0, 1, 0, 0, 0, 1)
    }
    for (let i = 0; i < ROWS; i += 1) {
      for (let j = 0; i + j < ROWS; j += 1) {
        add([i, j], [i + 1, j], [i, j + 1])
        if (i + j < ROWS - 1) add([i + 1, j], [i + 1, j + 1], [i, j + 1])
      }
    }
  }
  solid.dispose()
  const dome = new THREE.BufferGeometry()
  dome.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  dome.setAttribute('corner', new THREE.Float32BufferAttribute(corners, 3))
  dome.setAttribute('fine', new THREE.Float32BufferAttribute(fine, 3))
  dome.computeVertexNormals()
  return dome
}

function rounded(solid: THREE.BufferGeometry, radius: number) {
  const made = roundedSolid(solid, radius)
  solid.dispose()
  return made
}

/** One solid of radius 1, its lowest point on the ground. */
function geometryOf(shape: SolidId) {
  if (shape === 'dome') return domeGeometry()
  const solid =
    shape === 'sphere'
      ? new THREE.SphereGeometry(1, 64, 48)
      : shape === 'cube'
        ? new RoundedBoxGeometry(2, 2, 2, 6, 0.2)
        : shape === 'octahedron'
          ? rounded(new THREE.OctahedronGeometry(1, 0), 0.07)
          : rounded(icosahedron(0), 0.08)
  solid.rotateZ(TURN[shape] ?? 0)
  solid.computeBoundingBox()
  return solid.translate(0, 0, -solid.boundingBox!.min.z)
}

const VERTEX = /* glsl */ `
  attribute vec3 corner;
  attribute vec3 fine;
  varying vec3 vNormal;
  varying vec3 vPlace;
  varying vec3 vCorner;
  varying vec3 vFine;
  void main() {
    vec4 place = modelMatrix * vec4(position, 1.0);
    vNormal = mat3(modelMatrix) * normal;
    vPlace = place.xyz;
    vCorner = corner;
    vFine = fine;
    gl_Position = projectionMatrix * place;
  }
`

/** Three tones of the one colour, by how squarely a surface faces the light. */
const TONES = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha;
  uniform vec3 uLight;
  uniform vec3 uCamera;
  varying vec3 vNormal;
  varying vec3 vPlace;
  vec3 tone(float lit) {
    vec3 deep = mix(uColor * 0.4, vec3(0.05, 0.07, 0.16), 0.22);
    vec3 pale = mix(uColor, vec3(1.0), 0.34);
    return lit < 0.6 ? mix(deep, uColor, smoothstep(0.0, 0.6, lit)) : mix(uColor, pale, smoothstep(0.6, 1.0, lit));
  }
`

const SOLID = /* glsl */ `
  ${TONES}
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 view = normalize(uCamera - vPlace);
    float lit = (dot(normal, uLight) + 0.4) / 1.4;
    /* Turning away from the viewer it darkens a little, which keeps two that overlap apart. */
    lit -= 0.22 * pow(1.0 - max(dot(normal, view), 0.0), 3.0);
    float sheen = pow(max(dot(normal, normalize(uLight + view)), 0.0), 36.0) * 0.16;
    gl_FragColor = vec4(mix(tone(clamp(lit, 0.0, 1.0)), vec3(1.0), sheen), uAlpha);
  }
`

const DOME = /* glsl */ `
  ${TONES}
  uniform float uWire;
  uniform float uFine;
  varying vec3 vCorner;
  varying vec3 vFine;
  void main() {
    vec3 normal = normalize(vNormal);
    float lit = clamp((dot(normal, uLight) + 0.4) / 1.4, 0.0, 1.0);
    vec3 away = vCorner / max(fwidth(vCorner), vec3(1e-5));
    vec3 lines = (1.0 - smoothstep(uWire * 0.5 - 0.5, uWire * 0.5 + 0.5, away)) * mix(vec3(1.0), vec3(uFine), vFine);
    float line = max(lines.x, max(lines.y, lines.z));
    vec3 wire = mix(uColor, vec3(1.0), 0.5);
    gl_FragColor = vec4(mix(tone(lit), wire, line), mix(0.4, 0.95, line) * uAlpha);
  }
`

const RING = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha;
  void main() {
    gl_FragColor = vec4(uColor, 0.8 * uAlpha);
  }
`

export class SolidMarkers {
  readonly canvas = document.createElement('canvas')
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.Camera()
  private uniforms = {
    uColor: { value: new THREE.Vector3() },
    uAlpha: { value: 1 },
    uLight: { value: new THREE.Vector3(0, 0, 1) },
    uCamera: { value: new THREE.Vector3() },
    uWire: { value: WIRE_PX },
    uFine: { value: 1 },
  }
  private solid = this.material(SOLID)
  private dome = this.material(DOME)
  private ring = this.material(RING)
  private ringGeometry = new THREE.RingGeometry(0.95, 1.03, 72)
  private geometries = new Map<SolidId, THREE.BufferGeometry>()
  private meshes: { body: THREE.Mesh; ring: THREE.Mesh }[] = []

  /** Throws where the browser has no WebGL to give. */
  constructor() {
    this.canvas.className = 'risk-markers'
    this.canvas.setAttribute('aria-hidden', 'true')
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true })
    this.renderer.setClearColor(0, 0)
  }

  draw({ shape, matrix, camera, bearing, width, height, dpr, places }: SolidScene) {
    const { renderer, uniforms } = this
    if (this.canvas.width !== Math.floor(width * dpr) || this.canvas.height !== Math.floor(height * dpr)) {
      renderer.setPixelRatio(dpr)
      renderer.setSize(width, height, false)
    }
    uniforms.uCamera.value.set(...camera)
    uniforms.uWire.value = WIRE_PX * dpr
    /* The light stays over the viewer's left shoulder as the map turns, so no side of it is all shadow. */
    const turn = (bearing * Math.PI) / 180
    const [ahead, right] = [[Math.sin(turn), Math.cos(turn)], [Math.cos(turn), -Math.sin(turn)]]
    uniforms.uLight.value.set(-0.48 * right[0] - 0.34 * ahead[0], -0.48 * right[1] - 0.34 * ahead[1], 0.85).normalize()

    this.camera.projectionMatrix.fromArray(matrix)
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert()

    const geometry = this.geometry(shape)
    const isDome = shape === 'dome'
    while (this.meshes.length < places.length) this.addMesh()
    this.meshes.forEach(({ body, ring }, index) => {
      const place = places[index]
      body.visible = Boolean(place)
      ring.visible = Boolean(place) && isDome
      if (!place) return
      body.geometry = geometry
      body.material = isDome ? this.dome : this.solid
      const size = place.radius * SOLID_FORMS[shape].scale
      const [red, green, blue, alpha] = [1, 3, 5, 7].map((at) => parseInt(place.color.slice(at, at + 2) || 'ff', 16) / 255)
      ;(body.userData.color as THREE.Vector3).set(red, green, blue)
      body.userData.alpha = alpha
      body.userData.fine = THREE.MathUtils.smoothstep(size * place.scale, FINE_PX[0], FINE_PX[1])
      body.scale.setScalar(Math.max(1e-6, size))
      body.position.set(place.east, place.north, 0)
      ring.scale.copy(body.scale)
      ring.position.copy(body.position)
    })
    renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.geometries.forEach((geometry) => geometry.dispose())
    this.ringGeometry.dispose()
    ;[this.solid, this.dome, this.ring].forEach((material) => material.dispose())
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.canvas.remove()
  }

  private material(fragmentShader: string) {
    return new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: VERTEX, fragmentShader, transparent: true })
  }

  private geometry(shape: SolidId) {
    const known = this.geometries.get(shape)
    if (known) return known
    const made = geometryOf(shape)
    this.geometries.set(shape, made)
    return made
  }

  private addMesh() {
    /* Nearest first: a dome then hides what stands behind it, though the map still shows through, and their lines never tangle. */
    const order = -this.meshes.length * 2
    const ring = new THREE.Mesh(this.ringGeometry, this.ring)
    const body = new THREE.Mesh(this.ringGeometry, this.solid)
    body.userData.color = new THREE.Vector3()
    /* The markers share their materials, so each hands over its own colour as it is drawn. */
    for (const mesh of [ring, body]) {
      mesh.onBeforeRender = () => {
        this.uniforms.uColor.value.copy(body.userData.color)
        this.uniforms.uAlpha.value = body.userData.alpha
        this.uniforms.uFine.value = body.userData.fine
        ;(mesh.material as THREE.ShaderMaterial).uniformsNeedUpdate = true
      }
    }
    ring.renderOrder = order - 1
    body.renderOrder = order
    for (const mesh of [ring, body]) {
      mesh.frustumCulled = false
      this.scene.add(mesh)
    }
    this.meshes.push({ body, ring })
  }
}

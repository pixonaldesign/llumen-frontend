import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { describe, expect, it } from 'vitest'
import { liveMapScene } from '../src/asset-builder/liveMapScene'
import { mergedSceneGeometry } from '../src/asset-builder/map3d/glbGeometry'
import {
  glbMarkerKeepsAuthoredNormals,
  glbMarkerLodCount,
  glbMarkerModelUrl,
  glbMarkerYawAlign,
  MARKER_MODELS,
} from '../src/asset-builder/map3d/modelCatalog'
import { defaultFor } from '../src/asset-builder/settingValues'
import { fieldsForVisual } from '../src/asset-builder/visualSettingsCatalog'

const ROOT = join(__dirname, '../public/asset-builder/map3d')
const MODELS = Object.values(MARKER_MODELS).flat()
const urls = MODELS.flatMap(({ id }) => Array.from({ length: glbMarkerLodCount(id) }, (_, lod) => glbMarkerModelUrl(id, lod)))

async function load(url: string) {
  const file = readFileSync(join(ROOT, url))
  const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer
  return (await new GLTFLoader().parseAsync(buffer, '')).scene
}

/** The primitive drawn with Points on 3D and the given Marker Shape settings. */
function primitive(changed: Record<string, string>) {
  const fields = fieldsForVisual('points')
  const picked: Record<string, string> = { 'Marker type': '3D', ...changed }
  const cfg = (group: string, name: string, fallback: unknown) => {
    if (group === 'Marker Shape' && name in picked) return picked[name]
    const field = fields.find((o) => o.group === group && o.name === name)
    return field ? defaultFor(field, 'points') : fallback
  }
  return liveMapScene('points', cfg, {}, { table: null, categories: [], range: { min: 0, max: 100 } })!.config.primitive
}

describe('marker models', () => {
  it('ships every detail level of every model, and no file that is not used', () => {
    expect(urls.filter((url) => !existsSync(join(ROOT, url)))).toEqual([])
    const shipped = readdirSync(join(ROOT, 'assets'), { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile())
    expect(shipped).toHaveLength(urls.length)
  })

  it('loads each model with its smooth normals and baked shading', async () => {
    for (const { id } of MODELS) {
      const geometry = mergedSceneGeometry(await load(glbMarkerModelUrl(id)), glbMarkerYawAlign(id), glbMarkerKeepsAuthoredNormals(id))
      const shading = Array.from(geometry.getAttribute('markerAo').array)
      expect(geometry.getAttribute('normal').count, id).toBe(geometry.getAttribute('position').count)
      expect(Math.min(...new Set(shading)), id).toBeGreaterThanOrEqual(0)
      expect(Math.max(...new Set(shading)), id).toBeLessThanOrEqual(1)
      expect(new Set(shading).size, id).toBeGreaterThan(1)
    }
  })

  it('draws the model picked for each kind of 3D shape', () => {
    expect(primitive({ '3D shape': 'Vehicle model', Vehicle: 'Garbage truck' })).toBe('garbage-truck')
    expect(primitive({ '3D shape': 'Watercraft model', Watercraft: 'Tugboat' })).toBe('boat-tug-a')
    expect(primitive({ '3D shape': 'Telecom tower', Tower: 'Monopole tower' })).toBe('telecom-monopole')
  })

  it('starts each kind on its own model, and keeps saved vehicle markers on the sedan', () => {
    expect(primitive({ '3D shape': 'Vehicle model' })).toBe('sedan')
    expect(primitive({ '3D shape': 'Watercraft model' })).toBe('boat-speed-a')
    expect(primitive({ '3D shape': 'Telecom tower' })).toBe('telecom-lattice')
  })
})

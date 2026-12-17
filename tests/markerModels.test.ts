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
import { groupsMarkers, modelSizeMeters, resolveMarkerSizing } from '../src/asset-builder/map3d/modelSizes'
import { renderedMarkerPixels } from '../src/asset-builder/map3d/markerLod'
import { metersPerPixelAtLatitude } from '../src/asset-builder/map3d/zoomScaling'
import { Box3, Vector3 } from 'three'
import { fieldsForVisual } from '../src/asset-builder/visualSettingsCatalog'
import { asSettings } from './vehicleSettings'

const ROOT = join(__dirname, '../public/asset-builder/map3d')
const MODELS = Object.values(MARKER_MODELS).flat()
const urls = MODELS.flatMap(({ id }) => Array.from({ length: glbMarkerLodCount(id) }, (_, lod) => glbMarkerModelUrl(id, lod)))

async function load(url: string) {
  const file = readFileSync(join(ROOT, url))
  const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer
  return (await new GLTFLoader().parseAsync(buffer, '')).scene
}

const DATA = { table: null, categories: [], range: { min: 0, max: 100 } }

/** The scene drawn with Points on 3D and the given Marker Shape settings. */
const points = (changed: Record<string, string>) => {
  const shape = Object.fromEntries(Object.entries(changed).map(([name, value]) => [`Marker Shape::${name}`, value]))
  return liveMapScene('points', asSettings('points', { 'Marker Shape::Marker type': '3D', ...shape }), {}, DATA)!.config
}
/** The scene a Vehicles layer draws with the given settings. */
const vehicles = (changed: Record<string, unknown>) => liveMapScene('vehicles', asSettings('vehicles', changed), {}, DATA)!.config

describe('marker models', () => {
  it('ships every detail level of every model, and no file that is not used', () => {
    expect(urls.filter((url) => !existsSync(join(ROOT, url)))).toEqual([])
    const shipped = readdirSync(join(ROOT, 'assets'), { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile())
    expect(shipped).toHaveLength(urls.length)
  })

  it('loads each in-house model with its smooth normals and baked shading', async () => {
    for (const { id } of MODELS.filter((model) => glbMarkerKeepsAuthoredNormals(model.id))) {
      const geometry = mergedSceneGeometry(await load(glbMarkerModelUrl(id)), glbMarkerYawAlign(id), glbMarkerKeepsAuthoredNormals(id))
      const shading = Array.from(geometry.getAttribute('markerAo').array)
      expect(geometry.getAttribute('normal').count, id).toBe(geometry.getAttribute('position').count)
      expect(Math.min(...new Set(shading)), id).toBeGreaterThanOrEqual(0)
      expect(Math.max(...new Set(shading)), id).toBeLessThanOrEqual(1)
      expect(new Set(shading).size, id).toBeGreaterThan(1)
    }
  })

  it('keeps telecom towers on Points, and leaves vehicles to their own layer', () => {
    expect(points({ '3D shape': 'Telecom tower' }).primitive).toBe('telecom-lattice')
    expect(points({ '3D shape': 'Telecom tower', Tower: 'Monopole tower' }).primitive).toBe('telecom-monopole')
    expect(fieldsForVisual('points').find((o) => o.name === '3D shape')!.values).toEqual(['Sphere', 'Cube', 'Cone', 'Telecom tower'])
    expect(points({ '3D shape': 'Vehicle model' }).primitive).toBe('icosphere')
  })
})

describe('vehicle zoom', () => {
  const pixels = (config: ReturnType<typeof vehicles>, zoom: number) => {
    const sizing = resolveMarkerSizing(config)
    return renderedMarkerPixels(sizing.baseScale, metersPerPixelAtLatitude(zoom, 52), sizing.zoomScaling)
  }

  it('knows the real size of every model', async () => {
    for (const { id } of MODELS) {
      const size = new Box3().setFromObject(await load(glbMarkerModelUrl(id))).getSize(new Vector3())
      const measured = Math.max(size.x, size.y, size.z)
      expect(Math.abs(modelSizeMeters(id)! - measured) / measured, id).toBeLessThan(0.01)
    }
  })

  it('groups vehicles at their real size, and leaves towers and shapes as they were', () => {
    for (const type of ['Ground', 'Sea', 'Air']) {
      const config = vehicles({ 'Vehicles::Type': type })
      expect(groupsMarkers(config), type).toBe(true)
      expect(resolveMarkerSizing(config).baseScale, type).toBe(modelSizeMeters(config.primitive))
    }
    for (const shape of ['Telecom tower', 'Sphere', 'Cube', 'Cone']) {
      const config = points({ '3D shape': shape })
      expect(groupsMarkers(config), shape).toBe(false)
      expect(resolveMarkerSizing(config).baseScale, shape).toBe(config.localBaseScale)
      expect(resolveMarkerSizing(config).zoomScaling.enabled, shape).toBe(config.adaptiveZoomScaling)
    }
  })

  it('keeps a bicycle as readable as a liner when zoomed out, and true to scale up close', () => {
    const bicycle = vehicles({ 'Vehicles::Ground model': 'Bicycle' })
    const liner = vehicles({ 'Vehicles::Type': 'Sea', 'Vehicles::Sea model': 'Ocean liner' })
    expect(pixels(bicycle, 4)).toBeCloseTo(32, 0)
    expect(pixels(liner, 4)).toBeLessThan(50)
    expect(pixels(liner, 17)).toBeGreaterThan(pixels(bicycle, 17) * 10)
  })

  it('lets Size set how large vehicles are when zoomed out', () => {
    const at = (size: number) => pixels(vehicles({ 'Vehicles::Size': ((size - 0.2) / 7.8) * 100 }), 8)
    expect(at(1.2)).toBeCloseTo(32, 0)
    expect(at(2.4)).toBeCloseTo(64, 0)
  })
})

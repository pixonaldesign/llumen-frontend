import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { liveMapScene } from '../src/asset-builder/liveMapScene'
import { buildMarkerClusters, clusterLevelForZoom, ClusterMotion } from '../src/asset-builder/map3d/markerClusters'
import { aircraftModelForType } from '../src/asset-builder/map3d/modelCatalog'
import { prepareClusterInstances, type PreparedMarkerInstance } from '../src/asset-builder/map3d/instancedMarkers'
import type { VizPoint } from '../src/asset-builder/map3d/types'
import { defaultMapColumn } from '../src/asset-builder/mapDummyData'
import { getMapVisualSrc } from '../src/asset-builder/mapVisualAssets'
import { vehicleMarkers } from '../src/asset-builder/vehicleLayer'
import { visualTypesForCategory } from '../src/asset-builder/visualCatalog'
import { fieldsForVisual, isFieldVisible, settingsNavSections } from '../src/asset-builder/visualSettingsCatalog'
import { asSettings } from './vehicleSettings'

const DATA = { table: null, categories: [], range: { min: 0, max: 100 } }
const scene = (changed: Record<string, unknown> = {}) => liveMapScene('vehicles', asSettings('vehicles', changed), {}, DATA)!
const layer = (changed: Record<string, unknown> = {}) => scene(changed).vehicles!
const AIR = { 'Vehicles::Type': 'Air' }

const row = (properties: Record<string, unknown>): VizPoint => ({ id: 'a', lng: 4, lat: 52, properties })
const draw = (properties: Record<string, unknown>, changed: Record<string, unknown> = {}) => {
  const { points, vehicles } = vehicleMarkers([row(properties)], layer(changed))
  return { point: points[0]!, item: vehicles.items[0]!, velocity: vehicles.velocity?.[0], vehicles }
}

const sample = (file: string) =>
  JSON.parse(readFileSync(join(__dirname, `../src/asset-builder/map3d/geo/samples/${file}.json`), 'utf8')) as {
    columns: { name: string }[]
  }

describe('Vehicles visual type', () => {
  it('sits next to Points in the picker, with its own image', () => {
    const ids = visualTypesForCategory('map-layer').map(({ id }) => id)
    expect(ids.indexOf('vehicles')).toBe(ids.indexOf('points') + 1)
    expect(existsSync(join(__dirname, '../public/asset-builder/map-types/vehicles.png'))).toBe(true)
    expect(getMapVisualSrc('vehicles')).toMatch(/map-types\/vehicles\.png$/)
  })

  it('shows the tabs that apply to each Type', () => {
    const tabs = (type: string) => settingsNavSections('vehicles', asSettings('vehicles', { 'Vehicles::Type': type })).flatMap((s) => s.tabs)
    for (const type of ['Ground', 'Sea']) {
      expect(tabs(type), type).toEqual(expect.arrayContaining(['Stems', 'Ground disc', 'Grouping']))
      expect(tabs(type), type).not.toEqual(expect.arrayContaining(['Altitude']))
      expect(tabs(type), type).not.toContain('Movement')
    }
    expect(tabs('Air')).toEqual(expect.arrayContaining(['Altitude', 'Movement', 'Grouping']))
    expect(tabs('Air')).not.toContain('Stems')
    expect(tabs('Air')).not.toContain('Ground disc')
    expect(tabs('Air')).not.toContain('Zoom Scaling')
  })

  it('offers one model list at a time', () => {
    for (const type of ['Ground', 'Sea', 'Air']) {
      const value = asSettings('vehicles', { 'Vehicles::Type': type })
      const shown = fieldsForVisual('vehicles').filter((o) => o.label === 'Model' && isFieldVisible(o, value))
      expect(shown.map((o) => o.name)).toEqual([`${type} model`])
    }
  })

  it('starts every mapping field on a column its table has', () => {
    const tables = { Ground: 'points-amsterdam-vehicles', Sea: 'vehicles-amsterdam-watercraft', Air: 'vehicles-amsterdam-aircraft' }
    for (const [type, file] of Object.entries(tables)) {
      const value = asSettings('vehicles', { 'Vehicles::Type': type })
      const columns = sample(file).columns.map(({ name }) => name)
      for (const o of fieldsForVisual('vehicles').filter((o) => o.group === 'Mapping' && o.type === 'field' && isFieldVisible(o, value))) {
        expect(columns, `${type} ${o.name}`).toContain(defaultMapColumn('vehicles', 'Mapping', o.name))
      }
    }
  })

  it('swaps its data and starting model with the Type', () => {
    expect(scene()).toMatchObject({ datasetId: 'amsterdam_ground_vehicles', config: { primitive: 'sedan' } })
    expect(scene({ 'Vehicles::Type': 'Sea' })).toMatchObject({ datasetId: 'amsterdam_watercraft', config: { primitive: 'ship-small' } })
    expect(scene(AIR)).toMatchObject({ datasetId: 'amsterdam_aircraft', config: { primitive: 'narrow-body' } })
  })
})

describe('aircraft', () => {
  it('picks a model from the ICAO type code', () => {
    const codes = { A388: 'superjumbo', B738: 'narrow-body', b77w: 'wide-body', B744: 'humpback-jumbo', E190: 'regional-jet', DH8D: 'turboprop', C172: 'light-aircraft', EC35: 'helicopter', F16: 'multirole-fighter' }
    for (const [code, model] of Object.entries(codes)) expect(aircraftModelForType(code), code).toBe(model)
    expect(aircraftModelForType('ZZZZ')).toBeNull()
    expect(aircraftModelForType('')).toBeNull()
  })

  it('falls back to the chosen model, which draws every aircraft once no type is mapped', () => {
    const helicopter = { ...AIR, 'Vehicles::Air model': 'Helicopter' }
    expect(draw({ aircraft_type: 'A388' }, helicopter).item.model).toBe('superjumbo')
    expect(draw({ aircraft_type: 'ZZZZ' }, helicopter).item.model).toBe('helicopter')
    expect(draw({ aircraft_type: 'A388' }, { ...helicopter, 'Mapping::Aircraft type': '' }).item).toMatchObject({ model: 'helicopter', scale: 1 })
  })

  it('flies at its altitude in the chosen unit and scale', () => {
    const at = (changed = {}) => draw({ altitude_ft: 10_000 }, { ...AIR, ...changed }).item.altitude
    expect(at()).toBeCloseTo(3048)
    expect(at({ 'Altitude::Unit': 'Metres' })).toBe(10_000)
    expect(at({ 'Altitude::Altitude scale': 100 })).toBeCloseTo(3048 * 5)
    expect(at({ 'Altitude::Use altitude': false })).toBe(0)
  })

  it('moves along its heading at its ground speed, unless movement is off', () => {
    const east = draw({ bearing: 90, ground_speed_kt: 100 }, AIR).velocity!
    expect(east[0]).toBeCloseTo(51.44, 1)
    expect(east[1]).toBeCloseTo(0)
    expect(draw({ bearing: 0, ground_speed_kt: 100 }, AIR).velocity![1]).toBeCloseTo(-51.44, 1)
    expect(draw({ bearing: 90, ground_speed_kt: 100 }, { ...AIR, 'Movement::Speed unit': 'm/s' }).velocity![0]).toBeCloseTo(100)
    expect(draw({ bearing: 90, ground_speed_kt: 100 }, { ...AIR, 'Movement::Move between updates': false }).velocity).toBeUndefined()
    expect(draw({ ground_speed_kt: 100 }, AIR).velocity!.map(Math.abs)).toEqual([0, 0, 0])
  })

  it('tips its nose with its climb only below 10,000 ft', () => {
    const pitch = (altitude_ft: number, vertical_speed_fpm: number) =>
      draw({ altitude_ft, vertical_speed_fpm, ground_speed_kt: 150, bearing: 0 }, AIR).item.pitch
    expect(pitch(3000, 2000)).toBeGreaterThan(0.05)
    expect(pitch(3000, -700)).toBeLessThan(-0.02)
    expect(pitch(30_000, 2000)).toBe(0)
  })

  it('brings every aircraft to the latest report before they set off', () => {
    const row = (id: string, position_time: string): VizPoint => ({ id, lng: 4, lat: 0, properties: { bearing: 90, ground_speed_kt: 216, position_time } })
    const rows = [row('a', '2026-12-17T14:00:00Z'), row('b', '2026-12-17T14:00:10Z')]
    const [early, late] = vehicleMarkers(rows, layer(AIR)).points
    expect(late!.lng).toBe(4)
    expect((early!.lng - 4) * 111_320).toBeCloseTo(1111.2, 0)
    expect(vehicleMarkers(rows, layer({ ...AIR, 'Movement::Move between updates': false })).points[0]!.lng).toBe(4)
  })
})

describe('vehicle settings', () => {
  it('raises vehicles on stems, and drops aircraft lines only in the air', () => {
    expect(draw({})).toMatchObject({ item: { altitude: 0 }, vehicles: { line: null } })
    const raised = draw({}, { 'Stems::Show stems': true })
    expect(raised.item.altitude).toBeCloseTo(80)
    expect(raised.vehicles.line).toBe('stem')
    expect(draw({}, { ...AIR, 'Altitude::Drop lines': true }).vehicles).toMatchObject({ line: 'drop', disc: null, groundShadows: true })
  })

  it('draws a dashed ring on the ground by default', () => {
    expect(layer().disc).toMatchObject({ fill: 'None', dashed: true })
    expect(layer().disc!.radius).toBeCloseTo(1.2)
    expect(layer({ 'Ground disc::Show ground disc': false }).disc).toBeNull()
  })

  it('turns to the mapped heading, or the bearing column without one', () => {
    expect(draw({ bearing: 10, course: 200 }, { 'Mapping::Heading': 'course' }).item.bearing).toBe(200)
    expect(draw({ bearing: 10 }, { 'Mapping::Heading': '' }).item.bearing).toBe(10)
  })

  it('scales vehicles by a column through the stops', () => {
    const bySpeed = { 'Vehicles::Size by data': 'speed_kmh' }
    expect(draw({ speed_kmh: 50 }).item.scale).toBe(1)
    expect(draw({ speed_kmh: 50 }, bySpeed).item.scale).toBeCloseTo(1.5)
    expect(draw({}, bySpeed).item.scale).toBe(1)
  })

  it('marks groups the way the indicator says', () => {
    const grouping = (indicator: string) => layer({ 'Grouping::Grouped indicator': indicator }).grouping
    expect(grouping('Count')).toMatchObject({ count: true, ring: false })
    expect(grouping('Ring + count')).toMatchObject({ count: true, ring: true })
    expect(grouping('Ring')).toMatchObject({ count: false, ring: true })
    expect(grouping('None')).toMatchObject({ count: false, ring: false })
    expect(layer({ 'Grouping::Group nearby vehicles': false }).grouping).toBeNull()
  })
})

describe('moving groups', () => {
  const leaf = (x: number, altitude: number, colorValue: number): PreparedMarkerInstance => ({
    x, y: altitude, z: 0, sx: 2, sy: 2, sz: 2, yaw: 0, colorR: 1, colorG: 1, colorB: 1, opacity: 1,
    adaptiveSize: 1, scaleCap: 1, bevelRadius: 0, altitude, colorValue,
  })
  const leaves = [leaf(0, 1000, 0), leaf(10, 3000, 1)]
  const tree = () => buildMarkerClusters(leaves, (zoom) => (zoom < 10 ? 100 : 0))

  it('keeps every vehicle apart when grouping is off', () => {
    expect(buildMarkerClusters([leaf(0, 0, 0), leaf(0, 0, 0)], null).levels.every((ids) => ids.length === 2)).toBe(true)
  })

  it('draws a group at its mean altitude and size, colored by the mean or highest value', () => {
    const group = (value?: 'Highest') => prepareClusterInstances(leaves, tree(), 'value', ['#000000', '#ffffff'], value)[2]!
    expect(group()).toMatchObject({ altitude: 2000, sx: 2, adaptiveSize: 1 })
    expect(group('Highest').colorR).toBeCloseTo(1)
    expect(group().colorR).toBeLessThan(0.9)
  })

  it('carries groups along with their members, even while one is opening', () => {
    const built = tree()
    const nodes = prepareClusterInstances(leaves, built, 'none', [])
    const motion = new ClusterMotion(built, nodes, nodes.map((node) => node.yaw), clusterLevelForZoom(5))
    const move = () => motion.drift((i) => (i === 0 ? [100, 0, 0] : [300, 0, -5000]))
    move()
    expect(nodes[2]).toMatchObject({ x: 205, altitude: 500 })
    motion.setTarget(clusterLevelForZoom(15), 0, () => true)
    move()
    motion.step(10_000)
    expect(nodes[0]).toMatchObject({ x: 200, altitude: 1000 })
    expect(nodes[1]).toMatchObject({ x: 610, altitude: 0 })
  })
})

/**
 * Bakes Madagascar's regions and districts into the Madagascar demo's map data.
 *
 *     node scripts/bake-madagascar.mjs
 *
 * Source: geoBoundaries gbOpen (pinned snapshot below). ADM2 is the 119 districts of the national disaster office
 * (BNGRC) and OCHA, CC BY 3.0 IGO; ADM1 is OpenStreetMap's 22 regions, ODbL, used only to say which region each
 * district is in. Writes `src/llumen-assistant/madagascar/mdgGeo.ts`.
 *
 * - The 2021 split of Vatovavy-Fitovinany is rebuilt from its districts, giving today's 23 regions. Vohipeno sits
 *   on the region border the two datasets draw differently, so those six districts are assigned by name.
 * - Antananarivo's six arrondissements are merged into the district they make up, Antananarivo Renivohitra.
 * - Shapes are simplified for a whole-island map: about 2.5 km for regions and 1.5 km for districts (a pixel or two at the
 *   zooms each is seen), without islets.
 */
import { execFileSync, execSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'src/llumen-assistant/madagascar/mdgGeo.ts')
const SNAPSHOT = 'https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/MDG'
const REGION_INTERVAL_M = 2500
const DISTRICT_INTERVAL_M = 1500
/** Keeps Nosy Be and Sainte Marie; the coast's hundreds of islets would weigh more than the mainland. */
const MIN_ISLAND_KM2 = 20
/** About 100 m, below what either simplification keeps. */
const DECIMALS = 3

const SPLIT = {
  Mananjary: 'Vatovavy',
  'Nosy-Varika': 'Vatovavy',
  Ifanadiana: 'Vatovavy',
  'Manakara Atsimo': 'Fitovinany',
  Vohipeno: 'Fitovinany',
  Ikongo: 'Fitovinany',
}
/** The names English-language sources use. */
const REGION_NAMES = { 'Matsiatra Ambony': 'Haute Matsiatra' }

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'mdg-bake-'))
const file = (name) => path.join(work, name)

async function download(level) {
  const url = `${SNAPSHOT}/${level}/geoBoundaries-MDG-${level}_simplified.geojson`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  fs.writeFileSync(file(`${level}.geojson`), Buffer.from(await response.arrayBuffer()))
}

/* Installed beside the downloads and run through node, not a shell, which would mangle the expressions' quotes on Windows. */
execSync(`npm install --prefix "${work}" --no-save --silent mapshaper@0.6`, { stdio: 'inherit' })
const MAPSHAPER = path.join(work, 'node_modules/mapshaper/bin/mapshaper')
function mapshaper(args) {
  execFileSync(process.execPath, [MAPSHAPER, ...args], { stdio: ['ignore', 'ignore', 'inherit'] })
}

await Promise.all([download('ADM1'), download('ADM2')])

/* Each district, with its region and the district name the arrondissements merge into. */
const assign = [
  `district = /Arrondissement/.test(shapeName) ? 'Antananarivo Renivohitra' : shapeName`,
  `region = (${JSON.stringify(SPLIT)})[shapeName] || (${JSON.stringify(REGION_NAMES)})[region_shapeName] || region_shapeName`,
].join('; ')
mapshaper([
  '-i', file('ADM2.geojson'), 'name=districts',
  '-i', file('ADM1.geojson'), 'name=regions',
  '-join', 'target=districts', 'source=regions', 'largest-overlap', 'fields=shapeName', 'prefix=region_',
  '-target', 'districts',
  '-each', assign,
  '-dissolve2', 'district', 'copy-fields=region',
  '-o', file('districts-raw.json'), 'format=geojson',
])
for (const [level, interval, field, extra] of [
  ['districts', DISTRICT_INTERVAL_M, 'district', ['copy-fields=region']],
  ['regions', REGION_INTERVAL_M, 'region', []],
]) {
  mapshaper([
    '-i', file('districts-raw.json'),
    '-dissolve2', field, ...extra,
    '-filter-islands', `min-area=${MIN_ISLAND_KM2}km2`, 'remove-empty',
    '-simplify', `interval=${interval}`, 'keep-shapes',
    '-filter-slivers',
    '-each', 'cx = $.innerX; cy = $.innerY; areaKm2 = Math.round($.area / 1e6)',
    '-o', file(`${level}.json`), 'format=geojson', `precision=${10 ** -DECIMALS}`,
  ])
}

const slug = (name) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const round = (value) => Number(value.toFixed(DECIMALS))
/** Outer rings only: districts and regions have no holes worth drawing at this scale. */
function rings(geometry) {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  return polygons.map((polygon) => polygon[0].map(([lng, lat]) => [round(lng), round(lat)]))
}
const read = (level) => JSON.parse(fs.readFileSync(file(`${level}.json`), 'utf8')).features

const regions = read('regions')
  .map((f) => ({ id: slug(f.properties.region), name: f.properties.region, center: [round(f.properties.cx), round(f.properties.cy)], areaKm2: f.properties.areaKm2, rings: rings(f.geometry) }))
  .sort((a, b) => a.name.localeCompare(b.name))
const districts = read('districts')
  .map((f) => ({
    id: slug(f.properties.district),
    name: f.properties.district,
    region: slug(f.properties.region),
    center: [round(f.properties.cx), round(f.properties.cy)],
    areaKm2: f.properties.areaKm2,
    rings: rings(f.geometry),
  }))
  .sort((a, b) => a.region.localeCompare(b.region) || a.name.localeCompare(b.name))

if (regions.length !== 23) throw new Error(`Expected 23 regions, got ${regions.length}`)
if (districts.length !== 114) throw new Error(`Expected 114 districts (119 less five merged arrondissements), got ${districts.length}`)

const list = (items) => `[\n${items.map((item) => `  ${JSON.stringify(item)},`).join('\n')}\n]`
fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(
  OUT,
  `/**
 * Madagascar's 23 regions and 114 districts, baked by \`scripts/bake-madagascar.mjs\`; do not edit by hand.
 * Boundaries: geoBoundaries (BNGRC and OCHA districts, CC BY 3.0 IGO; OpenStreetMap regions, ODbL).
 */
import type { LngLat } from '../realEstate/estateGeo'

export type MdgRegionId = ${regions.map((r) => `'${r.id}'`).join(' | ')}

export type MdgRegion = { id: MdgRegionId; name: string; center: LngLat; areaKm2: number; rings: LngLat[][] }
export type MdgDistrict = { id: string; name: string; region: MdgRegionId; center: LngLat; areaKm2: number; rings: LngLat[][] }

export const MDG_REGIONS: MdgRegion[] = ${list(regions)}

export const MDG_DISTRICTS: MdgDistrict[] = ${list(districts)}
`,
)
fs.rmSync(work, { recursive: true, force: true })
const kb = (fs.statSync(OUT).size / 1024).toFixed(0)
console.log(`Wrote ${path.relative(ROOT, OUT)}: ${regions.length} regions, ${districts.length} districts, ${kb} KB`)

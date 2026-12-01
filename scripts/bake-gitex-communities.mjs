/**
 * Bakes Dubai Municipality's community sheet (communities.xlsx) into the GITEX demo's map data.
 *
 *     node scripts/bake-gitex-communities.mjs ~/Downloads/communities.xlsx
 *
 * Writes `public/llumen-assets/gitex/communities.geojson` (one polygon per community, `id` = comm_num) and
 * `src/llumen-assistant/gitex/gitexCommunities.ts` (names, types, centres, areas and bounds for the UI).
 *
 * Excel cuts every cell at 32,767 characters. Six shapes were cut: three still have a whole WKT, which is
 * used instead; Umm Suqeim Second and Al Wajeha Al Bahriah lost only a closing stretch, which a straight
 * edge restores; Nakhlat Jabal Ali lost its western side, which is the Palm-shaped notch in Al Wajeha Al
 * Bahriah's outline, so that border is walked back to close it.
 */
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const GEOJSON_OUT = path.join(ROOT, 'public/llumen-assets/gitex/communities.geojson')
const OUTLINE_OUT = path.join(ROOT, 'public/llumen-assets/gitex/dubai-outline.geojson')
/** The emirate's outline is traced on a grid this fine (about 40 m), then smoothed. */
const OUTLINE_CELL_DEG = 0.0004
const OUTLINE_SIMPLIFY_DEG = 0.0003
const TS_OUT = path.join(ROOT, 'src/llumen-assistant/gitex/gitexCommunities.ts')
/** About 3 m: below what the map can show at the zoom a community fills the screen. */
const SIMPLIFY_DEG = 0.00003
const DECIMALS = 5
const PALM = 501
const WATERFRONT = 502

/** The named entries of a zip archive, inflated. */
function unzip(file) {
  const buf = fs.readFileSync(file)
  let eocd = buf.length - 22
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd -= 1
  const count = buf.readUInt16LE(eocd + 10)
  let at = buf.readUInt32LE(eocd + 16)
  const entries = {}
  for (let i = 0; i < count; i += 1) {
    const method = buf.readUInt16LE(at + 10)
    const size = buf.readUInt32LE(at + 20)
    const nameLen = buf.readUInt16LE(at + 28)
    const extraLen = buf.readUInt16LE(at + 30)
    const commentLen = buf.readUInt16LE(at + 32)
    const local = buf.readUInt32LE(at + 42)
    const name = buf.toString('utf8', at + 46, at + 46 + nameLen)
    const dataAt = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28)
    const raw = buf.subarray(dataAt, dataAt + size)
    entries[name] = method === 8 ? zlib.inflateRawSync(raw) : raw
    at += 46 + nameLen + extraLen + commentLen
  }
  return entries
}

const unescapeXml = (text) =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')

function readSheet(file) {
  const zip = unzip(file)
  const shared = zip['xl/sharedStrings.xml'].toString('utf8')
  const strings = [...shared.matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
    unescapeXml([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join('')),
  )
  const sheet = zip['xl/worksheets/sheet1.xml'].toString('utf8')
  const rows = []
  for (const row of sheet.matchAll(/<row [^>]*>([\s\S]*?)<\/row>/g)) {
    const cells = {}
    for (const c of row[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const value = (c[3] ?? '').match(/<v>([\s\S]*?)<\/v>/)?.[1]
      if (value === undefined) continue
      cells[c[1]] = /t="s"/.test(c[2]) ? strings[Number(value)] : /t="str"/.test(c[2]) ? unescapeXml(value) : Number(value)
    }
    rows.push(cells)
  }
  const [header, ...body] = rows
  const col = Object.fromEntries(Object.entries(header).map(([letter, name]) => [name, letter]))
  return body.map((cells) => ({
    num: cells[col.comm_num],
    name: cells[col.cname_e],
    type: cells[col.district_type],
    lat: cells[col.centroid_lat],
    lon: cells[col.centroid_lon],
    wkt: cells[col.geometry_wkt] ?? '',
    geojson: cells[col.geometry_geojson] ?? '',
  }))
}

const parsePoints = (text) => [...text.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])])

/** Rings of a WKT polygon, or null when the text was cut before it closed. */
function parseWkt(wkt) {
  const body = wkt.match(/^POLYGON\s*\(\((.*)\)\)\s*$/s)
  if (!body) return null
  return body[1].split(/\)\s*,\s*\(/).map(parsePoints)
}

const dist = ([ax, ay], [bx, by]) => Math.hypot((ax - bx) * Math.cos((25 * Math.PI) / 180), ay - by)

const LON_SCALE = Math.cos((25 * Math.PI) / 180)

/**
 * Points on a curve round `center` from `from` to `to`, turning anticlockwise, with the radius eased
 * between the two ends; neither end is included.
 */
function arc(center, from, to, steps) {
  const polar = ([x, y]) => {
    const dx = (x - center[0]) * LON_SCALE
    const dy = y - center[1]
    return [Math.atan2(dy, dx), Math.hypot(dx, dy)]
  }
  const [a0, r0] = polar(from)
  let [a1, r1] = polar(to)
  if (a1 <= a0) a1 += Math.PI * 2
  const out = []
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps
    const angle = a0 + (a1 - a0) * t
    const radius = r0 + (r1 - r0) * t
    out.push([center[0] + (Math.cos(angle) * radius) / LON_SCALE, center[1] + Math.sin(angle) * radius])
  }
  return out
}

/**
 * Nakhlat Jabal Ali and Al Wajeha Al Bahriah both lost the border they share, west of the Palm. The
 * points that survive (the Palm's northern tip, Al Wajeha's first point, and the point where Al Wajeha's
 * coast meets the Palm's base) all sit about 4.3 km from the Palm's centroid, so both are closed with the
 * same curve through them. Al Wajeha's ring was cut while tracing the island off its coast; it is ended
 * where its coast reaches the Palm, before that detour.
 */
function repairPalmBorder(raw, palmRow, repaired) {
  const palm = raw.get(PALM)
  const waterfront = raw.get(WATERFRONT)
  if (Array.isArray(palm) || Array.isArray(waterfront)) return
  const center = [palmRow.lon, palmRow.lat]
  const ring = waterfront.cut
  let base = -1
  for (let i = 0; i < ring.length; i += 1) {
    if (ring[i][1] < center[1] && (base < 0 || ring[i][0] > ring[base][0])) base = i
  }
  const start = ring[0]
  const baseAt = ring[base]
  const border = arc(center, start, baseAt, 48)
  raw.set(WATERFRONT, [[...ring.slice(0, base + 1), ...border.slice().reverse(), start]])
  const cut = palm.cut
  raw.set(PALM, [[...cut, start, ...border, baseAt, cut[0]]])
  const km = (point) => (dist(point, center) * 111).toFixed(2)
  repaired.push(
    `${WATERFRONT}: ended at its coast's meeting with the Palm ${baseAt} (${km(baseAt)} km from the Palm's centre), closed along the shared curve`,
    `${PALM}: closed along the shared curve (tip ${km(cut[cut.length - 1])} km, Al Wajeha start ${km(start)} km)`,
  )
}

/** Ramer–Douglas–Peucker on an open polyline; keeps both ends. */
function simplifyLine(points, tolerance) {
  if (points.length < 3) return points
  const keep = new Uint8Array(points.length)
  keep[0] = keep[points.length - 1] = 1
  const stack = [[0, points.length - 1]]
  const segDist = (a, b, p) => {
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = dx * dx + dy * dy
    const t = len ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len)) : 0
    return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy))
  }
  while (stack.length) {
    const [a, b] = stack.pop()
    let max = 0
    let index = -1
    for (let i = a + 1; i < b; i += 1) {
      const d = segDist(points[a], points[b], points[i])
      if (d > max) {
        max = d
        index = i
      }
    }
    if (max > tolerance) {
      keep[index] = 1
      stack.push([a, index], [index, b])
    }
  }
  return points.filter((_, i) => keep[i])
}

/** A closed ring, simplified and rounded; the first point repeats at the end, as GeoJSON wants. */
function cleanRing(ring) {
  const open = dist(ring[0], ring[ring.length - 1]) < 1e-9 ? ring.slice(0, -1) : ring
  const simple = simplifyLine([...open, open[0]], SIMPLIFY_DEG)
  const factor = 10 ** DECIMALS
  const rounded = simple.map(([x, y]) => [Math.round(x * factor) / factor, Math.round(y * factor) / factor])
  return rounded.filter((p, i) => i === 0 || p[0] !== rounded[i - 1][0] || p[1] !== rounded[i - 1][1])
}

/** Planar shoelace area in km², with longitude scaled to Dubai's latitude. */
function areaKm2(ring) {
  const kx = 111.32 * Math.cos((25.1 * Math.PI) / 180)
  const ky = 110.57
  let sum = 0
  for (let i = 0; i < ring.length - 1; i += 1) {
    sum += ring[i][0] * kx * ring[i + 1][1] * ky - ring[i + 1][0] * kx * ring[i][1] * ky
  }
  return Math.abs(sum) / 2
}

/**
 * Dubai's outer boundary, as the union of every community: they are filled onto a grid (with one cell's
 * closing, so the hairline gaps between neighbours fill), and the grid's outer edges traced into rings.
 * The map masks everything outside it, and outside the communities the filters keep.
 */
function traceOutline(features) {
  const all = features.flatMap((feature) => feature.geometry.coordinates[0])
  const west = Math.min(...all.map((p) => p[0])) - 0.01
  const south = Math.min(...all.map((p) => p[1])) - 0.01
  const cols = Math.ceil((Math.max(...all.map((p) => p[0])) + 0.01 - west) / OUTLINE_CELL_DEG)
  const rows = Math.ceil((Math.max(...all.map((p) => p[1])) + 0.01 - south) / OUTLINE_CELL_DEG)
  let grid = new Uint8Array(cols * rows)
  for (const feature of features) {
    const ring = feature.geometry.coordinates[0]
    for (let row = 0; row < rows; row += 1) {
      const y = south + (row + 0.5) * OUTLINE_CELL_DEG
      const xs = []
      for (let i = 0; i < ring.length - 1; i += 1) {
        const [x0, y0] = ring[i]
        const [x1, y1] = ring[i + 1]
        if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0))
      }
      xs.sort((a, b) => a - b)
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(0, Math.round((xs[k] - west) / OUTLINE_CELL_DEG))
        const to = Math.min(cols, Math.round((xs[k + 1] - west) / OUTLINE_CELL_DEG))
        grid.fill(1, row * cols + from, row * cols + to)
      }
    }
  }
  const morph = (source, grow) => {
    const out = new Uint8Array(source.length)
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        let hit = !grow
        for (let dy = -1; dy <= 1 && hit !== grow; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            const r = row + dy
            const c = col + dx
            const filled = r >= 0 && r < rows && c >= 0 && c < cols && source[r * cols + c] === 1
            if (filled === grow) {
              hit = grow
              break
            }
          }
        }
        out[row * cols + col] = hit ? 1 : 0
      }
    }
    return out
  }
  grid = morph(morph(grid, true), false)
  const filled = (row, col) => row >= 0 && row < rows && col >= 0 && col < cols && grid[row * cols + col] === 1
  /* Directed cell edges with the filled side on the left; each grid corner leads to the next. */
  const next = new Map()
  const key = (x, y) => y * (cols + 1) + x
  const link = (x0, y0, x1, y1) => {
    const from = key(x0, y0)
    const list = next.get(from) ?? []
    list.push(key(x1, y1))
    next.set(from, list)
  }
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      if (!filled(row, col)) continue
      if (!filled(row - 1, col)) link(col, row, col + 1, row)
      if (!filled(row, col + 1)) link(col + 1, row, col + 1, row + 1)
      if (!filled(row + 1, col)) link(col + 1, row + 1, col, row + 1)
      if (!filled(row, col - 1)) link(col, row + 1, col, row)
    }
  }
  const rings = []
  const step = (from) => {
    const options = next.get(from)
    const to = options.pop()
    if (!options.length) next.delete(from)
    return to
  }
  for (const start of [...next.keys()]) {
    while (next.has(start)) {
      const loop = [start]
      let at = step(start)
      while (at !== start) {
        loop.push(at)
        at = step(at)
      }
      const points = [...loop, start].map((k) => [west + (k % (cols + 1)) * OUTLINE_CELL_DEG, south + Math.floor(k / (cols + 1)) * OUTLINE_CELL_DEG])
      let signed = 0
      for (let i = 0; i < points.length - 1; i += 1) signed += points[i][0] * points[i + 1][1] - points[i + 1][0] * points[i][1]
      /* Rows grow northwards, so outer edges (filled on the left) run anticlockwise: positive area. */
      if (signed > 0 && Math.abs(signed) / 2 > 4e-6) rings.push(points)
    }
  }
  const factor = 10 ** DECIMALS
  return rings.map((ring) =>
    simplifyLine(ring, OUTLINE_SIMPLIFY_DEG).map(([x, y]) => [Math.round(x * factor) / factor, Math.round(y * factor) / factor]),
  )
}

const titleCase = (name) =>
  name
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\.(?=\S)/g, '. ')
    .toLowerCase()
    .replace(/(^|[\s(/-])([a-z])/g, (_, lead, letter) => lead + letter.toUpperCase())
    .replace(/'([A-Z])/g, (_, letter) => `'${letter.toLowerCase()}`)

function main() {
  const file = process.argv[2]
  if (!file) throw new Error('Usage: node scripts/bake-gitex-communities.mjs <communities.xlsx>')
  const rows = readSheet(file)
  const raw = new Map()
  const repaired = []
  for (const row of rows) {
    let rings = null
    try {
      const geometry = JSON.parse(row.geojson)
      if (geometry.type === 'Polygon') rings = geometry.coordinates
    } catch {
      rings = parseWkt(row.wkt)
      if (rings) repaired.push(`${row.num} ${row.name}: whole WKT`)
    }
    raw.set(row.num, rings ?? { cut: parsePoints(row.wkt) })
  }

  repairPalmBorder(raw, rows.find((row) => row.num === PALM), repaired)
  for (const [num, rings] of raw) {
    if (Array.isArray(rings)) continue
    raw.set(num, [[...rings.cut, rings.cut[0]]])
    repaired.push(`${num}: closed with a straight edge`)
  }

  const features = []
  const index = []
  for (const row of rows) {
    const rings = raw.get(row.num).map(cleanRing).filter((ring) => ring.length >= 4)
    const outer = rings[0]
    const lons = outer.map((p) => p[0])
    const lats = outer.map((p) => p[1])
    const area = areaKm2(outer) - rings.slice(1).reduce((sum, ring) => sum + areaKm2(ring), 0)
    features.push({
      type: 'Feature',
      id: row.num,
      properties: { id: row.num, name: titleCase(row.name), type: row.type },
      geometry: { type: 'Polygon', coordinates: rings },
    })
    index.push({
      id: row.num,
      name: titleCase(row.name),
      type: row.type,
      center: [Number(row.lon.toFixed(5)), Number(row.lat.toFixed(5))],
      areaKm2: Number(area.toFixed(2)),
      bounds: [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)],
    })
  }

  fs.mkdirSync(path.dirname(GEOJSON_OUT), { recursive: true })
  fs.writeFileSync(GEOJSON_OUT, JSON.stringify({ type: 'FeatureCollection', features }))
  const lines = index
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(
      (c) =>
        `  { id: ${c.id}, name: ${JSON.stringify(c.name)}, type: '${c.type}', center: [${c.center.join(', ')}], areaKm2: ${c.areaKm2}, bounds: [${c.bounds.join(', ')}] },`,
    )
  fs.writeFileSync(
    TS_OUT,
    `/**
 * Dubai Municipality's ${index.length} communities, from communities.xlsx (scripts/bake-gitex-communities.mjs).
 * Outlines are in public/llumen-assets/gitex/communities.geojson, keyed by the same \`id\` (comm_num).
 */
export type CommunityType = 'Emirati' | 'Non-Emirati'

export type Community = {
  id: number
  name: string
  type: CommunityType
  /** The sheet's centroid. */
  center: [number, number]
  areaKm2: number
  /** West, south, east, north. */
  bounds: [number, number, number, number]
}

/** Alphabetical. */
export const COMMUNITIES: Community[] = [
${lines.join('\n')}
]
`,
  )
  const outline = traceOutline(features)
  fs.writeFileSync(OUTLINE_OUT, JSON.stringify({ type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: outline.map((ring) => [ring]) } }))
  const kb = (fs.statSync(GEOJSON_OUT).size / 1024).toFixed(0)
  console.log(`${features.length} communities, ${kb} KB GeoJSON`)
  console.log(`outline: ${outline.length} rings, ${outline.reduce((n, r) => n + r.length, 0)} points, ${(fs.statSync(OUTLINE_OUT).size / 1024).toFixed(0)} KB`)
  for (const line of repaired) console.log(`  repaired ${line}`)
}

main()

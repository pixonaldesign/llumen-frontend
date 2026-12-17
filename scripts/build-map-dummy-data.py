"""Build the asset builder's map dummy data: one compact JSON table per map type.

Each table is what a map visual's field picker and SVG preview read
(`src/asset-builder/mapDummyData.ts`). The 3D visuals keep loading their full
files from `public/asset-builder/map3d/data`; their tables here are samples of
those same files, so the columns the picker offers are the properties the 3D
layer reads.

    python3 scripts/build-map-dummy-data.py fetch <download-dir>   # open data, once
    python3 scripts/build-map-dummy-data.py build <download-dir>   # write the tables

`fetch` downloads OpenFlights, Natural Earth, OpenStreetMap (Overpass),
Open-Meteo and adsb.lol extracts into <download-dir>. `build` also reads the llumen3Viz
clone at ~/Cursor/Map 3D (read only) and this repo's public map data.
Sources and licences: src/asset-builder/map3d/geo/samples/DATA_SOURCES.md.
"""

from __future__ import annotations

import csv
import json
import math
import sys
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "asset-builder" / "map3d" / "geo" / "samples"
PUBLIC = ROOT / "public" / "asset-builder" / "map3d" / "data"
MAP3D = Path.home() / "Cursor" / "Map 3D" / "public" / "data"
UA = {"User-Agent": "map-dummy-data-script/1.0"}

OPENFLIGHTS = "https://raw.githubusercontent.com/jpatokal/openflights/master/data/"
NATURAL_EARTH = (
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/"
    "ne_10m_populated_places_simple.geojson"
)
OVERPASS = "https://maps.mail.ru/osm/tools/overpass/api/interpreter"
# Dubai Metro Red Line (Centrepoint → UAE Exchange) on OpenStreetMap.
RED_LINE_RELATION = 12820285
STORM_DAY = "2024-04-16"
# Aircraft within 60 nautical miles of Schiphol.
AIRCRAFT = "https://api.adsb.lol/v2/lat/52.31/lon/4.76/dist/60"
AIRCRAFT_TYPES = ROOT / "src" / "asset-builder" / "map3d" / "aircraftTypes.json"


def get(url: str, data: bytes | None = None) -> bytes:
    req = urllib.request.Request(url, data=data, headers=UA)
    with urllib.request.urlopen(req, timeout=180) as res:
        return res.read()


def fetch(dl: Path) -> None:
    dl.mkdir(parents=True, exist_ok=True)
    for name in ("routes.dat", "airports.dat"):
        (dl / name).write_bytes(get(OPENFLIGHTS + name))
    (dl / "ne_places.geojson").write_bytes(get(NATURAL_EARTH))
    query = f"[out:json][timeout:90];relation({RED_LINE_RELATION});out body;>;out body qt;"
    (dl / "metro_lines.json").write_bytes(
        get(OVERPASS, urllib.parse.urlencode({"data": query}).encode())
    )
    # ERA5 10 m wind on a 0.5° grid over the Gulf, the day of the April 2024 UAE storm.
    lats = [23.0 + 0.5 * i for i in range(9)]
    lons = [51.0 + 0.5 * j for j in range(13)]
    grid = [(la, lo) for la in lats for lo in lons]
    wind = urllib.parse.urlencode(
        {
            "latitude": ",".join(str(la) for la, _ in grid),
            "longitude": ",".join(str(lo) for _, lo in grid),
            "start_date": STORM_DAY,
            "end_date": STORM_DAY,
            "hourly": "wind_speed_10m,wind_direction_10m,wind_gusts_10m",
            "wind_speed_unit": "ms",
            "timezone": "GMT",
        }
    )
    (dl / "wind_raw.json").write_bytes(get("https://archive-api.open-meteo.com/v1/archive?" + wind))
    # Surface currents off Dubai and Abu Dhabi on the same day (Copernicus SMOC via Open-Meteo).
    lats = [round(24.3 + 0.1 * i, 2) for i in range(16)]
    lons = [round(53.9 + 0.1 * j, 2) for j in range(17)]
    grid = [(la, lo) for la in lats for lo in lons]
    current = urllib.parse.urlencode(
        {
            "latitude": ",".join(str(la) for la, _ in grid),
            "longitude": ",".join(str(lo) for _, lo in grid),
            "start_date": STORM_DAY,
            "end_date": STORM_DAY,
            "hourly": "ocean_current_velocity,ocean_current_direction",
            "timezone": "GMT",
            "cell_selection": "sea",
        }
    )
    (dl / "current_raw.json").write_bytes(get("https://marine-api.open-meteo.com/v1/marine?" + current))
    (dl / "aircraft_raw.json").write_bytes(get(AIRCRAFT))


# ---- helpers -----------------------------------------------------------------


def r(x: float, n: int = 4) -> float:
    return float(round(x, n))


def point_wkt(lng: float, lat: float) -> str:
    return f"POINT ({lng:.4f} {lat:.4f})"


def haversine_km(a: tuple[float, float], b: tuple[float, float]) -> float:
    lng1, lat1 = map(math.radians, a)
    lng2, lat2 = map(math.radians, b)
    h = math.sin((lat2 - lat1) / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin((lng2 - lng1) / 2) ** 2
    return 2 * 6371.0 * math.asin(math.sqrt(h))


def stride_order(n: int, step: int) -> list[int]:
    """0, step, 2·step, …, then 1, step+1, …: the first rows spread over the whole set."""
    return [i for k in range(step) for i in range(k, n, step)]


def write(name: str, columns: list[tuple[str, str, str]], rows: list[list]) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    table = {
        "columns": [{"name": n, "label": label, "type": t} for n, label, t in columns],
        "rows": rows,
    }
    path = OUT / f"{name}.json"
    path.write_text(json.dumps(table, separators=(",", ":"), ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    print(f"{path.relative_to(ROOT)}  {len(rows)} rows  {path.stat().st_size / 1024:.1f} KB")


GEO = [
    ("lat", "Latitude", "number"),
    ("lng", "Longitude", "number"),
    ("geometry", "Coordinates", "geometry"),
]


def beaufort(ms: float) -> str:
    if ms < 3.4:
        return "Light"
    if ms < 8.0:
        return "Moderate"
    if ms < 13.9:
        return "Strong"
    return "Gale"


# ---- open data ---------------------------------------------------------------


def arcs(dl: Path) -> None:
    airports = {}
    with open(dl / "airports.dat", encoding="utf-8") as f:
        for row in csv.reader(f):
            iata = row[4]
            if len(iata) == 3:
                airports[iata] = {
                    "name": row[1],
                    "city": row[2],
                    "country": row[3],
                    "lat": float(row[6]),
                    "lng": float(row[7]),
                    "region": row[11].split("/")[0] if "/" in row[11] else "Other",
                }
    airlines: dict[str, set[str]] = defaultdict(set)
    with open(dl / "routes.dat", encoding="utf-8") as f:
        for row in csv.reader(f):
            if row[2] == "DXB" and row[4] in airports:
                airlines[row[4]].add(row[0])
    hub = airports["DXB"]
    top = sorted(airlines, key=lambda k: (-len(airlines[k]), k))[:48]
    region_label = {"Asia": "Asia", "Europe": "Europe", "Africa": "Africa", "America": "Americas",
                    "Australia": "Oceania", "Pacific": "Oceania", "Indian": "Asia"}
    rows = []
    for code in top:
        a = airports[code]
        rows.append([
            "DXB", hub["city"], code, a["city"], a["country"],
            region_label.get(a["region"], "Other"), len(airlines[code]),
            round(haversine_km((hub["lng"], hub["lat"]), (a["lng"], a["lat"]))),
            r(hub["lat"]), r(hub["lng"]), r(a["lat"]), r(a["lng"]),
            f"LINESTRING ({hub['lng']:.3f} {hub['lat']:.3f}, {a['lng']:.3f} {a['lat']:.3f})",
        ])
    write("arcs-dxb-routes", [
        ("origin", "Origin airport", "string"),
        ("origin_city", "Origin city", "string"),
        ("destination", "Destination airport", "string"),
        ("destination_city", "Destination city", "string"),
        ("destination_country", "Destination country", "string"),
        ("region", "Region", "string"),
        ("airlines", "Airlines on route", "number"),
        ("distance_km", "Distance (km)", "number"),
        ("origin_lat", "Origin latitude", "number"),
        ("origin_lng", "Origin longitude", "number"),
        ("destination_lat", "Destination latitude", "number"),
        ("destination_lng", "Destination longitude", "number"),
        ("route", "Route geometry", "geometry"),
    ], rows)


def links(dl: Path) -> None:
    data = json.loads((dl / "metro_lines.json").read_text(encoding="utf-8"))
    nodes = {e["id"]: e for e in data["elements"] if e["type"] == "node"}
    rel = next(e for e in data["elements"] if e["type"] == "relation" and e["id"] == RED_LINE_RELATION)
    stops = [nodes[m["ref"]] for m in rel["members"] if m["type"] == "node" and m["role"].startswith("stop")]
    rows = []
    chain = 0.0
    prev = None
    for i, n in enumerate(stops):
        tags = n.get("tags", {})
        here = (n["lon"], n["lat"])
        if prev:
            chain += haversine_km(prev, here)
        prev = here
        rows.append([
            tags.get("name:en") or tags.get("name", f"Stop {i + 1}"), "Red Line", i + 1,
            r(chain, 2), "Centrepoint → UAE Exchange",
            r(n["lat"], 5), r(n["lon"], 5), point_wkt(n["lon"], n["lat"]),
        ])
    write("links-dubai-metro-red", [
        ("station", "Station", "string"),
        ("line", "Line", "string"),
        ("sequence", "Stop sequence", "number"),
        ("chainage_km", "Distance along line (km)", "number"),
        ("direction", "Direction", "string"),
        *GEO,
    ], rows)


def discs(dl: Path) -> None:
    data = json.loads((dl / "ne_places.geojson").read_text(encoding="utf-8"))
    rows = []
    for f in data["features"]:
        lng, lat = f["geometry"]["coordinates"][:2]
        p = f["properties"]
        if not (46.0 <= lng <= 60.0 and 21.0 <= lat <= 30.5):
            continue
        kind = "Capital" if p["featurecla"] == "Admin-0 capital" else (
            "Emirate / province capital" if p["featurecla"].startswith("Admin-1") else "City")
        rows.append([
            p["name"], p["adm0name"], p["adm1name"] or p["adm0name"], kind,
            int(p["pop_max"]), int(p["pop_min"]), r(lat), r(lng), point_wkt(lng, lat),
        ])
    rows.sort(key=lambda row: -row[4])
    write("discs-gulf-cities", [
        ("city", "City", "string"),
        ("country", "Country", "string"),
        ("admin1", "Emirate / province", "string"),
        ("place_type", "Place type", "string"),
        ("population", "Population (metro)", "number"),
        ("population_city", "Population (city)", "number"),
        *GEO,
    ], rows)


def wind(dl: Path) -> None:
    data = json.loads((dl / "wind_raw.json").read_text(encoding="utf-8"))
    hours = [6, 9, 12, 15]
    order = stride_order(len(data), 10)
    rows = []
    for h in hours:
        for i in order:
            loc = data[i]
            hr = loc["hourly"]
            speed = hr["wind_speed_10m"][h]
            frm = hr["wind_direction_10m"][h]
            if speed is None or frm is None:
                continue
            u = -speed * math.sin(math.radians(frm))
            v = -speed * math.cos(math.radians(frm))
            lat, lng = loc["latitude"], loc["longitude"]
            rows.append([
                hr["time"][h] + "Z", r(u, 2), r(v, 2), r(speed, 2), int(frm),
                r(hr["wind_gusts_10m"][h] or speed, 1), beaufort(speed),
                r(lat, 3), r(lng, 3), point_wkt(lng, lat),
            ])
    write("wind-gulf-20240416", [
        ("timestamp", "Time (UTC)", "datetime"),
        ("u", "U component (m/s)", "number"),
        ("v", "V component (m/s)", "number"),
        ("wind_speed", "Wind speed (m/s)", "number"),
        ("wind_direction", "Wind from (°)", "number"),
        ("wind_gust", "Gust (m/s)", "number"),
        ("wind_band", "Wind band", "string"),
        *GEO,
    ], rows)


def currents(dl: Path) -> None:
    data = json.loads((dl / "current_raw.json").read_text(encoding="utf-8"))
    seen = {}
    for loc in data:
        key = (round(loc["latitude"], 3), round(loc["longitude"], 3))
        if loc["hourly"]["ocean_current_velocity"][0] is not None:
            seen.setdefault(key, loc)
    cells = [seen[k] for k in sorted(seen)][::2]
    order = stride_order(len(cells), 12)
    rows = []
    for h in (0, 6, 12, 18):
        for i in order:
            loc = cells[i]
            hr = loc["hourly"]
            kmh = hr["ocean_current_velocity"][h]
            toward = hr["ocean_current_direction"][h]
            if kmh is None or toward is None:
                continue
            speed = kmh / 3.6
            u = speed * math.sin(math.radians(toward))
            v = speed * math.cos(math.radians(toward))
            band = "Slack" if speed < 0.1 else "Moderate" if speed < 0.25 else "Strong"
            lat, lng = loc["latitude"], loc["longitude"]
            rows.append([
                hr["time"][h] + "Z", r(u, 3), r(v, 3), r(speed, 3), int(toward), band,
                r(lat, 3), r(lng, 3), point_wkt(lng, lat),
            ])
    write("water-current-gulf-20240416", [
        ("timestamp", "Time (UTC)", "datetime"),
        ("u", "U component (m/s)", "number"),
        ("v", "V component (m/s)", "number"),
        ("speed", "Current speed (m/s)", "number"),
        ("direction", "Flows toward (°)", "number"),
        ("current_band", "Current band", "string"),
        *GEO,
    ], rows)


# ---- samples of the 3D files -------------------------------------------------


def vehicles() -> None:
    data = json.loads((PUBLIC / "amsterdam_ground_vehicles.geojson").read_text(encoding="utf-8"))
    rows = []
    for f in data["features"]:
        p = f["properties"]
        lng, lat = f["geometry"]["coordinates"][:2]
        rows.append([
            p["id"], p["name"] or "Unnamed street", p["highway"], p["vehicle_type"],
            p["speed_kmh"], p["bearing"], r(lat, 5), r(lng, 5), point_wkt(lng, lat),
        ])
    write("points-amsterdam-vehicles", [
        ("id", "Vehicle", "string"),
        ("name", "Street", "string"),
        ("highway", "Road class", "string"),
        ("vehicle_type", "Vehicle type", "string"),
        ("speed_kmh", "Speed (km/h)", "number"),
        ("bearing", "Bearing (°)", "number"),
        *GEO,
    ], rows)


def moving(name: str, public: str, columns: list[tuple[str, str, str]], points: list[tuple[float, float, dict]]) -> None:
    """Write one kind of moving vehicle twice: the file the map draws and the table the fields read."""
    features = [
        {
            "type": "Feature",
            "id": p["id"],
            "properties": p,
            "geometry": {"type": "Point", "coordinates": [r(lng, 5), r(lat, 5)]},
        }
        for lng, lat, p in points
    ]
    path = PUBLIC / f"{public}.geojson"
    path.write_text(json.dumps({"type": "FeatureCollection", "features": features}, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    print(f"{path.relative_to(ROOT)}  {len(features)} rows  {path.stat().st_size / 1024:.1f} KB")
    rows = [
        [*(p[column] for column, _, _ in columns), r(lat, 5), r(lng, 5), point_wkt(lng, lat)]
        for lng, lat, p in points
    ]
    write(name, [*columns, *GEO], rows)


def watercraft() -> None:
    """AIS positions around Amsterdam. The vessels' MMSI numbers are left out."""
    data = json.loads((MAP3D / "amsterdam_watercraft.geojson").read_text(encoding="utf-8"))
    points = []
    for i, f in enumerate(data["features"], 1):
        p = f["properties"]
        points.append((*f["geometry"]["coordinates"][:2], {
            "id": f"vessel-{i}",
            "name": f"Vessel {i}",
            "vehicle_type": p["watercraft_type"],
            "speed_kmh": p["speed_kmh"],
            "bearing": p["bearing"],
        }))
    moving("vehicles-amsterdam-watercraft", "amsterdam_watercraft", [
        ("id", "Vessel", "string"),
        ("name", "Name", "string"),
        ("vehicle_type", "Vessel type", "string"),
        ("speed_kmh", "Speed (km/h)", "number"),
        ("bearing", "Bearing (°)", "number"),
    ], points)


def aircraft(dl: Path) -> None:
    """ADS-B positions around Schiphol. Callsigns and registrations are left out."""
    data = json.loads((dl / "aircraft_raw.json").read_text(encoding="utf-8"))
    types = json.loads(AIRCRAFT_TYPES.read_text(encoding="utf-8"))
    points = []
    for a in data["ac"]:
        code = a.get("t") or ""
        model = next((types[code[:n]] for n in range(len(code), 0, -1) if code[:n] in types), None)
        flying = isinstance(a.get("alt_baro"), (int, float)) and a.get("gs") and "track" in a
        if not model or not flying or a.get("seen_pos", 99) > 30:
            continue
        seen = datetime.fromtimestamp(data["now"] / 1000 - a["seen_pos"], timezone.utc)
        i = len(points) + 1
        points.append((a["lon"], a["lat"], {
            "id": f"flight-{i}",
            "name": f"Flight {i}",
            "aircraft_type": code,
            "vehicle_type": model,
            "altitude_ft": a["alt_baro"],
            "ground_speed_kt": a["gs"],
            "speed_kmh": r(a["gs"] * 1.852, 1),
            "vertical_speed_fpm": a.get("baro_rate") or 0,
            "bearing": r(a["track"], 1),
            "position_time": seen.strftime("%Y-%m-%dT%H:%M:%SZ"),
        }))
    moving("vehicles-amsterdam-aircraft", "amsterdam_aircraft", [
        ("id", "Flight", "string"),
        ("name", "Name", "string"),
        ("aircraft_type", "Aircraft type (ICAO)", "string"),
        ("vehicle_type", "Aircraft class", "string"),
        ("altitude_ft", "Altitude (ft)", "number"),
        ("ground_speed_kt", "Ground speed (kt)", "number"),
        ("speed_kmh", "Speed (km/h)", "number"),
        ("vertical_speed_fpm", "Vertical speed (ft/min)", "number"),
        ("bearing", "Bearing (°)", "number"),
        ("position_time", "Position time", "datetime"),
    ], points)


def countries() -> None:
    data = json.loads((PUBLIC / "countries.geojson").read_text(encoding="utf-8"))
    rows = []
    for f in data["features"]:
        p = f["properties"]
        lng, lat = p.get("LABEL_X"), p.get("LABEL_Y")
        if lng is None:
            coords = np.array([c for ring in _rings(f["geometry"]) for c in ring])
            lng, lat = coords.mean(axis=0)
        rows.append([
            p["NAME"], p["ADM0_A3"], p["CONTINENT"], p["SUBREGION"], int(p["POP_EST"]),
            int(p.get("GDP_MD") or p.get("GDP_MD_EST") or 0), p["INCOME_GRP"],
            r(lat, 3), r(lng, 3), f"{f['geometry']['type'].upper()} ({p['ADM0_A3']})",
        ])
    write("area-countries", [
        ("NAME", "Country", "string"),
        ("ADM0_A3", "ISO code", "string"),
        ("CONTINENT", "Continent", "string"),
        ("SUBREGION", "Subregion", "string"),
        ("POP_EST", "Population", "number"),
        ("GDP_MD", "GDP (US$ M)", "number"),
        ("INCOME_GRP", "Income group", "string"),
        ("lat", "Label latitude", "number"),
        ("lng", "Label longitude", "number"),
        ("geometry", "Geometry", "geometry"),
    ], rows)


def _rings(geom: dict) -> list:
    if geom["type"] == "Polygon":
        return geom["coordinates"][:1]
    return [poly[0] for poly in geom["coordinates"]]


def dust() -> None:
    meta = json.loads((PUBLIC / "particulate" / "gulf-pm-20260913.json").read_text(encoding="utf-8"))
    rows_n, cols_n, frames = meta["rows"], meta["cols"], meta["frames"]
    grid = np.fromfile(PUBLIC / "particulate" / "gulf-pm-20260913.bin", dtype="<f2").astype(np.float32)
    grid = grid.reshape(frames, rows_n, cols_n, len(meta["channels"]))
    rows = []
    for t in (6, 12, 18, 23):
        stamp = meta["timestamps"][t]
        for i in range(4, rows_n, 18):
            for j in range(4, cols_n, 18):
                pm10, pm25, speed, s, c = (float(x) for x in grid[t, i, j])
                if not math.isfinite(pm10):
                    continue
                band = "Good" if pm10 < 55 else "Moderate" if pm10 < 155 else "Unhealthy" if pm10 < 255 else "Hazardous"
                lat, lng = meta["lats"][i], meta["lons"][j]
                rows.append([
                    stamp, r(pm10, 1), r(pm25, 1), r(speed, 1), int(math.degrees(math.atan2(s, c)) % 360), band,
                    r(lat, 3), r(lng, 3), point_wkt(lng, lat),
                ])
    write("heatmap-gulf-pm", [
        ("timestamp", "Time", "datetime"),
        ("pm10", "PM10 (µg/m³)", "number"),
        ("pm25", "PM2.5 (µg/m³)", "number"),
        ("wind_speed", "Wind speed (m/s)", "number"),
        ("wind_direction", "Wind from (°)", "number"),
        ("pm10_band", "PM10 band", "string"),
        *GEO,
    ], rows)


def outfalls() -> None:
    data = json.loads((PUBLIC / "nyc_water_outfalls.geojson").read_text(encoding="utf-8"))
    rows = []
    for f in data["features"][::3]:
        p = f["properties"]
        size = parse_outfall_size(p.get("of_size"))
        if not size:
            continue
        lng, lat = f["geometry"]["coordinates"][:2]
        rows.append([
            p.get("name") or p.get("unitid") or "Outfall", p.get("outfall_ty") or "Other",
            (p.get("receiving_") or "Unknown").title(), r(size, 1), p.get("placement") or "water",
            r(lat, 5), r(lng, 5), point_wkt(lng, lat),
        ])
    write("water-plume-nyc-outfalls", [
        ("name", "Outfall", "string"),
        ("outfall_ty", "Outfall type", "string"),
        ("receiving_", "Receiving water", "string"),
        ("of_size", "Outfall size (sq ft)", "number"),
        ("placement", "Placement", "string"),
        *GEO,
    ], rows)


def spill() -> None:
    by_frame: dict[str, list[dict]] = defaultdict(list)
    with open(MAP3D / "oil-spill" / "spill_particles.csv", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            hours = float(row["hours"])
            if hours % 24 == 1 and int(row["particle_id"]) % 125 == 0:
                by_frame[row["datetime_utc"]].append(row)
    rows = []
    for stamp in sorted(by_frame):
        for p in by_frame[stamp]:
            lng, lat = float(p["lon"]), float(p["lat"])
            rows.append([
                stamp.replace("+00:00", "Z").replace(" ", "T"), f"P{int(p['particle_id']):04d}", p["source"],
                p["status"], float(p["hours"]), r(lat, 4), r(lng, 4), point_wkt(lng, lat),
            ])
    write("water-spill-abu-dhabi", [
        ("timestamp", "Time (UTC)", "datetime"),
        ("particle_id", "Particle", "string"),
        ("source_id", "Release point", "string"),
        ("status", "Status", "string"),
        ("hours", "Hours since release", "number"),
        *GEO,
    ], rows)


def flood() -> None:
    meta = json.loads((PUBLIC / "flood" / "downtown-dubai.json").read_text(encoding="utf-8"))
    rain = meta["rain"]
    b = meta["breach"]
    rows = []
    total = 0.0
    for h, mm in enumerate(rain["mmPerHour"]):
        total += mm
        rows.append([
            f"{STORM_DAY}T{h:02d}:00:00+04:00", r(mm, 2), r(total, 1), "Downtown Dubai",
            r(b["lat"], 5), r(b["lng"], 5), point_wkt(b["lng"], b["lat"]),
        ])
    write("water-flood-dubai-rain", [
        ("timestamp", "Time (Dubai)", "datetime"),
        ("rain_rate", "Rain rate (mm/h)", "number"),
        ("rain_total", "Rain so far (mm)", "number"),
        ("source_id", "Area", "string"),
        *GEO,
    ], rows)


# Port of src/asset-builder/map3d/parseOutfallSize.ts (square feet).
def _inches(text: str) -> float | None:
    import re

    total = 0.0
    found = False
    for m in re.finditer(r"(\d+(?:\.\d+)?)\s*'", text):
        total += float(m.group(1)) * 12
        found = True
    for m in re.finditer(r'(\d+\s*-\s*\d+\s*/\s*\d+|\d+\s*/\s*\d+|\d+(?:\.\d+)?)\s*"', text):
        raw = m.group(1).replace(" ", "")
        if "-" in raw:
            whole, frac = raw.split("-")
            n, d = frac.split("/")
            value = float(whole) + float(n) / float(d)
        elif "/" in raw:
            n, d = raw.split("/")
            value = float(n) / float(d)
        else:
            value = float(raw)
        total += value
        found = True
    return total if found and total > 0 else None


def parse_outfall_size(raw: object) -> float | None:
    import re

    if not isinstance(raw, str) or not raw.strip():
        return None
    text = raw.strip().upper()
    copies = 2 if re.search(r"\b(DBL|DOUBLE|DUAL)\b", text) else 1
    if re.search(r"\b(DIA|DIAM|FLAP|CIRC)\b", text):
        d = _inches(text)
        return (math.pi * (d / 2) ** 2 * copies) / 144 if d else None
    parts = re.split(r"\s*X\s*", text)
    if len(parts) >= 2:
        w, h = _inches(parts[0]), _inches(parts[1])
        if not w or not h:
            return None
        area = math.pi * (w / 2) * (h / 2) if re.search(r"\bEGG\b", text) else w * h
        return area * copies / 144
    return None


def build(dl: Path) -> None:
    arcs(dl)
    links(dl)
    discs(dl)
    wind(dl)
    currents(dl)
    vehicles()
    watercraft()
    aircraft(dl)
    countries()
    dust()
    outfalls()
    spill()
    flood()


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in ("fetch", "build"):
        sys.exit(__doc__)
    (fetch if sys.argv[1] == "fetch" else build)(Path(sys.argv[2]))

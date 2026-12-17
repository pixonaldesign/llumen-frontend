# Map 3D data: sources and licences

Full-resolution files the asset builder's live 3D map loads (`src/asset-builder/map3d/geo/catalog.ts`).
All but `amsterdam_aircraft.geojson` come from [llumen3Viz](https://github.com/islamozayed/llumen3Viz) `public/data/`.
`scripts/build-map-dummy-data.py` writes the aircraft and watercraft files.
The small tables the field picker and SVG previews read live in
`src/asset-builder/map3d/geo/samples/` with their own `DATA_SOURCES.md`.

| File | Used by | Source | Licence / terms |
| --- | --- | --- | --- |
| `amsterdam_ground_vehicles.geojson` | Points, Pillars, Vehicles (Ground) | 100 markers placed on OpenStreetMap road centrelines in Amsterdam Centrum, with along-road bearing. Vehicle type and speed are synthetic. | [ODbL 1.0](https://www.openstreetmap.org/copyright) — “© OpenStreetMap contributors” |
| `amsterdam_watercraft.geojson` | Vehicles (Sea) | Positions of 120 vessels around Amsterdam from public AIS broadcasts (aisstream sample snapshot), with course and speed. Vessel identities (MMSI) are left out; the vessel type is the llumen3Viz model it draws as. | AIS broadcasts; demo use only |
| `amsterdam_aircraft.geojson` | Vehicles (Air) | 66 aircraft in the air within 60 nautical miles of Schiphol on 17 Dec 2026 from [adsb.lol](https://www.adsb.lol/): type, altitude, heading, ground and vertical speed. Callsigns and registrations are left out. | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) — “Contains data from adsb.lol” |
| `countries.geojson` | Area | [Natural Earth](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/) 1:110m Admin 0 countries | Public domain ([terms](https://www.naturalearthdata.com/about/terms-of-use/)) |
| `particulate/gulf-pm-20260913.*` | Heatmap | Hourly PM10/PM2.5 and wind grid over the southeastern Arabian Gulf, 13–14 Sep 2026 | Internal gridded wind and pollutant extract; no public licence. Demo use only. |
| `nyc_water_outfalls.geojson`, `nyc_water.geojson` | Water Surfaces (Plume) | [NYC Open Data](https://data.cityofnewyork.us/) DEP Citywide Outfalls; NOAA coastal wastewater outfalls; water polygons from OpenStreetMap | NYC Open Data [terms of use](https://www.nyc.gov/home/terms-of-use.page); NOAA: US public domain; water polygons: ODbL 1.0 |
| `oil-spill/*` | Water Surfaces (Spill) | 5,000-particle slick off Abu Dhabi, 192 hourly frames from the llumen3Viz spill model | Model output (demo use). Forcing: [Copernicus Marine](https://marine.copernicus.eu/user-corner/service-commitments-and-licence) currents, Open-Meteo wind (CC BY 4.0) |
| `flood/downtown-dubai.*` | Water Surfaces (Flood) | 4 m grid of Downtown Dubai: FABDEM V1-2 bare earth, OpenStreetMap footprints, the 16 April 2024 storm from ECMWF IFS via Open-Meteo scaled to the NCM gauge total | FABDEM [CC BY-NC-SA 4.0](https://data.bris.ac.uk/data/dataset/s5hqmjcdj8yo2ibzi9b4ew3sn); OSM ODbL 1.0; Open-Meteo CC BY 4.0 |

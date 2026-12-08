---
title: "What you can build"
summary: "A tour of what Llumen makes from your data: assets, apps, map layers, findings, sources and Flows."
type: concept
for: "Anyone deciding what to make first"
where: "`/studio`"
related:
  - studio/assets
  - studio/apps
  - findings/findings-and-my-board
source: https://staging.llumen.io/help/studio/what-you-can-build
---

Each section has a picture with numbered marks and a list of what each mark points at. Every picture shows sample data: the names, places and figures are examples.

## Assets: KPIs and charts

An **asset** is one chart, KPI or map layer that you make once and reuse in many apps. The **Assets** tab in Studio lists assets as cards, each drawn with its data.

![A grid of five asset cards: a line chart, a donut chart, a headline number with a trend, a bar chart, and a split bar](/help/img/showcase-assets-gallery.png)

1. A line chart with a dashed line for a plan.
2. A donut chart with its legend.
3. A headline number with a trend drawn under it.
4. A headline total over a bar chart.
5. A headline number over a bar split into shares, with a legend.

The creation wizard's visualization picker groups its choices like this:

| Group | Visualizations |
| --- | --- |
| KPIs | **KPI Card**, **KPI Grid** |
| Charts | **Bar Chart**, **Horizontal Bar Chart**, **Line & Area Chart**, **Scatter Plot**, **Pie & Donut Chart**, **Progress Bar**, **Availability**, **Uptime**, **Gauge / Meter**, **Score Indicator**, **Polar Chart**, **Range Chart**, **Data Table** |
| Map layers | **Arcs**, **Fences**, **Pillars**, **Discs**, **Area**, **Heatmap**, **Wind**, **Points**, **Vehicles**, and the **Water Surfaces** layers (**Plume**, **Spill**, **Current**) |

To make an asset, see [Assets](/help/studio/assets). To put one on a page, see [Add cards to a page](/help/studio/assets-in-apps).

## Apps: pages of cards over a map

An **app** is an ordered set of pages. Each page holds cards (KPIs, charts, text, images) and can show a map behind them. The **Apps** tab lists each app as a card with a thumbnail. Existing slides and dashboards in the workspace are listed there too (see [Existing slides and dashboards](/help/studio/existing-slides)).

![Three app cards: a page of KPI cards and charts, a page of cards around a map, and a page of cards around a heat map](/help/img/showcase-apps-gallery.png)

1. A page made of KPI cards and charts.
2. A page with a map in the middle and cards around it.
3. A page of KPI cards around a map that draws a heat layer.

To build an app, see [Build an app](/help/studio/apps), [Pages and layouts](/help/studio/pages-and-layouts) and [Map and background](/help/studio/map-and-background).

## Maps and 3D layers

A map layer draws your data on a map. The visualization picker describes the main ones:

- **Pillars**: locations extruded upward to represent magnitude.
- **Discs**: circular markers sized by value.
- **Arcs**: curved flow lines between origins and destinations.
- **Fences**: linear boundaries or corridors.
- **Area**: shaded polygons.
- **Heatmap**: the density of features.

![An app page with KPI cards at the left and a map with 3D columns and shaded areas](/help/img/showcase-app-map-layers-geo.png)

1. A column of KPI cards at the left of the page.
2. 3D columns on the map, taller where the value is higher.
3. Shaded areas drawn on the map.

## Findings and the Command Board

**Findings** is the start screen. It shows one finding at a time over a full-screen map: a headline with its key figure picked out, and sometimes a chart. The **Command Board** waits at the right edge of the screen and holds the assets, filters and app links you choose to keep in view.

![The Findings start screen with a 3D column layer behind a finding headline](/help/img/showcase-findings-3d-geo.png)

1. The map layer behind the finding: 3D columns.
2. The finding's headline.
3. **Tell Me More**, which opens a chat about the finding.
4. The arrow to the previous finding.
5. The arrow to the next finding.
6. The edge of the Command Board.

A finding can carry a chart above its headline. When a finding has something to open, such as an app, a **View** button appears beside **Tell Me More**.

![A finding with a chart above its headline and the three buttons under it](/help/img/showcase-finding-chart.png)

1. The chart that belongs to the finding.
2. The headline.
3. **Tell Me More**.
4. **Show more like this**, which records your vote on the finding.
5. **Not interested**, which records your vote on the finding.

Select the edge of the Command Board to open it. **Add** offers **Assets & Filters** and **App Links**.

![Command Board open, showing two number cards and a card that links to an app](/help/img/showcase-myboard-geo.png)

1. **Add**.
2. The close button.
3. A card with a headline number and a trend line.
4. Another card with a headline number and a trend line.
5. **View**, on a card that links to an app. It opens the app.

See [Findings and the Command Board](/help/findings/findings-and-my-board).

## Sources: where the data comes from

Charts, KPIs and maps read from **Sources**. A source can be a database, an API, a machine-learning model, an uploaded file, or an ETL Flow (a data pipeline). An API source is a collection of requests, and each request shows its method, such as GET or POST.

![The API sources list with two collections, each listing its requests](/help/img/showcase-sources-apis.png)

1. The search box.
2. A collection, which groups requests.
3. The method of one request.

For the source types and how to connect each one, see [Sources](/help/platform-settings/sources).

## Flows: steps that AI agents run

A **Flow** is a set of steps that AI agents run for you. The **Flows** tab lists Flows as cards that draw their steps as a row of icons. See [Flows](/help/workflows/overview).

![The Flows tab with Flow cards, each drawing its steps as a row of icons](/help/img/showcase-flows.png)

1. **Executions**, which switches the tab to the runs.
2. A Flow card, with its steps drawn as icons.
3. **Execute**, which runs the Flow.

## Key behaviors

- **How the pieces connect.** Sources feed assets, assets go onto the pages of apps, and apps and assets can be kept in view on the Command Board.
- **Same layers everywhere.** A finding's map and an app page's map draw the same kinds of layer.

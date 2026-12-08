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

Each section has a picture with numbered marks and a legend of what each mark points at. Every picture shows sample data: the names, places and figures are examples.

## Assets: KPIs and charts

An **asset** is one chart, KPI or map layer that you make once and reuse in many apps. The **Assets** tab in Studio lists assets as cards, each drawn with its data.

```shot
{
  "img": "main/showcase-assets-gallery.png",
  "alt": "Asset cards on the Assets tab: a line chart, a donut chart, a headline number with a trend, a bar chart, and a split bar",
  "w": 1380,
  "h": 560,
  "p": [
    {"b": [0.8, 1.79, 31.88, 46.43], "t": "A line chart with a dashed line for a plan."},
    {"b": [34.06, 1.79, 31.81, 46.43], "t": "A donut chart with its legend."},
    {"b": [67.25, 1.79, 31.88, 46.43], "t": "A headline number with a trend drawn under it."},
    {"b": [0.8, 51.79, 31.88, 46.43], "t": "A headline total over a bar chart."},
    {"b": [34.06, 51.79, 31.81, 46.43], "t": "A headline number over a bar split into shares, with a legend."}
  ]
}
```

The creation wizard's visualization picker groups its choices like this:

| Group | Visualizations |
| --- | --- |
| KPIs | **KPI Card**, **KPI Grid** |
| Charts | **Bar Chart**, **Horizontal Bar Chart**, **Line & Area Chart**, **Scatter Plot**, **Pie & Donut Chart**, **Progress Bar**, **Availability**, **Uptime**, **Gauge / Meter**, **Score Indicator**, **Polar Chart**, **Range Chart**, **Data Table** |
| Map layers | **Arcs**, **Fences**, **Pillars**, **Discs**, **Area**, **Heatmap**, **Wind**, **Points**, **Vehicles**, and the **Water Surfaces** layers (**Plume**, **Spill**, **Current**) |

To make an asset, see [Assets](/help/studio/assets). To put one on a page, see [Add cards to a page](/help/studio/assets-in-apps).

## Apps: pages of cards over a map

An **app** is an ordered set of pages. Each page holds cards (KPIs, charts, text, images) and can show a map behind them. The **Apps** tab lists each app as a card with a thumbnail. Existing slides and dashboards in the workspace are listed there too (see [Existing slides and dashboards](/help/studio/existing-slides)).

```shot
{
  "img": "main/showcase-apps-gallery.png",
  "alt": "Three app cards: a page of KPI cards and charts, a page of cards around a map, and a page of cards around a heat map",
  "w": 1380,
  "h": 410,
  "p": [
    {"b": [0.8, 2.44, 31.88, 95.12], "t": "A page made of KPI cards and charts."},
    {"b": [34.06, 2.44, 31.81, 95.12], "t": "A page with a map in the middle and cards around it."},
    {"b": [67.25, 2.44, 31.88, 95.12], "t": "A page of KPI cards around a map that draws a heat layer."}
  ]
}
```

To build an app, see [Build an app](/help/studio/apps), [Pages and layouts](/help/studio/pages-and-layouts) and [Map and background](/help/studio/map-and-background).

## Maps and 3D layers

A map layer draws your data on a map. The visualization picker describes the main ones:

- **Pillars**: locations extruded upward to represent magnitude.
- **Discs**: circular markers sized by value.
- **Arcs**: curved flow lines between origins and destinations.
- **Fences**: linear boundaries or corridors.
- **Area**: shaded polygons.
- **Heatmap**: the density of features.

```shot
{
  "img": "main/showcase-app-map-layers-geo.png",
  "alt": "An app page with KPI cards at the left and a map with 3D columns and shaded areas",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [1.39, 19.44, 26.39, 80.0], "t": "A column of KPI cards at the left of the page."},
    {"b": [28.47, 45.0, 48.0, 44.5], "t": "3D columns on the map, taller where the value is higher."},
    {"b": [39.51, 40.56, 20.0, 5.0], "t": "Shaded areas drawn on the map."}
  ]
}
```

## Findings and the Command Board

**Findings** is the start screen. It shows one finding at a time over a full-screen map: a headline with its key figure picked out, and sometimes a chart. The **Command Board** waits at the right edge of the screen and holds the assets, filters and app links you choose to keep in view.

```shot
{
  "img": "main/showcase-findings-3d-geo.png",
  "alt": "The Findings start screen with a 3D column layer behind a finding headline",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [20.14, 6.89, 72.92, 53.11], "t": "The map layer behind the finding: 3D columns."},
    {"b": [22.22, 69.67, 51.39, 7.78], "t": "The finding's headline."},
    {"b": [22.36, 78.44, 10.0, 4.44], "t": "**Tell Me More** opens a chat about the finding."},
    {"b": [62.5, 78.67, 2.64, 4.0], "t": "The arrow to the previous finding."},
    {"b": [75.0, 78.67, 2.64, 4.0], "t": "The arrow to the next finding."},
    {"b": [93.26, 18.33, 6.74, 68.33], "t": "The edge of the Command Board."}
  ]
}
```

A finding can carry a chart above its headline. When a finding has something to open, such as an app, a **View** button appears beside **Tell Me More**.

```shot
{
  "img": "main/showcase-finding-chart.png",
  "alt": "A finding with a chart above its headline and the buttons under it",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [22.5, 35.67, 55.0, 28.78], "t": "The chart that belongs to the finding."},
    {"b": [22.36, 69.78, 54.44, 7.44], "t": "The headline."},
    {"b": [22.36, 78.44, 10.0, 4.44], "t": "**Tell Me More**."},
    {"b": [32.78, 78.44, 2.78, 4.44], "t": "**Show more like this** records your vote on the finding."},
    {"b": [35.97, 78.44, 2.78, 4.44], "t": "**Not interested** records your vote on the finding."}
  ]
}
```

Select the edge of the Command Board to open it. **Add** offers **Assets & Filters** and **App Links**.

```shot
{
  "img": "main/showcase-myboard-geo.png",
  "alt": "Command Board open, showing two number cards and a card that links to an app",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [87.64, 12.56, 7.22, 4.44], "t": "**Add**."},
    {"b": [95.56, 12.56, 3.06, 4.44], "t": "The close button."},
    {"b": [61.11, 18.33, 36.94, 28.89], "t": "A card with a headline number and a trend line."},
    {"b": [61.11, 48.56, 18.06, 28.89], "t": "Another card with a headline number and a trend line."},
    {"b": [81.11, 71.67, 6.25, 4.44], "t": "**View**, on a card that links to an app. It opens the app."}
  ]
}
```

See [Findings and the Command Board](/help/findings/findings-and-my-board).

## Sources: where the data comes from

Charts, KPIs and maps read from **Sources**. A source can be a database, an API, a machine-learning model, an uploaded file, or an ETL Flow (a data pipeline). An API source is a collection of requests, and each request shows its method, such as GET or POST.

```shot
{
  "img": "main/showcase-sources-apis.png",
  "alt": "The API sources list with collections, each listing its requests",
  "w": 1440,
  "h": 660,
  "p": [
    {"b": [63.68, 1.52, 20.83, 5.3], "t": "The search box."},
    {"b": [5.21, 29.24, 15.28, 6.82], "t": "A collection, which groups requests."},
    {"b": [6.53, 52.12, 2.92, 3.64], "t": "The method of one request."}
  ]
}
```

For the source types and how to connect each one, see [Sources](/help/platform-settings/sources).

## Flows: steps that AI agents run

A **Flow** is a set of steps that AI agents run for you. The **Flows** tab lists Flows as cards that draw their steps as a row of icons. See [Flows](/help/workflows/overview).

```shot
{
  "img": "main/showcase-flows.png",
  "alt": "The Flows tab with Flow cards, each drawing its steps as a row of icons",
  "w": 1440,
  "h": 660,
  "p": [
    {"b": [11.67, 1.82, 6.67, 4.7], "t": "**Executions** switches the tab to the runs."},
    {"b": [2.78, 23.03, 30.76, 33.64], "t": "A Flow card, with its steps drawn as icons."},
    {"b": [25.83, 49.85, 6.53, 4.09], "t": "**Execute** runs the Flow."}
  ]
}
```

## Key behaviors

- **How the pieces connect.** Sources feed assets, assets go onto the pages of apps, and apps and assets can be kept in view on the Command Board.
- **Same layers everywhere.** A finding's map and an app page's map draw the same kinds of layer.

---
title: "What you can build"
section: "Studio & Apps"
source: https://staging.llumen.io/help/studio/what-you-can-build
description: "Llumen turns your data into things people read: charts and KPIs (single headline numbers), apps that place them on pages over a map, 3D map layers, and AI findings on your start screen. This page is a tour of what each of these looks like in a workspace that has content in it. It is for anyone deciding what to make first. Each section has a picture with numbered marks, a numbered list that says what each mark points at, and a link to the page that shows how to build it. The data in every picture is sample data."
---

# What you can build

Llumen turns your data into things people read: charts and KPIs (single headline numbers), apps that place them on pages over a map, 3D map layers, and AI findings on your start screen. This page is a tour of what each of these looks like in a workspace that has content in it. It is for anyone deciding what to make first. Each section has a picture with numbered marks, a numbered list that says what each mark points at, and a link to the page that shows how to build it. The data in every picture is sample data.

## Assets: KPIs and charts

An **asset** is one chart, KPI, or map layer that you make once and reuse in many apps. In Studio, the **Assets** tab lists assets as cards, and each card draws the asset with its data. The picture shows five different shapes.

1.  A line chart with a dashed line for a plan.
2.  A donut chart with its legend.
3.  A headline number with a trend drawn under it.
4.  A headline total over a bar chart.
5.  A headline number over a bar split into shares, with a legend.

![A grid of five asset cards: a line chart, a donut chart, a headline number with a trend, a bar chart, and a split bar](/help/img/showcase-assets-gallery.png)

Five assets side by side in the Assets tab. The numbers match the list above.

The creation wizard's visualization picker groups its choices as follows.

| Group | Visualizations |
| --- | --- |
| KPIs | **KPI Card**, **KPI Grid** |
| Charts | **Bar Chart**, **Horizontal Bar Chart**, **Line & Area Chart**, **Scatter Plot**, **Pie & Donut Chart**, **Progress Bar**, **Availability**, **Uptime**, **Gauge / Meter**, **Score Indicator**, **Polar Chart**, **Range Chart**, **Data Table** |
| Map layers | **Arcs**, **Fences**, **Pillars**, **Discs**, **Area**, **Heatmap**, **Wind**, **Points**, **Vehicles**, and the **Water Surfaces** layers (**Plume**, **Spill**, **Current**) |

To make an asset, see [Assets](/studio/assets). To put one on a page, see [Assets in an app](/studio/assets-in-apps).

## Apps: pages of cards over a map

An **app** is an ordered set of pages. Each page holds cards (KPIs, charts, text, images) and can show a map behind them. The **Apps** tab lists each app as a card with a thumbnail, so you can tell a page of KPI cards and charts from a page built around a map before you open it. Slides and dashboards that already exist in the workspace are listed there too (see [Existing slides and dashboards](/studio/existing-slides)).

1.  A page made of KPI cards and charts.
2.  A page with a map in the middle and cards around it.
3.  A page of KPI cards around a map that draws a heat layer.

![Three app cards: a page of KPI cards and charts, a page of cards around a map, and a page of cards around a heat map](/help/img/showcase-apps-gallery.png)

Three apps in the Apps tab. The numbers match the list above.

To build an app, see [Building an app](/studio/apps), [Pages and layouts](/studio/pages-and-layouts), and [Map and background](/studio/map-and-background).

## Maps and 3D layers

A map layer draws your data on a map. The visualization picker describes **Pillars** as locations extruded upward to represent magnitude, **Discs** as circular markers sized by value, **Arcs** as curved flow lines between origins and destinations, **Fences** as linear boundaries or corridors, **Area** as shaded polygons, and **Heatmap** as the density of features.

1.  A column of KPI cards at the left of the page.
2.  3D columns on the map, taller where the value is higher.
3.  Shaded areas drawn on the map.

![An app page with KPI cards at the left and a map with 3D columns and shaded areas](/help/img/showcase-app-map-layers-geo.png)

An app page whose map carries layers. The numbers match the list above.

The same kinds of layer sit behind a finding on your start screen, as the next section shows.

## Findings and My Board

**Findings** is the start screen. It shows one finding at a time over a full-screen map. A finding is a headline with its key figure picked out, and sometimes a chart. **My Board** waits at the right edge of the screen: it holds the assets, filters, and links to apps that you choose to keep in view.

1.  The map layer behind the finding: 3D columns.
2.  The finding's headline.
3.  **Tell Me More**, which opens a chat about the finding.
4.  The arrow to the previous finding.
5.  The arrow to the next finding.
6.  The edge of My Board.

![The Findings start screen with a 3D column layer behind a finding headline](/help/img/showcase-findings-3d-geo.png)

A finding over a 3D map layer. The numbers match the list above.

A finding can carry a chart above its headline. When a finding has something to open, such as an app, a **View** button appears beside **Tell Me More**.

1.  The chart that belongs to the finding.
2.  The headline.
3.  **Tell Me More**.
4.  **Show more like this**.
5.  **Not interested**.

**Show more like this** and **Not interested** record your vote on the finding.

![A finding with a chart above its headline and the three buttons under it](/help/img/showcase-finding-chart.png)

A finding with a chart. The numbers match the list above.

Click the edge of My Board to open it. **Add** offers **Assets & Filters** and **App Links**.

1.  **Add**.
2.  The close button (**Close My Board**).
3.  A card with a headline number and a trend line.
4.  Another card with a headline number and a trend line.
5.  **View**, on a card that links to an app. It opens the app.

![My Board open, showing two number cards and a card that links to an app](/help/img/showcase-myboard-geo.png)

My Board, opened. The numbers match the list above.

## Sources: where the data comes from

Charts, KPIs, and maps read from **Sources**. A source can be a database, an API, a machine-learning model, an uploaded file, or an ETL Flow (a data pipeline). An API source is a collection of requests, and each request shows its method, such as GET or POST.

1.  The search box.
2.  A collection, which groups requests.
3.  The method of one request.

![The API sources list with two collections, each listing its requests](/help/img/showcase-sources-apis.png)

API sources in a workspace. The numbers match the list above.

For the source types and how to connect each one, see [Sources](/platform-settings/sources).

## Flows: steps that AI agents run

A **Flow** is a set of steps that AI agents run for you. The **Flows** tab lists Flows as cards that draw their steps as a row of icons. See [Flows](/workflows/overview) for how Flows are built and run.

1.  **Executions**, which switches the tab to the runs.
2.  A Flow card, with its steps drawn as icons.
3.  **Execute**, which runs the Flow.

![The Flows tab with Flow cards, each drawing its steps as a row of icons](/help/img/showcase-flows.png)

The Flows tab. The numbers match the list above.

## Key Behaviors

-   Sources feed assets, assets go onto the pages of apps, and apps and assets can be kept in view on My Board.
-   A finding's map and an app page's map draw the same kinds of layer.

## Notes / Limitations

-   Every picture shows sample data. The names, places, and figures are examples.

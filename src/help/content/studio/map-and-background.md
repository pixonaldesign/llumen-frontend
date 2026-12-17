---
title: "Map and background"
summary: "Set what each app page shows behind its cards (a map, an image, a video or a color), save the map's camera, and add map layers."
type: task
for: "App authors"
where: "Studio → app → editor → Background"
related:
  - studio/pages-and-layouts
  - studio/assets-in-apps
  - studio/assets
source: https://staging.llumen.io/help/studio/map-and-background
---

Mapbox is the map provider Llumen draws maps with.

![An app page with KPI cards at the left over a map with 3D columns and shaded areas](/help/img/showcase-app-map-plain-geo.png)

## Before you start

- **An app open in the editor.** See [Build an app](/help/studio/apps).
- **A Mapbox token**, for map backgrounds only. An administrator sets it (see [The Mapbox token](#the-mapbox-token)).

## Choose a background

```walkthrough
{
  "label": "Choose a background",
  "steps": [
    {
      "t": "Open Background",
      "d": "Select **Background**. Where it is depends on the layout: on a Grid page, lower right in the **Grid Background** panel; on a Sidebar page, in the **Map Data** panel; on a Comparison page, in the upper map's **Map Data** panel.",
      "img": "main/guide-background-6-sidebar-map.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [89.6, 43.3, 8.3, 3.8], "t": "**Background**, in the **Map Data** panel of a Sidebar page"}
      ]
    },
    {
      "t": "Pick a tab",
      "d": "In **Background Configuration**, pick a tab: **Basemap**, **Media** or **Color**.",
      "img": "main/guide-background-1-media.png",
      "w": 964,
      "h": 760,
      "p": [
        {"b": [2.3, 10.5, 22.8, 4.2], "t": "**Basemap**, **Media**, **Color**"}
      ]
    },
    {
      "t": "Make your choice",
      "d": "On the **Media** tab, for example, choose **Image** or **Video**, then select a preset or **Upload** a file.",
      "img": "main/guide-background-1-media.png",
      "w": 964,
      "h": 760,
      "p": [
        {"b": [79.1, 16.8, 18.7, 5.3], "t": "**Image** or **Video**"},
        {"b": [2.3, 76.3, 79.5, 12.1], "t": "Presets"},
        {"b": [82.8, 76.3, 15.0, 12.1], "t": "**Upload**"}
      ]
    },
    {
      "t": "Apply",
      "d": "Select **Apply Background**. **Cancel** or the **×** closes the dialog without changing the page.",
      "img": "main/guide-background-1-media.png",
      "w": 964,
      "h": 760,
      "p": [
        {"b": [82.8, 92.9, 15.0, 4.7], "t": "**Apply Background**"},
        {"b": [74.5, 92.9, 7.5, 4.7], "t": "**Cancel**"},
        {"b": [94.6, 2.4, 3.0, 3.7], "t": "**×**"}
      ]
    }
  ]
}
```

### Basemap

Choose **Light** or **Dark** to compare styles. Select a style and choose **Apply Background** to use it. **Custom Style URL** adds a Mapbox style by its address.

Choosing a basemap later switches the page back to a map.

#### Map options

In edit mode, the **Map Data** panel has three switches under **Projection**. On a Grid page they are in the **Grid Background** panel. They change the map straight away and keep their settings when you change basemap.

- **Place and road names** shows names for cities, neighbourhoods and streets. Your data labels stay unchanged.
- **Buildings** shows building footprints and, where available, 3D buildings and landmarks as you zoom in.
- **Auto contrast** softens roads and buildings when many data points are visible. As fewer points appear, the map returns to its original colours.

Custom styles support these options when they include compatible map layers.

### Media: an image or a video

1. Open the **Media** tab and choose **Image** or **Video**.
2. Select one of the presets, upload a file with **Upload**, or paste a link and select **Use link**.
3. Select **Apply Background**.

The image presets are **Default sky**, **Light trails**, **Blue folds**, **Frosted slate** and **Violet flow**. The video presets are **Night bridge**, **Blue haze**, **Red wave**, **Green swirl** and **Ember bloom**. An uploaded image can be up to 20 MB and a video up to 50 MB.

> [!NOTE]
> **Links must point at the file**
> A pasted link must point at the image or video file itself, not at a page that shows it. The dialog will not apply a link that fails to load.

After you apply an image, the panel in the lower right is titled **Image Background**:

```shot
{
  "img": "guide-background-2-media-settings.png",
  "alt": "The Image Background panel with Change, Fit, Crop zoom and Dim",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [91.04, 70.44, 6.67, 4.0], "t": "**Change** opens the dialog again."},
    {"b": [78.68, 77.78, 19.03, 4.67], "t": "**Fit** is **Fill** or **Fit**."},
    {"b": [78.7, 85.89, 18.7, 4.22], "t": "**Crop zoom** zooms in on the image."},
    {"b": [78.7, 93.67, 18.7, 4.22], "t": "**Dim** darkens it so cards stand out (25% at first)."}
  ]
}
```

A video adds **Trim**, **Loop**, **Sound** and **Speed** controls.

### Color

1. Open the **Color** tab.
2. Select a swatch from the rows **Dark**, **Neutral**, **Pastel**, **Vibrant**, **Ocean** and **Earth**, or use **Custom color** to enter a value as **HEX**, **RGB** or **HSL**.
3. Select **Apply Background**.

```shot
{
  "img": "main/guide-background-3-color.png",
  "alt": "The Color tab of Background Configuration with the swatch rows, Custom color and Apply Background",
  "w": 964,
  "h": 760,
  "p": [
    {"b": [18.6, 10.5, 6.3, 4.2], "t": "**Color** tab"},
    {"b": [2.3, 21.6, 38.6, 27.1], "t": "Swatches in the rows **Dark**, **Neutral**, **Pastel**, **Vibrant**, **Ocean** and **Earth**"},
    {"b": [44.9, 21.7, 52.9, 58.0], "t": "**Custom color**, entered as **HEX**, **RGB** or **HSL**"},
    {"b": [82.8, 92.9, 15.0, 4.7], "t": "**Apply Background** sets the color."}
  ]
}
```

The panel then reads **Color Background**. Its **Fill type** is **Solid**, **Gradient** or **Shader**:

- A gradient has a **Type** (**Linear** or **Radial**), two colors (**From** and **To**), and for a linear gradient an **Angle**.
- A shader has a **Preset** (**Aurora**, **Waves** or **Plasma**), two colors (**Base** and **Glow**) and a **Speed**.

```shot
{
  "img": "guide-background-4-color-settings.png",
  "alt": "The Color Background panel with the Fill type choice and the Background button",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [78.68, 75.67, 19.03, 4.67], "t": "**Fill type**: **Solid**, **Gradient** or **Shader**."},
    {"b": [89.72, 70.11, 8.54, 4.0], "t": "**Background** opens the dialog to change it again."}
  ]
}
```

## Save the map's camera

A map opens at the organization's default view until the page has a saved camera.

1. In edit mode, move the map to the view you want.
2. Select the camera button beside the map's zoom controls. It saves the current view as the camera the page opens at.

Map controls (reset orientation, zoom in, zoom out) are grouped in one pill.

## Add map layers

A map layer is an asset that draws on the map, for example points, shapes or a heatmap. You choose its shape and colors when you create the asset (see [Assets](/help/studio/assets)); in an app you only choose which map it joins.

```walkthrough
{
  "label": "Add map layers",
  "steps": [
    {
      "t": "Find Map Data",
      "d": "On a Sidebar page, find the **Map Data** panel in the lower right. It lists the page's layers.",
      "img": "main/guide-background-6-sidebar-map.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [77.8, 42.7, 20.8, 55.1], "t": "**Map Data** panel"}
      ]
    },
    {
      "t": "Open the layer picker",
      "d": "Select **Map layer**. **Add Asset** opens with only the **Map Layers** tab.",
      "img": "main/guide-background-6-sidebar-map.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [78.5, 92.9, 19.4, 4.0], "t": "**Map layer**"}
      ]
    },
    {
      "t": "Choose layers",
      "d": "**Map layers go on** names the map that will take the layers (**Page map**, or **Upper map** and **Lower map** on a Comparison page). Select layers, then **Add Selected**. The dialog says \"No assets found.\" until someone has created a map layer asset.",
      "img": "guide-background-7-map-layer-picker.png",
      "w": 1212,
      "h": 632,
      "p": [
        {"b": [46.2, 4.75, 9.57, 6.65], "t": "**Map Layers** tab"},
        {"b": [12.71, 14.87, 10.48, 6.65], "t": "**Page map**, the map the layers will join"},
        {"b": [88.78, 89.08, 8.83, 6.96], "t": "**Add Selected**"}
      ]
    }
  ]
}
```

You can also add layers from the **Assets** dialog on the **Map Layers** tab (see [Add cards to a page](/help/studio/assets-in-apps#add-a-map-layer)). On a Comparison page each map has its own **Add map layers** button and **Map Data** panel. A map card from **Tools** (**Add map**, on Grid pages) holds layers of its own.

The shapes a layer can take are fixed in the asset. The families are arcs, discs, pillars, boxes, circles, fences, points, heatmaps, wind, water current and outfalls.

## The Mapbox token

A map needs a Mapbox public access token. An administrator sets it under **Platform Settings**, **Organization**, **Mapbox** tab, in **Mapbox API Key** (a key that starts with `pk.`). The same tab holds the **Default View**: the **Default Latitude**, **Default Longitude** and **Default Zoom** a map opens at, plus the pitch and the zoom where buildings appear. When there is no token, the Mapbox tab says "No Mapbox token is configured for this organization, so the map cannot be shown."

> [!WARNING]
> **Without a token, a page shows no map**
> After you pick a basemap, the map area shows "Mapbox is not configured. Add a public access token in organization settings or complete the Mapbox onboarding step." The cards stay where you put them, and no layers draw. Image and color backgrounds do not need a token.

![A grid page with a basemap chosen and the Mapbox is not configured message across the page](/help/img/guide-background-5-no-token.png)

## Key behaviors

- **Per-page settings.** Each page has its own background, camera and map layers.
- **Comparison pages and map cards take a basemap only.** They do not take an image, video or color.
- **Shared map between pages.** When two pages in a row are Sidebar or Grid pages with a map behind them, they share one map: moving to the next page flies the camera to its view and changes the layers, instead of loading a new map. Comparison pages, map cards and pages with an image, video or color background do not use the shared map.
- **Brief wait while layers load.** While the map moves and its layers load, the page arrows, tabs and page list wait for a moment, and the dock arrows look dimmed.
- **Layers belong to the map.** A map layer joins a map, not the page's card grid. Sharing an app shares its layers along with its cards.
- **Filters reach every layer.** Filters on the page apply to every map layer on it, including both maps of a Comparison page.
- **Uploads vs links.** An uploaded image or video is stored with the app. A pasted link is only the address, so the file is not backed up with the app.

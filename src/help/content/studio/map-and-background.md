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

1. Select **Background**. Where it is depends on the layout:
   - Grid page: lower right, in the **Grid Background** panel.
   - Sidebar page: in the **Map Data** panel.
   - Comparison page: in the upper map's **Map Data** panel.
2. In **Background Configuration**, pick a tab: **Basemap**, **Media** or **Color**.
3. Make your choice and select **Apply Background**. **Cancel** or the **×** closes the dialog without changing the page.

### Basemap

The **Basemap** tab shows a card for each map style your organization has registered, such as a dark or satellite style. Select one, then **Apply Background**. **Custom Style URL** adds a style by its address. Administrators manage the registered styles in Platform Settings, under **Organization** on the **Mapbox** tab, **Basemaps**.

Choosing a basemap later switches the page back to a map.

### Media: an image or a video

1. Open the **Media** tab and choose **Image** or **Video**.
2. Select one of the presets, upload a file with **Upload**, or paste a link and select **Use link**.
3. Select **Apply Background**.

![The Media tab of Background Configuration with the Media tab, the Video choice, a preset, and Apply Background marked](/help/img/guide-background-1-media.png)

1 Media, 2 the Video choice, 3 the Light trails preset, 4 Apply Background.

The image presets are **Default sky**, **Light trails**, **Blue folds**, **Frosted slate** and **Violet flow**. The video presets are **Night bridge**, **Blue haze**, **Red wave**, **Green swirl** and **Ember bloom**. An uploaded image can be up to 20 MB and a video up to 50 MB.

> [!NOTE]
> **Links must point at the file**
> A pasted link must point at the image or video file itself, not at a page that shows it. The dialog will not apply a link that fails to load.

After you apply an image, the panel in the lower right is titled **Image Background**:

![The Image Background panel with Change, Fit, Crop zoom, and Dim marked](/help/img/guide-background-2-media-settings.png)

1. **Change** opens the dialog again.
2. **Fit** is **Fill** or **Fit**.
3. **Crop zoom** zooms in on the image.
4. **Dim** darkens it so cards stand out (25% at first).

A video adds **Trim**, **Loop**, **Sound** and **Speed** controls.

### Color

1. Open the **Color** tab.
2. Select a swatch from the rows **Dark**, **Neutral**, **Pastel**, **Vibrant**, **Ocean** and **Earth**, or use **Custom color** to enter a value as **HEX**, **RGB** or **HSL**.
3. Select **Apply Background**.

![The Color tab with the Color tab, one swatch, and Apply Background marked](/help/img/guide-background-3-color.png)

1 Color, 2 the Ocean swatch #0A3D62, 3 Apply Background.

The panel then reads **Color Background**. Its **Fill type** is **Solid**, **Gradient** or **Shader**:

- A gradient has a **Type** (**Linear** or **Radial**), two colors (**From** and **To**), and for a linear gradient an **Angle**.
- A shader has a **Preset** (**Aurora**, **Waves** or **Plasma**), two colors (**Base** and **Glow**) and a **Speed**.

![The Color Background panel with the Fill type choice and the Background button marked](/help/img/guide-background-4-color-settings.png)

1 Fill type (Solid, Gradient, Shader), 2 Background, to change it again.

## Save the map's camera

A map opens at the organization's default view until the page has a saved camera.

1. In edit mode, move the map to the view you want.
2. Select the camera button beside the map's zoom controls. It saves the current view as the camera the page opens at.

Map controls (reset orientation, zoom in, zoom out) are grouped in one pill.

## Add map layers

A map layer is an asset that draws on the map, for example points, shapes or a heatmap. You choose its shape and colors when you create the asset (see [Assets](/help/studio/assets)); in an app you only choose which map it joins.

1. On a Sidebar page, find the **Map Data** panel in the lower right. It lists the page's layers.
2. Select **Map layer**. **Add Asset** opens with only the **Map Layers** tab.
3. **Map layers go on** names the map that will take the layers (**Page map**, or **Upper map** and **Lower map** on a Comparison page). Select layers, then **Add Selected**.

![A sidebar page with the Map Data panel, Background, and Map layer marked](/help/img/guide-background-6-sidebar-map.png)

![The layer picker with the target map, the Map Layers tab, and Add Selected marked](/help/img/guide-background-7-map-layer-picker.png)

1 the map the layers will join (Page map), 2 the Map Layers tab, 3 Add Selected. The dialog says "No assets found." until someone has created a map layer asset.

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

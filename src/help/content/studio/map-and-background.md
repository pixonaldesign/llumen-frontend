---
title: "Map and background"
section: "Studio & Apps"
source: https://staging.llumen.io/help/studio/map-and-background
description: "Every page of an app can show a map, an image, a video, or a plain color behind its cards. This page covers the Background button, the map styles, what a page shows when the organization has no Mapbox token, and how map layers join a page's map. It is for authors working in the editor (see Building an app). Mapbox is the map provider Llumen draws maps with."
---

# Map and background

Every page of an app can show a map, an image, a video, or a plain color behind its cards. This page covers the **Background** button, the map styles, what a page shows when the organization has no Mapbox token, and how map layers join a page's map. It is for authors working in the editor (see [Building an app](/studio/apps)). Mapbox is the map provider Llumen draws maps with.

![An app page with KPI cards at the left over a map with 3D columns and shaded areas](/help/img/showcase-app-map-plain-geo.png)

A page with a map behind its cards, and map layers drawn on the map. The data is sample data.

## Choose a background

1.  Click **Background**. On a Grid page it sits in the lower right, in a panel called **Grid Background**. On a Sidebar page it is in the **Map Data** panel. On a Comparison page it is in the upper map's **Map Data** panel.
2.  In **Background Configuration**, pick a tab: **Basemap**, **Media**, or **Color**.
3.  Make your choice and click **Apply Background**. **Cancel** or the **×** closes the dialog without changing the page.

Each page has its own background. A Comparison page and a map card draw maps only, so for them the dialog offers a basemap.

### Basemap

The **Basemap** tab shows a card for each map style your organization has registered, such as a dark or satellite style. Click one and **Apply Background**. **Custom Style URL** lets you add a style by its address. Administrators manage the registered styles in Platform Settings, under **Organization** on the **Mapbox** tab, **Basemaps**.

### Media: an image or a video

1.  Open the **Media** tab and choose **Image** or **Video**.
2.  Click one of the presets, upload a file with **Upload**, or paste a link and click **Use link**.
3.  Click **Apply Background**.

![The Media tab of Background Configuration with the Media tab, the Video choice, a preset, and Apply Background marked](/help/img/guide-background-1-media.png)

The Media tab: 1 Media, 2 the Video choice, 3 the Light trails preset, 4 Apply Background. The numbers match steps 1 to 3 above.

The image presets are **Default sky**, **Light trails**, **Blue folds**, **Frosted slate**, and **Violet flow**. The video presets are **Night bridge**, **Blue haze**, **Red wave**, **Green swirl**, and **Ember bloom**. An uploaded image can be up to 20 MB and a video up to 50 MB. A pasted link must point at the image or video file itself, not at a page that shows it, and the dialog will not apply a link that fails to load.

After you apply an image, the panel in the lower right is titled **Image Background**:

1.  **Change** opens the dialog again.
2.  **Fit** is **Fill** or **Fit**.
3.  **Crop zoom** zooms in on the image.
4.  **Dim** darkens it so cards stand out (25% at first).

A video adds **Trim**, **Loop**, **Sound**, and **Speed** controls.

![The Image Background panel with Change, Fit, Crop zoom, and Dim marked](/help/img/guide-background-2-media-settings.png)

The Image Background panel: 1 Change, 2 Fit, 3 Crop zoom, 4 Dim. The numbers match the list above.

### Color

1.  Open the **Color** tab.
2.  Click a swatch from the rows **Dark**, **Neutral**, **Pastel**, **Vibrant**, **Ocean**, and **Earth**, or use **Custom color** to enter a value as **HEX**, **RGB**, or **HSL**.
3.  Click **Apply Background**.

![The Color tab with the Color tab, one swatch, and Apply Background marked](/help/img/guide-background-3-color.png)

The Color tab: 1 Color, 2 the Ocean swatch #0A3D62, 3 Apply Background. The numbers match steps 1 to 3 above.

The panel then reads **Color Background**. Its **Fill type** is **Solid**, **Gradient**, or **Shader**. A gradient has a **Type** (**Linear** or **Radial**), two colors (**From** and **To**), and for a linear gradient an **Angle**. A shader has a **Preset** (**Aurora**, **Waves**, or **Plasma**), two colors (**Base** and **Glow**), and a **Speed**.

![The Color Background panel with the Fill type choice and the Background button marked](/help/img/guide-background-4-color-settings.png)

The Color Background panel: 1 Fill type (Solid, Gradient, Shader), 2 Background, to change it again.

Choosing a basemap again later switches the page back to a map.

## The map and the Mapbox token

A map needs a Mapbox public access token. An administrator sets it under **Platform Settings**, **Organization**, **Mapbox** tab, in **Mapbox API Key** (a key that starts with `pk.`). The same tab holds the **Default View**: the **Default Latitude**, **Default Longitude**, and **Default Zoom** that a map opens at, plus the pitch and the zoom where buildings appear. When the Mapbox tab has no token, it says "No Mapbox token is configured for this organization, so the map cannot be shown."

**Without a token, a page shows no map.** After you pick a basemap, the map area shows this message instead: "Mapbox is not configured. Add a public access token in organization settings or complete the Mapbox onboarding step." The page's cards stay where you put them. Image and color backgrounds do not need a token.

![A grid page with a basemap chosen and the Mapbox is not configured message across the page](/help/img/guide-background-5-no-token.png)

A grid page with a basemap chosen and no Mapbox token: the message sits where the map would be.

### The page's camera

A map opens at the organization's default view until the page has a saved camera. In edit mode a camera button sits beside the map's zoom controls; it saves the map's current view as the camera the page opens at, and it is available once you have moved the map. Map controls (reset orientation, zoom in, zoom out) are grouped in one pill.

### Moving between pages

When two pages in a row are Sidebar or Grid pages with a map behind them, they share one map. Moving from one page to the next flies the camera to the new page's view and changes the layers on the same map, instead of loading a new map each time. Comparison pages, map cards and pages with an image, video or color background do not use the shared map.

While the map is moving and its layers are loading, the page arrows, the page tabs and the page list wait for a moment, and the arrows in the dock look dimmed. They work again as soon as the layers are in.

## Map layers

A map layer is an asset that draws on the map, for example points, shapes, or a heatmap. You choose a layer's shape and colors when you create the asset (see [Assets](/studio/assets)); in an app you only choose which map it joins.

1.  On a Sidebar page, find the **Map Data** panel in the lower right. It lists the page's layers.
2.  Click **Map layer**. **Add Asset** opens with only the **Map Layers** tab.
3.  **Map layers go on** names the map that will take the layers (**Page map**, or **Upper map** and **Lower map** on a Comparison page). Select layers and click **Add Selected**.

You can also add layers from the **Assets** dialog on the **Map Layers** tab (see [Assets in an app](/studio/assets-in-apps)). On a Comparison page each map has its own **Add map layers** button and its own **Map Data** panel. A map card from **Tools** (**Add map**, on Grid pages) holds layers of its own.

![A sidebar page with the Map Data panel, Background, and Map layer marked](/help/img/guide-background-6-sidebar-map.png)

A sidebar page: 1 the Map Data panel, 2 Background, 3 Map layer. The numbers match steps 1 and 2 above.

![The layer picker with the target map, the Map Layers tab, and Add Selected marked](/help/img/guide-background-7-map-layer-picker.png)

The layer picker: 1 the map the layers will join (Page map), 2 the Map Layers tab, 3 Add Selected. The dialog says "No assets found." until someone has created a map layer asset.

The shapes a layer can take are fixed in the asset. The families are arcs, discs, pillars, boxes, circles, fences, points, heatmaps, wind, water current, and outfalls.

## Key Behaviors

-   Each page has its own background, camera, and map layers.
-   A map layer joins a map, not the page's card grid. Sharing an app shares its layers along with its cards.
-   Filters on the page reach every map layer on the page, including both maps of a Comparison page.

## Notes / Limitations

-   A map needs a Mapbox token. Without one the map area shows a message and no layers draw.
-   A Comparison page and a map card choose a basemap only; they do not take an image, video, or color.
-   An uploaded image or video is stored with the app. A pasted link is only the address, so the picture or video is not backed up with the app.

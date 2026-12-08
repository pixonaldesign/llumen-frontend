---
title: "Add cards to a page"
summary: "Place assets, text, images and buttons on an app page as cards, then move, resize and configure them."
type: task
for: "App authors"
where: "Studio → app → editor → Assets / Tools"
related:
  - studio/assets
  - studio/map-and-background
  - studio/filters-in-apps
  - studio/pages-and-layouts
source: https://staging.llumen.io/help/studio/assets-in-apps
---

Cards are what a page shows. KPIs and charts come from your **Assets** through the **Add Asset** dialog. Text, images, buttons and dividers come from the **Tools** menu. Map layers go onto the page's map instead of becoming cards. To make the assets themselves, see [Assets](/help/studio/assets).

![An app page of KPI cards and charts arranged on a grid](/help/img/showcase-app-page-sample-geo.png)

## Add assets

1. Select **Assets** in the dock at the bottom of the editor. The **Add Asset** dialog opens.
2. Pick a tab: **KPIs**, **Charts**, **Map Layers** or **Filters**.
3. Optionally, use **Search assets...** to find one by name.
4. Select a tile. A check mark appears and the asset is listed under **Selected**. You can select several.
5. Select **Add Selected**. Each KPI or chart becomes a card in the first free space on the page.

You can also drag a tile from the dialog onto the page.

```shot
{
  "img": "guide-assets-in-apps-1-add-asset.png",
  "alt": "The Add Asset dialog with the KPIs, Charts, Map Layers and Filters tabs and the search box",
  "w": 1212,
  "h": 632,
  "p": [
    {"b": [36.4, 5.4, 5.5, 5.2], "t": "**KPIs**"},
    {"b": [42.3, 5.4, 6.8, 5.2], "t": "**Charts**"},
    {"b": [49.5, 5.4, 9.2, 5.2], "t": "**Map Layers**"},
    {"b": [59.1, 5.4, 6.6, 5.2], "t": "**Filters**"},
    {"b": [81.3, 5.2, 12.1, 5.7], "t": "**Search assets...** finds an asset by name."}
  ]
}
```

```shot
{
  "img": "guide-assets-in-apps-2-select-kpi.png",
  "alt": "The Add Asset dialog with the KPI tile selected and Add Selected ready",
  "w": 1212,
  "h": 632,
  "p": [
    {"b": [19.3, 24.6, 19.9, 29.8], "t": "The **KPI** tile, selected."},
    {"b": [81.4, 23.4, 17.0, 13.0], "t": "**Selected** lists the chosen assets."},
    {"b": [88.53, 88.61, 9.32, 7.91], "t": "**Add Selected** adds them to the page."}
  ]
}
```

| Part of the dialog | What it shows |
| --- | --- |
| Tabs | **KPIs**, **Charts**, **Map Layers**, **Filters**. A tab with nothing to show says "No assets found." |
| Category list (left) | **All Assets**, plus any categories the tab has. |
| Tiles (middle) | One tile per asset. A tile for an asset already on the page says "Already in dashboard" and cannot be added again. |
| **Selected** (right) | The assets you have chosen so far, or "No assets selected yet." |
| **Map layers go on** | The map that new map layers will join. See [Add a map layer](#add-a-map-layer). |
| Footer | "You can add assets by drag and drop, or select multiple." and the **Add Selected** button. |

> [!NOTE]
> **A new install has one asset**
> A new Llumen install has one built-in **KPI** in the **KPIs** tab. The other tabs fill as people create assets, maps and filters in Studio.

## Add a map layer

A map layer does not become a card. It is drawn on the page's map and listed in the **Map Data** panel.

1. In **Add Asset**, open the **Map Layers** tab.
2. Check **Map layers go on**. It names the map: **Page map** on a sidebar or grid page; **Upper map** and **Lower map** on a comparison page; **Map card 1**, **Map card 2** and so on for each map card added from **Tools**. When a page has more than one map, select the name to choose the map.
3. Select layers and select **Add Selected**.

See [Map and background](/help/studio/map-and-background) for more.

## Add a filter

The **Filters** tab of **Add Asset** binds a saved filter to the page. It does not add a card. See [Filters in an app](/help/studio/filters-in-apps).

## Add text, images and buttons

1. Select **Tools** in the dock.
2. Search with **Search custom assets...**, or narrow the list with **All**, **Text**, **Media** and **Misc**.
3. Select an item to add it to the page.

```shot
{
  "img": "guide-assets-in-apps-3-tools-menu.png",
  "alt": "The Tools menu with the search box, the All, Text, Media and Misc tabs, and its items",
  "w": 608,
  "h": 518,
  "p": [
    {"b": [5.6, 6.6, 89.5, 6.6], "t": "**Search custom assets...** finds an item by name."},
    {"b": [4.8, 15.6, 37.0, 7.0], "t": "**All**, **Text**, **Media** and **Misc** narrow the list."},
    {"b": [4.77, 37.26, 90.46, 8.11], "t": "**Block Quote**, one of the items. Select an item to add it."}
  ]
}
```

| Item | What it adds |
| --- | --- |
| **Add map** | A map card on a Grid page. It first asks you to pick a map style. The card then holds its own map and layers. Shown on Grid pages only. |
| **Apps Link** | A clickable card that links to another app. The new card says "Click to choose an app". |
| **Block Quote** | A quote with an author line ("Author name"). Select the text to edit it. It has no settings dialog. |
| **Executive Summary** | A card for an AI-written summary of the page. The new card says: Click "Regenerate" to generate an AI summary. It needs the AI service. Leaving edit mode refreshes summaries that your edits made out of date. |
| **Image** | A card with a **Select Image** button, which takes a JPEG, PNG, SVG or WebP file up to 20 MB. Its settings are **Title**, **Subtitle** and **Max Width (px)**. An uploaded file is kept with the app, so anyone who can view the app sees it. |
| **KPI** | A card with a label, a big number, a unit and a footer that you type in yourself. It does not read data. See [Configure a KPI card](#configure-a-kpi-card). |
| **Link Button** | A button that opens a web address. It starts as **Open**. Its settings are **Button Label**, **URL** and **Open in New Tab**. |
| **Modal Button** | A button that opens a pop-up with content you write as HTML. It starts as **View**. Its settings are **Title (Optional)**, **Sub Title (Optional)**, **Button Label**, **Modal Title** and **HTML Content**. |
| **Separator** | A dividing line across the whole row, with a title you can edit ("SEPARATOR TITLE" at first) and a trash button. |
| **Spacing** | Empty space across the whole row. Choose **Small**, **Medium** or **Large**. |
| **Table** | An editable table that starts with three columns and three rows. Its settings let you rename the columns and edit the rows. |
| **Text** | A rich-text box. The toolbar has a paragraph style menu, bulleted and numbered lists, alignment, bold, italic, underline, strikethrough, subscript and superscript. |
| **Video** | A card with a **Select Video** button, which takes an MP4, WebM, OGG, QuickTime, M4V or MPEG file up to 100 MB, and a field to paste a video link. Its settings are **Title**, **Subtitle** and **Video link**. |

## Move, resize or remove a card

Hover over a card in edit mode to see its controls.

- **Move:** drag the card to a new place. Cards snap to the grid.
- **Resize:** drag the handle at the card's bottom-right corner (**Resize card**).
- **Remove:** open the card's menu and choose **Delete**. A separator has a trash button instead (**Delete separator**).

```shot
{
  "img": "guide-assets-in-apps-6-move-resize.png",
  "alt": "A KPI card with its bottom-right resize handle",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [1.25, 24.33, 24.17, 38.67], "t": "The KPI card. Drag it to move it. Here it was narrowed from 3 columns to 2."},
    {"b": [22.9, 58.8, 2.4, 3.6], "t": "**Resize card**, the handle at the bottom-right corner."}
  ]
}
```

## Change how a card looks

1. Hover over a card in edit mode. **Add to chat** (a speech bubble) and **More options** (**⋮**) appear at its top right.
2. Select **More options** and choose an entry:

| Entry | What it does |
| --- | --- |
| **Configure** | Opens the card's settings. Block Quote says "No configuration available for this asset type." |
| **Hide Card** / **Show Card** | Turns the card's background panel off or on. Same as **Show in Card (Background)** in a button's settings. |
| **Show Border** / **Hide Border** | Turns an accent border along the top of the card on or off. Same as **Show Top Border (Accent)**. |
| **Show Outline** / **Hide Outline** | Turns an outline around the card on or off. Viewers see it only when the card's background is hidden. |
| **Auto Height** | For Text and Executive Summary cards. In view mode the card shrinks to fit its content. |
| **Delete** | Removes the card from the page. |

```shot
{
  "img": "guide-assets-in-apps-4-card-menu.png",
  "alt": "A card menu open with Configure, Hide Card, Show Border, Show Outline and Delete",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [32.6, 25.8, 1.9, 3.8], "t": "**Add to chat**"},
    {"b": [34.44, 25.67, 2.36, 3.78], "t": "**More options** opens the menu."},
    {"b": [26.8, 30.4, 9.5, 3.8], "t": "**Configure** opens the card's settings."},
    {"b": [26.8, 34.4, 9.5, 3.8], "t": "**Hide Card** turns the background panel off."},
    {"b": [26.8, 38.4, 9.5, 3.8], "t": "**Show Border** adds an accent border along the top."},
    {"b": [26.8, 42.4, 9.5, 3.8], "t": "**Show Outline** adds an outline around the card."},
    {"b": [26.8, 46.4, 9.5, 3.8], "t": "**Delete** removes the card from the page."}
  ]
}
```

### Configure a KPI card

Choose **Configure** on a KPI card to open **Configure KPI**, fill in the fields, and select **Save**.

```shot
{
  "img": "guide-assets-in-apps-5-configure-kpi.png",
  "alt": "The Configure KPI dialog with Label, Number, Unit, Footer, Height, Transparent Background and Save",
  "w": 632,
  "h": 752,
  "p": [
    {"b": [9.02, 21.41, 81.96, 7.45], "t": "**Label** is the small title above the number."},
    {"b": [9.02, 33.38, 81.96, 7.45], "t": "**Number** is the value shown."},
    {"b": [9.02, 45.35, 81.96, 7.45], "t": "**Unit**, for example %, is added after the number."},
    {"b": [9.02, 57.31, 81.96, 7.45], "t": "**Footer** is the small line under the number."},
    {"b": [9.5, 67.3, 80.5, 15.0], "t": "**Height (px)** fixes the height; the default is **Auto**. **Transparent Background** removes the card's fill."},
    {"b": [71.04, 86.17, 19.94, 7.18], "t": "**Save** applies the changes."}
  ]
}
```

Viewers see the finished cards without the editing controls:

![An app page in view mode with a KPI, a text card, a quote, and a Link Button](/help/img/guide-assets-in-apps-7-view-mode.png)

## Key behaviors

- **No limit on cards.** The grid grows downward as needed, and the page scrolls.
- **Default card sizes.** A card from a Tools item such as Text or KPI is 3 columns wide and 2 rows tall; a chart is 2 by 2 and a map card 4 by 4. Separator and Spacing always span the full width.
- **Rows close up.** Rows that a move or resize leaves empty close up, so the cards below move up.
- **One copy per asset.** An asset already on the page cannot be added again from **Add Asset**.
- **KPI cards are typed in.** The **KPI** from **Tools** and the **KPI** from **Add Asset** are both a card you type values into. Neither reads a source.
- **Add to chat.** The button on a card adds that card to the Llumen assistant as context for a question.
- **Data assets come first.** Charts and map layers need a source and an asset made in Studio first.
- **AI service.** **Executive Summary** and the assistant need the AI service.

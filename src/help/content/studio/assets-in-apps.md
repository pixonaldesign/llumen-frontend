---
title: "Assets in an app"
section: "Studio & Apps"
source: https://staging.llumen.io/help/studio/assets-in-apps
description: "Cards are what a page shows. Some come from your Assets (KPIs, charts) through the Add Asset dialog, some come from the Tools menu (text, images, buttons, dividers), and map layers go onto the page's map instead of becoming cards. This page is for authors building a page in the editor. To make the assets themselves, see Assets."
---

# Assets in an app

Cards are what a page shows. Some come from your **Assets** (KPIs, charts) through the **Add Asset** dialog, some come from the **Tools** menu (text, images, buttons, dividers), and map layers go onto the page's map instead of becoming cards. This page is for authors building a page in the editor. To make the assets themselves, see [Assets](/studio/assets).

![An app page of KPI cards and charts arranged on a grid](/help/img/showcase-app-page-sample-geo.png)

A page built from cards: KPI cards, a donut chart, area charts, and a bar chart on one grid. The data is sample data.

## The Add Asset dialog

1.  Click **Assets** in the dock at the bottom of the editor. The **Add Asset** dialog opens.
2.  Pick a tab: **KPIs**, **Charts**, **Map Layers**, or **Filters**. The tab lists the assets you can use of that kind.
3.  Use **Search assets...** to find one by name.

![The Add Asset dialog with the KPIs, Charts, Map Layers, and Filters tabs and the search box marked](/help/img/guide-assets-in-apps-1-add-asset.png)

Add Asset: 1 KPIs, 2 Charts, 3 Map Layers, 4 Filters, 5 Search assets. The numbers match steps 2 and 3 above.

What you see in the dialog:

| Part | What it shows |
| --- | --- |
| Tabs | **KPIs**, **Charts**, **Map Layers**, **Filters**. A tab with nothing to show says "No assets found." |
| Category list (left) | **All Assets**, plus any categories the tab has. |
| Tiles (middle) | One tile per asset. A tile for an asset already on the page says "Already in dashboard" and cannot be added a second time. |
| **Selected** (right) | The assets you have chosen so far, or "No assets selected yet." |
| **Map layers go on** | The map that new map layers will join. See [Map layers](#map-layers). |
| Footer | "You can add assets by drag and drop, or select multiple." and the **Add Selected** button. |

### Add assets

1.  Click a tile to select it. A check mark appears and the asset is listed under **Selected**. You can select several before you add them.
2.  Click **Add Selected**. Each KPI or chart becomes a card in the first free space on the page.

You can also drag a tile from the dialog onto the page.

A new Llumen install has one built-in **KPI** in the **KPIs** tab. The other tabs fill as people create assets, maps, and filters in Studio.

![The Add Asset dialog with the KPI tile selected and Add Selected ready](/help/img/guide-assets-in-apps-2-select-kpi.png)

A selected asset: 1 the KPI tile, 2 the Selected list, 3 Add Selected. The numbers match the steps above.

### Map layers

A map layer does not become a card. It is drawn on the page's map and listed in the **Map Data** panel. The **Map layers go on** row names the map: **Page map** on a sidebar or grid page; **Upper map** and **Lower map** on a comparison page; and **Map card 1**, **Map card 2**, and so on for each map card you added from **Tools**. When a page has more than one map, click the name to choose the map. See [Map and background](/studio/map-and-background) for more.

### Filters

The **Filters** tab binds a saved filter to the page. It does not add a card. See [Filters in an app](/studio/filters-in-apps).

## The Tools menu

Click **Tools** in the dock to add things that are not data assets. Search them with **Search custom assets...**, or narrow the list with **All**, **Text**, **Media**, and **Misc**. Click an item to add it to the page.

![The Tools menu with the search box, the All and Text tabs, and Block Quote marked](/help/img/guide-assets-in-apps-3-tools-menu.png)

The Tools menu: 1 Search custom assets, 2 All, 3 Text, 4 Block Quote.

The list, in alphabetical order:

| Item | What it adds |
| --- | --- |
| **Add map** | A map card on a Grid page. It first asks you to pick a map style. The card then holds its own map and layers. Shown on Grid pages only. |
| **Apps Link** | A clickable card that links to another app. The new card says "Click to choose an app". |
| **Block Quote** | A quote with an author line ("Author name"). Click the text to edit it. It has no settings dialog. |
| **Executive Summary** | A card for an AI-written summary of the page. The new card says: Click "Regenerate" to generate an AI summary. It needs the AI service. Leaving edit mode refreshes summaries that your edits made out of date. |
| **Image** | A card with a **Select Image** button, which takes a JPEG, PNG, SVG or WebP file up to 20 MB. Its settings are **Title**, **Subtitle**, and **Max Width (px)**. An uploaded file is kept with the app, so anyone who can view the app sees it. |
| **KPI** | A card with a label, a big number, a unit, and a footer that you type in yourself. It does not read data. See [Configure a card](#configure-a-card). |
| **Link Button** | A button that opens a web address. It starts as **Open**. Its settings are **Button Label**, **URL**, and **Open in New Tab**. |
| **Modal Button** | A button that opens a pop-up with content you write as HTML. It starts as **View**. Its settings are **Title (Optional)**, **Sub Title (Optional)**, **Button Label**, **Modal Title**, and **HTML Content**. |
| **Separator** | A dividing line across the whole row, with a title you can edit ("SEPARATOR TITLE" at first) and a trash button. |
| **Spacing** | Empty space across the whole row. Choose **Small**, **Medium**, or **Large**. |
| **Table** | An editable table that starts with three columns and three rows. Its settings let you rename the columns and edit the rows. |
| **Text** | A rich-text box. The toolbar has a paragraph style menu, bulleted and numbered lists, alignment, bold, italic, underline, strikethrough, subscript, and superscript. |
| **Video** | A card with a **Select Video** button, which takes an MP4, WebM, OGG, QuickTime, M4V or MPEG file up to 100 MB, and a field to paste a video link. Its settings are **Title**, **Subtitle**, and **Video link**. |

Separator and Spacing always span the full width of the page. A new card made from a Tools item such as Text or KPI is 3 columns wide and 2 rows tall; a chart is 2 by 2 and a map card is 4 by 4.

## Move, resize, and remove a card

-   **Move:** drag the card to a new place. Cards snap to the grid. Hover over a card first to see its controls.
-   **Resize:** hover over the card and drag the small handle at its bottom-right corner (**Resize card**).
-   **Remove:** open the card's menu (below) and choose **Delete**. A separator has a trash button instead (**Delete separator**).

Rows that a move or resize leaves empty close up, so the cards below move up.

![A KPI card with its bottom-right resize handle marked](/help/img/guide-assets-in-apps-6-move-resize.png)

A card being resized: 1 the KPI card, 2 its Resize card handle at the bottom-right corner. Here the card was narrowed from 3 columns to 2.

## A card's menu and settings

Hover over a card in edit mode. Two buttons appear at its top right: an **Add to chat** button (a speech bubble) and **More options** (**⋮**).

1.  Click **More options**.
2.  The menu offers these entries:

| Entry | What it does |
| --- | --- |
| **Configure** | Opens the card's settings. Block Quote says "No configuration available for this asset type." |
| **Hide Card** / **Show Card** | Turns the card's background panel off or on. This is the same as **Show in Card (Background)** in a button's settings. |
| **Show Border** / **Hide Border** | Turns an accent border along the top of the card on or off. This is the same as **Show Top Border (Accent)**. |
| **Show Outline** / **Hide Outline** | Turns an outline around the card on or off. Viewers see it only when the card's background is hidden. |
| **Auto Height** | Offered for Text and Executive Summary cards. In view mode the card shrinks to fit its content. |
| **Delete** | Removes the card from the page. |

![A card menu open with Configure, Hide Card, Show Border, Show Outline, and Delete marked](/help/img/guide-assets-in-apps-4-card-menu.png)

A card's menu: 1 More options, 2 Configure, 3 Hide Card, 4 Show Border, 5 Show Outline, 6 Delete. The numbers match the steps and table above.

### Configure a card

Choose **Configure** on a KPI card to see the settings dialog, **Configure KPI**:

1.  **Label** is the small title above the number.
2.  **Number** is the value shown.
3.  **Unit**, for example %, is added after the number.
4.  **Footer** is the small line under the number.
5.  **Height (px)** fixes the height; the default is **Auto**. **Transparent Background** removes the card's fill.
6.  Click **Save**.

![The Configure KPI dialog with Label, Number, Unit, Footer, and Save marked](/help/img/guide-assets-in-apps-5-configure-kpi.png)

Configure KPI: 1 Label, 2 Number, 3 Unit, 4 Footer, 5 Save. The numbers match steps 1 to 4 and 6 above.

Viewers see the finished cards without the editing controls.

![An app page in view mode with a KPI, a text card, a quote, and a Link Button](/help/img/guide-assets-in-apps-7-view-mode.png)

The same page in view mode: a KPI card, a text card, a block quote, and a Link Button.

## Key Behaviors

-   A page can hold as many cards as fit. The grid grows downward as needed, and the page scrolls.
-   The **Add to chat** button on a card adds that card to the Llumen assistant as context for a question.
-   Assets that draw data (charts, map layers) need a source and an asset made in Studio first.

## Notes / Limitations

-   The **KPI** from **Tools** and the **KPI** from **Add Asset** are both a card you type values into. Neither reads a source.
-   An asset already on the page cannot be added again from **Add Asset**.
-   The AI features (**Executive Summary** and the assistant) need the AI service.

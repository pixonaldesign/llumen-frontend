---
title: "Pages and layouts"
summary: "Add, configure, reorder, hide and delete pages, choose each page's layout and text direction, and set how readers move between pages."
type: task
for: "App authors"
where: "Studio → app → editor"
related:
  - studio/apps
  - studio/assets-in-apps
  - studio/map-and-background
  - studio/viewing-and-presenting
source: https://staging.llumen.io/help/studio/pages-and-layouts
---

## Before you start

- **An app open in the editor.** See [Build an app](/help/studio/apps).

## Add a page

1. Select **Add Page**, at the end of the page tabs. A new page opens, named **Page 2** (then **Page 3**, and so on).

```shot
{
  "img": "main/guide-layouts-1-add-page.png",
  "alt": "The page tabs with a new page added after the others",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [64.41, 5.11, 8.74, 4.89], "t": "**Add Page** adds a page after the last one."},
    {"b": [57.2, 5.5, 6.9, 4.2], "t": "The new page's tab, selected."}
  ]
}
```

A new page starts with the same layout and text direction as the page you were on, and it has no cards. In a **Sequential** app there are no tabs: use the **+** button in the dock instead (see [Choose how readers move between pages](#choose-how-readers-move-between-pages)).

## Duplicate, hide or delete a page

1. In edit mode, select the **⋮** on the page's tab.
2. Choose an entry:
   - **Configure** opens the page's settings (see [Rename a page and set its description](#rename-a-page-and-set-its-description)).
   - **Duplicate page** adds a copy right after this page, with "(copy)" after the title. The copy keeps the layout, cards and filters.
   - **Hide page** keeps the page in the editor but leaves it out for viewers. The entry then becomes **Unhide page**.
   - **Delete page** removes the page at once.

```shot
{
  "img": "guide-layouts-2-page-menu.png",
  "alt": "A page tab's menu open with Configure, Duplicate page, Hide page and Delete page",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [16.6, 6.2, 2.1, 3.6], "t": "The **⋮** on the page's tab opens its menu."},
    {"b": [17.0, 10.7, 10.6, 3.9], "t": "**Configure** opens the page's settings."},
    {"b": [17.0, 14.7, 10.6, 3.9], "t": "**Duplicate page** adds a copy after this page."},
    {"b": [17.0, 18.7, 10.6, 3.9], "t": "**Hide page** leaves the page out for viewers."},
    {"b": [17.0, 22.7, 10.6, 3.9], "t": "**Delete page** removes the page at once."}
  ]
}
```

> [!WARNING]
> **Delete page does not ask for confirmation**
> The page is removed as soon as you choose it. **Delete page** is shown only when the app has two or more pages, because an app always keeps at least one.

## Rename a page and set its description

1. Select the **⋮** on the page's tab and choose **Configure**. A dialog named after the page opens (for example **Page 2**).
2. Under **Content**, change the **Title**. An empty title keeps the old one.
3. Optionally write a **Page description**. Viewers see it behind an **(i)** button after the page tabs.
4. Under **Layout**, choose the **Text Direction**: **Left to Right** or **Right to Left** (see [Set the text direction](#set-the-text-direction)).
5. Select **Confirm**. **Cancel** or the **×** drops your changes.

```shot
{
  "img": "guide-layouts-3-page-settings.png",
  "alt": "The page settings dialog with Title, Page description and Text Direction",
  "w": 792,
  "h": 641,
  "p": [
    {"b": [4.17, 26.99, 91.67, 8.74], "t": "**Title**"},
    {"b": [4.17, 41.03, 91.67, 19.34], "t": "**Page description**, shown to viewers behind an **(i)** button"},
    {"b": [63.76, 75.35, 32.07, 8.74], "t": "**Text Direction**: **Left to Right** or **Right to Left**"},
    {"b": [84.85, 88.3, 11.49, 7.8], "t": "**Confirm** saves the changes."}
  ]
}
```

The page name at the top of the dialog is a menu: choose another page from it to configure that page instead. Changes you have not confirmed are dropped when you switch. When the page has filters, a **Filter defaults** button also appears here (see [Filters in an app](/help/studio/filters-in-apps)).

## Reorder pages

1. Press and hold a page tab for about a second.
2. Drag it to its new place and let go. A lifted copy of the tab follows the pointer, and a dashed slot shows where the page will land.

![A page tab being dragged to the first position](/help/img/guide-layouts-8-reorder.png)

In a Sequential app, the same press-and-hold drag works on the rows of the [pages list](#the-pages-list).

## Change the layout

Each page picks its own layout, so one app can mix them.

1. Select **Layout**, under the filter pills.
2. Choose **Sidebar**, **Grid** or **Comparison**. The page switches at once.

```shot
{
  "img": "main/guide-layouts-4-layout-menu.png",
  "alt": "The Layout menu open with Sidebar, Grid and Comparison",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [1.46, 19.0, 8.58, 4.89], "t": "**Layout** opens the menu."},
    {"b": [1.81, 24.22, 13.75, 13.78], "t": "**Sidebar**, **Grid** and **Comparison**. The page switches at once."}
  ]
}
```

### Grid

Cards are laid out across the whole page, over the page background. The buttons beside **Layout** set the number of columns: **4**, **6**, **8** or **12**. A new page has 8. When you choose fewer columns, Llumen repacks the cards so none overlap or run off the edge; when you choose more, the cards stay where they are.

```shot
{
  "img": "main/guide-layouts-5-grid-columns.png",
  "alt": "A grid page set to 12 columns",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [1.46, 19.0, 8.58, 4.89], "t": "**Layout**"},
    {"b": [12.75, 19.0, 11.22, 4.89], "t": "The column buttons: **4**, **6**, **8** or **12**."}
  ]
}
```

### Sidebar

A column of cards sits beside the page's map. The column buttons are **2**, **3** and **4** (card columns in the sidebar). In the lower right, a **Map Data** panel lists the map's layers and has the **Background** and **Map layer** buttons (see [Map and background](/help/studio/map-and-background)).

```shot
{
  "img": "main/guide-layouts-6-sidebar.png",
  "alt": "A sidebar page with a column of cards beside the map and the Map Data panel on the right",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [1.46, 19.0, 8.58, 4.89], "t": "**Layout**"},
    {"b": [10.0, 19.0, 11.25, 4.89], "t": "The column buttons: **2**, **3** or **4** card columns."},
    {"b": [89.65, 43.33, 8.26, 3.78], "t": "**Background**, in the **Map Data** panel"},
    {"b": [78.13, 92.33, 20.14, 5.11], "t": "**Map layer** adds a layer to the map."}
  ]
}
```

### Comparison

Two maps, one above the other, each with its own column of cards on the left.

- Each map has its own **Map Data** panel, its own map layers and an **Add map layers** button.
- **Link maps**, above the upper map, keeps the two cameras together when it is on.
- **Layout** moves to the top of the upper card column, and there is no column picker.
- Each column has its own **Assets** and **Tools** buttons; the dock has none on a comparison page.
- The page's filters apply to both maps.

```shot
{
  "img": "main/guide-layouts-7-comparison.png",
  "alt": "A comparison page with two maps, each with its own column of cards",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [1.18, 20.89, 8.58, 4.89], "t": "**Layout**, at the top of the upper card column"},
    {"b": [81.39, 20.67, 9.72, 4.44], "t": "**Link maps** keeps the two cameras together."},
    {"b": [8.13, 44.44, 6.25, 3.78], "t": "**Assets** for the upper column"}
  ]
}
```

## Set the text direction

Each page has its own text direction, set in the page's settings under **Text Direction**. **Right to Left** mirrors the page: the tabs, the **Layout** controls, the dock and the card columns swap sides, and a sidebar moves to the right.

```shot
{
  "img": "main/guide-layouts-9-text-direction.png",
  "alt": "A page set to right to left, with the tabs and the Layout controls mirrored",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [89.96, 19.0, 8.58, 4.89], "t": "**Layout** moves to the right."},
    {"b": [34.29, 5.11, 8.74, 4.89], "t": "**Add Page** ends the tabs on the left."}
  ]
}
```

## Choose how readers move between pages

The app, not the page, sets the navigation.

1. Select the **⋮** beside the app name and choose **Configure**.
2. Under **Navigation mode**, choose **Tabbed** ("Page titles as tabs across the top") or **Sequential** ("Step through pages with arrows").
3. Select **Confirm**.

```shot
{
  "img": "main/guide-layouts-10-navigation-mode.png",
  "alt": "App Configuration with Sequential chosen under Navigation mode",
  "w": 760,
  "h": 628,
  "p": [
    {"b": [2.24, 69.24, 95.53, 12.8], "t": "**Navigation mode**: **Tabbed** or **Sequential**"},
    {"b": [86.54, 90.63, 11.22, 7.01], "t": "**Confirm**"}
  ]
}
```

In a **Tabbed** app the tabs are the only way between pages. In a **Sequential** app the page title shows in place of the tabs, and the dock gains page controls:

```shot
{
  "img": "main/guide-layouts-11-sequential-dock.png",
  "alt": "A sequential app with the page title in place of the tabs and page controls in the dock",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [35.09, 93.11, 3.06, 4.89], "t": "**Previous page** goes to the page before."},
    {"b": [37.87, 93.11, 5.3, 4.89], "t": "The page counter (for example **1/3**) opens the **Pages Configuration** list."},
    {"b": [42.89, 93.11, 3.06, 4.89], "t": "**Add page** (the **+**) adds a page. It shows in edit mode only."},
    {"b": [45.67, 93.11, 3.06, 4.89], "t": "**Next page** goes to the page after."}
  ]
}
```

Readers can also use the left and right arrow keys, unless they are typing in a field. On a right-to-left page the arrows swap.

### The pages list

**Pages Configuration** lists every page in order with its number, title and layout (for example "Grid · 8 columns", "Sidebar · 2 columns" or "Comparison"). A hidden page says "Hidden from viewers".

```shot
{
  "img": "main/guide-layouts-12-pages-list.png",
  "alt": "The Pages Configuration list with three pages",
  "w": 760,
  "h": 494,
  "p": [
    {"b": [82.51, 16.3, 15.25, 9.31], "t": "**Add page** adds a page."},
    {"b": [2.76, 28.14, 94.47, 19.84], "t": "Select a row to open that page."},
    {"b": [92.5, 77.8, 3.2, 5.3], "t": "In edit mode, the **⋮** on a row offers **Configure**, **Duplicate page**, **Hide page** (or **Unhide page**) and **Delete page**."}
  ]
}
```

### Autoplay

When **Enable Autoplay Button** is on in App Configuration and the app has more than one page, viewers see a play button (**Start auto-play**) in the dock. It steps through the pages, staying on each for at least the **Seconds per page** you set, and stops on the last page. **Pause auto-play** stops it.

## Key behaviors

- **Per-page settings.** Each page keeps its own layout, columns, background, filters, cards and text direction.
- **New pages inherit.** A new page takes the layout and text direction of the page you added it from. Switching layouts keeps a page's direction.
- **Hidden pages.** Hiding a page affects viewers only; you still see and edit it. Hidden pages are not part of a viewer's reading order.
- **Saved as you go.** Reordering, renaming and layout changes are saved as you make them.
- **Fixed column choices.** The sidebar offers 2, 3 or 4 columns and the grid 4, 6, 8 or 12. Other numbers are not available.

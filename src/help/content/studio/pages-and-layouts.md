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

![The page tabs with Add Page and the new Page 2 tab marked](/help/img/guide-layouts-1-add-page.png)

A new page starts with the same layout and text direction as the page you were on, and it has no cards. In a **Sequential** app there are no tabs: use the **+** button in the dock instead (see [Choose how readers move between pages](#choose-how-readers-move-between-pages)).

## Duplicate, hide or delete a page

1. In edit mode, select the **⋮** on the page's tab.
2. Choose an entry:
   - **Configure** opens the page's settings (see [Rename a page and set its description](#rename-a-page-and-set-its-description)).
   - **Duplicate page** adds a copy right after this page, with "(copy)" after the title. The copy keeps the layout, cards and filters.
   - **Hide page** keeps the page in the editor but leaves it out for viewers. The entry then becomes **Unhide page**.
   - **Delete page** removes the page at once.

![A page tab menu open with Configure, Duplicate page, Hide page, and Delete page marked](/help/img/guide-layouts-2-page-menu.png)

1 the ⋮ button, 2 Configure, 3 Duplicate page, 4 Hide page, 5 Delete page.

> [!WARNING]
> **Delete page does not ask for confirmation**
> The page is removed as soon as you choose it. **Delete page** is shown only when the app has two or more pages, because an app always keeps at least one.

## Rename a page and set its description

1. Select the **⋮** on the page's tab and choose **Configure**. A dialog named after the page opens (for example **Page 2**).
2. Under **Content**, change the **Title**. An empty title keeps the old one.
3. Optionally write a **Page description**. Viewers see it behind an **(i)** button after the page tabs.
4. Under **Layout**, choose the **Text Direction**: **Left to Right** or **Right to Left** (see [Set the text direction](#set-the-text-direction)).
5. Select **Confirm**. **Cancel** or the **×** drops your changes.

![The page settings dialog with Title, Page description, Text Direction, and Confirm marked](/help/img/guide-layouts-3-page-settings.png)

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

![The Layout menu open with Sidebar, Grid, and Comparison marked](/help/img/guide-layouts-4-layout-menu.png)

### Grid

Cards are laid out across the whole page, over the page background. The buttons beside **Layout** set the number of columns: **4**, **6**, **8** or **12**. A new page has 8. When you choose fewer columns, Llumen repacks the cards so none overlap or run off the edge; when you choose more, the cards stay where they are.

![A grid page set to 12 columns with Layout and the column buttons marked](/help/img/guide-layouts-5-grid-columns.png)

### Sidebar

A column of cards sits beside the page's map. The column buttons are **2**, **3** and **4** (card columns in the sidebar). In the lower right, a **Map Data** panel lists the map's layers and has the **Background** and **Map layer** buttons (see [Map and background](/help/studio/map-and-background)).

![A sidebar page with Layout, the column buttons, and Map layer marked](/help/img/guide-layouts-6-sidebar.png)

### Comparison

Two maps, one above the other, each with its own column of cards on the left.

- Each map has its own **Map Data** panel, its own map layers and an **Add map layers** button.
- **Link maps**, above the upper map, keeps the two cameras together when it is on.
- **Layout** moves to the top of the upper card column, and there is no column picker.
- Each column has its own **Assets** and **Tools** buttons; the dock has none on a comparison page.
- The page's filters apply to both maps.

![A comparison page with Layout, Link maps, Assets, and Add map layers marked](/help/img/guide-layouts-7-comparison.png)

1 Layout, 2 Link maps, 3 Assets (upper column), 4 Add map layers (upper map).

## Set the text direction

Each page has its own text direction, set in the page's settings under **Text Direction**. **Right to Left** mirrors the page: the tabs, the **Layout** controls, the dock and the card columns swap sides, and a sidebar moves to the right.

![A page set to right to left, with Layout and Add Page marked on the right side](/help/img/guide-layouts-9-text-direction.png)

## Choose how readers move between pages

The app, not the page, sets the navigation.

1. Select the **⋮** beside the app name and choose **Configure**.
2. Under **Navigation mode**, choose **Tabbed** ("Page titles as tabs across the top") or **Sequential** ("Step through pages with arrows").
3. Select **Confirm**.

![App Configuration with the Navigation mode choices and Confirm marked](/help/img/guide-layouts-10-navigation-mode.png)

In a **Tabbed** app the tabs are the only way between pages. In a **Sequential** app the page title shows in place of the tabs, and the dock gains page controls:

![The dock of a sequential app with Previous page, the page counter, Add page, and Next page marked](/help/img/guide-layouts-11-sequential-dock.png)

1. **Previous page** goes to the page before.
2. The page counter (for example **1/3**) opens the **Pages Configuration** list.
3. **Add page** (the **+**) adds a page. It shows in edit mode only.
4. **Next page** goes to the page after.

Readers can also use the left and right arrow keys, unless they are typing in a field. On a right-to-left page the arrows swap.

### The pages list

**Pages Configuration** lists every page in order with its number, title and layout (for example "Grid · 8 columns", "Sidebar · 2 columns" or "Comparison"). A hidden page says "Hidden from viewers".

1. **Add page** adds a page.
2. Select a row to open that page.
3. In edit mode, the **⋮** on a row offers **Configure**, **Duplicate page**, **Hide page** (or **Unhide page**) and **Delete page**.

![The Pages Configuration dialog with Add page, the first row, and a row menu marked](/help/img/guide-layouts-12-pages-list.png)

### Autoplay

When **Enable Autoplay Button** is on in App Configuration and the app has more than one page, viewers see a play button (**Start auto-play**) in the dock. It steps through the pages, staying on each for at least the **Seconds per page** you set, and stops on the last page. **Pause auto-play** stops it.

## Key behaviors

- **Per-page settings.** Each page keeps its own layout, columns, background, filters, cards and text direction.
- **New pages inherit.** A new page takes the layout and text direction of the page you added it from. Switching layouts keeps a page's direction.
- **Hidden pages.** Hiding a page affects viewers only; you still see and edit it. Hidden pages are not part of a viewer's reading order.
- **Saved as you go.** Reordering, renaming and layout changes are saved as you make them.
- **Fixed column choices.** The sidebar offers 2, 3 or 4 columns and the grid 4, 6, 8 or 12. Other numbers are not available.

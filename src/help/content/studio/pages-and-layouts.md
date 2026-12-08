---
title: "Pages and layouts"
section: "Studio & Apps"
source: https://staging.llumen.io/help/studio/pages-and-layouts
description: "An app is a list of pages, and each page has its own layout. This page shows how to add, configure, reorder, hide, and delete pages, how the three layouts differ, how to set the text direction, and how readers move between pages. It is for authors who already have an app open in the editor (see Building an app)."
---

# Pages and layouts

An app is a list of pages, and each page has its own layout. This page shows how to add, configure, reorder, hide, and delete pages, how the three layouts differ, how to set the text direction, and how readers move between pages. It is for authors who already have an app open in the editor (see [Building an app](/studio/apps)).

## Add a page

1.  Click **Add Page**, at the end of the page tabs. A new page opens, named **Page 2** (then **Page 3**, and so on).

A new page starts with the same layout and text direction as the page you were on, and it has no cards. In an app that uses **Sequential** navigation there are no tabs; use the **+** button in the dock instead (see [Page navigation](#page-navigation-tabs-or-sequential)).

![The page tabs with Add Page and the new Page 2 tab marked](/help/img/guide-layouts-1-add-page.png)

After adding a page: 1 Add Page, 2 the new Page 2 tab. The numbers match step 1 above.

## Page menu: configure, duplicate, hide, delete

In edit mode every tab has a **⋮** button. Its menu has these entries:

1.  Click the **⋮** on the tab.
2.  **Configure** opens the page's settings (next section).
3.  **Duplicate page** adds a copy right after this page, named with "(copy)" after the title. The copy keeps the layout, cards, and filters.
4.  **Hide page** keeps the page in the editor but leaves it out for viewers. The menu entry then becomes **Unhide page**.
5.  **Delete page** removes the page at once, with no confirmation. It is shown only when the app has two or more pages, because an app always keeps at least one.

![A page tab menu open with Configure, Duplicate page, Hide page, and Delete page marked](/help/img/guide-layouts-2-page-menu.png)

The page menu: 1 the ⋮ button, 2 Configure, 3 Duplicate page, 4 Hide page, 5 Delete page. The numbers match the steps above.

## Rename a page and set its description

1.  Click the **⋮** on the page's tab and choose **Configure**. A dialog named after the page opens (for example **Page 2**).
2.  Under **Content**, change the **Title**.
3.  Optionally write a **Page description**. Viewers see it behind an **(i)** button after the page tabs.
4.  Under **Layout**, choose the **Text Direction**: **Left to Right** or **Right to Left** (see [Text direction](#text-direction)).
5.  Click **Confirm**. **Cancel** or the **×** drops your changes.

The page name at the top of the dialog is a menu: choose another page from it to configure that page instead. Changes you have not confirmed are dropped when you switch.

![The page settings dialog with Title, Page description, Text Direction, and Confirm marked](/help/img/guide-layouts-3-page-settings.png)

Page settings: 1 Title, 2 Page description, 3 Text Direction, 4 Confirm. The numbers match steps 2 to 5 above.

An empty title keeps the old one. When the page has filters, a **Filter defaults** button also appears here (see [Filters in an app](/studio/filters-in-apps)).

## Reorder pages

1.  Press and hold a page tab for about a second, then drag it to its new place and let go. While you drag, a lifted copy of the tab follows the pointer and a dashed slot shows where the page will land.

In a Sequential app, the same press-and-hold drag works on the rows of the pages list (see below).

![A page tab being dragged to the first position](/help/img/guide-layouts-8-reorder.png)

Dragging the Page 3 tab to the first position. The lifted copy follows the pointer.

## Layouts

Each page picks its own layout, so one app can mix them.

1.  Click **Layout**, under the filter pills.
2.  Choose **Sidebar**, **Grid**, or **Comparison**. The page switches at once.

![The Layout menu open with Sidebar, Grid, and Comparison marked](/help/img/guide-layouts-4-layout-menu.png)

The Layout menu: 1 Layout, 2 Sidebar, 3 Grid, 4 Comparison. The numbers match the steps above.

### Grid

Cards are laid out across the whole page, over the page background. The buttons beside **Layout** set the number of columns: **4**, **6**, **8**, or **12**. A new page has 8. When you choose fewer columns, Llumen repacks the cards so none overlap or run off the edge; when you choose more, the cards stay where they are.

![A grid page set to 12 columns with Layout and the column buttons marked](/help/img/guide-layouts-5-grid-columns.png)

A grid page: 1 Layout, 2 the column buttons (here 12 is chosen).

### Sidebar

A column of cards sits beside the page's map. The column buttons here are **2**, **3**, and **4** (the number of card columns in the sidebar). In the lower right, a **Map Data** panel lists the map's layers and has the **Background** and **Map layer** buttons (see [Map and background](/studio/map-and-background)).

![A sidebar page with Layout, the column buttons, and Map layer marked](/help/img/guide-layouts-6-sidebar.png)

A sidebar page: 1 Layout, 2 the column buttons (2, 3, 4), 3 Map layer.

### Comparison

Two maps, one above the other, each with its own column of cards on the left. The upper and lower maps each have their own **Map Data** panel and their own map layers, and a **Link maps** switch above the upper map keeps their cameras together when it is on. The **Layout** button moves to the top of the upper card column, and there is no column picker. Each column has its own **Assets** and **Tools** buttons (the dock has none on a comparison page), and each map has an **Add map layers** button. The page's filters apply to both maps.

![A comparison page with Layout, Link maps, Assets, and Add map layers marked](/help/img/guide-layouts-7-comparison.png)

A comparison page: 1 Layout, 2 Link maps, 3 Assets (upper column), 4 Add map layers (upper map).

## Text direction

Each page has its own text direction, set in the page's settings under **Text Direction**. **Right to Left** mirrors the page: the tabs, the **Layout** controls, the dock, and the card columns swap sides, and a sidebar moves to the right. A new page inherits the direction of the page you added it from. Switching layouts keeps a page's direction.

![A page set to right to left, with Layout and Add Page marked on the right side](/help/img/guide-layouts-9-text-direction.png)

A page set to Right to Left: 1 Layout, 2 Add Page. Both moved to the right.

## Page navigation: tabs or sequential

The app, not the page, chooses how readers move between pages.

1.  Click the **⋮** beside the app name and choose **Configure**.
2.  Under **Navigation mode**, choose **Tabbed** ("Page titles as tabs across the top") or **Sequential** ("Step through pages with arrows").
3.  Click **Confirm**.

![App Configuration with the Navigation mode choices and Confirm marked](/help/img/guide-layouts-10-navigation-mode.png)

App Configuration: 1 Navigation mode, 2 Confirm. The numbers match steps 2 and 3 above.

In a **Tabbed** app the tabs are the only way between pages. In a **Sequential** app the page title shows in place of the tabs, and the dock gains page controls:

1.  **Previous page** goes to the page before.
2.  The page counter (for example **1/3**) opens the **Pages Configuration** list.
3.  **Add page** (the **+**) adds a page. It shows in edit mode only.
4.  **Next page** goes to the page after.

Readers can also use the left and right arrow keys, unless they are typing in a field. On a right-to-left page the arrows swap. Hidden pages are not part of a viewer's reading order.

![The dock of a sequential app with Previous page, the page counter, Add page, and Next page marked](/help/img/guide-layouts-11-sequential-dock.png)

The dock of a Sequential app: 1 Previous page, 2 the page counter, 3 Add page, 4 Next page.

### The pages list

**Pages Configuration** lists every page in order with its number, title, and layout (for example "Grid · 8 columns", "Sidebar · 2 columns", or "Comparison"). A hidden page says "Hidden from viewers".

1.  **Add page** adds a page.
2.  Click a row to open that page.
3.  In edit mode, the **⋮** on a row offers **Configure**, **Duplicate page**, **Hide page** (or **Unhide page**), and **Delete page**.

![The Pages Configuration dialog with Add page, the first row, and a row menu marked](/help/img/guide-layouts-12-pages-list.png)

Pages Configuration: 1 Add page, 2 the first row (a hidden page), 3 a row's ⋮ menu. The numbers match the steps above.

### Autoplay

When **Enable Autoplay Button** is on in App Configuration and the app has more than one page, viewers see a play button (**Start auto-play**) in the dock. It steps through the pages, staying on each one for at least the **Seconds per page** you set, and stops on the last page. **Pause auto-play** stops it.

## Key Behaviors

-   Each page keeps its own layout, columns, background, filters, cards, and text direction.
-   Hiding a page affects viewers only; you still see and edit it.
-   Reordering, renaming, and layout changes are saved as you make them.

## Notes / Limitations

-   An app always keeps at least one page, so **Delete page** is missing on the last one.
-   **Delete page** does not ask for confirmation.
-   The sidebar offers 2, 3, or 4 columns and the grid offers 4, 6, 8, or 12. Other numbers are not available.

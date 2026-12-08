---
title: "Viewing and presenting an app"
section: "Studio & Apps"
source: https://staging.llumen.io/help/studio/viewing-and-presenting
description: "View mode is how people read an app and how you present it. It hides the editor's grids and menus and shows the app's pages as your audience sees them. This page is for anyone who opens an app, and for authors who set how a visitor moves between pages."
---

# Viewing and presenting an app

View mode is how people read an app and how you present it. It hides the editor's grids and menus and shows the app's pages as your audience sees them. This page is for anyone who opens an app, and for authors who set how a visitor moves between pages.

## Find an app on the Apps tab

The **Apps** tab lists every app in the workspace, together with the slides and dashboards kept there.

| Control | What it does |
| --- | --- |
| **Search apps...** | Filters the list by title as you type. |
| **Type** | Shows only **App**, **Slides**, or **Dashboard** rows. |
| **Card view** and **List view** | Switch between a grid of cards and a compact list. |
| The sort menu | Starts at **Last updated (newest)**. Other choices are **Last updated (oldest)**, **Title (A–Z)**, and **Title (Z–A)**. |
| **Create App** | Starts a new app. It is shown only to people who can create content in the workspace (the Editor role or above). |

Each page of the list holds up to 25 items.

## Open an app in view mode

An app opens in view mode unless you ask for the editor. You can open it from:

-   The **Apps** tab: click the app's card, or open the card's **⋮** menu and choose **Open App**.
-   A notification: **App shared with you** has an **Open app** button.
-   A share link that someone sent you.

If you can edit the app, you see a pair of buttons at the bottom, an eye (**View mode**) and a pencil (**Edit mode**). Click the pencil to edit, and the eye to come back.

![An app in view mode with the back button, description, share button, page tabs, and the view and edit buttons](/help/img/guide-viewing-1-view-mode.png)

View mode: 1 back, 2 the app description, 3 share, 4 the page tabs, 5 the view and edit buttons. The numbers match the list below.

What you see on the screen:

1.  **Back** (the arrow at the top left) returns to where you came from.
2.  The **description** button, next to the app name, shows the app's description. It appears only when the app has one.
3.  The **share** button appears only when you are allowed to share the app (see [Sharing an app](/studio/sharing-an-app)).
4.  The **page tabs** list the pages. Click a tab to move to that page. Pages an author has hidden are left out for viewers.
5.  The **view and edit** buttons appear only when you can edit the app.

The assistant button at the bottom opens the Llumen assistant. When other people have the same app open, a small chip at the top right says how many ("1 other here", "3 others here").

The address of the page you are on includes the page, so a link you copy opens the same page.

## Move between pages

An author chooses how visitors move between pages. There are two modes, set in **Configure**.

| Mode | What visitors see |
| --- | --- |
| **Tabbed** | The page titles as tabs across the top, as in the picture above. Click a tab to change page. |
| **Sequential** | The current page title with arrows at the bottom. Step through the pages like slides. |

In a **Sequential** app, the dock at the bottom gains:

1.  **Previous page** (left arrow).
2.  The page position, for example **1/2**. Click it to open the **Pages Configuration** list of pages and jump to one.
3.  **Next page** (right arrow).
4.  **Start auto-play**, when autoplay is on (see below).

You can also press the **Left** and **Right** arrow keys to change page. The keys work in view mode only, and not while you are typing in a field. On a page that reads right to left, the keys swap direction.

When the next page uses the same map as this one (both are Sidebar or Grid pages with a map behind them), the map flies to the new view. For a moment while its layers load, the page tabs, the arrows and the page list wait, and the dock arrows look dimmed. Autoplay is not held up by this.

![The dock of a sequential app with previous, page position, next, and play buttons](/help/img/guide-viewing-3-sequential.png)

A sequential app's dock: 1 previous, 2 page position, 3 next, 4 play. The numbers match the list above.

![The Pages Configuration list showing two pages](/help/img/guide-viewing-4-pages-list.png)

The pages list: 1 a page row. Click a row to open that page.

## Use the map

When a page has a map, a small pill of buttons sits at its top right with **reset orientation**, **zoom in**, and **zoom out**. Pages that share a map keep it as you move between them. Moving the map while you view an app does not change the app: only an editor's camera button saves the view a page opens at.

## Set the navigation mode and autoplay

You need to be able to edit the app. For adding, reordering, and configuring pages, see [Pages and layouts](/studio/pages-and-layouts).

1.  Open the app in edit mode (the pencil), click the **⋮** beside the app name, and choose **Configure**.
2.  In **App Configuration**, turn on **Enable Autoplay Button** if you want a play button.
3.  Set **Seconds per page**. It appears once autoplay is on. The field starts at 3, and an app waits at least 3 seconds on each page.
4.  Under **Navigation mode**, choose **Tabbed** or **Sequential**.
5.  Click **Confirm**. **Cancel** or the × closes the dialog without saving.

![The App Configuration dialog with autoplay on, seconds per page, and Sequential selected](/help/img/guide-viewing-2-configure.png)

App Configuration: 1 autoplay, 2 seconds per page, 3 navigation mode, 4 Confirm. The numbers match the steps above.

## Autoplay

With autoplay on, view mode shows a play button. Click **Start auto-play** to walk through the pages on their own, and **Pause auto-play** to stop.

-   Each page stays on screen for at least **Seconds per page**.
-   A page waits for its maps and filters to finish loading, and for its timeline to finish playing, before the next page appears. The slowest of these decides how long the page stays.
-   Autoplay stops on the last page. It does not loop.
-   The play button is hidden in edit mode.

## Key Behaviors

-   View mode is the presentation view. An app has no separate full-screen or presenting mode, and no reading-progress marker.
-   The pencil and eye buttons depend on your role. A guest who opens a share link never sees them.

## Notes / Limitations

-   Autoplay and the page arrows are set per app, not per visitor. A visitor cannot switch between Tabbed and Sequential.
-   The map behind a page needs a Mapbox token, which an administrator sets (see [Building an app](/studio/apps)).

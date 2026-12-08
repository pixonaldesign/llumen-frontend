---
title: "View and present an app"
summary: "Open an app in view mode, move between its pages, and set how visitors navigate and whether pages autoplay."
type: task
for: "Anyone who opens an app; app authors for navigation and autoplay"
where: "Studio → Apps"
related:
  - studio/apps
  - studio/pages-and-layouts
  - studio/sharing-an-app
source: https://staging.llumen.io/help/studio/viewing-and-presenting
---

## Open an app

An app opens in view mode unless you ask for the editor. Open it from:

- The **Apps** tab: select the app's card, or choose **Open App** from the card's **⋮** menu.
- A notification: **App shared with you** has an **Open app** button.
- A share link someone sent you.

![An app in view mode with the back button, description, share button, page tabs, and the view and edit buttons](/help/img/guide-viewing-1-view-mode.png)

1. **Back** returns to where you came from.
2. The **description** button shows the app's description, when it has one.
3. The **share** button appears when you may share the app (see [Share an app](/help/studio/sharing-an-app)).
4. The **page tabs** list the pages. Pages an author has hidden are left out for viewers.
5. **View mode** (eye) and **Edit mode** (pencil) appear when you can edit the app.

The assistant button at the bottom opens the Llumen assistant. When others have the app open, a chip at the top right says how many ("1 other here").

### Find an app on the Apps tab

The **Apps** tab lists the workspace's apps, slides and dashboards, up to 25 per page.

| Control | What it does |
| --- | --- |
| **Search apps...** | Filters the list by title as you type. |
| **Type** | Shows only **App**, **Slides** or **Dashboard** rows. |
| **Card view** and **List view** | Switch between a grid of cards and a compact list. |
| The sort menu | **Last updated** (newest or oldest) or **Title** (A–Z or Z–A). |
| **Create App** | Starts a new app. Shown to the Editor role and above. |

## Move between pages

How visitors move between pages is set by the author:

| Mode | What visitors see |
| --- | --- |
| **Tabbed** | The page titles as tabs across the top. Select a tab to change page. |
| **Sequential** | The current page title, with arrows in the dock at the bottom. Step through like slides. |

In a **Sequential** app the dock has **Previous page**, the page position (for example **1/2**), **Next page**, and **Start auto-play** when autoplay is on. Select the page position to open the **Pages Configuration** list and jump to a page.

![The dock of a sequential app with previous, page position, next, and play buttons](/help/img/guide-viewing-3-sequential.png)

![The Pages Configuration list showing two pages](/help/img/guide-viewing-4-pages-list.png)

The **Left** and **Right** arrow keys also change page, in view mode only and not while typing in a field. On a right-to-left page the keys swap direction.

## Use the map

When a page has a map, a pill at its top right has **reset orientation**, **zoom in** and **zoom out**. Moving the map while viewing does not change the app: only an editor's camera button saves the view a page opens at.

## Set navigation mode and autoplay

You need to be able to edit the app. For adding and arranging pages, see [Pages and layouts](/help/studio/pages-and-layouts).

1. Open the app in edit mode (the pencil), select the **⋮** beside the app name and choose **Configure**.
2. In **App Configuration**, turn on **Enable Autoplay Button** for a play button.
3. Set **Seconds per page**. It appears once autoplay is on and starts at 3.
4. Under **Navigation mode**, choose **Tabbed** or **Sequential**.
5. Select **Confirm**.

![The App Configuration dialog with autoplay on, seconds per page, and Sequential selected](/help/img/guide-viewing-2-configure.png)

## Play the pages automatically

With autoplay on, view mode shows a play button. Select **Start auto-play** to walk through the pages, and **Pause auto-play** to stop.

## Key behaviors

- **View mode is the presentation view.** There is no separate full-screen or presenting mode, and no reading-progress marker.
- **Links open the same page.** The address includes the page you are on.
- **Autoplay waits for the page.** Each page stays at least **Seconds per page** (minimum 3), and longer until its maps and filters load and its timeline finishes playing.
- **Autoplay does not loop.** It stops on the last page. The play button is hidden in edit mode.
- **Shared maps fly between pages.** When the next page uses the same map, the map flies to the new view. While its layers load, the tabs, arrows and page list wait and the dock arrows look dimmed. Autoplay is not held up.
- **Settings are per app.** A visitor cannot switch between **Tabbed** and **Sequential**.
- **Edit buttons depend on your role.** A guest who opens a share link never sees them.
- **Maps need a Mapbox token**, which an administrator sets (see [Build an app](/help/studio/apps)).

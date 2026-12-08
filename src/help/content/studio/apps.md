---
title: "Build an app"
summary: "Create an app, name it, find your way around the editor, and leave it. An app is an ordered set of pages of cards over a map or background."
type: task
for: "App authors"
where: "`/studio` → Create → App"
related:
  - studio/pages-and-layouts
  - studio/assets-in-apps
  - studio/map-and-background
  - studio/sharing-an-app
source: https://staging.llumen.io/help/studio/apps
---

Each page of an app has a layout, a background, filters, and cards (KPIs, charts, text, images, buttons). People who open the app move between its pages with tabs or with previous and next arrows.

![Three app cards in the Apps tab, each with a thumbnail of the app above its title](/help/img/showcase-apps-card-grid.png)

## Create an app

1. Open **Studio**, choose **Create**, then **App**.
2. In **Select Workspace For App**, choose where the app will live. Only you can view and edit what you save in **Private Workspace**. Shared workspaces you can add to are listed under it. Select **Continue**.
3. The app opens in the editor, on **Page 1**, in edit mode.

![The Create menu open, with Create and App marked](/help/img/guide-create-app-1-create-menu.png)

![The Select Workspace For App dialog with Private Workspace and Continue marked](/help/img/guide-create-app-2-choose-workspace.png)

![A new app in the editor with its page tab, Add Page, Layout, Assets, Tools, and Background marked](/help/img/guide-create-app-3-editor.png)

A new, untitled app: 1 Page 1, 2 Add Page, 3 Layout, 4 Assets, 5 Tools, 6 Background.

Two other entrances create an app without the workspace dialog:

- The **Create App** card on the Studio **Overview** tab.
- **Create App** on the **Apps** tab. It makes an **Untitled App** in the workspace you are looking at and opens the editor at once. In **Shared with me** it asks you to open a specific workspace first, because an app needs a home workspace.

## Name the app and set its options

A new app is called **Untitled App**. The name appears in small capitals above the page tabs, with a **⋮** button beside it.

1. Select the **⋮** beside the app name. The menu lists **Configure**, **Share app** and **Delete app**.
2. Choose **Configure**. The **App Configuration** dialog opens.
3. Type an **App title** and, optionally, a **Description**. Choose the **Navigation mode**, and turn **Enable Autoplay Button** on or off.
4. Select **Confirm**. **Cancel** or the **×** drops your changes.

![The app name menu open with the ⋮ button and Configure marked](/help/img/guide-apps-1-app-menu.png)

![The App Configuration dialog with title, description, autoplay, navigation mode, and Confirm marked](/help/img/guide-apps-2-configuration.png)

1 App title, 2 Description, 3 Enable Autoplay Button, 4 Navigation mode, 5 Confirm.

| Field | What it does |
| --- | --- |
| **App title** | The app's name, up to 100 characters. An empty title keeps the old one. |
| **Description** | Up to 500 characters. People who open the app see an **(i)** button beside the app name, and the description opens from it. |
| **Enable Autoplay Button** | Adds a play button for viewers. When it is on, a **Seconds per page** field appears (3 or more). |
| **Navigation mode** | **Tabbed** shows the page titles as tabs across the top. **Sequential** steps through pages with arrows. See [Pages and layouts](/help/studio/pages-and-layouts#choose-how-readers-move-between-pages). |

The other two menu entries:

- **Share app** opens the share dialog. See [Share an app](/help/studio/sharing-an-app).
- **Delete app** asks you to confirm in a **Delete App** dialog ("Are you sure you want to delete … This action cannot be undone."). Choose **Delete** to remove the app.

## Find your way around the editor

The editor shows one page at a time. The top has the page and layout controls:

![The top of the editor with Back, the app menu, a page tab, Add Page, Add Filters, and Layout marked](/help/img/guide-apps-3-editor-top.png)

1. **Back** leaves the app (see [Leave the app](#leave-the-app)).
2. The **⋮** beside the app name opens the app menu.
3. The **page tabs** list the pages. Select a tab to edit that page. Each tab has its own **⋮** menu.
4. **Add Page** adds a page after the last one.
5. **Add Filters** binds a saved filter to the page. See [Filters in an app](/help/studio/filters-in-apps).
6. **Layout** chooses Sidebar, Grid or Comparison. The buttons beside it set the number of columns.

The bottom has the dock:

![The bottom of the editor with Background, View mode, Edit mode, Assets, and Tools marked](/help/img/guide-apps-4-editor-bottom.png)

1. **Background** opens the page background dialog. See [Map and background](/help/studio/map-and-background).
2. **View mode** shows the app as a viewer sees it.
3. **Edit mode** brings the editing controls back.
4. **Assets** opens **Add Asset**. See [Add cards to a page](/help/studio/assets-in-apps).
5. **Tools** opens the Tools menu for text, images, buttons and other cards.

The round button at the left of the dock is **Open Llumen assistant**. A new page uses the **Grid** layout with 8 columns and shows empty cells where cards can go.

## Switch between editing and viewing

Select **View mode** to see the app as a viewer does. The editing controls go away, the app name shows an **(i)** button when the app has a description, and a **Share app** button shows when you are allowed to share. Select **Edit mode** to return.

![The app in view mode with Back, the description button, Share app, View mode, and Edit mode marked](/help/img/guide-apps-5-view-mode.png)

1 Back, 2 the description (i) button, 3 Share app, 4 View mode, 5 Edit mode. An empty page says "This page has no cards yet."

## Leave the app

Select **Back**. It takes you back to where you came from, usually Studio. The app is already saved.

To find an app again, open Studio and choose the **Apps** tab. Select a card to open the app in view mode, or select the **⋮** (More options) on the card for **Open App**, **Share App**, **Configure App** and **Delete App**.

![The Apps tab with the Apps tab and the new app&#39;s card marked](/help/img/guide-apps-6-apps-list.png)

## Key behaviors

- **Saves automatically.** There is no Save button. The editor saves about half a second after you stop editing, and reloading keeps your changes. A save that does not reach the server is retried.
- **Refused changes.** If the server refuses a change, a message reads "Your last change was not saved" and the app shows what is saved.
- **Closing the tab.** If a change is still waiting to be saved, the editor sends it and your browser may ask you to confirm.
- **Unchanged apps are deleted.** If you create an app and leave without changing anything, Llumen deletes it. An app you changed stays.
- **Edit and view buttons.** **View mode** and **Edit mode** are shown only to people who can edit the app.
- **Per-page settings.** Each page keeps its own layout, background, filters and cards. An app has one title and description; pages have their own, set in each page's settings.
- **Private until shared.** A private app is visible only to you until you share it.
- **Slides and dashboards.** The **Apps** tab also lists existing slides and dashboards. See [Existing slides and dashboards](/help/studio/existing-slides).

> [!WARNING]
> **Maps need a Mapbox token**
> An administrator sets it under [Organization](/help/platform-settings/organization), on the **Mapbox** tab. Without it a map area shows a message instead of a map. See [Map and background](/help/studio/map-and-background).

---
title: "Building an app"
section: "Studio & Apps"
source: https://staging.llumen.io/help/studio/apps
description: "An app is an ordered set of pages. Each page has a layout, a background, filters, and cards (KPIs, charts, text, images, buttons) that you place on it. People who open the app move between its pages with tabs or with previous and next arrows. This page is for authors Pages and layouts, Assets in an app, Map and background, and Filters in an app."
---

# Building an app

An **app** is an ordered set of pages. Each page has a layout, a background, filters, and cards (KPIs, charts, text, images, buttons) that you place on it. People who open the app move between its pages with tabs or with previous and next arrows. This page is for authors: it covers creating an app, naming it, the editor controls, saving, and leaving. The next pages go deeper: [Pages and layouts](/studio/pages-and-layouts), [Assets in an app](/studio/assets-in-apps), [Map and background](/studio/map-and-background), and [Filters in an app](/studio/filters-in-apps).

![Three app cards in the Apps tab, each with a thumbnail of the app above its title](/help/img/showcase-apps-card-grid.png)

Apps in the Apps tab. Each card shows a thumbnail of the app above its title. The data is sample data.

## Create an app

1.  Open **Studio**, choose **Create**, then choose **App**.
2.  In **Select Workspace For App**, choose where the app will live. **Private Workspace** means only you can view and edit what you save there. Shared workspaces you can add to are listed under it. Then click **Continue**.
3.  The app opens in the editor, on **Page 1**, in edit mode.

![The Create menu open, with Create and App marked](/help/img/guide-create-app-1-create-menu.png)

The Create menu: 1 Create, 2 App. The numbers match step 1 above.

![The Select Workspace For App dialog with Private Workspace and Continue marked](/help/img/guide-create-app-2-choose-workspace.png)

Choosing where the app lives: 1 Private Workspace, 2 Continue. The numbers match step 2 above.

![A new app in the editor with its page tab, Add Page, Layout, Assets, Tools, and Background marked](/help/img/guide-create-app-3-editor.png)

A new, untitled app in the editor: 1 Page 1, 2 Add Page, 3 Layout, 4 Assets, 5 Tools, 6 Background. The next sections explain each control.

Two other entrances create an app without the workspace dialog:

-   The **Create App** card on the Studio **Overview** tab.
-   **Create App** on the **Apps** tab. It makes an **Untitled App** in the workspace you are looking at and opens the editor at once. When Studio shows **Shared with me** it asks you to open a specific workspace first, because an app needs a home workspace.

## Name the app and set its options

A new app is called **Untitled App**. The name appears in small capitals above the page tabs, with a **⋮** button beside it.

1.  Click the **⋮** beside the app name. The menu lists **Configure**, **Share app**, and **Delete app**.
2.  Choose **Configure**. The **App Configuration** dialog opens.
3.  Type an **App title** and, if you like, a **Description**. Choose the **Navigation mode**, and turn **Enable Autoplay Button** on or off.
4.  Click **Confirm**. **Cancel** or the **×** drops your changes.

![The app name menu open with the ⋮ button and Configure marked](/help/img/guide-apps-1-app-menu.png)

The app name menu: 1 the ⋮ button, 2 Configure. The numbers match steps 1 and 2 above.

![The App Configuration dialog with title, description, autoplay, navigation mode, and Confirm marked](/help/img/guide-apps-2-configuration.png)

App Configuration: 1 App title, 2 Description, 3 Enable Autoplay Button, 4 Navigation mode, 5 Confirm. The numbers match steps 3 and 4 above.

| Field | What it does |
| --- | --- |
| **App title** | The app's name. It holds up to 100 characters. An empty title keeps the old one. |
| **Description** | Up to 500 characters. People who open the app see an **(i)** button beside the app name, and the description opens from it. |
| **Enable Autoplay Button** | Adds a play button for viewers. When it is on, a **Seconds per page** field appears (3 or more). |
| **Navigation mode** | **Tabbed** shows the page titles as tabs across the top. **Sequential** steps through pages with arrows. See [Pages and layouts](/studio/pages-and-layouts#page-navigation-tabs-or-sequential). |

The other two menu entries:

-   **Share app** opens the share dialog. See [Sharing an app](/studio/sharing-an-app).
-   **Delete app** asks you to confirm in a **Delete App** dialog ("Are you sure you want to delete … This action cannot be undone."). Choose **Delete** to remove the app.

## The editor

The editor shows one page at a time. The top has the page and layout controls, and the bottom has the dock.

1.  **Back** leaves the app (see [Leave the app](#leave-the-app)).
2.  The **⋮** beside the app name opens the app menu above.
3.  The **page tabs** list the pages. Click a tab to edit that page. Each tab has its own **⋮** menu.
4.  **Add Page** adds a page after the last one.
5.  **Add Filters** binds a saved filter to the page. See [Filters in an app](/studio/filters-in-apps).
6.  **Layout** chooses Sidebar, Grid, or Comparison. The buttons beside it set the number of columns.

![The top of the editor with Back, the app menu, a page tab, Add Page, Add Filters, and Layout marked](/help/img/guide-apps-3-editor-top.png)

The top of the editor: 1 Back, 2 the app menu button, 3 a page tab, 4 Add Page, 5 Add Filters, 6 Layout. The numbers match the list above.

At the bottom of the screen:

1.  **Background** opens the page background dialog. See [Map and background](/studio/map-and-background).
2.  **View mode** shows the app as a viewer sees it.
3.  **Edit mode** brings the editing controls back.
4.  **Assets** opens **Add Asset**. See [Assets in an app](/studio/assets-in-apps).
5.  **Tools** opens the Tools menu for text, images, buttons, and other cards.

The round button at the left of the dock is labelled **Open Llumen assistant**.

![The bottom of the editor with Background, View mode, Edit mode, Assets, and Tools marked](/help/img/guide-apps-4-editor-bottom.png)

The bottom of the editor: 1 Background, 2 View mode, 3 Edit mode, 4 Assets, 5 Tools. The numbers match the list above.

A new page uses the **Grid** layout with 8 columns and shows empty cells where cards can go.

## Switch between editing and viewing

Click **View mode** to see the app as a viewer does: the editing controls go away, the app name shows an **(i)** button when the app has a description, and a **Share app** button shows when you are allowed to share. Click **Edit mode** to return. These two buttons are shown only to people who can edit the app.

![The app in view mode with Back, the description button, Share app, View mode, and Edit mode marked](/help/img/guide-apps-5-view-mode.png)

View mode: 1 Back, 2 the description (i) button, 3 Share app, 4 View mode, 5 Edit mode. An empty page says "This page has no cards yet."

## Saving

There is no Save button. The editor saves your changes on its own about half a second after you stop editing. Reloading the page keeps them. If a save does not reach the server, the editor tries again. If the server refuses a change, a message reads "Your last change was not saved" and the app shows what is saved. If you close the tab while a change is still waiting to be saved, the editor sends it and your browser may ask you to confirm.

## Leave the app

Click **Back**. It takes you back to where you came from, usually Studio. The app is already saved.

If you create an app and leave without changing anything, Llumen deletes it, so an accidental click leaves nothing behind. An app you changed stays.

To find an app again, open Studio and choose the **Apps** tab. Click a card to open the app in view mode, or click the **⋮** (More options) on the card for **Open App**, **Share App**, **Configure App**, and **Delete App**.

![The Apps tab with the Apps tab and the new app&#39;s card marked](/help/img/guide-apps-6-apps-list.png)

The Apps tab: 1 the Apps tab, 2 the app's card. The numbers match the paragraph above.

## Key Behaviors

-   Each page keeps its own layout, background, filters, and cards.
-   A private app is visible only to you until you share it.
-   The **Apps** tab also lists existing slides and dashboards. See [Existing slides and dashboards](/studio/existing-slides).

## Notes / Limitations

-   Maps need a Mapbox token that an administrator sets under **[Organization](/platform-settings/organization)**, on the **Mapbox** tab. Without it a map area shows a message instead of a map. See [Map and background](/studio/map-and-background).
-   An app has one title and one description. Pages have their own titles and descriptions, set in each page's settings.

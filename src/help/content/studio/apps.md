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

![Three app cards in the Apps tab, each with a thumbnail of the app above its title](/help/img/main/showcase-apps-card-grid.png)

## Create an app

```walkthrough
{
  "label": "Create an app",
  "steps": [
    {
      "t": "Open the Create menu",
      "d": "Open **Studio**, choose **Create**, then **App**.",
      "img": "guide-create-app-1-create-menu.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [84.51, 0.56, 7.92, 5.56], "t": "**Create**"},
        {"b": [83.47, 10.0, 8.61, 5.56], "t": "**App**"}
      ]
    },
    {
      "t": "Choose a workspace",
      "d": "In **Select Workspace For App**, choose where the app will live. Only you can view and edit what you save in **Private Workspace**. Shared workspaces you can add to are listed under it. Select **Continue**.",
      "img": "guide-create-app-2-choose-workspace.png",
      "w": 532,
      "h": 442,
      "p": [
        {"b": [13.91, 38.46, 26.13, 6.79], "t": "**Private Workspace**"},
        {"b": [70.11, 80.32, 23.68, 12.22], "t": "**Continue**"}
      ]
    },
    {
      "t": "Start editing",
      "d": "The app opens in the editor, on **Page 1**, in edit mode.",
      "img": "guide-create-app-3-editor.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [4.58, 6.0, 6.94, 4.0], "t": "**Page 1** tab"},
        {"b": [11.74, 5.56, 8.75, 4.89], "t": "**Add Page**"},
        {"b": [1.46, 18.0, 8.75, 4.89], "t": "**Layout**"},
        {"b": [48.12, 93.22, 6.88, 4.89], "t": "**Assets**"},
        {"b": [55.0, 93.22, 6.38, 4.89], "t": "**Tools**"},
        {"b": [88.82, 92.56, 9.44, 4.67], "t": "**Background**"}
      ]
    }
  ]
}
```

Two other entrances create an app without the workspace dialog:

- The **Create App** card on the Studio **Overview** tab.
- **Create App** on the **Apps** tab. It makes an **Untitled App** in the workspace you are looking at and opens the editor at once. In **Shared with me** it asks you to open a specific workspace first, because an app needs a home workspace.

## Name the app and set its options

A new app is called **Untitled App**. The name appears in small capitals above the page tabs, with a **⋮** button beside it.

1. Select the **⋮** beside the app name. The menu lists **Configure**, **Share app** and **Delete app**.
2. Choose **Configure**. The **App Configuration** dialog opens.
3. Type an **App title** and, optionally, a **Description**. Choose the **Navigation mode**, and turn **Enable Autoplay Button** on or off.
4. Select **Confirm**. **Cancel** or the **×** drops your changes.

```shot
{
  "img": "main/guide-apps-1-app-menu.png",
  "alt": "The app name menu open with Configure, Share and Delete",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [12.03, 1.78, 2.08, 3.33], "t": "The **⋮** beside the app name opens the app menu."},
    {"b": [12.38, 5.44, 13.75, 4.89], "t": "**Configure** opens **App Configuration**."},
    {"b": [12.38, 10.33, 13.75, 8.0], "t": "**Share app** and **Delete app**, described below."}
  ]
}
```

```shot
{
  "img": "main/guide-apps-2-configuration.png",
  "alt": "The App Configuration dialog with title, description, autoplay and navigation mode",
  "w": 760,
  "h": 628,
  "p": [
    {"b": [2.24, 17.01, 95.53, 7.01], "t": "**App title**"},
    {"b": [2.24, 32.93, 95.53, 19.11], "t": "**Description**"},
    {"b": [2.24, 56.81, 95.53, 7.01], "t": "**Enable Autoplay Button**"},
    {"b": [2.24, 69.24, 95.53, 12.8], "t": "**Navigation mode**: **Tabbed** or **Sequential**"},
    {"b": [86.54, 90.63, 11.22, 7.01], "t": "**Confirm** saves the changes."}
  ]
}
```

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

```shot
{
  "img": "main/guide-apps-3-editor-top.png",
  "alt": "The top of the editor with Back, the app menu, the page tabs, Add Page, Add Filters and Layout",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [1.11, 3.44, 3.06, 4.89], "t": "**Back** leaves the app (see [Leave the app](#leave-the-app))."},
    {"b": [12.03, 1.78, 2.08, 3.33], "t": "The **⋮** beside the app name opens the app menu."},
    {"b": [4.79, 5.22, 18.61, 4.67], "t": "The **page tabs** list the pages. Select a tab to edit that page. Each tab has its own **⋮** menu."},
    {"b": [56.98, 5.11, 8.74, 4.89], "t": "**Add Page** adds a page after the last one."},
    {"b": [1.11, 10.89, 6.68, 4.89], "t": "**Add Filters** binds a saved filter to the page. See [Filters in an app](/help/studio/filters-in-apps)."},
    {"b": [1.46, 19.0, 8.58, 4.89], "t": "**Layout** chooses Sidebar, Grid or Comparison. The buttons beside it set the number of columns."}
  ]
}
```

The bottom has the dock:

```shot
{
  "img": "guide-apps-4-editor-bottom.png",
  "alt": "The bottom of the editor with the dock and the Background button",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [88.82, 92.56, 9.44, 4.67], "t": "**Background** opens the page background dialog. See [Map and background](/help/studio/map-and-background)."},
    {"b": [41.94, 93.22, 2.85, 4.89], "t": "**View mode** shows the app as a viewer sees it."},
    {"b": [44.79, 93.22, 2.85, 4.89], "t": "**Edit mode** brings the editing controls back."},
    {"b": [48.12, 93.22, 6.88, 4.89], "t": "**Assets** opens **Add Asset**. See [Add cards to a page](/help/studio/assets-in-apps)."},
    {"b": [55.0, 93.22, 6.38, 4.89], "t": "**Tools** opens the Tools menu for text, images, buttons and other cards."},
    {"b": [38.54, 93.22, 2.92, 4.89], "t": "**Open Llumen assistant**, the round button at the left of the dock."}
  ]
}
```

A new page uses the **Grid** layout with 8 columns and shows empty cells where cards can go.

## Switch between editing and viewing

Select **View mode** to see the app as a viewer does. The editing controls go away, the app name shows an **(i)** button when the app has a description, and a **Share app** button shows when you are allowed to share. Select **Edit mode** to return.

```shot
{
  "img": "main/guide-apps-5-view-mode.png",
  "alt": "An app in view mode, with the description and share buttons beside the app name",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [1.11, 3.44, 3.06, 4.89], "t": "**Back**"},
    {"b": [12.03, 1.22, 2.78, 4.44], "t": "The description **(i)** button"},
    {"b": [14.67, 1.22, 2.78, 4.44], "t": "**Share app**"},
    {"b": [48.89, 93.11, 3.06, 4.89], "t": "**View mode**"},
    {"b": [51.53, 93.11, 3.06, 4.89], "t": "**Edit mode**"}
  ]
}
```

An empty page says "This page has no cards yet."

## Leave the app

Select **Back**. It takes you back to where you came from, usually Studio. The app is already saved.

To find an app again, open Studio and choose the **Apps** tab. Select a card to open the app in view mode, or select the **⋮** (More options) on the card for **Open App**, **Share App**, **Configure App** and **Delete App**.

```shot
{
  "img": "main/guide-apps-6-apps-list.png",
  "alt": "The Apps tab of Studio with a grid of app cards",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [59.33, 8.22, 5.12, 4.67], "t": "The **Apps** tab"},
    {"b": [3.68, 64.87, 20.73, 6.22], "t": "An app's card. Select it to open the app in view mode."}
  ]
}
```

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

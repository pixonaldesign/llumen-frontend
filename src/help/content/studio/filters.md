---
title: "Create and manage filters"
summary: "Create saved filters in Studio, such as a text box, dropdown, date picker or place picker, and edit, copy or delete them."
type: task
for: "Authors with the Contributor role or above"
where: "Studio → Filters"
related:
  - studio/filters-in-apps
  - studio/workspaces
  - studio/assets
source: https://staging.llumen.io/help/studio/filters
---

## Before you start

- **Editor role or above** to see the **Filters** tab. See [What each role can do](/help/studio/workspaces#what-each-role-can-do).
- **Contributor role or above** to create and change filters.

## Find a filter

Open **Studio** and select **Filters**. The tab lists the filters of the workspace you are in and those available to the whole organization.

```shot
{
  "img": "guide-filters-1-tab.png",
  "alt": "The Filters tab with its search box, Create Filter button, filter menus and sort menu",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [66.32, 16.22, 18.47, 3.78], "t": "**Search filters...** finds a filter by name as you type."},
    {"b": [87.15, 15.33, 10.56, 5.56], "t": "**Create Filter** starts the wizard."},
    {"b": [2.29, 23.0, 14.4, 5.56], "t": "**Category** narrows the list to one kind of filter. **Type** does the same for the subtype."},
    {"b": [17.08, 23.0, 7.22, 5.56], "t": "**Scope** narrows the list to **Global**, **Workspace** or **Private** filters."},
    {"b": [87.85, 23.0, 9.86, 5.56], "t": "The sort menu sorts by **Filter**, **Category**, **Type**, **Scope** or **Last Updated**, in both directions."}
  ]
}
```

## Kinds of filter

| Category | What it gives your audience | Subtypes |
| --- | --- | --- |
| **Categorical** | "Dropdown or multi-select from a list of values" | **Dropdown**, **Multi-select** |
| **Time Horizon** | "Date/datetime picker with calendar support" | **Range**, **Dropdown**, **Multi-select**, **Calendar** |
| **Seasonal** | "Select from predefined seasons or events" | **Season picker** |
| **Location** | "Geographic hierarchy picker" | **Hierarchical** |
| **Text** | "Free text input or typeahead search" | **Text input**, **Autocomplete** |

## Create a text filter

A **Text** filter with the **Text input** subtype needs no data source. The wizard shows the step count and a **Filter Preview** that updates as you go.

```walkthrough
{
  "label": "Create a text filter",
  "steps": [
    {
      "t": "Open the wizard",
      "d": "On the **Filters** tab, select **Create Filter**. The **Create Filter** card on the Overview tab does the same.",
      "img": "guide-filters-1-tab.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [87.15, 15.33, 10.56, 5.56], "t": "**Create Filter**"}
      ]
    },
    {
      "t": "Filter Type",
      "d": "Select **Text**, then **Text input**, then **Next**.",
      "img": "guide-filters-2-type.png",
      "w": 1440,
      "h": 1100,
      "p": [
        {"b": [3.89, 48.64, 22.01, 11.45], "t": "**Text** category"},
        {"b": [3.89, 63.73, 22.01, 7.82], "t": "**Text input** subtype"},
        {"b": [41.39, 89.45, 7.29, 4.18], "t": "**Next**"}
      ]
    },
    {
      "t": "Text Configuration",
      "d": "Read how the filter matches, then select **Next**.",
      "img": "guide-filters-3-text-config.png",
      "w": 1440,
      "h": 1100,
      "p": [
        {"b": [3.96, 22.82, 7.5, 2.55], "t": "**Text Matching**: values that contain the typed text, ignoring capital letters"},
        {"b": [41.39, 89.45, 7.29, 4.18], "t": "**Next**"}
      ]
    },
    {
      "t": "Scope",
      "d": "Choose who can use the filter, then select **Next**.",
      "img": "guide-filters-4-scope.png",
      "w": 1440,
      "h": 1100,
      "p": [
        {"b": [3.89, 28.27, 44.24, 7.0], "t": "**Global**: the whole organization"},
        {"b": [3.89, 35.36, 44.24, 6.73], "t": "**Workspace**: only the current workspace"},
        {"b": [3.89, 42.27, 44.24, 7.0], "t": "**Private**: only you, in your private workspace"},
        {"b": [41.39, 89.45, 7.29, 4.18], "t": "**Next**"}
      ]
    },
    {
      "t": "General Information",
      "d": "Type a **Filter Title** and, optionally, a **Description**. Select **Create Filter**.",
      "img": "guide-filters-5-general.png",
      "w": 1440,
      "h": 1100,
      "p": [
        {"b": [3.89, 29.82, 44.24, 4.55], "t": "**Filter Title**"},
        {"b": [3.89, 38.0, 44.24, 8.18], "t": "**Description**, optional"},
        {"b": [39.51, 89.45, 9.17, 4.18], "t": "**Create Filter**"}
      ]
    }
  ]
}
```

A **Filter Created** message confirms the save, and the filter appears in the list.

> [!TIP]
> **Draft the title with AI**
> **Generate**, beside the title, drafts a title and description. It needs the AI services.

## Create other kinds of filter

The other kinds use the same wizard with different middle steps:

- **Seasonal** and **Location** (a place picker not built from a query): **Filter Type**, then **Events** or **Location Scope**, then **Scope**, then **General Information**.
- **Categorical**, **Time Horizon**, **Autocomplete**, and a **Location** filter built from a query add a **Source** step, where you write or choose a query and map its columns. **Categorical** and **Autocomplete** then have **Configure Options** and **Validation & Matching**. **Time Horizon** adds **Calendar Configuration**. A query-built location filter has **Location Hierarchy**.

## Edit, copy or delete a filter

1. On the **Filters** tab, find the filter.
2. Select the **⋮** at the end of its row.
3. Choose **Edit Filter**, **Duplicate Filter** or **Delete Filter**.

```shot
{
  "img": "guide-filters-6-row-menu.png",
  "alt": "A filter's row menu with Edit Filter, Duplicate Filter and Delete Filter",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [2.43, 33.67, 95.14, 10.4], "t": "The filter's row"},
    {"b": [95.2, 37.2, 2.4, 3.6], "t": "**⋮** opens the row menu"},
    {"b": [86.3, 41.3, 10.9, 12.9], "t": "**Edit Filter**, **Duplicate Filter**, **Delete Filter**"}
  ]
}
```

**Edit Filter** reopens the wizard. **Duplicate Filter** makes a copy with the same settings, to start a new filter from an existing one.

To put a filter on a page, see [Add filters to an app page](/help/studio/filters-in-apps).

## Key behaviors

- **Define once, use on many pages.** Add a saved filter to an app page, and its value narrows the maps and cards on that page.
- **Category is fixed.** A filter's category cannot change after it is created. You can switch its subtype, and the wizard shows what the switch affects before it applies it.
- **Text input matching.** It matches values that contain the typed text, ignoring capital letters. When an asset's query uses the filter, the text is passed in as typed, so the query decides where wildcards go.
- **Global filters need an admin to change.** Changing or deleting a **Global** filter needs a System Admin or a Data Admin. Contributors and above can change their workspace's filters.
- **Same catalogue in Platform settings.** Administrators manage these filters from **Platform Settings → Filters**. See [Filters in Platform Settings](/help/platform-settings/filters).

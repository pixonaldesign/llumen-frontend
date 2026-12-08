---
title: "Filters"
section: "Studio & Apps"
source: https://staging.llumen.io/help/studio/filters
description: "A filter is a saved slice of your data: a control, such as a text box, a dropdown, a date picker, or a place picker, that you define once and reuse. You add a saved filter to an app page, and its value then narrows every map and card on that page that uses it. This page is for authors who create and manage filters in Studio."
---

# Filters

A **filter** is a saved slice of your data: a control, such as a text box, a dropdown, a date picker, or a place picker, that you define once and reuse. You add a saved filter to an app page, and its value then narrows every map and card on that page that uses it. This page is for authors who create and manage filters in Studio.

## Open the Filters tab

Open **Studio** and click **Filters** in the tab row. The tab appears for the **Editor** role and above (see [Workspaces](/studio/workspaces#what-each-role-can-do)). It lists the filters that belong to the workspace you are in and the filters available to the whole organization.

![The Filters tab with its search box, Create Filter button, three filters, and sort menu](/help/img/guide-filters-1-tab.png)

The Filters tab: 1 search, 2 Create Filter, 3 the Category filter, 4 the Scope filter, 5 the sort menu. The numbers match the list below.

What the controls do:

1.  **Search filters...** finds a filter by name as you type.
2.  **Create Filter** starts the wizard (see [Create a filter](#create-a-filter)). It appears only for the **Contributor** role and above.
3.  **Category** narrows the list to one kind of filter. **Type** does the same for the subtype.
4.  **Scope** narrows the list to **Global**, **Workspace**, or **Private** filters.
5.  The sort menu starts at **Default**. Other choices sort by **Filter**, **Category**, **Type**, **Scope**, or **Last Updated**, in both directions.

Each row shows the filter's name and description, its **Category**, its **Type**, its **Scope**, and when it was last updated.

## Kinds of filter

| Category | What it gives your audience | Subtypes |
| --- | --- | --- |
| **Categorical** | "Dropdown or multi-select from a list of values" | **Dropdown**, **Multi-select** |
| **Time Horizon** | "Date/datetime picker with calendar support" | **Range**, **Dropdown**, **Multi-select**, **Calendar** |
| **Seasonal** | "Select from predefined seasons or events" | **Season picker** |
| **Location** | "Geographic hierarchy picker" | **Hierarchical** |
| **Text** | "Free text input or typeahead search" | **Text input**, **Autocomplete** |

## Create a filter

This walk-through makes a **Text** filter with the **Text input** subtype, which needs no data source. The wizard shows how many steps there are ("Step 1 Of 4") and a **Filter Preview** on the right that updates as you go.

1.  On the **Filters** tab, click **Create Filter**. You can also use the **Create Filter** card on the Overview tab.
2.  On **Filter Type**, click **Text**. A **Filter Subtype** choice appears. Click **Text input**, then **Next**.
3.  On **Text Configuration**, read how the filter behaves, then click **Next**.
4.  On **Scope**, choose who can use the filter: **Global**, **Workspace**, or **Private**. Click **Next**.
5.  On **General Information**, type a **Filter Title**. Add a **Description** if you like. Click **Create Filter**.

![Filter Type step with the Text category and Text input subtype selected](/help/img/guide-filters-2-type.png)

Filter Type: 1 the Text category, 2 the Text input subtype, 3 Next. The numbers match step 2.

![Text Configuration step explaining how a text filter matches](/help/img/guide-filters-3-text-config.png)

Text Configuration: 1 how the filter matches, 2 Next. The numbers match step 3.

![Scope step with Global, Workspace, and Private options](/help/img/guide-filters-4-scope.png)

Scope: 1 Global, 2 Workspace, 3 Private, 4 Next. The numbers match step 4.

![General Information step with the title and description filled in](/help/img/guide-filters-5-general.png)

General Information: 1 the title, 2 the description, 3 Create Filter. The numbers match step 5.

A **Filter Created** message confirms the save, and the filter appears in the list.

What the choices mean:

| Choice | Meaning |
| --- | --- |
| **Text input** | A plain text box. It matches values that contain the typed text, ignoring capital letters. When an asset's query uses the filter, the typed text is passed in as it is, so the query decides where wildcards go. |
| **Autocomplete** | A text box that suggests values from a source query. It follows the longer flow below. |
| **Global** | "Available to all workspaces and users in the organization" |
| **Workspace** | "Only available within the current workspace" |
| **Private** | "Only visible to you in your private workspace" |

Beside the title, **Generate** can draft a title and description with AI. It needs the AI services.

### Other kinds of filter

The other kinds follow the same wizard, with different steps in the middle:

-   **Seasonal** and **Location** (a place picker that is not built from a query) are short, like Text: **Filter Type**, then **Events** or **Location Scope**, then **Scope**, then **General Information**.
-   **Categorical**, **Time Horizon**, **Autocomplete**, and a **Location** filter built from a query pick a data source first. They add a **Source** step where you write or choose a query and map its columns. **Categorical** and **Autocomplete** then have **Configure Options** and **Validation & Matching**. **Time Horizon** adds a **Calendar Configuration** step. A query-built location filter has a **Location Hierarchy** step.

## Edit, copy or delete a filter

1.  On the **Filters** tab, find the filter.
2.  Click the **⋮** at the end of its row.
3.  Choose **Edit Filter**, **Duplicate Filter** or **Delete Filter**.

![A filter&#39;s row menu with Edit Filter, Duplicate Filter and Delete Filter](/help/img/guide-filters-6-row-menu.png)

The row menu: 1 the filter, 2 the ⋮ button, 3 Edit Filter. The numbers match the steps above.

**Edit Filter** reopens the wizard. A filter's category cannot change after it is created, but you can switch its subtype, and the wizard shows what the switch affects before it applies it. **Duplicate Filter** makes a copy with the same settings, so you can start a new filter from an existing one.

## Use a filter in an app

In the app editor, click **Add Filters** and choose the saved filters you want on that page. A page's filters apply to every map and card on the page. See [Filters in an app](/studio/filters-in-apps) and [Building an app](/studio/apps).

## Key Behaviors

-   A filter is defined once and can be used on many pages.
-   **Scope** decides who can find the filter. **Global** filters are available to the whole organization.
-   You see the **Filters** tab as an Editor, and you can create and change filters as a Contributor or above.

## Notes / Limitations

-   Changing or deleting an organization-wide (**Global**) filter needs a System Admin or a Data Admin. Everyone with the Contributor role or above can change the filters that belong to their workspace.
-   Platform administrators manage the same catalogue from **Platform Settings → Filters**. See [Filters in Platform Settings](/platform-settings/filters).

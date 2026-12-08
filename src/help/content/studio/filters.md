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

![The Filters tab with its search box, Create Filter button, three filters, and sort menu](/help/img/guide-filters-1-tab.png)

1. **Search filters...** finds a filter by name as you type.
2. **Create Filter** starts the wizard.
3. **Category** narrows the list to one kind of filter. **Type** does the same for the subtype.
4. **Scope** narrows the list to **Global**, **Workspace** or **Private** filters.
5. The sort menu sorts by **Filter**, **Category**, **Type**, **Scope** or **Last Updated**, in both directions.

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

1. On the **Filters** tab, select **Create Filter**. The **Create Filter** card on the Overview tab does the same.
2. On **Filter Type**, select **Text**, then **Text input**, then **Next**.

   ![Filter Type step with the Text category and Text input subtype selected](/help/img/guide-filters-2-type.png)

3. On **Text Configuration**, read how the filter matches, then select **Next**.

   ![Text Configuration step explaining how a text filter matches](/help/img/guide-filters-3-text-config.png)

4. On **Scope**, choose who can use the filter: **Global** (the whole organization), **Workspace** (only the current workspace) or **Private** (only you, in your private workspace). Select **Next**.

   ![Scope step with Global, Workspace, and Private options](/help/img/guide-filters-4-scope.png)

5. On **General Information**, type a **Filter Title** and, optionally, a **Description**. Select **Create Filter**.

   ![General Information step with the title and description filled in](/help/img/guide-filters-5-general.png)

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

![A filter&#39;s row menu with Edit Filter, Duplicate Filter and Delete Filter](/help/img/guide-filters-6-row-menu.png)

**Edit Filter** reopens the wizard. **Duplicate Filter** makes a copy with the same settings, to start a new filter from an existing one.

To put a filter on a page, see [Add filters to an app page](/help/studio/filters-in-apps).

## Key behaviors

- **Define once, use on many pages.** Add a saved filter to an app page, and its value narrows the maps and cards on that page.
- **Category is fixed.** A filter's category cannot change after it is created. You can switch its subtype, and the wizard shows what the switch affects before it applies it.
- **Text input matching.** It matches values that contain the typed text, ignoring capital letters. When an asset's query uses the filter, the text is passed in as typed, so the query decides where wildcards go.
- **Global filters need an admin to change.** Changing or deleting a **Global** filter needs a System Admin or a Data Admin. Contributors and above can change their workspace's filters.
- **Same catalogue in Platform settings.** Administrators manage these filters from **Platform Settings → Filters**. See [Filters in Platform Settings](/help/platform-settings/filters).

---
title: "Filters"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/filters
description: "Filters are reusable controls, such as a date range, a drop-down list of values or a text box, that administrators define once and authors add to the pages of an app. Viewers use them to narrow what the app shows. This page is for administrators who create and maintain the shared filter library in Platform Settings, then Filters."
---

# Filters

Filters are reusable controls, such as a date range, a drop-down list of values or a text box, that administrators define once and authors add to the pages of an app. Viewers use them to narrow what the app shows. This page is for administrators who create and maintain the shared filter library in **Platform Settings**, then **Filters**.

The list shows each filter's name and description, its **Category**, **Type** and **Scope**, and when it was **Last Updated**. You can search by name and narrow the list with the **Category**, **Type** and **Scope** menus.

## Create a filter

The **Create Filter** wizard has between four and seven steps, depending on the kind of filter. The steps below create a **Text** filter, which is the shortest path and needs no data source.

1.  Click **Create Filter**. In **Filter Type**, choose the **Filter Category**, here **Text**.
2.  Choose the **Filter Subtype**, here **Text input**, then click **Next**. The preview on the right updates as you go.
3.  On **Text Configuration** there is nothing to set. It confirms that the filter shows as a plain text box and matches values that contain the typed text, ignoring case. Click **Next**.
4.  On **Scope**, choose who can use the filter: **Global** (everyone in the organization), **Workspace** (only the current workspace) or **Private** (only you, in your private workspace). Click **Next**.
5.  On **General Information**, enter the **Filter Title**, which is required, and an optional **Description**. The **Generate** button asks the AI assistant to suggest both, once a category and subtype are chosen. Click **Create Filter**.

![Filter Type step with the Text category, the Text input subtype and Next marked](/help/img/guide-ps-filters-1-type.png)

![Scope step with Global, Workspace and Private marked](/help/img/guide-ps-filters-2-scope.png)

![General Information step with title, description and Create Filter marked](/help/img/guide-ps-filters-3-general.png)

The Create Filter wizard for a Text filter. First picture: 1 is the Text category, 2 the Text input subtype, 3 Next. Second: 1, 2 and 3 are the Global, Workspace and Private scopes, 4 is Next. Third: 1 is the title, 2 the description, 3 Create Filter. The numbers follow the controls in the order the steps use them.

The new filter appears in the list. Click **Create Filter** again to add another, or click a row to open it for editing.

![The filter list showing the new District Search filter](/help/img/guide-ps-filters-4-list.png)

The Filters list after creating a filter. 1 is Create Filter and 2 is the new row.

## The kinds of filter

| Category | Subtypes | Steps |
| --- | --- | --- |
| **Categorical** | **Dropdown** (single selection), **Multi-select** (several selections shown as chips) | Filter Type, Source, Configure Options, Validation & Matching, Scope, General Information |
| **Time Horizon** | **Range** (date range slider), **Dropdown** (predefined date ranges), **Multi-select** (several date ranges), **Calendar** (Gregorian or Hijri) | The categorical steps plus **Calendar Configuration** |
| **Seasonal** | **Season picker** (recurring events with Hijri and Gregorian date previews) | Filter Type, **Events**, Scope, General Information |
| **Location** | **Hierarchical** (a tree picker across country, region and deeper levels) | Filter Type, **Location Scope**, Scope, General Information. A location filter built from your own query adds **Source** and **Location Hierarchy** steps. |
| **Text** | **Text input**, **Autocomplete** (typeahead suggestions from a source query) | **Text input**: four steps as above. **Autocomplete** follows the categorical steps. |

What the longer steps ask for:

-   **Source.** The data the filter reads its values from: a query against one of your sources, or an ETL Flow. Run it to preview the values.
-   **Configure Options.** The **Field Mapping**: which column holds the label shown to viewers and which holds the value used to filter.
-   **Validation & Matching.** The **Default value** and whether matching is case sensitive. See the next section.
-   **Calendar Configuration** (calendar filters). **Date Format**, **Primary Calendar System**, **Selection** (**Date range** or **Single date**) and **Time of Day**.
-   **Events** (seasonal filters). Which events from [Events](/platform-settings/events) the filter offers, with **Select all**.
-   **Location Scope** (reference-data location filters). An optional **Country**, **Root Location** and **Max Depth** to restrict the tree.

A filter's category cannot be changed after you create it. You can change its subtype; the wizard then shows what the switch affects before you confirm.

## Choose a default for a dropdown filter

On **Validation & Matching**, dropdown and multi-select filters offer a **Default value**:

-   **None**: the filter opens with nothing selected.
-   **First value** or **Last value**: the first or last value in the filter's list, in the order your query returns them. Sort your query, for example newest date last, to make this useful.
-   **All values** (multi-select only): every value ticked.
-   **Specific value**: a value you pick from the list.

The default is picked again from the filter's current values each time the page opens and whenever the values refresh, so **Last value** keeps following the newest value. When a viewer clears the filter, it returns to this default. If a specific default value is no longer in the data, the filter shows **Default unavailable** with the missing value's name.

Scheduled and other server-side renders only use a **Specific value** default. With the other choices they run the query without that filter's value, the same as a filter with no default.

A default also matters for assets whose query is bound to a filter. The Create Asset wizard uses it to preview the asset. For an asset that reads from an API there is no unfiltered fallback, so give any filter you bind to an API asset a representative default. See [Binding filters into an asset's query](/platform-settings/components#binding-filters-into-an-assets-query).

## Keep a filter's values up to date

Dropdown, date, autocomplete and location filters that read their values from a data source keep those values current on an open page. When an asset on the page refreshes with new data, the filters that affect it refresh their values about a second later, at most once a minute. A value that has left the data is marked unavailable on the filter; your selection is never changed for you.

To keep a filter's values fixed while the page is open, choose **Only when the page opens** under **Keep values up to date** on the **Scope** step. The values then reload only when the page is opened or reloaded. The default is **Automatically**.

## Edit or delete a filter

-   To edit, click the filter's row (or open the row's menu and choose **Edit Filter**). The wizard opens with the filter's settings and reruns its query so you see the current values. If the data source cannot be reached you are told so, and you can still change and save the other settings.
-   To copy a filter, open the row's menu and choose **Duplicate Filter**. The copy has the same settings, and you can change it without affecting the original.
-   To delete, open the row's menu and choose **Delete Filter**. The dialog warns that the filter will be removed from any slides or assets using it, and lists where it is used. If it is in use, the button reads **Delete Anyway**.

A filter does not store a copy of its values. Each time a page opens, its values are read from the data source, so new values appear without editing the filter.

> [!WARNING]
> Deleting a filter removes it everywhere it is used and cannot be undone. Only system administrators and data administrators can delete a filter; a security administrator can open the list but gets an error on delete.

## Key Behaviors

-   Filters in the library appear where authors add filters to an app page, and viewers use them as filter controls at the top of the page.
-   The **Global**, **Workspace** and **Private** scope decides who can pick the filter.
-   If your license does not allow more filters, **Create Filter** is disabled and a notice explains why.

## Notes / Limitations

-   Categorical and Time Horizon filters need a source that returns rows before you can continue past the **Source** step.

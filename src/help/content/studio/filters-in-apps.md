---
title: "Add filters to an app page"
summary: "Bind a saved filter to a page, choose which charts and map layers it affects, set its default values, and see what viewers get."
type: task
for: "App authors"
where: "Studio → app → edit mode → Add Filters"
related:
  - studio/filters
  - studio/pages-and-layouts
  - studio/assets-in-apps
source: https://staging.llumen.io/help/studio/filters-in-apps
---

## Before you start

- **A saved filter.** Filters are made in Studio, not in the app editor. See [Filters](/help/studio/filters).
- **The app open in edit mode.**

## Add a filter to a page

1. Under the page tabs, select **Add Filters**. **Add Asset** opens on the **Filters** tab.
2. Select the filter you want. It appears under **Selected**.
3. Select **Add Selected**.

![The Add Asset dialog on the Filters tab with a filter selected, the Selected list, and Add Selected marked](/help/img/guide-app-filters-1-add-filters.png)

1 the filter's tile, 2 the Selected list, 3 Add Selected.

The picker lists the filters you are allowed to use. The filter's scope decides who sees it: **Global** (the whole organization), **Workspace** (the current workspace) or **Private** (only you, in your private workspace).

The filter now shows as a **pill** under the page tabs. In edit mode the pill has a **Drag to reorder** grip on its left and a **Remove** button on its right.

![A filter pill under the page tabs with the drag grip, the pill, the remove button, and Add Filters marked](/help/img/guide-app-filters-2-pill.png)

1 Drag to reorder, 2 the filter pill, 3 Remove, 4 Add Filters.

## Set defaults and targets

1. Select the **⋮** on the page's tab, choose **Configure**, then select **Filter defaults**. The button appears once the page has a filter.
2. In **Filter Defaults And Targets**, tick **Require a selection** for a filter the page needs a value for.
3. To limit what a filter affects, untick **All matching datasets** and tick only the charts and map layers it should reach.
4. To open the page with the values currently chosen in the pills, select **Save current values as defaults**.

![The Page settings dialog with the Filter defaults button marked](/help/img/guide-app-filters-3-page-settings.png)

![The Filter Defaults And Targets dialog with Require a selection, All matching datasets, and Save current values as defaults marked](/help/img/guide-app-filters-4-defaults.png)

1 Require a selection, 2 All matching datasets, 3 Save current values as defaults.

## What viewers see

Viewers see the same pills, without the grip and the remove button. A viewer selects a pill to open its control.

- A **Text** filter opens a search box ("Search …" with the filter's name) that matches values containing the typed text. Once a value is typed, the pill shows that value instead of the filter's name.
- **Categorical**, **Time Horizon**, **Seasonal** and **Location** filters open their own controls from the same pill. See [Filters](/help/studio/filters#kinds-of-filter).

![A filter pill open in view mode, showing a search box with a typed value](/help/img/guide-app-filters-5-viewer.png)

1 the pill, showing the typed value, 2 the search box.

### When a value or the data goes missing

- **Unavailable** on a pill: the value a viewer picked is no longer in the data. Hovering it names the value.
- **Default unavailable** on a pill: the default the author set is no longer in the data.
- "No data — the selected value for … is no longer available" on a card, with **Clear** and **Reset to default**.
- "Couldn't load this data" on a card, with **Retry**, when the data could not be read.

## Key behaviors

- **Filters belong to a page, not the app.** Add the filter on each page that needs it. A filter can be bound to a page only once.
- **A filter reaches all the page's data.** That means every chart and map layer, including both maps of a Comparison page, unless you limit it under **Filter defaults**. Cards you type into yourself, such as **Text** and **KPI** from **Tools**, do not read data.
- **Removing is not deleting.** **Remove** takes the filter off the page; the saved filter stays.
- **Settings live in Studio.** The filter's type, values and scope are changed in [Filters](/help/studio/filters), not in the app editor.

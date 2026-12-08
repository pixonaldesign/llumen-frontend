---
title: "Filters in an app"
section: "Studio & Apps"
source: https://staging.llumen.io/help/studio/filters-in-apps
description: "A filter lets the people who open a page narrow what it shows, for example by typing part of a district's name. You make a filter once in Studio (see Filters) and bind it to as many pages as you like. This page is for authors: it shows how to add a saved filter to a page, set its defaults, and what viewers get."
---

# Filters in an app

A filter lets the people who open a page narrow what it shows, for example by typing part of a district's name. You make a filter once in Studio (see [Filters](/studio/filters)) and bind it to as many pages as you like. This page is for authors: it shows how to add a saved filter to a page, set its defaults, and what viewers get.

## Add a filter to a page

1.  In the editor, click **Add Filters**, under the page tabs. **Add Asset** opens on the **Filters** tab.
2.  Click the filter you want. It appears under **Selected**.
3.  Click **Add Selected**.

![The Add Asset dialog on the Filters tab with a filter selected, the Selected list, and Add Selected marked](/help/img/guide-app-filters-1-add-filters.png)

Adding a filter: 1 the filter's tile, 2 the Selected list, 3 Add Selected. The numbers match steps 2 and 3 above.

The picker lists the filters you are allowed to use. The scope chosen when a filter was created decides who sees it: **Global** ("Available to all workspaces and users in the organization"), **Workspace** ("Only available within the current workspace"), or **Private** ("Only visible to you in your private workspace"). A filter can be bound to a page only once.

The filter now shows as a **pill** under the page tabs. In edit mode the pill has two extra controls:

1.  **Drag to reorder** (the grip at its left) moves the pill among the page's other filters.
2.  The pill itself shows the filter's name.
3.  **Remove** (the trash button at its right) takes the filter off this page. The saved filter itself is not deleted.
4.  **Add Filters** adds another one.

![A filter pill under the page tabs with the drag grip, the pill, the remove button, and Add Filters marked](/help/img/guide-app-filters-2-pill.png)

A filter on a page in edit mode: 1 Drag to reorder, 2 the filter pill, 3 Remove, 4 Add Filters. The numbers match the list above.

## Which cards a filter affects

A page has one set of filters, and they apply to the page's data: its charts and its map layers, including both maps of a Comparison page. The targets you can choose under **Filter defaults** are the page's charts and map layers. Cards you type values into yourself, such as **Text** and **KPI** from **Tools**, do not read data.

## Set defaults and targets

Once a page has a filter, its page settings show a **Filter defaults** button.

1.  Click the **⋮** on the page's tab, choose **Configure**, then click **Filter defaults**. The **Filter Defaults And Targets** dialog opens ("Choose which datasets each filter affects, and which values the page opens with.").
2.  For each filter you can tick **Require a selection**. This marks the filter as one the page needs a value for.
3.  **All matching datasets** is ticked at first, so the filter reaches every chart and map layer on the page that it fits. Untick it to get a list of the page's charts and map layers, and tick only the ones the filter should affect.
4.  **Save current values as defaults** saves the values currently chosen in the filter pills, so the page opens with them.

![The Page settings dialog with the Filter defaults button marked](/help/img/guide-app-filters-3-page-settings.png)

Page settings for a page that has a filter: 1 Filter defaults. The number matches step 1 above.

![The Filter Defaults And Targets dialog with Require a selection, All matching datasets, and Save current values as defaults marked](/help/img/guide-app-filters-4-defaults.png)

Filter Defaults And Targets: 1 Require a selection, 2 All matching datasets, 3 Save current values as defaults. The numbers match steps 2 to 4 above.

## What viewers see

Viewers see the same pills under the page tabs, without the grip and the remove button.

1.  A viewer clicks a pill to open its control.
2.  A **Text** filter opens a search box that says "Search …" with the filter's name, and under it: "Matches values containing the typed text."
3.  Once a value is typed, the pill shows that value instead of the filter's name.

Other kinds of filter, such as **Categorical** (a dropdown or multi-select list of values), **Time Horizon** (a date picker), **Seasonal**, and **Location** (a geographic picker), open their own controls from the same pill. They are described on the [Filters](/studio/filters) page.

![A filter pill open in view mode, showing a search box with a typed value](/help/img/guide-app-filters-5-viewer.png)

A viewer using a Text filter: 1 the pill, now showing the typed value, 2 the search box. The numbers match steps 1 to 3 above.

### When a value or the data goes missing

A few messages can appear when a filter and its data stop matching:

-   A pill marked **Unavailable**: the value a viewer picked is no longer in the data. Hovering it names the value.
-   A pill marked **Default unavailable**: the default the author set is no longer in the data.
-   A card that says "No data — the selected value for …is no longer available", with **Clear** and **Reset to default** buttons.
-   A card that says "Couldn't load this data" with a **Retry** button, when the data could not be read.

## Key Behaviors

-   A filter is bound to a page, not to the whole app. Add it on each page that needs it.
-   A page's filters reach every chart and map layer on that page unless you limit them under **Filter defaults**.

## Notes / Limitations

-   Removing a filter from a page does not delete the saved filter.
-   The filter's own settings (its type, its values, its scope) are made in Studio, not in the app editor.

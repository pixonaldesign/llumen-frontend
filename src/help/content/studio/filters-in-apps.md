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

```walkthrough
{
  "label": "Add a filter to a page",
  "steps": [
    {
      "t": "Open Add Filters",
      "d": "Under the page tabs, select **Add Filters**. **Add Asset** opens on the **Filters** tab.",
      "img": "guide-assets-in-apps-6-move-resize.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [1.4, 11.3, 7.1, 3.1], "t": "**Add Filters**"}
      ]
    },
    {
      "t": "Choose the filter",
      "d": "Select the filter you want. It appears under **Selected**. Select **Add Selected**.",
      "img": "guide-app-filters-1-add-filters.png",
      "w": 1212,
      "h": 632,
      "p": [
        {"b": [19.3, 15.5, 19.9, 29.4], "t": "The filter's tile"},
        {"b": [81.4, 14.0, 17.0, 13.0], "t": "**Selected**"},
        {"b": [88.53, 88.61, 9.32, 7.91], "t": "**Add Selected**"}
      ]
    },
    {
      "t": "Check the pill",
      "d": "The filter now shows as a **pill** under the page tabs. In edit mode the pill has a **Drag to reorder** grip on its left and a **Remove** button on its right.",
      "img": "guide-app-filters-2-pill.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [1.3, 11.4, 1.5, 3.0], "t": "**Drag to reorder**"},
        {"b": [2.9, 11.0, 11.1, 3.8], "t": "The filter pill"},
        {"b": [14.0, 11.2, 1.6, 3.3], "t": "**Remove**"},
        {"b": [15.9, 10.7, 7.9, 4.2], "t": "**Add Filters**, to add another"}
      ]
    }
  ]
}
```

The picker lists the filters you are allowed to use. The filter's scope decides who sees it: **Global** (the whole organization), **Workspace** (the current workspace) or **Private** (only you, in your private workspace).

## Set defaults and targets

1. Select the **⋮** on the page's tab, choose **Configure**, then select **Filter defaults**. The button appears once the page has a filter.
2. In **Filter Defaults And Targets**, tick **Require a selection** for a filter the page needs a value for.
3. To limit what a filter affects, untick **All matching datasets** and tick only the charts and map layers it should reach.
4. To open the page with the values currently chosen in the pills, select **Save current values as defaults**.

```shot
{
  "img": "guide-app-filters-3-page-settings.png",
  "alt": "The Page settings dialog with the Filter defaults button",
  "w": 792,
  "h": 697,
  "p": [
    {"b": [81.69, 78.77, 14.14, 6.6], "t": "**Filter defaults** opens **Filter Defaults And Targets**. It appears once the page has a filter."}
  ]
}
```

```shot
{
  "img": "guide-app-filters-4-defaults.png",
  "alt": "The Filter Defaults And Targets dialog with Require a selection, All matching datasets and Save current values as defaults",
  "w": 712,
  "h": 432,
  "p": [
    {"b": [6.0, 36.6, 19.2, 5.8], "t": "**Require a selection** makes the page need a value for this filter."},
    {"b": [26.4, 36.6, 21.6, 5.8], "t": "**All matching datasets**: untick it to choose the charts and map layers the filter reaches."},
    {"b": [5.1, 43.5, 89.9, 10.0], "t": "**Save current values as defaults** opens the page with the values chosen in the pills."}
  ]
}
```

## What viewers see

Viewers see the same pills, without the grip and the remove button. A viewer selects a pill to open its control.

- A **Text** filter opens a search box ("Search …" with the filter's name) that matches values containing the typed text. Once a value is typed, the pill shows that value instead of the filter's name.
- **Categorical**, **Time Horizon**, **Seasonal** and **Location** filters open their own controls from the same pill. See [Filters](/help/studio/filters#kinds-of-filter).

```shot
{
  "img": "guide-app-filters-5-viewer.png",
  "alt": "A filter pill open in view mode, showing a search box with a typed value",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [1.11, 10.89, 6.74, 4.0], "t": "The pill, showing the typed value."},
    {"b": [2.5, 17.0, 19.9, 4.6], "t": "The search box. It matches values containing the typed text."}
  ]
}
```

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

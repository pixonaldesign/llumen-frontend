---
title: "Assets"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/components
description: "Assets are the reusable pieces that authors place in apps: charts, KPI cards, tables and map layers. Each asset combines a data source, a query and a visualization, so an author can drop it onto a page and see live data without setting up the connection. This page is for administrators who create and maintain the shared asset library in Platform Settings, then Assets. It uses the data source from Sources."
---

# Assets

Assets are the reusable pieces that authors place in apps: charts, KPI cards, tables and map layers. Each asset combines a data source, a query and a visualization, so an author can drop it onto a page and see live data without setting up the connection. This page is for administrators who create and maintain the shared asset library in **Platform Settings**, then **Assets**. It uses the data source from [Sources](/platform-settings/sources).

The page is titled **Asset Management**. Assets show as cards or as a list (switch with the two buttons beside the sort menu). You can search by name and narrow the list with the **Tags**, **Type**, **Source**, **User Status** and **Agent Status** menus. **User Status** says whether people can use the asset in the product; **Agent Status** says whether the AI agent has analyzed it and can use it.

A new database already contains built-in assets such as text, image and KPI blocks and map styles. Built-in assets cannot be edited here, and map styles are changed with the map style picker in the app editor.

![The Assets toolbar with Analyze Missing Assets, Reanalyze All Assets and Create Asset marked](/help/img/guide-ps-assets-1-list.png)

The Assets toolbar. 1 is Analyze Missing Assets, 2 is Reanalyze All Assets and 3 is Create Asset.

## Create an asset

The **Create Asset** wizard has five steps: **Source**, **Visualization & Mapping**, **Configuration**, **Data Dive** and **General Info**. The steps below build a bar chart from an uploaded file.

1.  Click **Create Asset**. On **Source**, choose where the data comes from: **Database**, **API Request**, **File**, **Marketplace**, **ML Model** or **ETL Flow**.
2.  For a file, click **Select File**, choose an uploaded file in the list and click **Select File** again. The rows appear on the right under **Data**, and a **Query** box shows the SQL that reads them. Click **Execute** to run the query again after you change it. Click **Next**.
3.  On **Visualization & Mapping**, choose a visualization type. Types suggested for your columns appear first under **Recommended for your data**. Click **Next**.
4.  On **Configuration**, map your columns. For a bar chart, choose the **X Axis** field and the **Y Axis** field; both are required, and a preview updates as you go. The tabs on the left, such as **Colors**, **Legend** and **Tooltips**, change the styling. Click **Next**.
5.  **Data Dive** is optional: switch on **Enable Data Dive** to add a pop-up with extra tabs and cards. Click **Next**.
6.  On **General Info**, enter the **Asset Name** and **Description** (both required), an optional **Insight** shown under the chart, an optional **Location Metadata**, at least one tag under **Tags**, and an **Update Frequency**. **Fill fields with AI** suggests text for these fields. Click **Save**.

![The Source step with the database, file and ETL Flow options marked](/help/img/guide-ps-assets-2-source-type.png)

![The Source step after choosing a file, with the file, Execute, the data tab and Next marked](/help/img/guide-ps-assets-3-source-data.png)

![The visualization step with the recommended section, the Bar Chart card and Next marked](/help/img/guide-ps-assets-4-visualization.png)

![The Configuration step with the visualization, the X axis, the Y axis and Next marked](/help/img/guide-ps-assets-5-configuration.png)

![The General Info step with name, description, tags and Save marked](/help/img/guide-ps-assets-6-general-info.png)

Creating an asset. First picture: 1, 2 and 3 are the Database, File and ETL Flow source options (step 1). Second: 1 is the chosen file, 2 Execute, 3 the data tab and 4 Next (step 2). Third: 1 is the recommended section, 2 the Bar Chart card and 3 Next (step 3). Fourth: 1 is the chosen visualization, 2 and 3 the X Axis and Y Axis, 4 Next (step 4). Fifth: 1 is the name, 2 the description, 3 the tag and 4 Save (step 6).

## Manage assets

Open an asset's menu (the three dots on its row) for these actions:

| Action | What it does |
| --- | --- |
| **Edit Asset** | Opens the wizard with the saved settings. Built-in assets cannot be edited. |
| **Duplicate Asset** | Makes a copy of the asset that you can change without affecting the original. |
| **Reanalyze** | Asks the AI agent to analyze the asset again. |
| **Regenerate Thumbnail** | Renders a fresh preview image for the asset. |
| **Archive Asset** | Hides the asset from pickers and from the AI agent. Apps and Flows that already use it keep working. **Unarchive Asset** brings it back; reanalyze it to make it available to the agent again. |
| **Delete Asset** | Deletes the asset permanently, after Llumen checks where it is used. |

**Reanalyze All Assets** and **Analyze Missing Assets** at the top of the page do the same for many assets at once: the first refreshes the agent's analysis of every eligible asset after a confirmation, and the second analyzes only the assets that have not been analyzed yet.

A delete is blocked while a Flow uses the asset. The dialog lists those Flows with an **Open** button for each; detach the asset from them, or archive it instead.

## Binding filters into an asset's query

Assets built on SQL or API sources can carry **placeholders** in their query or request that are replaced with live filter values when the asset is viewed. One asset can then show different slices of data without being rebuilt for each filter selection.

-   **SQL assets.** Write `$variable` (or `{{variable}}` or `$$variable`) wherever a literal value would go in your SQL: a `WHERE` condition, a comparison or an `IN (...)` list. The wizard shows each placeholder it finds as a clickable pill in the editor; click it to choose which filter supplies the value.
-   **API assets.** Type `{{variable}}` into any parameter, header or body field of the request. A pill appears next to each input; click it to bind a filter. Query parameters and path parameters can both be bound, and the raw body editor accepts placeholder pills in JSON and XML.

In both cases the wizard's **Send** button uses the bound filter's **default value** when it previews the request, and asks for a sample value when the filter has none. When the asset is viewed, the same substitution happens on every filter change. See [Filters](/platform-settings/filters) for default values and [API filter bindings](/platform-settings/sources#filter-bindings-on-api-requests) for the API recipe.

## Key Behaviors

-   Assets are defined once, centrally. Authors choose them from the asset picker when they build an app page.
-   If your license limits the number of assets, **Create Asset** is disabled and a notice explains why.
-   The AI agent can only use an asset after it has been analyzed. **Agent Status** shows where it stands.
-   After you save a change to an asset's name, description, query, source or settings, its **Agent Status** shows **Pending** until the AI agent has analyzed it again, usually within moments.

## Notes / Limitations

-   Editing an asset whose type the wizard does not recognize opens it read-only.
-   Analysis (**Reanalyze**, **Analyze Missing Assets**, **Fill fields with AI**) needs the AI service.

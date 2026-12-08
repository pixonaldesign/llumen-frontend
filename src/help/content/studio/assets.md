---
title: "Assets"
section: "Studio & Apps"
source: https://staging.llumen.io/help/studio/assets
description: "An asset is a reusable building block for an app: a chart, a KPI (a single headline number), a table, a map layer, or a simple item such as text, an image, or a button. You place assets on app pages. This page is for people who browse the catalogue of assets in Studio and for authors who create new ones."
---

# Assets

An **asset** is a reusable building block for an app: a chart, a KPI (a single headline number), a table, a map layer, or a simple item such as text, an image, or a button. You place assets on app pages. This page is for people who browse the catalogue of assets in Studio and for authors who create new ones.

![Six asset cards drawn with sample data: a progress bar, a row of status bars, a bar chart, a gradient meter, horizontal bars, and a split bar](/help/img/showcase-assets-card-grid.png)

Assets in a workspace, each drawn with its own data. The data is sample data.

## Open the Assets tab

Open **Studio** and click **Assets** in the tab row. The tab shows the assets that belong to the workspace you are in, the assets available to the whole organization, and any assets shared into that workspace. The tab appears for the **Editor** role and above (see [Workspaces](/studio/workspaces#what-each-role-can-do)).

![The Assets tab with its search box, filters, view toggle, sort menu, and Create Asset button](/help/img/guide-assets-1-list.png)

The Assets tab: 1 search, 2 Create Asset, 3 the Type filter, 4 the card and list buttons, 5 the sort menu. The numbers match the list below.

What the controls do:

1.  **Search assets...** filters the list as you type.
2.  **Create Asset** starts the creation wizard (see [Create an asset](#create-an-asset)). It appears only when your role allows creating assets (the **Contributor** role or above).
3.  The filter buttons narrow the list: **Tags**, **Type**, **Source**, **User Status**, and **Agent Status**.
4.  The two view buttons switch between **Card view** and **List view**.
5.  The sort menu starts at **Default** (the picture shows it after choosing **Asset (Z–A)**). Other choices sort by **Asset**, **Type**, **Source**, **User Status**, **Agent Status**, or **Last Updated**, each in both directions.

On a card you see the asset's name, a short description, its type, tags, and a status such as **Active**. **User Status** says whether people can use the asset in the product. **Agent Status** says whether the AI agent can use it.

A new workspace starts with the building blocks Llumen ships with: map styles, and items such as **Text**, **KPI**, **Table**, **Image**, **Spacing**, and **Separator**.

## The card menu

Each card has two buttons at its top right: **Add to chat**, which adds the asset to your chat with the assistant, and **⋮** (**More options**).

![A card&#39;s More options menu with Edit Asset greyed out](/help/img/guide-assets-2-card-menu.png)

A card's buttons: 1 Add to chat, 2 More options, 3 an entry in the menu, greyed out here because this card is a built-in building block. The numbers match the buttons described above.

| Entry | What it does |
| --- | --- |
| **Edit Asset** | Reopens the creation wizard on the asset. |
| **Duplicate Asset** | Makes a copy of the asset that you can change without affecting the original. |
| **Reanalyze** | Has the platform study the asset again so the AI agent can use it. Needs the AI services. |
| **Regenerate Thumbnail** | Draws the asset's preview image again. |
| **Archive Asset** | Hides the asset from the pickers and removes it from AI use. Existing content that uses it keeps working. **Unarchive Asset** brings it back, and you reanalyze it to make it available to AI again. |
| **Delete Asset** | Deletes the asset after a confirmation. |

The items Llumen ships with (map styles and the simple building blocks) cannot be edited, archived, or deleted, so those entries are greyed out on their cards. **Reanalyze** is not offered on the simple building blocks. You also only see the entries your role allows: changing an asset needs the **Contributor** role or above, and changing an organization-wide asset needs a System Admin or a Data Admin.

## Create an asset

The wizard has five steps, shown across the top: **Source**, **Visualization & Mapping**, **Configuration**, **Data Dive**, and **General Info**. You can go back to any step you have already reached.

1.  On the **Assets** tab, click **Create Asset**. You can also use **Create → Asset** in the header, or **Create Asset** on the Overview tab.
2.  In **Select Source Type**, choose where the data comes from.
3.  Pick the source itself. For **File**, click **Select File**.
4.  Click **Next**.

![Create Asset step 1 with the five steps across the top and six source types](/help/img/guide-assets-3-source-type.png)

Create Asset: 1 the five steps, 2 the File source type, 3 Next. The numbers match the steps above.

The source types:

| Source type | Use it for |
| --- | --- |
| **Database** | "Connect to SQL, PostgreSQL, MySQL, or other databases" |
| **API Request** | "Connect to REST APIs, GraphQL, or web services" |
| **File** | "Select from source-backed uploaded files" |
| **Marketplace** | "Query an onboarded data marketplace provider" |
| **ML Model** | "Connect prediction APIs or upload PKL/Joblib model files" |
| **ETL Flow** | "Use an ETL flow pipeline with transformations and analytics" |

Choosing **File** and clicking **Select File** opens a list of files already uploaded as sources. Click a file to select it, then click **Select File** at the bottom. **Upload New File** adds another one without leaving the wizard. The search box and sort menu help find a file in a long list.

![The Select File dialog listing uploaded files, with Upload New File and Select File](/help/img/guide-assets-4-select-file.png)

Select File: 1 Upload New File, 2 a file, 3 Select File.

Once a source is selected, the left side shows a **Query** editor already filled in (for a file, a query that reads the whole table), with **Generate** and **Execute** buttons. The right side previews the rows the query returns. **Execute** runs the query again after you edit it.

### The remaining steps

After the data preview, the wizard continues with these steps.

-   **Visualization & Mapping.** Choose what the asset shows (a chart type, a KPI, a table, or a map layer) and map the query's columns to the fields it needs. Filters can be bound to a query's variables here.
-   **Configuration.** Style the asset. A map layer has its own builder. Charts, KPIs, and tables have theirs. A map layer also gets a **Legend** option, and a **Playback** option when its source can be re-run.
-   **Data Dive.** Set what happens when a viewer drills into the asset.
-   **General Info.** Name the asset, add a description and tags, choose how often its data refreshes, and, for a map layer, record which location it is about. An AI-assisted panel can suggest some of these.

Finish on the last step to save. The new asset appears on the **Assets** tab. To put an asset on an app page, see [Assets in an app](/studio/assets-in-apps).

## Key Behaviors

-   The list shows a workspace's own assets, the organization-wide ones, and those shared into the workspace. Switch workspace to see another set.
-   Your role decides whether you see **Create Asset** and which menu entries are enabled.
-   Archiving hides an asset from the pickers. It does not remove it from apps that already use it.

## Notes / Limitations

-   **Reanalyze**, the **Agent Status** column, and the AI panel on **General Info** need the AI services to be running.
-   **Create Asset** can be turned off when your organization has reached its asset limit.
-   Platform administrators manage the same catalogue from **Platform Settings → Assets**. See [Assets in Platform Settings](/platform-settings/components).

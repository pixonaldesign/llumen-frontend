---
title: "Browse and create assets"
summary: "Find assets in Studio, manage them from the card menu, and create new ones with the asset wizard."
type: task
for: "Authors with the Editor role or above"
where: "Studio → Assets"
related:
  - studio/assets-in-apps
  - studio/workspaces
  - studio/filters
source: https://staging.llumen.io/help/studio/assets
---

An **asset** is a reusable building block for an app: a chart, a KPI (a single headline number), a table, a map layer, or a simple item such as text, an image or a button.

![Six asset cards drawn with sample data: a progress bar, a row of status bars, a bar chart, a gradient meter, horizontal bars, and a split bar](/help/img/showcase-assets-card-grid.png)

## Before you start

- **Editor role or above** to see the **Assets** tab. See [What each role can do](/help/studio/workspaces#what-each-role-can-do).
- **Contributor role or above** to create and change assets.

## Find an asset

Open **Studio** and select **Assets**. The tab shows the workspace's own assets, the organization-wide ones, and those shared into the workspace.

![The Assets tab with its search box, filters, view toggle, sort menu, and Create Asset button](/help/img/guide-assets-1-list.png)

1. **Search assets...** filters the list as you type.
2. **Create Asset** starts the creation wizard.
3. **Tags**, **Type**, **Source**, **User Status** and **Agent Status** narrow the list.
4. **Card view** and **List view** switch the layout.
5. The sort menu sorts by **Asset**, **Type**, **Source**, **User Status**, **Agent Status** or **Last Updated**, in both directions.

A card shows the asset's name, description, type, tags and status. **User Status** says whether people can use the asset in the product; **Agent Status** says whether the AI agent can use it.

A new workspace starts with the building blocks Llumen ships with: map styles, and **Text**, **KPI**, **Table**, **Image**, **Spacing** and **Separator**.

## Manage an asset from its card

Each card has **Add to chat**, which adds the asset to your chat with the assistant, and **⋮** (**More options**).

![A card&#39;s More options menu with Edit Asset greyed out](/help/img/guide-assets-2-card-menu.png)

| Entry | What it does |
| --- | --- |
| **Edit Asset** | Reopens the creation wizard on the asset. |
| **Duplicate Asset** | Makes a copy you can change without affecting the original. |
| **Reanalyze** | Has the platform study the asset again so the AI agent can use it. Needs the AI services. |
| **Regenerate Thumbnail** | Draws the asset's preview image again. |
| **Archive Asset** | Hides the asset from the pickers and removes it from AI use. **Unarchive Asset** brings it back; reanalyze it to make it available to AI again. |
| **Delete Asset** | Deletes the asset after a confirmation. |

You only see the entries your role allows. Built-in items (map styles and the simple building blocks) cannot be edited, archived or deleted, and **Reanalyze** is not offered on the simple building blocks.

## Create an asset

The wizard has five steps, shown across the top: **Source**, **Visualization & Mapping**, **Configuration**, **Data Dive** and **General Info**. You can go back to any step you have reached.

1. On the **Assets** tab, select **Create Asset**. **Create → Asset** in the header and **Create Asset** on the Overview tab do the same.
2. In **Select Source Type**, choose where the data comes from.

   ![Create Asset step 1 with the five steps across the top and six source types](/help/img/guide-assets-3-source-type.png)

3. Pick the source. For **File**, select **Select File**, select a file in the list, then **Select File** at the bottom. **Upload New File** adds a file without leaving the wizard.

   ![The Select File dialog listing uploaded files, with Upload New File and Select File](/help/img/guide-assets-4-select-file.png)

4. Check the data. The **Query** editor is filled in (for a file, a query that reads the whole table) and the right side previews the rows. After editing the query, select **Execute** to run it again. Select **Next**.
5. **Visualization & Mapping**: choose what the asset shows (a chart type, a KPI, a table or a map layer) and map the query's columns to its fields. Filters can be bound to the query's variables here.
6. **Configuration**: style the asset. A map layer also gets a **Legend** option, and **Playback** when its source can be re-run.
7. **Data Dive**: set what happens when a viewer drills into the asset.
8. **General Info**: name the asset, add a description and tags, choose how often its data refreshes and, for a map layer, which location it is about. An AI-assisted panel can suggest some of these. Finish to save.

The new asset appears on the **Assets** tab. To put it on a page, see [Add cards to a page](/help/studio/assets-in-apps).

The source types in step 2:

| Source type | Use it for |
| --- | --- |
| **Database** | "Connect to SQL, PostgreSQL, MySQL, or other databases" |
| **API Request** | "Connect to REST APIs, GraphQL, or web services" |
| **File** | "Select from source-backed uploaded files" |
| **Marketplace** | "Query an onboarded data marketplace provider" |
| **ML Model** | "Connect prediction APIs or upload PKL/Joblib model files" |
| **ETL Flow** | "Use an ETL flow pipeline with transformations and analytics" |

## Key behaviors

- **The list depends on the workspace.** Switch workspace to see another set of assets.
- **Archiving keeps existing content working.** An archived asset is hidden from the pickers but stays in apps that already use it.
- **Organization-wide assets need an admin to change.** Changing one needs a System Admin or a Data Admin.
- **AI features need the AI services.** **Reanalyze**, **Agent Status** and the AI panel on **General Info** need them running.
- **Asset limit.** **Create Asset** can be turned off when your organization has reached its asset limit.
- **Same catalogue in Platform settings.** Administrators manage these assets from **Platform Settings → Assets**. See [Assets in Platform Settings](/help/platform-settings/components).

---
title: "ETL Flows"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/data-flows
description: "An ETL Flow is a data pipeline. It reads from one or more sources, transforms the rows and publishes a result that other parts of Llumen can use as a source: assets, filters and the AI agents can read from a published ETL Flow the same way they read from a database table. This page is for administrators and data engineers who list and open ETL Flows from Platform Settings, then Sources, then the ETL Flows tab."
---

# ETL Flows

An **ETL Flow** is a data pipeline. It reads from one or more sources, transforms the rows and publishes a result that other parts of Llumen can use as a source: assets, filters and the AI agents can read from a published ETL Flow the same way they read from a database table. This page is for administrators and data engineers who list and open ETL Flows from **Platform Settings**, then **Sources**, then the **ETL Flows** tab.

## The ETL Flows tab

The tab lists your ETL Flows with three columns: **Name** (with the flow's status underneath), **Status** and **Updated** (date and time in UTC). You can search by name and use the **Status** menu and the sort menu to narrow and order the list.

## Create an ETL Flow

1.  Open **Platform Settings → Sources** and select the **ETL Flows** tab.
2.  Click **Create ETL Flow**.
3.  In **Select Workspace for ETL Flow**, choose where the flow will live: **Private Workspace** (only you can view and edit it) or one of the shared workspaces. Click **Continue**.
4.  The flow editor opens on a new flow. Build and save the flow there.

## Edit or delete an ETL Flow

Open a flow's menu (the three dots at the end of its row, or right-click the row):

-   **Edit Flow** opens the flow in the editor.
-   **Delete** asks for confirmation ("This cannot be undone"). If other items use the flow, the dialog lists them before you confirm.

## Key Behaviors

-   An ETL Flow belongs to one workspace: a shared workspace or your private workspace. There is no organization-wide ETL Flow.
-   Other parts of Llumen see the flow as a source only once you publish it from the editor.
-   The tab is also available under **Sources** in a Studio workspace.
-   If your license limits the number of sources, a notice above the tab says so.

## Notes / Limitations

-   The flow editor is shared with Flows. How to build the pipeline inside the editor is not covered here.
-   The tab needs a workspace: until it has found yours, it shows "Loading your workspace…".

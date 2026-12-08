---
title: "The Flows tab"
section: "Flows"
source: https://staging.llumen.io/help/workflows/flows-tab
description: "The Flows tab in Studio lists the Flows of the workspace you are in and the runs they have produced. Use it to find a Flow, open it, run it, publish it, or delete it. This page is for anyone who works with Flows."
---

# The Flows tab

The **Flows** tab in Studio lists the Flows of the workspace you are in and the runs they have produced. Use it to find a Flow, open it, run it, publish it, or delete it. This page is for anyone who works with Flows.

Open **Studio** and click **Flows** in the tab row. The workspace button at the left of the row (labelled **Private** at first) chooses whose Flows you see. See [Workspaces](/studio/workspaces).

## The list of Flows

1.  The **Flows | Executions** switch. **Flows** is the list on this page. **Executions** is the list of runs (see [The Executions view](#the-executions-view)).
2.  **Search flows...** filters the list by name as you type.
3.  **Create Flow** starts a new Flow in this workspace (see [Creating a Flow](/workflows/creating-a-workflow)).
4.  **Status** filters by status. It offers the statuses your Flows currently have: **Draft**, **Published**, or **Unpublished**.
5.  The two view buttons switch between **Card view** and **List view**.
6.  The sort menu, **Last updated (newest)** at first, offers **Last updated (newest)**, **Last updated (oldest)**, **Name (A–Z)**, and **Name (Z–A)**.

![The Flows tab with the switch, search box, Create Flow, Status, view buttons, and sort menu marked](/help/img/guide-flows-tab-1-list.png)

The Flows tab: 1 Flows | Executions, 2 Search flows..., 3 Create Flow, 4 Status, 5 view buttons, 6 sort menu. The numbers match the list above.

### What a card shows

Each Flow is a card with an illustration of a chain of steps, the Flow's **name**, how long ago it was last changed, and a **status chip** (**Draft**, **Published**, or **Unpublished**). A new Flow is called **Untitled workflow** until you rename it in the editor. While a Flow is running, its card says **Running now**.

-   **Click a card** to open the Flow in the editor.
-   A **Published** Flow also has an **Execute** button on its card (when your role allows running Flows). It queues a run of the Flow and shows **Run started**.
-   The **⋮** button on a card opens the card's menu.

### The card menu

1.  **⋮** (the button labelled **More options**) opens the menu.
2.  **Execute Flow** queues a run. It appears only on a published Flow.
3.  **Open Flow** opens the editor.
4.  **Unpublish**, or **Publish** on a Flow that is not live, changes whether the Flow is live. See [Publishing and versions](/workflows/publishing-and-versions).
5.  **Delete** removes the Flow. A confirmation asks you to confirm, and says it cannot be undone. If other things use the Flow, the confirmation lists them first.

![The menu of a published Flow&#39;s card with the more options button, Execute Flow, Open Flow, Unpublish, and Delete marked](/help/img/guide-flows-tab-2-card-menu.png)

The card menu of a published Flow: 1 more options, 2 Execute Flow, 3 Open Flow, 4 Unpublish, 5 Delete. The numbers match the list above.

## The Executions view

Click **Executions** in the switch to see the runs of every Flow in the workspace, newest first.

1.  **Search executions...** filters the runs by Flow name.
2.  **Create Execution** starts a run (see below).
3.  The **Flow** filter limits the list to the Flows you choose.
4.  The **Status** filter limits the list to the statuses you choose. **Clear All Filters** appears when a filter is on.

The table has four columns: **Date & time** (how long ago the run was queued), **Flow**, **Status**, and **Duration**.

![The Executions view with the search box, Create Execution, and the Flow and Status filters marked](/help/img/guide-flows-tab-3-executions.png)

The Executions view: 1 Search executions..., 2 Create Execution, 3 Flow filter, 4 Status filter. The numbers match the list above.

To read one run's steps and events, open its Flow and use the editor's **Executions** tab. See [Executions](/workflows/executions).

### Start a run from here

1.  Click **Create Execution**.
2.  In **Start execution**, choose a Flow in the **Workflow** list.
3.  Click **Run**. Llumen queues the run and says **Run started**. **Cancel** closes the dialog.

![The Start execution dialog with the Workflow list, Cancel, and Run marked](/help/img/guide-flows-tab-4-create-execution.png)

The Start execution dialog: 1 the Workflow list, 2 Cancel, 3 Run. The numbers match the steps above.

The list offers only published Flows. If there is none, Llumen tells you to publish a Flow first, or to run an unpublished Flow from the editor.

## Key Behaviors

-   The tab shows the Flows of one workspace at a time.
-   Search, **Status**, view, and sort apply to the list of Flows. The **Flow** and **Status** filters apply to the list of runs.
-   When there are no Flows yet, the tab shows **No workflows yet** and a **Create Workflow** button.
-   When there are no runs yet, the Executions view says **No executions in this workspace yet.**

## Notes / Limitations

-   The **Flows** tab is visible from the **Editor** role upward. Creating, executing, publishing, and deleting need the **Contributor** role or above. See [What each role can do](/studio/workspaces#what-each-role-can-do).
-   While Studio shows **Shared with me**, open a specific workspace to create a Flow there.
-   The Executions view is a list of runs. A run's steps and events are in the editor's **Executions** tab (see [Executions](/workflows/executions)).

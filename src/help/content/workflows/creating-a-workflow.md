---
title: "Creating a Flow"
section: "Flows"
source: https://staging.llumen.io/help/workflows/creating-a-workflow
description: "You create a Flow from the Create menu. Llumen opens the editor on an empty Flow at once, with no form to fill in first. This page walks through creating a Flow, naming it, and adding its first trigger. It is for people who build Flows (the Contributor role or above)."
---

# Creating a Flow

You create a Flow from the **Create** menu. Llumen opens the editor on an empty Flow at once, with no form to fill in first. This page walks through creating a Flow, naming it, and adding its first trigger. It is for people who build Flows (the **Contributor** role or above).

## Create a Flow

1.  Open **Studio**, choose **Create**, then choose **Flow**.
2.  In **Select Workspace For Flow**, choose where the Flow will live. **Private Workspace** means only you can view and edit what you save there. Shared workspaces you can add to are listed under it. Then click **Continue**.
3.  The Flow opens in the editor. It is called **Untitled workflow** and its status is **Draft**.

![The Create menu open, with Create and Flow marked](/help/img/guide-flows-create-1-create-menu.png)

The Create menu: 1 Create, 2 Flow. The numbers match step 1 above.

![The Select Workspace For Flow dialog with Private Workspace and Continue marked](/help/img/guide-flows-create-2-choose-workspace.png)

Choosing where the Flow lives: 1 Private Workspace, 2 Continue. The numbers match step 2 above.

Two other entrances create a Flow too:

-   **Create Flow** on the **Flows** tab (see [The Flows tab](/workflows/flows-tab)) and the **Create Flow** card on the Studio **Overview** tab.
-   Inside a shared workspace, **Create** then **Flow** goes straight into that workspace without asking where it should live.

## Name the Flow

The header of the editor shows the workspace name, a slash, and the Flow's name. Click the name and type a new one. The name can be up to 100 characters. Llumen saves it with the rest of your edits; you do not press a save button.

## Add the first trigger

A Flow needs at least one **trigger**, the node that starts it. An empty canvas shows one button, **Add Trigger Node**.

1.  Click **Add Trigger Node**. A **Triggers** list opens on the right, with a **Search triggers...** box.
2.  Choose a trigger. The list offers **Manual Trigger**, **Schedule Trigger**, **Chat Input**, and **Webhook**. For a first Flow, **Manual Trigger** is the simplest, because you start it yourself.
3.  The trigger appears on the canvas. Its run button in the footer now reads **Execute Workflow**.

![The empty editor with the Flow name, the Builder and Executions tabs, Add Trigger Node, Add Node, and Publish marked](/help/img/guide-flows-create-3-editor.png)

A new Flow in the editor: 1 the Flow name, 2 the Builder and Executions tabs, 3 Add Trigger Node, 4 Add Node, 5 Publish. [The Flow editor](/workflows/builder-layout) describes each control.

![The Triggers list with the search box and Manual Trigger marked](/help/img/guide-flows-create-4-trigger-list.png)

The Triggers list: 1 Search triggers..., 2 Manual Trigger. The numbers match step 2 above.

![The canvas with a Manual Trigger node, its plus button, Execute Workflow, and Add Node marked](/help/img/guide-flows-create-5-first-trigger.png)

The first trigger on the canvas: 1 the Manual Trigger node, 2 its **+** button, 3 Execute Workflow, 4 Add Node. The numbers match step 3 above.

From here you add the steps the Flow runs. Select a node and click the **+** beside its output to add the next node already connected to it, or use **Add Node** in the footer. See [Nodes](/workflows/nodes) for what you can add and [The Flow editor](/workflows/builder-layout) for the controls.

## What you will see

| Label | Where | What it means |
| --- | --- | --- |
| **Draft** | Chip beside the name | The Flow has not been published. |
| **Not compiled yet** or **Fix the errors first** | Run button in the footer | The Flow cannot run yet. The button reads **Execute Workflow** once Llumen has accepted the Flow. |
| **No nodes in this workflow** | Red chip in the header | The canvas is empty. Select it to read the details. |

## Key Behaviors

-   A new Flow opens immediately; there is no creation form.
-   Edits save as you make them, and every save is a version (see [Publishing and versions](/workflows/publishing-and-versions)).
-   A Flow can have several triggers. **Manual Trigger** and **Chat Input** can each be added once; the drawer greys them out with **This trigger node can only be added once** when they are already on the canvas.

## Notes / Limitations

-   Creating a Flow needs the **Contributor** role or above in the workspace. See [What each role can do](/studio/workspaces#what-each-role-can-do).
-   A Flow belongs to one workspace. A Workspace Admin can hand it to another (see [Workspaces](/studio/workspaces)).

---
title: "Configuring a node"
section: "Flows"
source: https://staging.llumen.io/help/workflows/configuring-a-node
description: "Each node has a window where you set what it does, look at the data coming in, and look at the data going out. This page describes that window, the input explorer on its left, and the settings every node shares. It is for people who build Flows."
---

# Configuring a node

Each node has a window where you set what it does, look at the data coming in, and look at the data going out. This page describes that window, the input explorer on its left, and the settings every node shares. It is for people who build Flows.

## Open a node's window

-   Double-click the node on the canvas.
-   Or right-click the node and choose **Configure**.

At the top of the window the node's name and a short summary sit in the middle. The buttons at the left and right of the header carry the names of the previous and the next node: click one to move along the Flow without closing the window. **Alt** with the left or right arrow does the same when the cursor is not in a text box. **×** (**Close node configuration**) closes the window. A **Sticky Note** has no window; you edit it on the canvas.

## The window

The window has three columns.

1.  **Input** (left) shows the data arriving at the node. Triggers have no **Input** column. The tabs **Schema**, **Table**, **JSON**, and **Global Vars** choose how to view it. Which of them appear depends on what the data looks like.
2.  **Select input node** chooses which earlier node's data to look at, with its item count, such as **Source (Source) · 6 items**.
3.  A field in the **Schema** view shows its type (**T** for text, **#** for a number) and a sample value. Drag a field into a box on the right to use it without typing its name.
4.  The middle column holds the node's own settings, under **Configuration**. **Node Label** is the name shown on the canvas (up to 60 characters). The rest depends on the node; [Nodes](/workflows/nodes) lists the settings of each. A box such as the field of a condition accepts a field name or an expression written like `{{ Node.field }}`. The chain-link button at the right of a box opens a picker for a field from an earlier node.
5.  **Execute Node** tests this node (see [Testing and debugging a Flow](/workflows/testing-and-debugging)). On a trigger the button is **Test Chat**, **Run Schedule Now**, or **Send Test Webhook**.
6.  **Output** (right) shows what the node produced the last time it ran: the number of items, a **Succeeded** or **Failed** chip, and the **Schema**, **Table**, and **JSON** views. A node that branches adds one button per branch, such as **Kept (2)** and **Discarded (4)** on a **Filter**.

![The Filter node window with the input tabs, the input node list, a field, a condition field, Execute Node, and the Kept button marked](/help/img/guide-flows-build-6-filter-config.png)

The Filter node window after a test: 1 the Input tabs, 2 Select input node, 3 a field in the input, 4 the condition field, 5 Execute Node, 6 the Kept output. The numbers match the list above.

## The input explorer

The input explorer is the **Input** column. Use it to see real data while you write a setting.

-   **Schema** lists the fields of the selected node's output with their types and a sample value. **Table** shows the items as rows. **JSON** shows the raw data.
-   **Search input data...** narrows what the column shows.
-   **Global Vars** lists values you can refer to from any node. Under **$llumen** are the Flow (its id, name, status, and workspace) and the node itself (its id, kind, and label). Under **$vars** are values such as **selectedTriggerId** and the node's own settings.
-   Until the earlier nodes have run, a node shows **No data yet.** with a **<< Execute Previous Nodes** button. It runs the nodes before this one so their data appears. A node with nothing connected before it says **No upstream nodes**; connect one to see its output here.

## The settings every node shares

The **Settings** tab, next to **Configuration**, has the same controls on every node.

1.  **Always output data** makes the node pass on an empty result so the nodes after it can still run when it has no rows. On a node that branches, every branch then runs, not only the one that matched.
2.  **Retry on fail** runs the node again when it fails, up to a limit. Turning it on shows **Retry policy**, with **Max attempts** (1 to 10) and **Delay (seconds)** (0 to 300).
3.  **Timeout (seconds)** is the longest the node may run before it is stopped. Leave it empty for no limit. The most you can set is 24 hours (86400 seconds).
4.  **On Error** decides what happens when the node returns an error: **Stop Workflow**, **Continue**, or **Continue (using error output)**. Retries come first; **On Error** applies once they have run out.

![The Settings tab of a node with Always output data, Retry on fail, Timeout, and On Error marked](/help/img/guide-flows-build-7-settings-tab.png)

The Settings tab: 1 Always output data, 2 Retry on fail, 3 Timeout (seconds), 4 On Error. The numbers match the list above.

## Errors in a node

When a node's settings are incomplete or wrong, a red chip at the top right of the editor names the problem, for example **Source node has no source selected**. Select it for the details. The run button reads **Fix the errors first** and **Publish** is unavailable until every error is fixed.

## Key Behaviors

-   Changes you make in the window are saved with the Flow as you make them.
-   The input explorer and the output panel show data from the most recent run of the nodes involved.
-   The window opens on the **Configuration** tab each time you open a node.

## Notes / Limitations

-   A trigger has no **Input** column.
-   The **Output** column of an **AI Findings** node shows the finding instead of rows.

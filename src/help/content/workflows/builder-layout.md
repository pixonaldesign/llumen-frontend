---
title: "The Flow editor"
section: "Flows"
source: https://staging.llumen.io/help/workflows/builder-layout
description: "The Flow editor is a full-screen workspace for building one Flow. It has a header at the top, a canvas in the middle where the nodes live, and a footer with the run and layout controls. This page describes each part. It is for people who build Flows."
---

# The Flow editor

The Flow editor is a full-screen workspace for building one Flow. It has a header at the top, a canvas in the middle where the nodes live, and a footer with the run and layout controls. This page describes each part. It is for people who build Flows.

Open the editor by creating a Flow (see [Creating a Flow](/workflows/creating-a-workflow)) or by clicking a Flow's card on the **Flows** tab.

## The header

1.  **Back to workflow library** (the arrow) returns to the **Flows** tab.
2.  The **name pill** shows the workspace, a slash, the Flow's name, and its status chip: **Draft**, **Published**, **Unpublished**, or **Unpublished changes**. Click the name to rename the Flow.
3.  **Builder | Executions** switches between the canvas and the Flow's list of runs (see [Executions](/workflows/executions)).
4.  **Version history** (the clock button) lists the Flow's saved versions (see [Publishing and versions](/workflows/publishing-and-versions)).
5.  **Publish**, or **Unpublish** on a published Flow, changes whether the Flow is live. A published Flow you have edited shows both buttons.

![The editor header with the back button, name pill, Builder and Executions switch, Version history, and Publish marked](/help/img/guide-flows-editor-1-header.png)

The header: 1 back, 2 the name pill, 3 Builder | Executions, 4 Version history, 5 Publish. The numbers match the list above.

When Llumen finds a problem that stops the Flow from compiling, a red chip appears at the right of the header with a short title, such as **No nodes in this workflow**. Click it to open **Compilation error detail**, which explains the problem and names the node it concerns. **Dismiss** closes it.

## The canvas

The canvas holds the nodes and the lines between them.

-   **Add a node** with **Add Node** in the footer, or select a node and click the **+** beside its output. The **+** adds the new node already connected. You can also drag an entry from the **Add Node** drawer onto the canvas: dropped on empty space it lands where you drop it, dropped on a node it connects after that node, and dropped on a line it is inserted into that line. See [Nodes](/workflows/nodes).
-   **Connect two nodes** by dragging from the small square at one node's output to the square at another node's input. A node's inputs and outputs are on its sides. Labels such as **Kept**, **True**, and **False** name the outputs of nodes that branch. Most nodes take one input; **Merge** takes several.
-   **Select a node** by clicking it. Drag on empty canvas to draw a selection box around several nodes.
-   **Move the canvas** with a two-finger scroll, or by dragging with the middle or right mouse button. **Zoom** with a pinch or the zoom buttons in the footer.
-   **Open a node** by double-clicking it (see [Configuring a node](/workflows/configuring-a-node)).
-   A small **mini-map** of the whole canvas appears at the left edge while you work.
-   A line between two nodes carries a label. It shows **—** before a run and a count such as **6 items** after one.

### What the canvas shows after a run

After a run, each node that ran shows a status above it: **Succeeded** (green), **Running** (blue), or **Failed** (red). The label on each line shows how many items passed along it. See [Running a Flow](/workflows/running-a-workflow).

### The right-click menu

Right-click a node to open its menu.

1.  **Configure** opens the node's window.
2.  **Execute** tests that node (see [Testing and debugging a Flow](/workflows/testing-and-debugging)).
3.  **Duplicate** copies the node.
4.  **Delete** removes the node and its connections.

![The right-click menu of a node with Configure, Execute, Duplicate, and Delete marked](/help/img/guide-flows-editor-3-node-menu.png)

The node menu: 1 Configure, 2 Execute, 3 Duplicate, 4 Delete. The numbers match the list above.

With several nodes selected, right-click one of them and the menu acts on all of them: **Execute again (n nodes)**, **Clean up n nodes**, **Duplicate n nodes**, and **Delete n nodes**. A **Sticky Note** offers only **Delete**. A trigger that can only exist once cannot be duplicated.

### Sticky notes

A **Sticky Note** is a yellow note you place on the canvas to explain the Flow to the people who edit it. Add it from **Add Node** (it is in Quick Access and in the **Annotations** category), click it, and type. A sticky note never runs.

## The footer

The footer floats at the bottom of the canvas.

1.  The **run button** reads **Execute Workflow** when the Flow can run. While a run is active it reads **Starting Run**, **Queued**, **Running**, or **Waiting**, and the **Stop run** button replaces it. Before the Flow can run it reads **Not compiled yet** or **Fix the errors first**. See [Running a Flow](/workflows/running-a-workflow).
2.  **Add Node** opens the **Add Node** drawer.
3.  **Undo** and **Redo** step back and forward through your canvas edits.
4.  **Zoom out** and **Zoom in** change the zoom.
5.  **Zoom to fit** frames the whole Flow.
6.  **Clean up layout** tidies the canvas (see below).

![The footer with the run button, Add Node, Undo, Zoom in, Zoom to fit, and Clean up layout marked](/help/img/guide-flows-editor-2-footer.png)

The footer: 1 Execute Workflow, 2 Add Node, 3 Undo (Redo is beside it), 4 Zoom in (Zoom out is beside it), 5 Zoom to fit, 6 Clean up layout. The numbers match the list above.

Three more controls appear when they apply:

-   A **trigger picker** appears beside the run button when the Flow has more than one trigger that can be run by hand. It chooses which trigger **Execute Workflow** starts. The **Chat Input** trigger is not in it (see [Triggers](/workflows/triggers)).
-   **Show Chat** (and **Hide Chat**) appears at the lower left when the Flow has a **Chat Input** trigger (see [Flow chat](/workflows/workflow-chat)).
-   The round button at the left of the run button is **Open Llumen assistant**.

### Clean up layout

**Clean up layout** rearranges the nodes into tidy, evenly spaced positions in the order of the Flow, from left to right. It moves nodes only; the connections stay as they are, and sticky notes stay where you put them. To tidy a few nodes, select them, right-click one, and choose **Clean up n nodes**. The **Undo** button reverses it.

## Key Behaviors

-   Llumen saves your edits automatically. There is no save button.
-   Each node connects to the one before it by a line, and a node that branches has one output per branch.
-   The status chip and the run button tell you whether the Flow can run and whether it is live.

## Notes / Limitations

-   Editing needs the **Contributor** role or above in the workspace. An **Editor** can open a Flow and read it.
-   The scroll wheel pans the canvas; use the zoom buttons or a pinch to zoom.

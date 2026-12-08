---
title: "Running a Flow"
section: "Flows"
source: https://staging.llumen.io/help/workflows/running-a-workflow
description: "A Flow runs when its trigger fires, or when you ask it to. Every run is recorded and appears in Executions. This page covers the ways to start a run, what the canvas shows while it runs, and how to stop a run. It is for people who build or run Flows."
---

# Running a Flow

A Flow runs when its trigger fires, or when you ask it to. Every run is recorded and appears in **Executions**. This page covers the ways to start a run, what the canvas shows while it runs, and how to stop a run. It is for people who build or run Flows.

## Ways to start a run

| How | Where | Needs |
| --- | --- | --- |
| **Execute Workflow** | The footer of the editor | The Flow can run (the button does not read **Not compiled yet** or **Fix the errors first**). Works on a **Draft** or a **Published** Flow. |
| **Execute** or **Execute Flow** | A published Flow's card on the **Flows** tab | The Flow is **Published**. See [The Flows tab](/workflows/flows-tab). |
| **Create Execution** | The **Executions** view of the **Flows** tab | At least one published Flow. See [The Flows tab](/workflows/flows-tab). |
| **Retry** | A failed run in the editor's **Executions** tab | See [Executions](/workflows/executions). |
| A schedule, a webhook call, or a chat message | The Flow's trigger | The Flow is **Published** (see [Triggers](/workflows/triggers)). |

## Run from the editor

1.  Check the run button in the footer. It reads **Execute Workflow** when the Flow can run.
2.  If the Flow has more than one trigger that can be run by hand, choose the trigger in the picker beside the button. **Execute Workflow** starts that trigger.
3.  Click **Execute Workflow**. The nodes light up as they run.
4.  When the run ends, read the result on the canvas (see below), or open the **Executions** tab for the run's detail.

![A Flow after a run, with Execute Workflow, a Succeeded status, an item count on a line, and the Kept output marked](/help/img/guide-flows-run-1-result.png)

A Flow after a run: 1 Execute Workflow, 2 the Succeeded status above a node, 3 the item count on a line, 4 the Kept output of the Filter. The numbers match the steps and the list below.

### What the canvas shows

-   A status above each node that ran: **Running**, **Succeeded**, or **Failed**.
-   On each line, the number of items that went along it, such as **6 items**.
-   On a node that branches, a label for each output, such as **Kept**.

While a run is active the run button reads **Starting Run**, **Queued**, **Running**, or **Waiting**, and **Stop run** takes its place once the run exists. You cannot start another run from the editor until the active one ends.

### Which version runs

**Execute Workflow** runs the version you have open. If the Flow is published and the open version is the published one, the run is a live run of the published Flow. If you have edited a published Flow, the header says **Unpublished changes**, and its hint explains that runs from here are test runs and do not write AI Findings. Publish to make the open version live (see [Publishing and versions](/workflows/publishing-and-versions)).

## Run from a card

A published Flow has an **Execute** button on its card. It queues a run and shows **Run started**, with the message **A manual run was queued for this flow.** The card's **⋮** menu has **Execute Flow** too.

## Stop a run

A run that is still going can be stopped.

1.  Click **Stop run** in the footer.
2.  In **Cancel this run?**, read the note: the run stops as soon as the step that is running settles, and anything a step has already done is not undone. Choose **Cancel run**. **Keep running** leaves the run going.

![A Flow with a Wait node running, with the Stop run button and the Running status marked](/help/img/guide-flows-run-2-stop-run.png)

A run in progress: 1 Stop run, 2 the Running status of the Wait node. The numbers match step 1 above.

![The Cancel this run box with Keep running and Cancel run marked](/help/img/guide-flows-run-3-cancel-dialog.png)

The confirmation: 1 Keep running, 2 Cancel run. The numbers match step 2 above.

A run can also be stopped from its row in the **Executions** tab with **Cancel**. The run's status becomes **Cancelling** and then **Cancelled**.

## Key Behaviors

-   Every run, including a test of a single node, is listed in the editor's **Executions** tab.
-   A run that waits for something, such as a **Wait** node or a **Send Chat Message** node waiting for a reply, has the status **Waiting** or **Running** until it is done.
-   A run that fails shows a **Run failed** box. See [Testing and debugging a Flow](/workflows/testing-and-debugging).

## Notes / Limitations

-   Running a Flow needs the **Contributor** role or above.
-   A trigger test such as **Run Schedule Now** carries out action nodes in the Flow for real (see [Triggers](/workflows/triggers)).

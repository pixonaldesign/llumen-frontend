---
title: "Executions"
section: "Flows"
source: https://staging.llumen.io/help/workflows/executions
description: "Every time a Flow runs, Llumen records an execution, also called a run. The record keeps the run's status, how long it took, each step, and an event log. This page shows how to read the list of a Flow's runs, open one run's detail, and act on a run. It is for people who build or watch Flows."
---

# Executions

Every time a Flow runs, Llumen records an **execution**, also called a run. The record keeps the run's status, how long it took, each step, and an event log. This page shows how to read the list of a Flow's runs, open one run's detail, and act on a run. It is for people who build or watch Flows.

There are two places to see runs:

-   The editor's **Executions** tab lists the runs of one Flow and lets you open each one. This page is about it.
-   The **Executions** view on the **Flows** tab lists the runs of every Flow in the workspace. See [The Flows tab](/workflows/flows-tab).

## The Executions tab

Open a Flow and switch the header's **Builder | Executions** control to **Executions**. The heading **Executions List** appears, with one row per run, newest first.

1.  The **Executions** switch in the header.
2.  **Date & time** is when the run was queued.
3.  **Status** is the run's status (see below).
4.  **Actions** holds the buttons that apply to that run's status.

The **Duration** column shows how long the run took.

![The Executions tab with the Executions switch, a date, a Succeeded status, and Copy to Builder marked](/help/img/guide-flows-exec-1-list.png)

The Executions tab: 1 the Executions switch, 2 a run's date and time, 3 its status, 4 its action button. The numbers match the list above.

Every run of the Flow is listed, including runs you start from the editor to test a single node.

### Statuses

| Status | Meaning |
| --- | --- |
| **Queued** | The run is waiting to start. |
| **Running** | The run is in progress. |
| **Waiting** | The run is paused until something happens, such as a **Wait** node finishing. |
| **Succeeded** | The run finished without a failure. |
| **Failed** | A step failed. |
| **Cancelling**, **Cancelled** | The run was stopped, and it is being stopped, or it has stopped. |
| **Timed Out** | The run took longer than a time limit allowed. |

### Actions on a run

| Status | Button | What it does |
| --- | --- | --- |
| **Succeeded** | **Copy to Builder** | Opens the **Builder** tab with that run's results on the canvas: each node's status and the item count on each line. Open a node to see the data it produced. |
| **Failed**, **Cancelled**, or **Timed Out** | **Retry** | Starts the Flow again from the same trigger and version. |
| **Failed**, **Cancelled**, or **Timed Out** | **Debug to Builder** | Opens the **Builder** tab with the run painted on the canvas, so you can see which node failed. See [Testing and debugging a Flow](/workflows/testing-and-debugging). |
| **Queued**, **Running**, or **Waiting** | **Cancel** | Stops the run, after you confirm in **Cancel this run?** |

## A run's detail

Click a run's row to open its detail on the right.

1.  The run's **id**, with a button that copies it.
2.  The summary: **Workflow** (the Flow's name), **Trigger** (how it started, for example **manual**), **Trace ID**, and **Correlation ID**.
3.  **AI Findings** shows the finding for the run when the Flow produces findings. When it does not, it says **AI Findings is off for this Flow. Add an AI Findings node and publish the Flow to have its runs analysed.**
4.  **Step timeline** lists each step with its status, its name, its kind and attempt number, and how long it took. Click a step to open it: a failed step shows its error, and a step that produced data has a **Preview** button for each output, with its row count and size.
5.  **Event log** is the numbered list of what happened, in order, with the time of each event: for example **run\_queued**, **step\_started**, and **run\_completed**. A failed step adds an event with the error text.
6.  **×** (**Close run detail**) closes the detail.

The top of the detail shows the run's status and how long it took. A run that was stopped adds a box saying **Run cancelled**, or **Cancel requested** while it stops, with the time it was requested.

![A run&#39;s detail with the copy button, Trigger, AI Findings, Step timeline, Event log, and close button marked](/help/img/guide-flows-exec-2-run-detail.png)

A run's detail: 1 the run id and its copy button, 2 Trigger, 3 AI Findings, 4 Step timeline, 5 Event log, 6 close. The numbers match the list above.

## Key Behaviors

-   Each run records the version of the Flow it ran, and the list keeps runs after you edit the Flow.
-   **Copy to Builder** and **Debug to Builder** replace the canvas view with that run's results; run the Flow again to see fresh results.
-   A run's detail is read-only.

## Notes / Limitations

-   For one run's steps and events, use the Flow's own **Executions** tab; the **Executions** view on the **Flows** tab is a list of runs across Flows.
-   Which Flows you can see depends on your workspace role.

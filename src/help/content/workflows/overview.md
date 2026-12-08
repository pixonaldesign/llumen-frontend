---
title: "Flows overview"
section: "Flows"
source: https://staging.llumen.io/help/workflows/overview
description: "A Flow is a chain of steps that Llumen runs for you. It starts at a trigger: someone presses a button, a schedule comes due, an outside system calls a web address, or someone sends a chat message. The data then moves through the nodes you connected. Nodes can read data, reshape it, branch it, hand it to an AI agent, create something from it, or send a message. This section is for people who build Flows and for anyone who reads their runs."
---

# Flows overview

A **Flow** is a chain of steps that Llumen runs for you. It starts at a **trigger**: someone presses a button, a schedule comes due, an outside system calls a web address, or someone sends a chat message. The data then moves through the **nodes** you connected. Nodes can read data, reshape it, branch it, hand it to an AI agent, create something from it, or send a message. This section is for people who build Flows and for anyone who reads their runs.

You build and run Flows in **Studio**, on the **Flows** tab. Every Flow belongs to one workspace, either your **Private** workspace or a shared one (see [Workspaces](/studio/workspaces)).

> [!NOTE]
> ETL Flows are a different tool
> 
> An **ETL Flow** is a data pipeline. You find it under **Studio**, **Sources**, **ETL Flows**, not on the **Flows** tab. This section is about the Flows on the **Flows** tab.

## What a Flow is made of

A Flow is a set of nodes joined by lines on a canvas. Each node does one job. The **Add Node** drawer groups them into categories:

| Category | What its nodes do |
| --- | --- |
| **Triggers** | Start the Flow: **Manual Trigger**, **Schedule Trigger**, **Chat Input**, **Webhook**. See [Triggers](/workflows/triggers). |
| **Data & Flow** | Load data (**Asset**, **Source**, **ML Model**, **Forecast**), shape it (**Filter**, **Edit Fields**, **Aggregate**, **Merge**), steer it (**If / Else**, **Switch Cases**, **Wait**, **Stop and Error**, **No Operation**), or save it (**Create Asset**). |
| **Analysis Agents** | Ask an AI agent to work on the data: **General Agent**, **Data Classification Agent**, **Insight Generator**, **Data Analyst**, **GIS Correlation Agent**. |
| **Output Agents** | Ask an AI agent to produce a result: **Slides Agent**, **App Agent**, **Dashboard Agent**, **AI Findings**. |
| **Actions** | Do something outside the Flow: **Send Chat Message**, **Send Email**, **Send API Request**. |
| **Annotations** | **Sticky Note**, a note on the canvas for the people who edit the Flow. |

[Nodes](/workflows/nodes) lists every node and what it is for.

## The life of a Flow

A Flow has a status, shown as a chip on its card and in the editor header:

| Status | Meaning |
| --- | --- |
| **Draft** | A new Flow that has not been published. You can edit it and run it from the editor. |
| **Published** | The open version is live. A published Flow has an **Execute** button on its card. |
| **Unpublished** | A Flow that was published and then taken down with **Unpublish**. |
| **Unpublished changes** | Shown in the editor when you have edited a Flow that is published. The open version is newer than the live one until you publish again. |

Llumen saves your edits as you make them, and every save is a new version. [Publishing and versions](/workflows/publishing-and-versions) explains publishing, unpublishing, and the version history.

## When to use a Flow

Use a Flow when you want a series of steps to run on their own or on request, without rebuilding them each time. For example:

-   Run a set of steps on a **Schedule Trigger**, or when another system calls a **Webhook**.
-   Load data from a source or an asset, then filter, branch, merge, or aggregate it.
-   Hand data to an analysis agent, or ask an output agent for a slide deck, an app, or a dashboard.
-   Send an email or a chat message, or call another system, when the steps finish.

If you want to lay out the pages of a story yourself, build an app instead (see [Building an app](/studio/apps)).

## Who can do what

The **Flows** tab is visible from the **Editor** role upward. An Editor can open and browse Flows. Creating, executing, publishing, and deleting a Flow needs the **Contributor** role or above. The full table is in [What each role can do](/studio/workspaces#what-each-role-can-do).

## In this section

-   [The Flows tab](/workflows/flows-tab): the list of Flows, search, filters, and the Executions view.
-   [Creating a Flow](/workflows/creating-a-workflow): start a Flow and add its first trigger.
-   [The Flow editor](/workflows/builder-layout): the header, the canvas, the footer, and **Clean up layout**.
-   [Nodes](/workflows/nodes): the Add Node drawer and every node.
-   [Triggers](/workflows/triggers): the four ways a Flow starts.
-   [Configuring a node](/workflows/configuring-a-node): the node window, the input explorer, and node settings.
-   [Running a Flow](/workflows/running-a-workflow): **Execute Workflow**, **Stop run**, and what the canvas shows.
-   [Testing and debugging a Flow](/workflows/testing-and-debugging): test one node, use fixture input, and find out why a run failed.
-   [Publishing and versions](/workflows/publishing-and-versions): **Publish**, **Unpublish**, and the version history.
-   [Executions](/workflows/executions): the list of runs and a run's detail.
-   [Flow chat](/workflows/workflow-chat): the chat window for Flows that start from a chat message.

## Notes

-   What you see depends on your role and on the workspaces you belong to.
-   Some controls are hidden or disabled when your role does not allow the action.

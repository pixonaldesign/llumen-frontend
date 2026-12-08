---
title: "Nodes"
section: "Flows"
source: https://staging.llumen.io/help/workflows/nodes
description: "Every step of a Flow is a node. You add nodes from the Add Node drawer, which groups them into categories. This page shows how to add one, how a Source node gets its data, and what every node is for. It is for people who build Flows. How to set a node up is in Configuring a node, and the triggers have their own page, Triggers."
---

# Nodes

Every step of a Flow is a **node**. You add nodes from the **Add Node** drawer, which groups them into categories. This page shows how to add one, how a **Source** node gets its data, and what every node is for. It is for people who build Flows. How to set a node up is in [Configuring a node](/workflows/configuring-a-node), and the triggers have their own page, [Triggers](/workflows/triggers).

## Add a node

1.  Select a node on the canvas and click the **+** beside its output, or click **Add Node** in the footer. The **Add Node** drawer opens on the right. Use **Search nodes...** to find a node by name or description, **Quick Access** for four nodes (**Asset**, **If / Else**, **General Agent**, **Sticky Note**), or one of the **Categories**.
2.  Click a category to list its nodes. The arrow at the top (**Back to all categories**) returns to the categories.
3.  Click a node. It appears on the canvas. When you started from a node's **+**, the new node is connected to it.

![The Add Node drawer with the search box, an entry in Quick Access, and the Data &amp; Flow category marked](/help/img/guide-flows-build-1-add-node-drawer.png)

The Add Node drawer: 1 Search nodes..., 2 an entry in Quick Access, 3 a category. The numbers match step 1 above.

![The Data &amp; Flow category with the back arrow, Source, and Filter marked](/help/img/guide-flows-build-2-data-flow-list.png)

The Data & Flow category: 1 Back to all categories, 2 Source, 3 Filter. The numbers match step 2 above.

You can also drag an entry from the drawer onto the canvas (see [The Flow editor](/workflows/builder-layout)).

Some nodes can be added only once to a Flow. The drawer greys them out and says **This node can only be added once**, or **This trigger node can only be added once** for a trigger.

## Give a Source node its data

A **Source** node reads from a source you have already set up. Its window starts with **No source selected**.

1.  Double-click the new **Source** node. In the window, click **Select source**.
2.  In **Select Source Type**, choose where the data comes from. The choices are **Database**, **API**, **File Upload**, **ETL Flow**, and **Marketplace**.
3.  For **File Upload**, **Select File Source** lists the uploaded files in the workspace. Use **Search file sources** to narrow the list, then click one.
4.  The window now names the source, with a **Change source** button, and shows the query the node runs. For a file source the query reads the whole file, up to 50000 rows. You can edit it.

![The Source node window before a source is chosen, with Node Label, Select source, and Execute Node marked](/help/img/guide-flows-build-3-source-node.png)

A new Source node: 1 Node Label, 2 Select source, 3 Execute Node. The numbers match step 1 above.

![The Select Source Type dialog with Database, API, File Upload, ETL Flow, and Marketplace marked](/help/img/guide-flows-build-4-source-type.png)

The source types: 1 Database, 2 API, 3 File Upload, 4 ETL Flow, 5 Marketplace. The numbers match step 2 above.

![The Select File Source dialog with the search box and one file marked](/help/img/guide-flows-build-5-choose-file.png)

Choosing an uploaded file: 1 Search file sources, 2 the file to use. The numbers match step 3 above.

## All the nodes

Each description below is the one the drawer shows, with the main settings the node's window offers.

### Triggers

**Manual Trigger**, **Schedule Trigger**, **Chat Input**, and **Webhook** start a Flow. See [Triggers](/workflows/triggers).

### Data & Flow

Nodes that load, shape, and steer data.

| Node | What it is for | Settings |
| --- | --- | --- |
| **Asset** | Load data from a product asset. | **Browse assets** (**Change asset** once one is chosen), **Selected Asset**, an optional **Summary copy**, and an **Asset Preview**. |
| **Source** | Query a configured source. | The source wizard described above. |
| **ML Model** | Run predictions through a registered ML model (Snowflake, MLflow, container, or external API). | An **ML model** choice. |
| **Forecast** | Project a time series forward, with a confidence band and a gate that refuses series it cannot support. | Fields such as **Grain** and **Periods ahead**, and **When the gate refuses**. |
| **Create Asset** | Register upstream data as a saved chart or table asset in the workspace. | Settings for the asset it creates, such as its **Chart Type**. |
| **No Operation** | A pass-through step. | None. It passes data through unchanged. |
| **Filter** | Filter rows. The canvas shows its **Kept** output. | **Conditions**: a field, an operator, and a value. Rows that match go to **Kept**; the rest are **Discarded**. |
| **If / Else** | Branch on a condition. | **Conditions**. Matching data goes to **True**, the rest to **False**. |
| **Switch Cases** | Branch into several outputs you define. | A **Case name** and a condition for each case (**Add case**), and an optional **Else** case. |
| **Edit Fields** | Create or update fields on incoming items. | **Field Rules**: **Set New** or **Edit Existing**, the field name, its type (**String**, **Number**, **Boolean**, or **JSON**), and a **Value**, **Field**, or **Expression**. **Add field rule** adds a rule. |
| **Aggregate** | Aggregate incoming data into a summarized output. | **Mode** (**Individual Fields** or **All Item Data Into a Single List**), **Group By**, and **Aggregation Fields**. |
| **Merge** | Merge inputs. | **Mode** (**Append** or **Combine**). **Combine** adds **Combine By** (**Position** or **Matching Fields**), **Output Type**, and **Output Data From**. **Inputs** lists the inputs, and **Add input** adds one. |
| **Wait** | Pause the Flow for a set time. | **Wait For** and **Unit** (**Seconds**, **Minutes**, **Hours**, or **Days**). It starts at 5 minutes. |
| **Stop and Error** | End the Flow with a controlled failure. | **Failure Message**. The run is marked **Failed** with that message. |

The condition operators for text are **is equal to**, **is not equal to**, **contains**, **does not contain**, **starts with**, **ends with**, **is empty**, and **is not empty**. The small **Aa** menu beside a field and a value chooses the data type, and the operators change to suit it. **Filter** and **If / Else** have **Switch to Advanced**, which lets you write the condition yourself; **Switch to Guided** brings the form back.

### Analysis Agents

Nodes that ask an AI agent to work on the data that reaches them.

| Node | What it is for | Settings |
| --- | --- | --- |
| **General Agent** | Perform a wide range of tasks. | **Instructions**, a plain prompt sent to the agent. |
| **Data Classification Agent** | Classify incoming data into configured categories. | Categories, each with a **Name** and an **Example** of a row that belongs in it. |
| **Insight Generator** | Generate insights and summaries from data. | **Insight type**: **Anomalies**, **Trends**, **Correlations**, or **Drivers**. |
| **Data Analyst** | Statistical diagnosis of upstream data: baselines, anomalies, correlations. It returns an evidence-backed verdict. |  |
| **GIS Correlation Agent** | Compares a map layer with the land layer under it and returns an evidence-backed verdict on how they relate. |  |

### Output Agents

Nodes that ask an AI agent to produce a result.

| Node | What it is for |
| --- | --- |
| **Slides Agent** | Generate slides output from the Flow's data. |
| **App Agent** | Build an app of pages, charts, and maps from the Flow's data. |
| **Dashboard Agent** | Generate dashboard output from the Flow's data. |
| **AI Findings** | End the Flow with an AI-written finding about its results after each production run. A Flow can have one, and nothing can follow it. It is offered when your licence includes AI findings. |

A run's detail says **AI Findings is off for this Flow. Add an AI Findings node and publish the Flow to have its runs analysed.** until the Flow has an **AI Findings** node.

### Actions

Nodes that do something outside the Flow.

| Node | What it is for | Settings |
| --- | --- | --- |
| **Send Chat Message** | Send a chat message. | **Mode**: **Send a message**, or **Send and wait for response**. Waiting adds a **Response type** of **Free text** or **Approval (Approve / Decline)**, with **Approve label** and **Decline label**. **Message** is the text. |
| **Send Email** | Send an email. | **To**, optional **Cc** and **Bcc**, **Subject**, and **Body**. |
| **Send API Request** | Call an external API. | **Request source** (**Direct URL** or **API source**), **Method**, **URL**, optional **Headers**, and a **Body** that is sent as written for POST, PUT, and PATCH. |

### Annotations

**Sticky Note** adds a note to the canvas. It does not run. See [The Flow editor](/workflows/builder-layout).

## Key Behaviors

-   A node has one input, except **Merge**, which has one for each of its **Inputs**. Triggers have no input and **Stop and Error**, **AI Findings**, and **Sticky Note** have no output.
-   **Filter**, **If / Else**, **Switch Cases**, and **Data Classification Agent** can branch. Each branch is a separate output on the node.
-   A node with missing or invalid settings shows an error, and the Flow cannot run or be published until it is fixed.

## Notes / Limitations

-   **Manual Trigger**, **Chat Input**, and **AI Findings** can each be added to a Flow once.
-   The **Wait** node pauses a run, so the run stays in **Running** or **Waiting** until the time has passed. You can stop it with **Stop run** (see [Running a Flow](/workflows/running-a-workflow)).

---
title: "Testing and debugging a Flow"
section: "Flows"
source: https://staging.llumen.io/help/workflows/testing-and-debugging
description: "You do not have to run a whole Flow to check one step. You can test a single node, give it sample data of your own, and, when a run fails, open the failed run in the editor to see where it stopped. This page is for people who build Flows."
---

# Testing and debugging a Flow

You do not have to run a whole Flow to check one step. You can test a single node, give it sample data of your own, and, when a run fails, open the failed run in the editor to see where it stopped. This page is for people who build Flows.

## Test one node

**Execute Node** in a node's window tests that node. You can also right-click the node and choose **Execute**.

1.  Open the node (see [Configuring a node](/workflows/configuring-a-node)).
2.  Look at the **Input** column. If it says **No data yet.**, click **<< Execute Previous Nodes** to run the nodes before this one so their data appears.
3.  Click **Execute Node**. The node runs on the data from the earlier nodes' last run. If there is no earlier run, Llumen runs the earlier nodes first.
4.  Read the **Output** column: the item count, the **Succeeded** or **Failed** chip, and the **Schema**, **Table**, and **JSON** views. A node that branches has a button for each branch.

A node that does something outside Llumen, such as **Send Email**, **Send Chat Message**, or **Send API Request**, asks **Execute action node?** first, because testing it performs the real action. Choose **Execute action** to go on, or **Cancel**.

If an earlier node's data is out of date, Llumen tells you to use **Execute Previous Nodes** to run the earlier nodes again.

Each test appears as a run in the editor's **Executions** tab (see [Executions](/workflows/executions)).

## Use sample data of your own

**With fixture input** tests a node on data you type, instead of data from a real run. It is useful before the Flow has data to work with. It is on every node except triggers.

1.  Click **With fixture input** in the node's window.
2.  In **Execute with fixture input**, type a JSON object. It is used as the output of the trigger, and the nodes between the trigger and this one recompute from it.
3.  Click **Execute with fixture**, or press **Cmd** or **Ctrl** with **Enter**. **Cancel** closes the box.

![The Execute with fixture input box with the JSON text, Execute with fixture, and Cancel marked](/help/img/guide-flows-test-1-fixture.png)

The fixture box: 1 the JSON text, 2 Execute with fixture, 3 Cancel. The numbers match the steps above.

## Try a trigger

A trigger's own test button runs the whole Flow from that trigger, without publishing: **Run Schedule Now** on a **Schedule Trigger**, **Send Test Webhook** on a **Webhook**, and **Test Chat** on **Chat Input**. See [Triggers](/workflows/triggers) and [Flow chat](/workflows/workflow-chat).

## Find out why a run failed

When a run fails, the editor tells you straight away and the run is kept in **Executions**.

1.  A box titled **Run failed** says that the workflow step failed. **Show technical details** opens the raw error. Click **OK** to close it.
2.  Open the **Executions** tab. The run's status is **Failed**, with two buttons, **Retry** and **Debug to Builder**.
3.  Click **Debug to Builder**. The editor returns to the **Builder** tab with the run painted on the canvas. The node that failed shows **Failed**.
4.  To read the error, click the run's row in the **Executions** tab. Its detail lists each step with its status, and an event log that includes the failing step's error text, such as the **Failure Message** a **Stop and Error** node was given.
5.  Fix the node, then test it again with **Execute Node**, or run the whole Flow.

![The Run failed box with Show technical details and OK marked](/help/img/guide-flows-test-2-run-failed.png)

The failure notice: 1 Show technical details, 2 OK. The numbers match step 1 above.

![The Executions tab with a Failed run and its Retry and Debug to Builder buttons marked](/help/img/guide-flows-test-3-failed-row.png)

A failed run: 1 the Failed status, 2 Retry, 3 Debug to Builder. The numbers match step 2 above.

![The canvas after Debug to Builder, with the Builder tab and the failed Stop and Error node marked](/help/img/guide-flows-test-4-debug-canvas.png)

After Debug to Builder: 1 the Builder tab, 2 the node that failed. The numbers match step 3 above.

**Retry** starts the Flow again from the same trigger and the same version. A run that was cancelled or timed out has the same two buttons.

## Problems that stop a run before it starts

Some problems are found before a run begins. A red chip at the top right of the editor names the problem, for example **Source node has no source selected** or **No nodes in this workflow**. Select the chip to open **Compilation error detail**, which says what is wrong and which node it concerns. While a problem is open, the run button reads **Fix the errors first** and **Publish** is unavailable. Testing a single node still works when that node and the ones before it are valid.

## Key Behaviors

-   **Execute Node** and **With fixture input** test one node; **Execute Workflow** and the trigger test buttons run the whole Flow.
-   Every test is recorded as a run.
-   A failed run can be retried or opened in the editor.

## Notes / Limitations

-   A test of an action node performs the real action.
-   Fixture input must be a JSON object.

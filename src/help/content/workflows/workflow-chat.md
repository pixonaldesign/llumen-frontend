---
title: "Flow chat"
section: "Flows"
source: https://staging.llumen.io/help/workflows/workflow-chat
description: "A Flow that starts with a Chat Input trigger has its own chat window. You send a message to start a run, and the Flow can answer, ask a question, or ask for approval in the same window. The window belongs to that one Flow. This page is for people who build or use chat-started Flows."
---

# Flow chat

A Flow that starts with a **Chat Input** trigger has its own chat window. You send a message to start a run, and the Flow can answer, ask a question, or ask for approval in the same window. The window belongs to that one Flow. This page is for people who build or use chat-started Flows.

## Open the chat window

1.  Add a **Chat Input** trigger to the Flow (see [Triggers](/workflows/triggers)).
2.  Click **Show Chat**, at the lower left of the editor. The button reads **Hide Chat** while the window is open.
3.  The window is titled **Workflow Chat**. A label beside the title shows the state of the current run: **Idle**, **Queued**, **Running**, **Awaiting reply**, **Completed**, **Failed**, **Cancelling**, or **Cancelled**.

![The Workflow Chat window with the Hide Chat button, the title, the message box, and the close button marked](/help/img/guide-flows-chat-1-window.png)

The chat window: 1 Hide Chat, 2 the Workflow Chat title, 3 the message box, 4 the close button. The numbers match the steps above.

The window shows **Start the conversation to trigger this workflow.** until you send a message. The button beside the title expands the window (**Expand chat window**) and restores it (**Restore chat window**). **Close chat** closes it.

A Flow that has not been published shows **Chat-triggered Flows must be published** under the message box. Publish the Flow first (see [Publishing and versions](/workflows/publishing-and-versions)).

## Send a message

Type in the box that says **Type your message and press Enter**, then press **Enter** or click **Send message**. The message starts a run of the published Flow, and the text is handed to the nodes after the **Chat Input** trigger. While the run works, the box reads **Waiting for the workflow to finish the current step…**.

The Flow can write back with a **Send Chat Message** node (see [Nodes](/workflows/nodes)). Its messages appear in the window as they are sent.

## Answer a question or an approval

A **Send Chat Message** node can be set to **Send and wait for response**. The run then pauses, shows **Awaiting reply**, and waits for you.

-   With a **Response type** of **Free text**, type your answer in the message box. The answer becomes the node's output and the run continues.
-   With **Approval (Approve / Decline)**, the message box is replaced by two buttons. They carry the labels the author gave them in the node, **Approve** and **Decline** unless changed. Your choice is recorded in the window as **Approved** or **Declined**. A declined approval stops the run, and the run shows as **Cancelled**.

## Key Behaviors

-   Each message you send either starts a run or answers the run that is waiting for you.
-   A Flow's chat runs use its published version.
-   The conversation is yours; the window is scoped to you and the Flow.

## Notes / Limitations

-   The chat window only exists for a Flow with a **Chat Input** trigger.
-   Chat needs the Flow to be published. **Test Chat** on the **Chat Input** trigger opens this same window.

---
title: "Triggers"
section: "Flows"
source: https://staging.llumen.io/help/workflows/triggers
description: "A trigger is the node that starts a Flow. Every Flow has at least one. Llumen offers four: Manual Trigger, Schedule Trigger, Chat Input, and Webhook. This page explains each one, how to set it up, and how to try it before the Flow is live. It is for people who build Flows."
---

# Triggers

A **trigger** is the node that starts a Flow. Every Flow has at least one. Llumen offers four: **Manual Trigger**, **Schedule Trigger**, **Chat Input**, and **Webhook**. This page explains each one, how to set it up, and how to try it before the Flow is live. It is for people who build Flows.

## The trigger list

On an empty canvas, **Add Trigger Node** opens the list. Once a Flow has nodes, use **Add Node** in the footer and choose the **Triggers** category. A trigger that can only be added once and is already on the canvas is greyed out and marked **This trigger node can only be added once**.

1.  **Manual Trigger**: start the Flow by hand.
2.  **Schedule Trigger**: run on a repeating schedule.
3.  **Chat Input**: start from a chat conversation.
4.  **Webhook**: start from an HTTP webhook (a call from another system).

![The Triggers list with Manual Trigger greyed out and the four triggers marked](/help/img/guide-flows-triggers-1-list.png)

The Triggers list: 1 Manual Trigger, 2 Schedule Trigger, 3 Chat Input, 4 Webhook. The numbers match the list above.

## Manual Trigger

**Manual Trigger** starts the Flow when you ask it to: with **Execute Workflow** in the editor, or with **Execute** on a published Flow's card. It has no settings. A Flow can have one.

## Schedule Trigger

**Schedule Trigger** runs the Flow on a repeating schedule. Double-click it to set the schedule.

1.  **Every** is the number of units between runs.
2.  **Unit** is **Minutes**, **Hours**, **Days**, **Weeks**, or **Months**.
3.  **Day of the week** appears when the unit is **Weeks**. **Day of the month** appears when the unit is **Months** and takes 1 to 28.
4.  **Runs At** is the time of day, in the timezone you pick. With **Hours** it becomes **Minute of the hour** (0 to 59), and with **Minutes** it is not shown.
5.  **Timezone** is chosen from a list of IANA timezone names, such as **UTC** or **Europe/London**. It starts as **UTC**.
6.  **Run Schedule Now** fires the Flow once, as if the schedule had just come due. Llumen asks **Run schedule now?** first, because the run carries out any action nodes (such as **Send Email**) for real. Choose **Run now** to go ahead.

The window's title shows the schedule in words, for example **Every 1 week(s) on Monday at 08:00 UTC**.

![The Schedule Trigger window with Every, Unit, Day of the week, Runs At, Timezone, and Run Schedule Now marked](/help/img/guide-flows-triggers-2-schedule.png)

The schedule settings: 1 Every, 2 Unit, 3 Day of the week, 4 Runs At, 5 Timezone, 6 Run Schedule Now. The numbers match the list above.

A schedule starts firing when you publish the Flow, and stops when you unpublish it (see [Publishing and versions](/workflows/publishing-and-versions)).

## Webhook

**Webhook** starts the Flow when another system calls a web address that Llumen creates for the Flow. Double-click it to set it up.

1.  **HTTP Method** is **GET**, **POST**, **PUT**, **PATCH**, or **DELETE**. It starts as **POST**.
2.  **Authentication** is **None**, **Basic Authentication**, **API Key**, **Bearer Token**, or **OAuth 2.0 (JWT bearer)**. **OAuth 2.0 (JWT bearer)** adds **Issuer URL** and **Audience** (both required), an optional **JWKS URI**, and **Required claims**, one **key=value** pair per line.
3.  **Endpoint URL** explains where the address comes from. It says the webhook URL is allocated when the Flow is published, and that every authentication mode other than **None** needs its secret set before requests are accepted.
4.  **Send Test Webhook** simulates a call with a body you type, without publishing.

![The Webhook window with HTTP Method, Authentication, Endpoint URL, and Send Test Webhook marked](/help/img/guide-flows-triggers-3-webhook.png)

The webhook settings: 1 HTTP Method, 2 Authentication, 3 Endpoint URL, 4 Send Test Webhook. The numbers match the list above.

### Try a webhook before it is live

1.  Click **Send Test Webhook**. The **Send test webhook** box asks you to paste the JSON body to simulate.
2.  Type a JSON object, for example `{ "region": "North Harbour" }`. The body must be a JSON object; anything else is refused with **Invalid webhook body**.
3.  Click **Send webhook**. The Flow runs, and the body is handed to the nodes after the trigger on its default output. **Cancel** closes the box.

![The Send test webhook box with the JSON body, Send webhook, and Cancel marked](/help/img/guide-flows-triggers-4-test-webhook.png)

The test box: 1 the JSON body, 2 Send webhook, 3 Cancel. The numbers match the steps above.

## Chat Input

**Chat Input** starts the Flow when someone sends it a chat message. It has no settings. Its window offers **Test Chat**, which opens the chat window, and a Flow with a **Chat Input** trigger gets a **Show Chat** button in the editor. See [Flow chat](/workflows/workflow-chat). A Flow can have one **Chat Input** trigger.

## Several triggers in one Flow

A Flow can have more than one trigger, for example a **Schedule Trigger** for a nightly run and a **Manual Trigger** for a run on demand. When more than one trigger can be run by hand, a **trigger picker** appears in the footer beside **Execute Workflow**. It chooses which trigger **Execute Workflow** starts. **Chat Input** is not in the picker, because it runs from the chat window.

![The footer of a Flow with four triggers, with the trigger picker, Execute Workflow, and Show Chat marked](/help/img/guide-flows-triggers-5-footer.png)

A Flow with several triggers: 1 the trigger picker, 2 Execute Workflow, 3 Show Chat. The numbers match the paragraph above.

## Key Behaviors

-   A trigger has an output and no input. Connect its output to the first node that should run.
-   **Schedule Trigger** and **Webhook** go live when the Flow is published. **Run Schedule Now** and **Send Test Webhook** let you try them without publishing.
-   **Manual Trigger** and **Chat Input** can each be added to a Flow once.

## Notes / Limitations

-   A webhook's body must be a JSON object.
-   **Run Schedule Now** carries out any action nodes in the Flow for real, as its confirmation says.

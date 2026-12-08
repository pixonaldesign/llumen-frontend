---
title: "Publishing and versions"
section: "Flows"
source: https://staging.llumen.io/help/workflows/publishing-and-versions
description: "Publishing makes a Flow live. Until you publish, a Flow is a draft that only runs when you start it from the editor. This page covers publishing, unpublishing, editing a Flow that is already live, and the version history. It is for people who build Flows (the Contributor role or above)."
---

# Publishing and versions

Publishing makes a Flow live. Until you publish, a Flow is a draft that only runs when you start it from the editor. This page covers publishing, unpublishing, editing a Flow that is already live, and the version history. It is for people who build Flows (the **Contributor** role or above).

## The statuses

The chip beside the Flow's name in the editor, and on its card, shows where the Flow stands.

| Status | Meaning | Header buttons |
| --- | --- | --- |
| **Draft** | The Flow has never been published. | **Publish** |
| **Published** | The open version is the live version. | **Unpublish** |
| **Unpublished changes** | The Flow is live, and you have edited it since. The open version is newer than the live one. | **Unpublish** and **Publish** |
| **Unpublished** | The Flow was live and has been taken down. | **Publish** |

## Publish a Flow

1.  Make sure the run button in the footer reads **Execute Workflow**. **Publish** is unavailable while the Flow has errors, such as **Fix the errors first** (see [Testing and debugging a Flow](/workflows/testing-and-debugging)).
2.  Click **Publish** in the header.
3.  The chip changes to **Published** and the button becomes **Unpublish**. If publishing fails, a box titled **Publish failed** says why.

![A draft Flow with the Draft chip, Version history, and Publish marked](/help/img/guide-flows-publish-1-publish.png)

Before publishing: 1 the Draft chip, 2 Version history, 3 Publish. The numbers match the steps above.

![The header of a published Flow with the Published chip and Unpublish marked](/help/img/guide-flows-publish-2-published.png)

After publishing: 1 the Published chip, 2 Unpublish. The numbers match step 3 above.

Publishing turns the Flow's triggers on:

-   A **Schedule Trigger** starts firing on its schedule.
-   A **Webhook** gets its web address and accepts calls.
-   A **Chat Input** Flow can be used from the chat window (see [Flow chat](/workflows/workflow-chat)).
-   The Flow's card gets an **Execute** button.
-   If the Flow ends in an **AI Findings** node, findings start with the next runs.

You can also publish or unpublish from the card menu on the **Flows** tab (see [The Flows tab](/workflows/flows-tab)).

## Change a Flow that is live

Llumen saves each edit as a new version, and a published Flow keeps running its published version while you edit. As soon as the open version differs from the live one, the chip changes to **Unpublished changes** and the header shows two buttons. Hover the chip for the explanation: you are editing a newer version than the published one, runs from here are test runs and do not write AI Findings, and **Publish** makes this version live.

1.  Edit the Flow.
2.  When you are happy with it, click **Publish**. The open version becomes the live one and the chip returns to **Published**.
3.  Or click **Unpublish** to take the live version down without publishing your edits.

![The header of an edited published Flow with the Unpublished changes chip, Unpublish, and Publish marked](/help/img/guide-flows-publish-3-unpublished-changes.png)

A published Flow after an edit: 1 the Unpublished changes chip, 2 Unpublish, 3 Publish. The numbers match the steps above.

## Unpublish a Flow

Click **Unpublish**. The chip changes to **Unpublished**, the **Execute** button leaves the card, and the schedule and webhook stop. Chat and AI findings stop too. The Flow, its versions, and its runs stay. Click **Publish** to make it live again.

## The version history

Every save is a **version**, and the version history keeps them all.

1.  Click **Version history** (the clock button) in the header. The menu lists the versions, newest first, as **v8**, **v7**, and so on, each with the date and time it was saved.
2.  The open version is marked **current**. A version that did not compile is marked **error**.
3.  Click an earlier version to restore it. Llumen adds a new version to the top of the list, named **Restored from** and the version you chose, and opens it in the editor. The older versions stay in the list.
4.  If the list is long, **Load more** shows older versions.

![The version history menu with the current version, an earlier version, and the Version history button marked](/help/img/guide-flows-publish-4-version-history.png)

The version history: 1 the current version, 2 an earlier version, 3 the Version history button. The numbers match the list above.

Restoring does not publish. If the Flow is live, the chip shows **Unpublished changes** until you click **Publish**.

## Delete a Flow

Open the card menu on the **Flows** tab and choose **Delete**. Llumen asks you to confirm and says the deletion cannot be undone. If something else uses the Flow, the box lists it first.

## Key Behaviors

-   Edits save as they are made; each save is a version.
-   **Publish** makes the open version live. **Unpublish** takes the live version down.
-   A published Flow keeps running its live version until you publish again.
-   Restoring a version adds a new version; nothing is overwritten.

## Notes / Limitations

-   **Publish** is unavailable while the Flow has errors.
-   A Flow that is **Unpublished** has no schedule, webhook, or chat running, but you can still run it from the editor.
-   Publishing and unpublishing need the **Contributor** role or above (see [What each role can do](/studio/workspaces#what-each-role-can-do)).

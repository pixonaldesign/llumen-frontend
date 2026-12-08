---
title: "Ask Llumen"
section: "Findings & Ask Llumen"
source: https://staging.llumen.io/help/findings/ask-llumen
description: "Ask Llumen is the assistant you can talk to from almost any screen. You type a question or a request in plain language, and it answers with text and, when it helps, with tables, charts, KPIs, and maps. This page is for everyone who uses Llumen. It shows how to open the assistant, ask a question, give it context, come back to an earlier conversation, and keep a chart or map from an answer. The bar itself is introduced in Navigating the Platform."
---

# Ask Llumen

**Ask Llumen** is the assistant you can talk to from almost any screen. You type a question or a request in plain language, and it answers with text and, when it helps, with tables, charts, KPIs, and maps. This page is for everyone who uses Llumen. It shows how to open the assistant, ask a question, give it context, come back to an earlier conversation, and keep a chart or map from an answer. The bar itself is introduced in [Navigating the Platform](/getting-started/navigating-the-platform#ask-llumen).

![The Ask Llumen bar open, with the text box, Add context, Past sessions, and Send numbered](/help/img/guide-nav-5-assistant-bar.png)

The Ask Llumen bar: 1 the text box, 2 **Add context**, 3 **Past sessions**, 4 **Send**.

## Open the assistant and ask a question

1.  Find the **Ask Llumen** bar at the bottom of the screen and click it. On a few screens, such as an open app, slides, a dashboard, or the Flow builder, the bar is replaced by a small round Llumen button. Click it to open the bar.
2.  Type your question in the text box (1), for example "Which hospitals serve these districts?". Press **Shift + Enter** to start a new line.
3.  Click **Send** (4), or press **Enter**.
4.  The answer appears in a card above the bar while it is being written. Click **Continue in conversation** to open the full conversation panel and keep talking. Use **Dismiss** to close the card.
5.  In the conversation panel, type in the box at the bottom. Its placeholder changes to **Reply…** once the conversation has started.

On a screen where you opened the bar from the small round Llumen button, you can make it small again with **Minimize to orb** (the **×** at the end of the text box), or by pressing **Esc** while you are typing. To close the conversation panel, click **Close assistant**. Use **Enter full screen** and **Exit full screen** in its header to give the conversation more room.

## Stop an answer

While an answer is being written, the **Send** button changes into **Stop generating**. Click it to stop. In the bar, it becomes **Stop generating** only while the box is empty; if you type something, the button turns back into **Send** so you can send a follow-up.

## Add context

Context is something you attach so that the assistant reads it before it answers.

1.  Click **Add context** (2) under the text box. You can also type **@** in the text box.
2.  Choose a kind of item: **Sources**, **Slides**, **Assets**, **Workspaces**, **Dashboards**, or **Apps**.
3.  Search the list if you need to, and click an item. It appears in the text box as a name beginning with **@**.
4.  Write your question around it and send as usual.

Attaching a workspace, a dashboard, or an app gives the assistant an overview of what it holds, and it reads the details when your question needs them.

Inside a conversation, the **Context** button in the panel header shows everything attached so far. Use its add button to attach more, or the bin next to an item (**Remove … from context**) to take it away. The context you attach stays with the conversation and is used for every later question in it.

When you start a conversation from an **Ask agent** button on an item, that item is attached for you and the bar says **Ask about** followed by its name.

## Past sessions

Click **Past sessions** (3) in the bar, or **Conversations** in the panel header, to see your earlier conversations.

1.  Choose a tab. **Conversations** lists your chats. **Findings** lists the chats you started with **Tell Me More** on a finding, one row for each Flow.
2.  Type in **Search conversations** to filter the list. Conversations that are not in a folder are under **Recent**.
3.  Click a conversation to open it. To start a new one, click **New chat** (the plus), or **New conversation** in the panel header.

In the **Conversations** tab you can also:

-   **Rename** a conversation, **Move to folder…**, **Select**, or **Delete** it. Open the menu with the options button on its row. **Delete** removes the conversation straight away.
-   Click **New folder** to make a folder, then drag conversations into it, or choose **Move to folder…**. A folder has **Rename folder**, **Delete folder**, and **New chat in folder**. Deleting a folder asks you to confirm and removes the chats in it too.
-   Click **Select conversations** to tick several conversations or folders, then move or delete them together.

In the **Findings** tab, **Clear conversation** on a row, or **Clear all** at the top, clears those chats.

Inside an open conversation, the header also lets you rename the chat (**Edit chat title**), and the **Conversation options** menu lets you **Search** within it, **Rename** it, or **Delete** it.

## What an answer can contain

An answer is written in plain language. Depending on your question, it can include:

-   Text, with a short list of what to do next.
-   Tables.
-   Charts and KPI cards.
-   Maps, with one or several layers.
-   A question back to you, when the assistant needs a choice from you.

To work with a chart, table, or map from an answer:

1.  Click it. A detail view opens beside the conversation.
2.  Use the tabs to look closer. **Asset** shows the visual. **Data** shows the rows behind it, with **Query Results** and **Data Profile**. **Source** shows where the data came from, and **Workflow** appears when a Flow produced the visual.
3.  Click **View Analysis** (on charts) or **View Insight** (on maps) to read the assistant's explanation. Click **Show in Conversation** to jump back to the answer that produced it.
4.  Click **Collapse preview** to close the detail view.

### Keep a chart or map

1.  In the detail view, click **Save to Assets**.
2.  Choose where to save it in the window that opens, a workspace or your private workspace. Only places where you are allowed to create assets are offered.
3.  Check the details and finish. Once it is saved, the button disappears and the visual is an asset you can reuse.

A map that draws several layers asks you to pick one in **Save a layer to Assets**, because a saved asset holds one layer. Some maps the assistant draws for a single answer, such as a situation map, can only be seen in the conversation, and the detail view says **Drawn for this answer; it can't be saved to Assets**. For the maps of who a facility serves, it says **Ask to save the map layer instead**: ask the assistant to save the layer, and it does.

A saved asset can go on your board. Open **My Board**, click **Add**, choose **Assets & Filters**, and pick it. See [Findings and My Board](/findings/findings-and-my-board#add-something-to-my-board).

## Questions about who a facility serves

The assistant can answer questions about who a facility serves, how far people live from it, and where new facilities should open, and it draws the answer on a map. Examples: "Which hospitals serve these districts?", "Who lives more than 20 minutes from an emergency department?", and "Where should we open new clinics?". You can also ask what changes if a facility closes. It gives travel times and road conditions only when your data or a connected source supplies them. A follow-up such as "What about 5 minutes?" keeps the numbers you gave earlier in the conversation.

## Technical details

Open your profile and use the **Technical details** switch under **Agent Settings** to choose whether technical details are allowed in the assistant's answers. See [Managing Your Profile](/getting-started/managing-your-profile).

## What an administrator needs to set up

The assistant needs the AI services and a model for each AI agent. Until an administrator has connected models and assigned them, the assistant cannot answer. See [AI Models](/platform-settings/ai-models-and-agents). Which items you can attach or save depends on your role and the workspaces you belong to.

## Key Behaviors

-   The bar and the conversation panel are two views of the same conversation. **Continue in conversation** moves from one to the other.
-   **Enter** sends your message and **Shift + Enter** starts a new line.
-   Context you attach stays with the conversation and is used for every later question in it.
-   Every conversation is saved under **Past sessions** and stays there until you delete it.
-   A chart or map from an answer becomes an asset only when you click **Save to Assets**.

## Notes / Limitations

-   You can attach sources, slides, assets, workspaces, dashboards, and apps as context. Filters and uploaded files cannot be attached.
-   The assistant sees only what you can see. It cannot read items in workspaces you do not belong to.
-   **Delete** on a single conversation does not ask for confirmation, and deleted conversations cannot be brought back.
-   Answers about travel times and road conditions rely on data that your organization has connected.

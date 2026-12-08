---
title: "Ask Llumen"
summary: "Ask the assistant questions in plain language, give it context, return to past conversations, and save a chart or map from an answer."
type: task
for: "Everyone"
where: "Ask Llumen bar at the bottom of the screen"
related:
  - getting-started/navigating-the-platform
  - findings/findings-and-my-board
  - getting-started/managing-your-profile
source: https://staging.llumen.io/help/findings/ask-llumen
---

**Ask Llumen** is the assistant you can talk to from almost any screen. It answers in text and, when it helps, with tables, charts, KPIs and maps.

```shot
{
  "img": "main/guide-nav-5-assistant-bar.png",
  "alt": "The Ask Llumen bar open, with the text box, Add context, Past sessions and Send",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [28.68, 84.78, 42.92, 4.89], "t": "The text box, for your question."},
    {"b": [30.9, 89.67, 7.6, 4.0], "t": "**Add context** attaches items the assistant reads first."},
    {"b": [66.6, 89.67, 2.5, 4.0], "t": "**Past sessions** returns to an earlier conversation."},
    {"b": [69.1, 89.67, 2.5, 4.0], "t": "**Send** sends your question."}
  ]
}
```

## Ask a question

1. Select the **Ask Llumen** bar at the bottom of the screen. On a few screens, such as an open app, slides, a dashboard or the Flow builder, the bar is replaced by a small round Llumen button; select it to open the bar.
2. Type your question in the text box (1), for example "Which hospitals serve these districts?". **Shift + Enter** starts a new line.
3. Select **Send** (4), or press **Enter**.
4. The answer appears in a card above the bar while it is written. Select **Continue in conversation** to open the full conversation panel and keep talking, or **Dismiss** to close the card.
5. In the conversation panel, type in the box at the bottom. Its placeholder changes to **Reply…** once the conversation has started.

To stop an answer while it is being written, select **Stop generating**, which replaces **Send**. In the bar it shows only while the box is empty; if you type, the button turns back into **Send** so you can send a follow-up.

Where you opened the bar from the round button, **Minimize to orb** (the **×** at the end of the text box) or **Esc** while typing makes it small again. **Close assistant** closes the conversation panel, and **Enter full screen** and **Exit full screen** in its header give the conversation more room.

## Add context

Context is something you attach so the assistant reads it before it answers.

1. Select **Add context** (2) under the text box, or type **@** in the text box.
2. Choose a kind of item: **Sources**, **Slides**, **Assets**, **Workspaces**, **Dashboards** or **Apps**.
3. Search the list if you need to, and select an item. It appears in the text box as a name beginning with **@**.
4. Write your question around it and send as usual.

Attaching a workspace, a dashboard or an app gives the assistant an overview of what it holds, and it reads the details when your question needs them.

In a conversation, the **Context** button in the panel header shows everything attached so far. Use its add button to attach more, or the bin next to an item (**Remove … from context**) to take it away.

When you start a conversation from an **Ask agent** button on an item, that item is attached for you and the bar says **Ask about** followed by its name.

## Return to a past conversation

1. Select **Past sessions** (3) in the bar, or **Conversations** in the panel header.
2. Choose a tab. **Conversations** lists your chats. **Findings** lists the chats you started with **Tell Me More** on a finding, one row per Flow.
3. Type in **Search conversations** to filter the list. Conversations not in a folder are under **Recent**.
4. Select a conversation to open it. To start a new one, select **New chat** (the plus), or **New conversation** in the panel header.

## Organize conversations

In the **Conversations** tab:

- **Rename**, **Move to folder…**, **Select** or **Delete** a conversation from the options button on its row.
- Select **New folder** to make a folder, then drag conversations into it, or choose **Move to folder…**. A folder has **Rename folder**, **Delete folder** and **New chat in folder**. Deleting a folder asks you to confirm and removes the chats in it too.
- Select **Select conversations** to tick several conversations or folders, then move or delete them together.

In the **Findings** tab, **Clear conversation** on a row, or **Clear all** at the top, clears those chats.

In an open conversation, **Edit chat title** in the header renames the chat, and the **Conversation options** menu lets you **Search** within it, **Rename** it or **Delete** it.

> [!WARNING]
> **Delete is immediate**
> **Delete** on a single conversation does not ask for confirmation, and deleted conversations cannot be brought back.

## Explore a chart, table or map

An answer is in plain language and can include text with a short list of what to do next, tables, charts and KPI cards, maps with one or several layers, and a question back to you when the assistant needs a choice.

1. Select a chart, table or map. A detail view opens beside the conversation.
2. Use the tabs. **Asset** shows the visual. **Data** shows the rows behind it, with **Query Results** and **Data Profile**. **Source** shows where the data came from. **Workflow** appears when a Flow produced the visual.
3. Select **View Analysis** (charts) or **View Insight** (maps) to read the assistant's explanation. **Show in Conversation** jumps back to the answer that produced it.
4. Select **Collapse preview** to close the detail view.

## Save a chart or map to Assets

1. In the detail view, select **Save to Assets**.
2. Choose where to save it: a workspace or your private workspace. Only places where you can create assets are offered.
3. Check the details and finish. The button disappears and the visual is now an asset you can reuse.

A saved asset can go on your Command Board: open the board, select **Add**, choose **Assets & Filters**, and pick it. See [Add to the Command Board](/help/findings/findings-and-my-board#add-to-the-command-board).

> [!NOTE]
> **Some maps save one layer, or none**
> A map with several layers asks you to pick one in **Save a layer to Assets**, because an asset holds one layer. Some maps drawn for a single answer, such as a situation map, say **Drawn for this answer; it can't be saved to Assets**. Maps of who a facility serves say **Ask to save the map layer instead**: ask the assistant to save the layer, and it does.

## Ask who a facility serves

The assistant can answer who a facility serves, how far people live from it, and where new facilities should open, and draws the answer on a map. For example: "Which hospitals serve these districts?", "Who lives more than 20 minutes from an emergency department?" and "Where should we open new clinics?". You can also ask what changes if a facility closes. A follow-up such as "What about 5 minutes?" keeps the numbers you gave earlier in the conversation.

Travel times and road conditions come only from data your organization has connected.

## Key behaviors

- **Bar and panel are one conversation.** **Continue in conversation** moves from one view to the other.
- **Context stays with the conversation.** It is used for every later question in it.
- **What you can attach.** Sources, slides, assets, workspaces, dashboards and apps. Filters and uploaded files cannot be attached.
- **Conversations are kept.** Every conversation is saved under **Past sessions** until you delete it.
- **Assets only on request.** A chart or map from an answer becomes an asset only when you select **Save to Assets**.
- **The assistant sees what you see.** It cannot read items in workspaces you do not belong to.
- **Technical details are your choice.** The **Technical details** switch under **Agent Settings** on your profile controls whether answers include them. See [Managing your profile](/help/getting-started/managing-your-profile#tell-the-ai-about-yourself).
- **Administrators set up models.** The assistant needs the AI services and a model for each AI agent; until an administrator connects and assigns models, it cannot answer. See [AI Models](/help/platform-settings/ai-models-and-agents).

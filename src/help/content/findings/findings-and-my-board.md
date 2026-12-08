---
title: "Findings and Command Board"
summary: "Read the AI findings on your start page, act on them, and keep your own board of assets, filters and app links."
type: task
for: "Everyone; the last section is for administrators"
where: "Findings (start page); Command Board at the right edge"
related:
  - findings/ask-llumen
  - getting-started/navigating-the-platform
  - studio/workspaces
source: https://staging.llumen.io/help/findings/findings-and-my-board
---

**Findings** is the start page. It shows one AI finding at a time over a full-screen map: a short, plain-language headline about your data, with its key figure picked out. A finding is written by AI after a Flow finishes a run. The **Command Board** waits at the right edge of the same screen.

```shot
{
  "img": "main/showcase-findings-3d-geo.png",
  "alt": "The Findings start screen with a 3D column layer behind a finding headline",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [20.1, 6.9, 72.9, 52.2], "t": "The finding's map layer (3D columns)."},
    {"b": [22.2, 69.6, 51.2, 8.0], "t": "The headline, with its key figure picked out."},
    {"b": [22.3, 78.4, 10.0, 4.4], "t": "**Tell Me More** opens the Ask Llumen chat on this finding."},
    {"b": [62.7, 78.6, 2.5, 4.0], "t": "**Previous finding**."},
    {"b": [75.1, 78.6, 2.5, 4.0], "t": "**Next finding**."},
    {"b": [93.2, 18.3, 6.8, 68.3], "t": "The edge of the **Command Board**. Select it to open the board."}
  ]
}
```

## Read your findings

1. Sign in. Llumen opens **Findings**. You can also select the Llumen logo, or **Findings** in the header, at any time.
2. Read the headline. A small label above it names the workspace the finding belongs to. The key figure in the sentence, such as a percentage, is highlighted.
3. Look at the map behind it. If the finding has a map layer of its own, the camera moves to that layer and the map turns slowly. If the finding belongs to an app or to slides that have a map, the map is the one from that page. A finding with no map shows a blurred base map.
4. If the finding comes with a chart or a KPI, it appears above the headline.

```shot
{
  "img": "main/showcase-finding-chart.png",
  "alt": "A finding with a chart above its headline and the three buttons under it",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [22.5, 35.7, 55.0, 28.8], "t": "The finding's chart."},
    {"b": [22.3, 69.6, 54.6, 8.0], "t": "The headline."},
    {"b": [22.3, 78.4, 10.0, 4.4], "t": "**Tell Me More** opens the Ask Llumen chat on this finding."},
    {"b": [32.8, 78.4, 2.7, 4.4], "t": "**Show more like this** (thumbs up) records that you like it."},
    {"b": [36.0, 78.4, 2.7, 4.4], "t": "**Not interested** (thumbs down) removes it."}
  ]
}
```

## Move between findings

Findings shows up to ten recent findings you have not dismissed. When there is more than one, arrows and dots appear under the headline.

1. Select **Next finding** (right arrow) or **Previous finding** (left arrow). After the last finding, the next arrow goes back to the first.
2. Or select a dot to jump to that finding.

The active dot fills slowly, and when it is full Llumen moves to the next finding by itself. It pauses while your pointer or keyboard focus is on the finding, and while the finding's map is loading. If your device is set to reduce motion, Llumen does not move on by itself.

## Act on a finding

| Button | What it does |
| --- | --- |
| **Tell Me More** | Opens the Ask Llumen chat on this finding. The chat starts with the finding's full write-up and its charts and maps, and you can ask follow-up questions. See [Ask Llumen](/help/findings/ask-llumen). |
| **View** | Appears when the finding links to one output, such as an app, slides or a dashboard, and opens it. When the output has a map, the finding's map flies to the place the output opens at. |
| **View outputs** | Appears instead of **View** when the finding links to several outputs. Choose one from the list. |
| **Show more like this** (thumbs up) | Records that you like this finding. Select it again to take your vote back. |
| **Not interested** (thumbs down) | Removes the finding and shows the next one. **AI Finding Dismissed** offers **Undo** for a few seconds. |

> [!NOTE]
> **Dismissed findings stay gone**
> A finding you dismiss does not come back unless you select **Undo**.

## Command Board

The Command Board is your own sheet of assets, filters and links to apps.

1. Select the edge of the Command Board on the right of the screen. If the board has cards, you see a strip of them; select it. If it is empty, select the small **Command Board** tab with a plus sign.
2. The board slides in over Findings. The page behind it is dimmed and cannot be used while the board is open.
3. To close it, select **Close Command Board** (the **×** at the top), press **Esc**, or select the dimmed area outside the board.

```shot
{
  "img": "main/showcase-myboard-geo.png",
  "alt": "Command Board open, showing two number cards and a card that links to an app",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [87.7, 12.6, 7.0, 4.0], "t": "**Add** puts assets, filters and app links on the board."},
    {"b": [95.6, 12.6, 2.4, 4.0], "t": "**Close Command Board**."},
    {"b": [61.1, 18.4, 36.9, 28.7], "t": "A card with a headline number and a trend line."},
    {"b": [61.1, 48.7, 18.1, 28.8], "t": "Another card with a headline number and a trend line."},
    {"b": [81.2, 71.8, 6.0, 4.0], "t": "**View** on an app link card opens the app."}
  ]
}
```

### What the board holds

- **Asset cards**: charts, KPIs and map layers. A chart or KPI shows its title and live numbers. A map layer shows a still picture of the map; select **Expand map** to explore it larger, and **Collapse preview** to put it back.
- **App Link cards**: an app, with its picture, its kind and a **View** link that opens it. Existing slides and dashboards can be linked the same way.
- **Filters**: chips at the top. A filter applies to every asset card on the board that can use it. The value you choose is saved with your board.
- **Insights**: beside the cards, Llumen writes a short headline and a list of **More insights** about the asset cards. Select **Refresh insights** for new ones. Refreshes are limited per day; point at the button to see how many are left.

## Add to the Command Board

1. Open the Command Board and select **Add**. On an empty board, which says **Your board is empty**, the same **Add** menu is in the middle of the panel.
2. For charts, KPIs, map layers or filters, choose **Assets & Filters**. In **Add Asset**, pick a tab (**KPIs**, **Charts**, **Map Layers** or **Filters**), select the items, then select **Add Selected**.
3. For a link to an app, choose **App Links**. In **Add an app**, use the **All**, **Slides**, **Dashboards** and **Apps** tabs or the search box, then select the item. It is added at once, and an item already on the board shows **Added**. The window stays open so you can add more.
4. Close the window. The new cards appear at the end of the board.

## Arrange and remove cards

1. To remove a card, select the **×** in its top corner.
2. To resize a card, drag the handle in its corner. A card can be small, medium or large.
3. To move a card, drag it over another card to take its place. With the keyboard, press **Alt** and an arrow key to move the focused card one place.
4. To take a filter off the board, select the remove button on its chip.

An asset or app that was deleted, or that you can no longer see, shows **This item was deleted, or you can no longer see it.** Select **Remove** on that card to clear it.

## Set up findings (administrators)

- **AI services and models.** The AI services must be running and each AI agent needs a model, or Findings shows **Findings could not be loaded.** See [AI Models](/help/platform-settings/ai-models-and-agents).
- **A published Flow with an AI Findings node.** A finding exists only when a published Flow ends with an **AI Findings** node and then runs. The node is offered when your license includes AI findings. See [Output Agents](/help/workflows/nodes#output-agents).
- **Empty state.** Until a Flow has produced a finding, Findings says **Nothing needs your attention right now.** and explains that new findings appear when a Flow with an AI Findings step finishes a run.
- **Board insights need the same license.** Without AI findings in the license, the insights column is left out and the rest of the board works as usual.

## Key behaviors

- **Findings follow workspaces.** You see the findings of every workspace you are a member of, whatever your role there, and of your private workspace. Platform administrators and data administrators see the findings of every workspace. See [Workspaces](/help/studio/workspaces).
- **Tell Me More follows the Flow.** The button shows only to people who can open the Flow that produced the finding. A viewer of the workspace sees the finding but not **Tell Me More**.
- **The board is private.** Each person has their own Command Board. Nobody else sees it, and you cannot share it.
- **You can add only what you can open.** If someone later removes your access, the card is replaced by the unavailable card.
- **Saved as you go.** Cards and filters are saved to your account as you change them, with no Save button, and the board follows you across browsers and devices.
- **Opens closed.** The board starts closed each time you come to Findings, showing only its first cards.
- **Insights read asset cards only.** Filters, apps, slides and dashboards on the board do not change them.

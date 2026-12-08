---
title: "Studio"
summary: "Studio is where you build and organize what you publish in Llumen: assets, filters, sources, apps and Flows."
type: concept
for: "Authors"
where: "`/studio`"
related:
  - studio/workspaces
  - studio/apps
  - studio/assets
  - studio/filters
source: https://staging.llumen.io/help/studio/overview
---

Open Studio from the **Studio** button at the top of the screen. The **Findings** button next to it takes you back to your AI findings.

![The Recent assets row of the Overview tab, showing asset cards drawn with sample data](/help/img/main/showcase-overview-recent.png)

## The Studio header

Every Studio screen has the same controls at the top.

```shot
{
  "img": "studio-header-annotated.png",
  "alt": "The Studio header and tab row",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [41.81, 0.67, 16.46, 5.33], "t": "**Findings | Studio** switches between your AI findings and your workspace."},
    {"b": [84.58, 0.67, 7.78, 5.33], "t": "**Create** opens a menu to start a new **Asset**, **App** or **Flow**."},
    {"b": [92.43, 0.67, 3.26, 5.33], "t": "The **bell** shows your notifications."},
    {"b": [95.83, 0.67, 3.19, 5.33], "t": "The **person icon** opens your profile."},
    {"b": [29.31, 8.0, 7.36, 5.11], "t": "The **workspace button** chooses which workspace Studio shows. It is labelled **Private** at first, or with your default workspace if you set one. See [Workspaces](/help/studio/workspaces)."},
    {"b": [37.01, 8.0, 33.68, 5.11], "t": "The **tabs** choose what Studio shows for that workspace."}
  ]
}
```

## The Studio tabs

| Tab | What it holds |
| --- | --- |
| **Overview** | A greeting, five quick actions, and your most recent apps, assets and flows. |
| **Assets** | The charts, KPIs and maps you can place in an app. See [Assets](/help/studio/assets). |
| **Filters** | Saved slices of your data that you can reuse. See [Filters](/help/studio/filters). |
| **Sources** | The databases, APIs and models your assets draw on. |
| **Apps** | Pages of maps and cards. Slides and dashboards are listed here too. See [Build an app](/help/studio/apps). |
| **Flows** | Steps that AI agents run for you. |

## Quick actions

![Studio overview with the quick actions and your recent assets](/help/img/studio-view.png)

The Overview tab starts with five cards. Each opens the matching creation flow:

| Card | What it makes |
| --- | --- |
| **Create App** | Pages of maps and cards. |
| **Create Asset** | A chart, KPI or map from your data. |
| **Create Flow** | Steps that AI agents run for you. |
| **Create Source** | A database, API or model to draw on. |
| **Create Filter** | A saved slice of your data to reuse. |

Below them, **Recent apps**, **Recent assets** and **Recent flows** show what you worked on last. **All apps**, **All assets** and **All flows** open the full lists. **Recent assets** and **Recent flows** appear only when your role lets you see assets and flows in that workspace.

## The Create menu

**Create**, at the top right, starts something from any tab:

![The Create menu with Asset, App, and Flow](/help/img/studio-create-menu-view.png)

- **Asset** starts a new chart, KPI or map.
- **App** starts a new app and opens it in the editor. See [Build an app](/help/studio/apps).
- **Flow** starts a new Flow.

## The workspace picker

Open the workspace button to switch between your **Private** workspace, **Shared with me**, and the shared workspaces you belong to. See [Workspaces](/help/studio/workspaces) for what each one is and what each role can do.

![The workspace picker open, showing Private and Shared with me](/help/img/studio-workspace-menu-view.png)

Only you can view and edit what you save in **Private**. When you create an app from **Private** or **Shared with me**, Llumen asks which workspace to put it in. Inside a shared workspace, the app starts in that workspace.

## Choose the workspace Studio opens on

Studio opens your **Private** workspace unless you choose another.

1. Open the workspace in Studio.
2. Select the **gear**, then **Workspace Info**.
3. Turn on **Default workspace**.

From then on, Studio opens that workspace each time you come to it, including from **Findings | Studio**. Turn the setting off to go back to **Private**.

## Key behaviors

- **Role-based view.** Tabs and actions your role does not allow are hidden. What you see depends on your role and the workspaces you belong to.
- **Default workspace is personal.** It does not change Studio for anyone else, and it follows you to other devices. You can have one default at a time: turning it on for another workspace moves it there.
- **Default falls back to Private.** If the default workspace is deleted, or you are removed from it, Studio opens **Private** again.
- **Admin setup.** Administrators set up sources, assets and models in [Platform settings](/help/platform-settings/overview).

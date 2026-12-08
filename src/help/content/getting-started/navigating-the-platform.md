---
title: "Navigating the platform"
summary: "Where the header, Findings, Studio, the profile menu, Notifications, the Ask Llumen bar and Platform Settings are, and what each does."
type: reference
for: "Everyone"
where: "Header, Ask Llumen bar, profile menu"
related:
  - getting-started/what-is-llumen
  - findings/findings-and-my-board
  - findings/ask-llumen
  - studio/overview
source: https://staging.llumen.io/help/getting-started/navigating-the-platform
---

## The header

The header stays at the top of every screen.

```shot
{
  "img": "main/guide-nav-1-header.png",
  "alt": "The header, with the logo, the Findings and Studio switch, Create, Notifications, and User Profile",
  "w": 1440,
  "h": 62,
  "p": [
    {"b": [1.11, 25.81, 2.64, 45.16], "t": "**The Llumen logo** takes you back to the start page, **Findings**."},
    {"b": [42.0, 19.4, 8.0, 61.3], "t": "**Findings** switches to your AI findings."},
    {"b": [50.0, 19.4, 8.0, 61.3], "t": "**Studio** switches to your workspace, where you build and organize your content. It opens your default workspace: **Private**, unless you chose another (see [Choose the workspace Studio opens on](/help/studio/overview#choose-the-workspace-studio-opens-on))."},
    {"b": [81.31, 12.9, 7.58, 70.97], "t": "**Create** opens a menu to start something new. Which items you see depends on your role (below)."},
    {"b": [92.5, 12.9, 3.06, 70.97], "t": "**Notifications** (the bell) lists your alerts, such as an app someone shared with you. A red number on the bell counts the new ones."},
    {"b": [95.83, 12.9, 3.06, 70.97], "t": "**User Profile** (the person icon) opens your profile menu."}
  ]
}
```

Items in the **Create** menu:

- **Asset** is offered to platform administrators.
- **App** is offered when you can author content in the workspace you have open.
- **Flow** is offered when you can author Flows in that workspace.

If your role allows none of these, the menu is empty.

## Findings

**Findings** is where you land after you sign in. It shows one AI finding at a time over a full-screen backdrop: a map, a chart or a plain gradient. Move between findings with the arrows or the dots. After a few seconds Llumen moves on by itself, pausing while you are reading or using a finding.

On a finding you can ask for more detail with **Tell Me More**, open its outputs menu, and give it a thumbs up or down.

The **Command Board** sits on the right of the Findings screen: your own sheet of assets and apps, with filters that apply to everything on it. Select it to open the full panel.

See [Findings and Command Board](/help/findings/findings-and-my-board).

## Studio

**Studio** is where you build and organize what your team uses. A row of controls sits under the header:

```shot
{
  "img": "main/guide-nav-2-studio-tabs.png",
  "alt": "The Studio row with the workspace picker and the tabs",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [20.77, 8.22, 14.67, 4.67], "t": "The **workspace picker** chooses whose content Studio shows. It starts on **Private**."},
    {"b": [36.07, 8.22, 39.34, 4.67], "t": "The **tabs**: **Overview**, **Assets**, **Filters**, **Sources**, **Apps** and **Flows**."}
  ]
}
```

See [Studio](/help/studio/overview) for what each tab holds.

## The profile menu

Select **User Profile** in the header to open the menu.

```shot
{
  "img": "guide-nav-3-profile-menu.png",
  "alt": "The profile menu open, with Account Settings, Platform Settings, Help and Logout",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [88.9, 7.0, 9.0, 3.6], "t": "**Account Settings** opens your account page. See [Managing your profile](/help/getting-started/managing-your-profile)."},
    {"b": [88.9, 11.0, 9.0, 3.6], "t": "**Platform Settings** opens the administration area. It appears only for platform administrators."},
    {"b": [88.9, 15.0, 9.0, 3.6], "t": "**Help** opens this documentation in a new browser tab."},
    {"b": [88.9, 19.0, 9.0, 3.6], "t": "**Logout** signs you out and returns you to the sign-in page."}
  ]
}
```

## Notifications

Select the **Notifications** bell to see what is new for you. When there is nothing, the panel says **No notifications** and **You're all caught up!**

```shot
{
  "img": "main/guide-nav-4-notifications.png",
  "alt": "The Notifications panel open under the bell, with nothing new",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [92.5, 0.89, 3.06, 4.89], "t": "The **Notifications** bell opens the panel."},
    {"b": [71.7, 6.3, 23.6, 22.5], "t": "The panel lists what is new for you."}
  ]
}
```

## Ask Llumen

The **Ask Llumen** bar sits at the bottom of the screen and stays there as you move around. Select it to open it.

```shot
{
  "img": "main/guide-nav-5-assistant-bar.png",
  "alt": "The Ask Llumen bar open, with the text box, Add context, Past sessions and Send",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [28.68, 84.78, 42.92, 4.89], "t": "The text box: type your question or request."},
    {"b": [30.9, 89.67, 7.6, 4.0], "t": "**Add context** attaches items the assistant should use."},
    {"b": [66.6, 89.67, 2.5, 4.0], "t": "**Past sessions** returns to an earlier conversation."},
    {"b": [69.1, 89.67, 2.5, 4.0], "t": "**Send** sends it. While an answer is being written, the button changes to **Stop generating** so you can interrupt it."}
  ]
}
```

**Minimize to orb** shrinks the bar to a small orb.

The assistant can answer questions about who a facility serves and how far people live from one, such as "Which hospitals serve these districts?", and draws the answer on a map. See [Ask Llumen](/help/findings/ask-llumen).

## Platform Settings

Platform Settings is for platform administrators. Open it from the profile menu with **Platform Settings**. Sections run down the left side; select one to open it. The one you are in is highlighted.

```shot
{
  "img": "guide-nav-6-platform-settings.png",
  "alt": "Platform Settings with the list of sections on the left",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [0.4, 5.8, 17.9, 94.0], "t": "The sections. The one you are in is highlighted."}
  ]
}
```

| Section | What it covers |
| --- | --- |
| **Organization** | Name, logo, map settings, geography, email, feature settings and license. See [Organization](/help/platform-settings/organization). |
| **Domain Context** | Background about your organization that the AI uses. |
| **Assets** | Reusable charts, maps and KPIs. |
| **Filters** | Reusable saved filters. |
| **Events** | Recurring calendar events used by seasonal filters. |
| **AI Models** | Models and the AI agents that use them. |
| **Sources** | Databases, APIs, files and ETL Flows. |
| **Marketplace** | Curated external data providers. |
| **Workspaces** | Every workspace in the organization. |
| **Users** | People, groups and teams. |
| **Security** | Sign-in providers, sharing rules and upload rules. |
| **Reporting** | Audit and access logs. |
| **Scheduler** | Scheduled jobs and their runs. |
| **Backup & Restore** | Backups and restores. |
| **Deployment** | The deployment's version and its changes (system administrators only). |
| **Storage** | Where uploads and backups are stored. |
| **Monitoring** | The health of each Llumen service. |
| **Theme** | Colors, fonts and logo. |

Each section has its own page under **Admin Controls** in this documentation.

## Key behaviors

- **Role decides what you see.** What you see depends on your role and the workspaces you belong to. A missing control usually means your role does not allow it; ask an administrator.
- **Same controls everywhere.** The header, the profile menu and the **Ask Llumen** bar are the same on every screen.
- **Shared links survive sign-in.** If you open a shared link while signed out, Llumen asks you to sign in and then takes you to that link.
- **Findings and Ask Llumen need the assistant service.** If it cannot be reached, Findings says **Findings could not be loaded**. Try again in a moment, or ask your administrator.
- **Your Command Board follows you.** It is saved to your account, so it is the same in every browser and device.

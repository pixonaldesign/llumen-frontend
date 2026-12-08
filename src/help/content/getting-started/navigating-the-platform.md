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

The header stays at the top of every screen. The numbers run left to right.

![The header, with the logo, the Findings and Studio switch, Create, Notifications, and User Profile numbered from left to right](/help/img/guide-nav-1-header.png)

1. **The Llumen logo** takes you back to the start page, **Findings**.
2. **Findings** switches to your AI findings.
3. **Studio** switches to your workspace, where you build and organize your content. It opens your default workspace: **Private**, unless you chose another (see [Choose the workspace Studio opens on](/help/studio/overview#choose-the-workspace-studio-opens-on)).
4. **Create** opens a menu to start something new. Which items you see depends on your role:
   - **Asset** is offered to platform administrators.
   - **App** is offered when you can author content in the workspace you have open.
   - **Flow** is offered when you can author Flows in that workspace.

   If your role allows none of these, the menu is empty.
5. **Notifications** (the bell) lists your alerts, such as an app someone shared with you. A red number on the bell counts the new ones.
6. **User Profile** (the person icon) opens your profile menu.

## Findings

**Findings** is where you land after you sign in. It shows one AI finding at a time over a full-screen backdrop: a map, a chart or a plain gradient. Move between findings with the arrows or the dots. After a few seconds Llumen moves on by itself, pausing while you are reading or using a finding.

On a finding you can ask for more detail with **Tell Me More**, open its outputs menu, and give it a thumbs up or down.

The **Command Board** sits on the right of the Findings screen: your own sheet of assets and apps, with filters that apply to everything on it. Select it to open the full panel.

See [Findings and Command Board](/help/findings/findings-and-my-board).

## Studio

**Studio** is where you build and organize what your team uses. A row of controls sits under the header:

![The Studio row with the workspace picker and the six tabs numbered](/help/img/guide-nav-2-studio-tabs.png)

1. The **workspace picker**, on the left, chooses whose content Studio shows. It starts on **Private**.
2. The **tabs** next to it: **Overview**, **Assets**, **Filters**, **Sources**, **Apps** and **Flows**.

See [Studio](/help/studio/overview) for what each tab holds.

## The profile menu

Select **User Profile** in the header to open the menu.

![The profile menu open, with Account Settings, Platform Settings, Help, and Logout numbered](/help/img/guide-nav-3-profile-menu.png)

1. **Account Settings** opens your account page. See [Managing your profile](/help/getting-started/managing-your-profile).
2. **Platform Settings** opens the administration area. It appears only for platform administrators.
3. **Help** opens this documentation in a new browser tab.
4. **Logout** signs you out and returns you to the sign-in page.

## Notifications

Select the **Notifications** bell to see what is new for you. When there is nothing, the panel says **No notifications** and **You're all caught up!**

![The Notifications bell in the header](/help/img/guide-nav-4-notifications.png)

## Ask Llumen

The **Ask Llumen** bar sits at the bottom of the screen and stays there as you move around. Select it to open it.

![The Ask Llumen bar open, with the text box, Add context, Past sessions, and Send numbered](/help/img/guide-nav-5-assistant-bar.png)

1. Type your question or request in the box.
2. Select **Add context** to attach items the assistant should use.
3. Select **Past sessions** to return to an earlier conversation.
4. Select **Send**. While an answer is being written, the button changes to **Stop generating** so you can interrupt it.

**Minimize to orb** shrinks the bar to a small orb.

The assistant can answer questions about who a facility serves and how far people live from one, such as "Which hospitals serve these districts?", and draws the answer on a map. See [Ask Llumen](/help/findings/ask-llumen).

## Platform Settings

Platform Settings is for platform administrators. Open it from the profile menu with **Platform Settings**. Sections run down the left side; select one to open it. The one you are in is highlighted.

![Platform Settings with the list of sections on the left numbered as one block](/help/img/guide-nav-6-platform-settings.png)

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

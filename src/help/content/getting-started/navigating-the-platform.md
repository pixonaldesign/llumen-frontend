---
title: "Navigating the Platform"
section: "Getting Started"
source: https://staging.llumen.io/help/getting-started/navigating-the-platform
description: "Llumen has two main areas, Findings and Studio, and a few controls that are always on screen: the header at the top, the Ask Llumen bar at the bottom, and the profile menu. This page shows where each one is and what it does."
---

# Navigating the Platform

Llumen has two main areas, **Findings** and **Studio**, and a few controls that are always on screen: the header at the top, the **Ask Llumen** bar at the bottom, and the profile menu. This page shows where each one is and what it does.

## The header

The header stays at the top of every screen. Read the numbers on the picture from left to right.

1.  **The Llumen logo** takes you back to the start page, **Findings**.
    
2.  **Findings** switches to your AI findings.
    
3.  **Studio** switches to your workspace, where you build and organize your content. It opens your default workspace: **Private**, unless you chose another (see [Choose the workspace Studio opens on](/studio/overview#choose-the-workspace-studio-opens-on)).
    
4.  **Create** opens a menu to start something new. Which items you see depends on your role:
    
    -   **Asset** is offered to platform administrators.
    -   **App** is offered when you can author content in the workspace you have open.
    -   **Flow** is offered when you can author Flows in that workspace.
    
    If your role allows none of these, the menu is empty.
    
5.  **Notifications** (the bell) lists your alerts, such as an app that someone shared with you. A red number on the bell counts the new ones.
    
6.  **User Profile** (the person icon) opens your profile menu.
    

![The header, with the logo, the Findings and Studio switch, Create, Notifications, and User Profile numbered from left to right](/help/img/guide-nav-1-header.png)

The header. The numbers match the steps above.

## Findings

**Findings** is where you land after you sign in. It shows one AI finding at a time over a full-screen backdrop: a map, a chart, or a plain gradient. You move between findings with the arrows or the dots, and after a few seconds Llumen moves on by itself, pausing while you are reading or using a finding. See [Findings and My Board](/findings/findings-and-my-board).

On a finding you can ask for more detail with **Tell Me More**, open its outputs menu, and give it a thumbs up or down.

**My Board** sits on the right of the Findings screen. It is your own sheet of assets and apps, with filters that apply to everything on it. Press it to open the full panel. Your board is saved to your account, so it follows you between browsers and devices.

> [!NOTE]
> Findings needs the assistant service. If it cannot be reached, the screen says **Findings could not be loaded**; try again in a moment, or ask your administrator.

## Studio

**Studio** is where you build and organize what your team uses. A row of controls sits under the header:

1.  The **workspace picker**, on the left, chooses whose content Studio shows. It starts on **Private**.
2.  The **tabs** next to it are **Overview**, **Assets**, **Filters**, **Sources**, **Apps**, and **Flows**.

![The Studio row with the workspace picker and the six tabs numbered](/help/img/guide-nav-2-studio-tabs.png)

The workspace picker and the Studio tabs. The numbers match the list above.

See **[Studio](/studio/overview)** for what each tab holds.

## The profile menu

Click **User Profile** in the header to open the menu.

1.  **Account Settings** opens your account page. See **[Managing Your Profile](/getting-started/managing-your-profile)**.
2.  **Platform Settings** opens the administration area. It appears only for platform administrators.
3.  **Help** opens this documentation in a new browser tab.
4.  **Logout** signs you out and returns you to the sign-in page.

![The profile menu open, with Account Settings, Platform Settings, Help, and Logout numbered](/help/img/guide-nav-3-profile-menu.png)

The profile menu. The numbers match the list above.

## Notifications

Click the **Notifications** bell to see what is new for you. When there is nothing, the panel says **No notifications** and **You're all caught up!**

![The Notifications bell in the header](/help/img/guide-nav-4-notifications.png)

The Notifications bell.

## Ask Llumen

The **Ask Llumen** bar sits at the bottom of the screen and stays there as you move around. Click it to open it.

1.  Type your question or request in the box.
2.  Click **Add context** to attach items that the assistant should use.
3.  Click **Past sessions** to return to an earlier conversation.
4.  Click **Send** to ask. While an answer is being written, the button changes to **Stop generating** so you can interrupt it.

You can also shrink the bar to a small orb with **Minimize to orb**.

The assistant can answer questions about who a facility serves and how far people live from one, for example "Which hospitals serve these districts?", "Who lives more than 20 minutes from an emergency department?" or "Where should we open new clinics?", and it draws the answer on a map. It gives travel times and road conditions only when your data or a connected source supplies them.

![The Ask Llumen bar open, with the text box, Add context, Past sessions, and Send numbered](/help/img/guide-nav-5-assistant-bar.png)

The Ask Llumen bar. The numbers match the steps above.

## Platform Settings

Platform Settings is for platform administrators. To open it, choose **Platform Settings** from the profile menu. A list of sections runs down the left side. Click a section to open it. The one you are in is highlighted.

![Platform Settings with the list of sections on the left numbered as one block](/help/img/guide-nav-6-platform-settings.png)

Platform Settings. The numbered block is the list of sections.

The sections are:

| Section | What it covers |
| --- | --- |
| **Organization** | Name, logo, map settings, geography, email, feature settings, and license. See [Organization](/platform-settings/organization). |
| **Domain Context** | Background about your organization that the AI uses. |
| **Assets** | Reusable charts, maps, and KPIs. |
| **Filters** | Reusable saved filters. |
| **Events** | Recurring calendar events used by seasonal filters. |
| **AI Models** | Models and the AI agents that use them. |
| **Sources** | Databases, APIs, files, and ETL Flows. |
| **Marketplace** | Curated external data providers. |
| **Workspaces** | Every workspace in the organization. |
| **Users** | People, groups, and teams. |
| **Security** | Sign-in providers, sharing rules, and upload rules. |
| **Reporting** | Audit and access logs. |
| **Scheduler** | Scheduled jobs and their runs. |
| **Backup & Restore** | Backups and restores. |
| **Deployment** | The deployment's version and its changes (system administrators only). |
| **Storage** | Where uploads and backups are stored. |
| **Monitoring** | The health of each Llumen service. |
| **Theme** | Colors, fonts, and logo. |

Each section has its own page under **Admin Controls** in this documentation.

## Key Behaviors

-   What you see depends on your role and on the workspaces you belong to.
-   The header, the profile menu, and the **Ask Llumen** bar are the same on every screen.
-   If you open a link that someone shared and you are not signed in, Llumen asks you to sign in and then takes you to that link.

## Notes / Limitations

-   A control that is missing usually means your role does not allow it. Ask an administrator.
-   Findings and the **Ask Llumen** bar rely on the assistant service.

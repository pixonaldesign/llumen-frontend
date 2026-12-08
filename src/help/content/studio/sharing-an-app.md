---
title: "Share an app"
summary: "Give people, groups or a workspace access to an app, or create a link that opens it without a Llumen account."
type: task
for: "App authors, and people who receive a shared app"
where: "Studio → Apps → ⋮ → Share App"
related:
  - studio/apps
  - studio/viewing-and-presenting
  - studio/workspaces
source: https://staging.llumen.io/help/studio/sharing-an-app
---

## Before you start

- **Permission to manage the app.** It is in your **Private** workspace, you hold the Editor role or above in its workspace, or someone gave you **Manage** access. Otherwise **Share App** and the share button are not shown.

## Open the Share App dialog

- **From the list:** on the **Apps** tab, select the **⋮** (More options) on the app's card and choose **Share App**.

  ![The Share App entry in an app card&#39;s menu on the Apps tab](/help/img/guide-sharing-1-card-menu.png)

- **From the app:** select the share button (**Share app**) beside the app's name. In edit mode, select the **⋮** beside the app name and choose **Share app**.

  ![An open app with the share button beside its name](/help/img/guide-sharing-2-view-header.png)

## Share with people, groups or a workspace

1. In **Share App**, use **Search recipients** to filter the list by name or email.
2. Select a row to choose it. Each choice appears as a tag under the search box; select the **×** on a tag to drop it. You can choose several recipients.
3. Under **Permission**, choose **View only** or **Manage**.
4. Select **Share app**. The dialog closes when sharing succeeds; **Share failed** appears if it does not.

![The Share App dialog with a person selected, the permission menu, and the Share app button](/help/img/guide-sharing-3-recipients.png)

| You choose | What happens |
| --- | --- |
| A person | They get the permission you chose, and an **App shared with you** notification with an **Open app** button. |
| A group | Everyone in the group gets the permission you chose. |
| A workspace | The app is filed into that workspace. **Permission** does not apply: what a member can do follows their role there (see [What each role can do](/help/studio/workspaces#what-each-role-can-do)). |

**View only** lets the person open and read the app. **Manage** also lets them edit the app and its pages.

## Create a share link

A share link opens the app for anyone who has it, with no sign-in.

1. In **Share App**, choose the **Permission** the link should carry.
2. Under **Public share link**, select **Create share link**.
3. Select the copy button beside the link and paste it where your guests will find it.

![The Share App dialog showing a created public share link and its copy button](/help/img/guide-sharing-4-share-link.png)

> [!WARNING]
> **Choose the permission first**
> Changing **Permission** after the link appears clears the link.

A link stays valid for 30 days, then shows "This share link has expired." The dialog offers no other expiry.

## What recipients see

A **person you shared with** gets a notification. In the bell menu, **App shared with you** names the app, and **Open app** opens it.

![The notifications menu showing App shared with you and an Open app button](/help/img/guide-sharing-5-notification.png)

A **guest with a link** sees the app in view mode: its name, the **Page** tabs, the description button when the app has one, and a play button when autoplay is on. They cannot edit or share it. A "Powered by Llumen" mark appears at the top right. See [Viewing and presenting](/help/studio/viewing-and-presenting).

![An app opened from a share link, showing the app name, page tabs, and play button](/help/img/guide-sharing-6-guest-view.png)

## Key behaviors

- **Sharing only adds access.** **Share App** has no list of who already has access, and no way to remove it.
- **Shared apps are not under Shared with me.** That view lists shared slides and dashboards. A recipient finds an app through the notification or the link.
- **No onward sharing from a link.** Someone who opens an app through a share link cannot share it.
- **Same dialog for slides and dashboards.** It is titled by what you share, for example **Share App** or **Share slides**.

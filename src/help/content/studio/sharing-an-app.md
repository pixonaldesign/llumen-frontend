---
title: "Sharing an app"
section: "Studio & Apps"
source: https://staging.llumen.io/help/studio/sharing-an-app
description: "Sharing gives other people access to an app you own or can manage. You can share with people, with groups, and with a whole workspace, or create a link that opens the app for someone who has no Llumen account. This page is for app authors and for people who receive a shared app."
---

# Sharing an app

Sharing gives other people access to an app you own or can manage. You can share with people, with groups, and with a whole workspace, or create a link that opens the app for someone who has no Llumen account. This page is for app authors and for people who receive a shared app.

## Who can share

You can share an app when you can manage it: it is in your **Private** workspace, you hold the Editor role or above in the workspace that holds it, or someone gave you **Manage** access. If you cannot share, the **Share App** entry and the share button are not shown. Someone who opens an app through a share link cannot share it onward.

## Open the Share app dialog

There are two ways in.

1.  **From the list.** Open the **Apps** tab, click the **⋮** (More options) on the app's card, and choose **Share App**.
2.  **From the app.** Open the app. Beside its name, click the share button (**Share app**). In edit mode, use the **⋮** beside the app name and choose **Share app**.

![The Share App entry in an app card&#39;s menu on the Apps tab](/help/img/guide-sharing-1-card-menu.png)

The Apps tab: 1 the card's More options button, 2 Share App. The numbers match way 1 above.

![An open app with the share button beside its name](/help/img/guide-sharing-2-view-header.png)

An open app: 1 the share button. The number matches way 2 above.

## Share with people, groups, or a workspace

1.  In **Share App**, use **Search recipients** to filter the list by name or email.
2.  Click a row to choose it. Each choice appears as a tag under the search box; click the **×** on a tag to drop it. The list shows workspaces, groups, and people.
3.  Under **Permission**, choose **View only** or **Manage**.
4.  Click **Share app**.

![The Share App dialog with a person selected, the permission menu, and the Share app button](/help/img/guide-sharing-3-recipients.png)

Choosing who: 1 the search box, 2 a chosen person, 3 the permission, 4 Share app. The numbers match the steps above.

What each choice does:

| You choose | What happens |
| --- | --- |
| A person | They get the permission you chose. They receive an **App shared with you** notification with an **Open app** button. |
| A group | Everyone in the group gets the permission you chose. |
| A workspace | The app is filed into that workspace. The dialog says workspace shares "grant view via workspace rules": the **Permission** setting does not apply, and what a member can do follows their role in that workspace (see [What each role can do](/studio/workspaces#what-each-role-can-do)). |

**View only** lets the person open and read the app. **Manage** also lets them edit the app and its pages.

You can select several recipients at once. The dialog closes when the sharing succeeds, and a **Share failed** message appears if it does not.

## Create a share link

A share link opens the app for anyone who has it, with no sign-in.

1.  In **Share App**, choose the **Permission** the link should carry. Changing it after the link appears clears the link, so choose first.
2.  Under **Public share link**, click **Create share link**.
3.  Click the copy button beside the link, then paste it where your guests will find it.

![The Share App dialog showing a created public share link and its copy button](/help/img/guide-sharing-4-share-link.png)

The public link: 1 the permission, 2 the link, 3 copy. The numbers match the steps above.

A link created from the dialog stays valid for 30 days. After that, the link shows "This share link has expired." Only a person who can manage the app can create a link.

## What the people you shared with see

**A person you shared with** gets a notification. In the bell menu, **App shared with you** names the app, and **Open app** opens it.

![The notifications menu showing App shared with you and an Open app button](/help/img/guide-sharing-5-notification.png)

The recipient's notification: 1 the bell, 2 Open app.

**A guest with a link** sees the app in view mode: its name, the **Page** tabs, the description button when the app has a description, and a play button when autoplay is on. They cannot edit it and do not see a share button. A "Powered by Llumen" mark appears at the top right.

![An app opened from a share link, showing the app name, page tabs, and play button](/help/img/guide-sharing-6-guest-view.png)

A guest's view: 1 the description button, 2 the page tabs, 3 autoplay. For how view mode works, see [Viewing and presenting](/studio/viewing-and-presenting).

## Key Behaviors

-   **Permission** applies to people and groups. It does not apply to workspaces.
-   A share can be given to many recipients in one go, each as its own tag.
-   The share dialog opens the same way for slides and dashboards. It is titled by what you share, for example **Share App** or **Share slides**.
-   A shared app is not listed under **Shared with me** in Studio. That view lists shared slides and dashboards. A person you shared an app with finds it through the notification, or through the link you sent.

## Notes / Limitations

-   **Share App** only adds access. It has no list of who already has access, and no way to remove it.
-   A share link works for the number of days above, whatever permission it carries.
-   The dialog offers no choice of expiry for a share link.

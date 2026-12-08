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
- **From the app:** select the share button (**Share app**) beside the app's name. In edit mode, select the **⋮** beside the app name and choose **Share app**.

```shot
{
  "img": "guide-sharing-1-card-menu.png",
  "alt": "The Share App entry in an app card's menu on the Apps tab",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [30.76, 32.33, 2.5, 4.0], "t": "**⋮** (More options) opens the card menu."},
    {"b": [22.29, 40.67, 10.56, 5.11], "t": "**Share App** opens the dialog."}
  ]
}
```

```shot
{
  "img": "main/guide-sharing-2-view-header.png",
  "alt": "An open app with the share button beside its name",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [14.67, 1.22, 2.78, 4.44], "t": "The share button (**Share app**) beside the app's name opens the dialog."}
  ]
}
```

## Share with people, groups or a workspace

```walkthrough
{
  "label": "Share with people, groups or a workspace",
  "steps": [
    {
      "t": "Search recipients",
      "d": "In **Share App**, use **Search recipients** to filter the list by name or email.",
      "img": "guide-sharing-3-recipients.png",
      "w": 592,
      "h": 831,
      "p": [
        {"b": [5.57, 19.49, 88.85, 6.74], "t": "**Search recipients**"}
      ]
    },
    {
      "t": "Choose recipients",
      "d": "Select a row to choose it. Each choice appears as a tag under the search box; select the **×** on a tag to drop it. You can choose several recipients.",
      "img": "guide-sharing-3-recipients.png",
      "w": 592,
      "h": 831,
      "p": [
        {"b": [7.94, 32.73, 84.12, 25.03], "t": "The rows to choose from"},
        {"b": [7.6, 28.04, 15.2, 3.37], "t": "A chosen recipient's tag, with its **×**"}
      ]
    },
    {
      "t": "Permission",
      "d": "Under **Permission**, choose **View only** or **Manage**.",
      "img": "guide-sharing-3-recipients.png",
      "w": 592,
      "h": 831,
      "p": [
        {"b": [5.57, 62.09, 22.47, 6.74], "t": "**Permission**"}
      ]
    },
    {
      "t": "Share app",
      "d": "Select **Share app**. The dialog closes when sharing succeeds; **Share failed** appears if it does not.",
      "img": "guide-sharing-3-recipients.png",
      "w": 592,
      "h": 831,
      "p": [
        {"b": [72.47, 89.17, 21.96, 6.98], "t": "**Share app**"}
      ]
    }
  ]
}
```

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

```shot
{
  "img": "guide-sharing-4-share-link.png",
  "alt": "The Share App dialog showing a created public share link and its copy button",
  "w": 592,
  "h": 872,
  "p": [
    {"b": [5.57, 59.06, 22.47, 6.42], "t": "**Permission**: the link carries the permission chosen here."},
    {"b": [6.76, 78.9, 78.55, 5.5], "t": "The public share link."},
    {"b": [86.99, 78.9, 6.42, 5.5], "t": "The copy button."}
  ]
}
```

> [!WARNING]
> **Choose the permission first**
> Changing **Permission** after the link appears clears the link.

A link stays valid for 30 days, then shows "This share link has expired." The dialog offers no other expiry.

## What recipients see

A **person you shared with** gets a notification. In the bell menu, **App shared with you** names the app, and **Open app** opens it.

```shot
{
  "img": "guide-sharing-5-notification.png",
  "alt": "The notifications menu showing App shared with you and an Open app button",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [92.43, 0.67, 3.26, 5.33], "t": "The **bell** opens the notifications menu."},
    {"b": [68.75, 14.44, 25.69, 7.22], "t": "**App shared with you** names the app."},
    {"b": [71.04, 21.56, 6.04, 4.67], "t": "**Open app** opens it."}
  ]
}
```

A **guest with a link** sees the app in view mode: its name, the **Page** tabs, the description button when the app has one, and a play button when autoplay is on. They cannot edit or share it. A "Powered by Llumen" mark appears at the top right. See [Viewing and presenting](/help/studio/viewing-and-presenting).

```shot
{
  "img": "guide-sharing-6-guest-view.png",
  "alt": "An app opened from a share link, showing the app name, page tabs, and play button",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [4.31, 2.67, 8.61, 2.67], "t": "The app's name."},
    {"b": [12.85, 1.78, 2.64, 4.0], "t": "The description button, when the app has one."},
    {"b": [4.24, 5.78, 12.22, 4.67], "t": "The **Page** tabs."},
    {"b": [48.4, 93.11, 3.19, 5.11], "t": "The play button, when autoplay is on."},
    {"b": [91.39, 2.0, 7.64, 5.56], "t": "The \"Powered by Llumen\" mark."}
  ]
}
```

## Key behaviors

- **Sharing only adds access.** **Share App** has no list of who already has access, and no way to remove it.
- **Shared apps are not under Shared with me.** That view lists shared slides and dashboards. A recipient finds an app through the notification or the link.
- **No onward sharing from a link.** Someone who opens an app through a share link cannot share it.
- **Same dialog for slides and dashboards.** It is titled by what you share, for example **Share App** or **Share slides**.

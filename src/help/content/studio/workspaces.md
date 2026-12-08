---
title: "Workspaces"
summary: "A workspace holds the apps, assets, filters, sources and Flows a group of people work on together. Switch between them, see what each role can do, and create and manage shared workspaces."
type: task
for: "Everyone who works in Studio; administrators for creating workspaces and managing members"
where: "Studio → workspace button; Platform Settings → Workspaces"
related:
  - studio/overview
  - studio/sharing-an-app
  - studio/apps
source: https://staging.llumen.io/help/studio/workspaces
---

Studio always shows one workspace at a time. The button at the left of the Studio tab row names the workspace you are in.

## The three kinds of workspace

| Entry in the picker | What it is |
| --- | --- |
| **Private** | Your own workspace. The create dialog describes it as "Only you can view and edit what you save here". Everyone has one. It has no settings menu and no members. |
| **Shared with me** | A view of things other people shared with you directly. It lists shared slides and dashboards. It has only the **Overview** and **Apps** tabs, and it does not list apps (see [Share an app](/help/studio/sharing-an-app)). |
| A shared workspace, such as **Riverside District** | A workspace an administrator created and filled with members. Everyone in it works on the same content, according to their role. |

Shared workspaces appear below the first two entries, in the order an administrator set under **Platform Settings → Workspaces**.

## Switch workspaces

1. Open **Studio**.
2. Select the workspace button at the left of the tab row. It is labelled **Private** until you pick another.
3. Choose **Private**, **Shared with me**, or the name of a shared workspace.

```shot
{
  "img": "guide-workspaces-10-picker.png",
  "alt": "The workspace picker open on Studio, listing Private, Shared with me, and a shared workspace",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [29.51, 8.33, 7.08, 4.67], "t": "The **workspace button**"},
    {"b": [30.0, 13.89, 9.65, 4.0], "t": "**Private**"},
    {"b": [30.0, 17.89, 9.65, 4.0], "t": "**Shared with me**"},
    {"b": [30.0, 21.89, 9.65, 4.0], "t": "A shared workspace"}
  ]
}
```

Studio stays on the tab you were using when the new workspace offers it, and opens **Overview** when it does not. The address contains the workspace, so a copied link opens the same workspace.

Inside a shared workspace you see:

```shot
{
  "img": "guide-workspaces-11-workspace.png",
  "alt": "A shared workspace in Studio, with the workspace button, the tab row, and the settings gear",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [25.07, 7.89, 12.01, 5.33], "t": "The **workspace button**, now showing the workspace name."},
    {"b": [37.29, 7.89, 33.82, 5.33], "t": "The **tabs** your role allows (see [What each role can do](#what-each-role-can-do))."},
    {"b": [71.32, 7.89, 3.33, 5.33], "t": "A **gear** (**Workspace settings**). It opens a menu with **Workspace Info** and **Members** for every member. The private workspace and **Shared with me** have no gear."}
  ]
}
```

## Choose where a new app goes

- From a shared workspace, **Create → App** starts the new app in that workspace straight away.
- From **Private** or **Shared with me**, **Create → App** first opens **Select Workspace For App**. Choose **Private Workspace** (only you can view and edit it) or one of your shared workspaces, then select **Continue**.

```shot
{
  "img": "guide-workspaces-13-select-workspace.png",
  "alt": "The Select Workspace For App dialog with Private Workspace and a shared workspace",
  "w": 532,
  "h": 436,
  "p": [
    {"b": [6.2, 36.47, 85.9, 17.43], "t": "**Private Workspace**: only you can view and edit it."},
    {"b": [6.2, 55.5, 85.9, 18.35], "t": "A shared workspace."},
    {"b": [70.11, 80.05, 23.68, 12.39], "t": "**Continue**"}
  ]
}
```

## What each role can do

A person's **role** in a workspace decides which tabs and actions Studio offers. Each role includes everything the one before it can do.

| Role | Studio tabs | What the role can do |
| --- | --- | --- |
| **Viewer** | Overview, Apps | Open the workspace's content and see who else is a member. |
| **Editor** | Overview, Assets, Filters, Apps, Flows | Everything a Viewer can do, plus create, edit, delete and share content such as apps. Can browse the workspace's assets, filters and Flows. |
| **Contributor** | Overview, Assets, Filters, Sources, Apps, Flows | Everything an Editor can do, plus create, edit and delete assets, filters, Flows and sources, and see the source list. |
| **Workspace Admin** | Same as Contributor | Everything a Contributor can do, plus add and remove members, change their roles, rename the workspace, change its description, and hand assets, filters, Flows and sources to another workspace. |

Some platform-wide roles reach into every workspace without being a member:

- A **System Admin** has the Workspace Admin abilities in every workspace. Only a System Admin can delete a workspace (the **Delete Workspace** entry is hidden for everyone else).
- A **Data Admin** can build assets, filters, Flows and sources in every workspace, and can edit workspace settings, but cannot change who the members are.
- A **Security Admin** can read content and manage members, but does not create content.

> [!NOTE]
> Hiding a control is a convenience. The database refuses the action for anyone whose role does not allow it.

## Create a shared workspace

> [!NOTE]
> **Platform administrators only**
> Anyone else who opens the dialog sees "Workspace creation is restricted".

```walkthrough
{
  "label": "Create a shared workspace",
  "steps": [
    {
      "t": "Open Create Workspace",
      "d": "Open **Platform Settings → Workspaces**, then select **Create Workspace**.",
      "img": "guide-workspaces-1-create-button.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [85.42, 20.0, 13.4, 5.56], "t": "**Create Workspace**"}
      ]
    },
    {
      "t": "Basic Info",
      "d": "In **Workspace Name**, type a name. Names can be up to 100 characters and must be unique, so a name that is already taken is refused as you type. Tick **Make this workspace public** if every user should be able to access it; leave it unticked for a private workspace. Select **Next**.",
      "img": "guide-workspaces-2-basic-info.png",
      "w": 1184,
      "h": 673,
      "p": [
        {"b": [4.81, 57.06, 90.37, 8.32], "t": "**Workspace Name**"},
        {"b": [5.07, 70.88, 18.66, 4.46], "t": "**Make this workspace public**"},
        {"b": [84.54, 82.91, 10.64, 8.62], "t": "**Next**"}
      ]
    },
    {
      "t": "Team",
      "d": "Select the people who should be members. They join as viewers. You can skip this and add members later. Select **Next**.",
      "img": "guide-workspaces-3-team.png",
      "w": 1184,
      "h": 912,
      "p": [
        {"b": [5.49, 40.35, 26.52, 3.73], "t": "**Search users...**"},
        {"b": [5.49, 66.67, 89.02, 7.89], "t": "A person"},
        {"b": [84.54, 90.57, 10.64, 6.36], "t": "**Next**"}
      ]
    },
    {
      "t": "Sources",
      "d": "Optionally pick existing sources for the workspace, or select **New Source**. Then select **Create Workspace**.",
      "img": "guide-workspaces-4-sources.png",
      "w": 1184,
      "h": 827,
      "p": [
        {"b": [4.81, 32.89, 10.22, 6.05], "t": "**New Source**"},
        {"b": [79.39, 86.09, 15.79, 7.01], "t": "**Create Workspace**"}
      ]
    }
  ]
}
```

You become a **Workspace Admin** of the workspace you create. The new workspace appears in the list with its **Status**, **Members**, **Created** and **Last Activity**.

> [!NOTE]
> The **Status** column describes the workspace's own setting. It is not the same thing as your own **Private** workspace in Studio.

## Add members and change roles

```walkthrough
{
  "label": "Add members and change roles",
  "steps": [
    {
      "t": "Open Manage Members",
      "d": "In **Platform Settings → Workspaces**, select the **⋮** at the end of the workspace's row, then choose **Manage Members**.",
      "img": "guide-workspaces-5-row-menu.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [96.32, 40.56, 2.36, 3.78], "t": "**⋮**"},
        {"b": [86.04, 56.67, 12.29, 5.11], "t": "**Manage Members**"}
      ]
    },
    {
      "t": "Members",
      "d": "In **Edit Workspace**, the **Members** list shows each person and a role badge such as **WORKSPACE\\_ADMIN**, **EDITOR** or **VIEWER**. Select **Add Members**.",
      "img": "guide-workspaces-6-members.png",
      "w": 1184,
      "h": 752,
      "p": [
        {"b": [3.8, 23.67, 19.34, 7.45], "t": "**Members**"},
        {"b": [27.87, 42.95, 64.61, 7.98], "t": "A member and their role badge"},
        {"b": [83.36, 19.55, 11.15, 6.12], "t": "**Add Members**"}
      ]
    },
    {
      "t": "Add Members To Workspace",
      "d": "Choose a **Workspace Role**: **Viewer**, **Contributor** or **Editor**. Select the people to add, then select **Add Members**.",
      "img": "guide-workspaces-7-add-members.png",
      "w": 732,
      "h": 632,
      "p": [
        {"b": [63.93, 31.8, 28.28, 15.19], "t": "**Workspace Role**"},
        {"b": [9.56, 63.29, 81.69, 11.08], "t": "A person"},
        {"b": [73.36, 82.44, 18.85, 8.54], "t": "**Add Members**"}
      ]
    },
    {
      "t": "Select a member",
      "d": "To change a role, select a person's row. Two buttons appear beside **Add Members**: a trash can to remove, and a role button to change the role.",
      "img": "guide-workspaces-8-change-role.png",
      "w": 1184,
      "h": 752,
      "p": [
        {"b": [27.87, 42.82, 64.61, 9.04], "t": "The selected member"},
        {"b": [86.99, 19.95, 3.21, 5.32], "t": "Remove"},
        {"b": [90.71, 19.95, 3.21, 5.32], "t": "Change role"}
      ]
    },
    {
      "t": "Change Role",
      "d": "Select the role button. In **Change Role**, choose **Workspace Admin**, **Editor**, **Contributor** or **Viewer**, then select **Change Role**.",
      "img": "guide-workspaces-9-role-dialog.png",
      "w": 532,
      "h": 715,
      "p": [
        {"b": [10.71, 57.2, 78.57, 12.17], "t": "A role, here **Contributor**"},
        {"b": [65.04, 84.62, 24.25, 7.55], "t": "**Change Role**"}
      ]
    }
  ]
}
```

Removing a member asks you to confirm first. You can select several people and add, change or remove them in one go.

Members are chosen from the people who already have an account. To add someone new to the platform first, see [Users, Groups, and Teams](/help/platform-settings/users-groups-teams).

> [!NOTE]
> **Workspace Admin is not offered when adding**
> **Add Members To Workspace** does not offer **Workspace Admin**. Add the person first, then use **Change Role**.

## Change workspace settings in Studio

In a shared workspace, the gear opens a menu whose entries depend on your role. The picture shows it as a System Admin sees it.

```shot
{
  "img": "guide-workspaces-12-settings-menu.png",
  "alt": "The workspace settings menu as a System Admin sees it, with Workspace Info, Members, Assets, Source and Delete Workspace",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [63.89, 13.89, 10.42, 4.0], "t": "**Workspace Info**"},
    {"b": [63.89, 17.89, 10.42, 4.0], "t": "**Members**"},
    {"b": [63.89, 21.89, 10.42, 8.0], "t": "**Assets** and **Source**"},
    {"b": [63.89, 29.89, 10.42, 4.0], "t": "**Delete Workspace**"}
  ]
}
```

- **Workspace Info** (Edit Workspace → **General**) shows the **Workspace Name** and **Description**. A **Workspace Admin** (or a System Admin or Data Admin) sees a pencil beside each to change it. Every member also sees **Default workspace**; see [Choose the workspace Studio opens on](/help/studio/overview#choose-the-workspace-studio-opens-on).
- **Members** shows the member list. Only a **Workspace Admin** (or a System Admin or Security Admin) can add, remove or change roles. Everyone else sees the list read-only.
- **Assets** (Editor and above) and **Source** (Contributor and above) list what the workspace uses.
- **Delete Workspace** is offered to System Admins only. It also exists in the row menu under **Platform Settings → Workspaces**.

For the administrator's view of the same list, see [Workspaces in Platform Settings](/help/platform-settings/workspaces).

## Key behaviors

- **Private stays private.** Nobody else can open what you save in **Private**, unless you share an item from it (see [Share an app](/help/studio/sharing-an-app)).
- **Tabs follow the role.** A person's tabs and menu entries follow their role in the workspace they are looking at.
- **Creator is admin.** The creator of a workspace is its first **Workspace Admin**.
- **Workspace order.** An administrator can reorder shared workspaces with **Move Up** and **Move Down** in the row menu. The Studio picker follows that order.
- **People, not groups.** The member dialogs list people only. Groups are used when you share an item (see [Share an app](/help/studio/sharing-an-app)).

---
title: "Workspaces"
section: "Studio & Apps"
source: https://staging.llumen.io/help/studio/workspaces
description: "A workspace is a place that holds the apps, assets, filters, sources, and Flows a group of people work on together. Studio always shows one workspace at a time. This page is for everyone who works in Studio, and for the administrators who create shared workspaces and choose who can do what in them."
---

# Workspaces

A **workspace** is a place that holds the apps, assets, filters, sources, and Flows a group of people work on together. Studio always shows one workspace at a time. This page is for everyone who works in Studio, and for the administrators who create shared workspaces and choose who can do what in them.

## The three kinds of workspace

The button at the left of the Studio tab row names the workspace you are in. Open it to switch.

| Entry in the picker | What it is |
| --- | --- |
| **Private** | Your own workspace. The create dialog describes it as "Only you can view and edit what you save here". Everyone has one. It has no settings menu and no members. |
| **Shared with me** | A view of things other people shared with you directly. It lists shared slides and dashboards. It has only the **Overview** and **Apps** tabs, and it does not list apps (see [Sharing an app](/studio/sharing-an-app)). |
| A shared workspace, such as **Riverside District** | A workspace an administrator created and filled with members. Everyone in it works on the same content, according to their role. |

Shared workspaces appear below the first two entries, in the order an administrator set under **Platform Settings → Workspaces**.

## Switch workspaces

1.  Open **Studio**.
2.  Click the workspace button at the left of the tab row. It is labelled **Private** until you pick another.
3.  Choose **Private**, **Shared with me**, or the name of a shared workspace.

![The workspace picker open on Studio, listing Private, Shared with me, and a shared workspace](/help/img/guide-workspaces-10-picker.png)

The workspace picker. The numbers match the steps above.

Studio stays on the tab you were using when the new workspace offers it, and opens **Overview** when it does not. The address contains the workspace, so a copied link opens the same workspace.

![A shared workspace in Studio, with the workspace button, the tab row, and the settings gear](/help/img/guide-workspaces-11-workspace.png)

Inside a shared workspace: 1 the workspace button, 2 the tabs, 3 the settings gear. The numbers match the list below.

Inside a shared workspace you see:

1.  The **workspace button**, now showing the workspace name.
2.  The **tabs** your role allows (see [What each role can do](#what-each-role-can-do)).
3.  A **gear** (**Workspace settings**). It opens a menu with **Workspace Info** and **Members** for every member. The private workspace and **Shared with me** have no gear.

## Where new content goes

-   From a shared workspace, **Create → App** starts the new app in that workspace straight away.
-   From **Private** or **Shared with me**, **Create → App** first opens **Select Workspace For App**. Choose **Private Workspace** (only you can view and edit it) or one of your shared workspaces, then click **Continue**.

![The Select Workspace For App dialog with Private Workspace and shared workspaces](/help/img/guide-workspaces-13-select-workspace.png)

Choosing where an app lives: 1 your private workspace, 2 a shared workspace, 3 Continue.

## What each role can do

A person's **role** in a workspace decides which tabs and actions Studio offers. The four workspace roles each include everything the one before them can do.

| Role | Studio tabs | What the role can do |
| --- | --- | --- |
| **Viewer** | Overview, Apps | Open the workspace's content and see who else is a member. |
| **Editor** | Overview, Assets, Filters, Apps, Flows | Everything a Viewer can do, plus create, edit, delete, and share content such as apps. Can browse the workspace's assets, filters, and Flows. |
| **Contributor** | Overview, Assets, Filters, Sources, Apps, Flows | Everything an Editor can do, plus create, edit, and delete assets, filters, Flows, and sources, and see the source list. |
| **Workspace Admin** | Same as Contributor | Everything a Contributor can do, plus add and remove members, change their roles, rename the workspace, change its description, and hand assets, filters, Flows, and sources to another workspace. |

Some platform-wide roles reach into every workspace without being a member:

-   A **System Admin** has the Workspace Admin abilities in every workspace. Only a System Admin can delete a workspace (the **Delete Workspace** entry is hidden for everyone else).
-   A **Data Admin** can build assets, filters, Flows, and sources in every workspace, and can edit workspace settings, but cannot change who the members are.
-   A **Security Admin** can read content and manage members, but does not create content.

> [!NOTE]
> Hiding a control is a convenience. The database refuses the action for anyone whose role does not allow it.

## Create a shared workspace

Only platform administrators can create workspaces. Anyone else who opens the dialog sees "Workspace creation is restricted".

1.  Open **Platform Settings → Workspaces**, then click **Create Workspace**.
2.  In **Workspace Name**, type a name. Names can be up to 100 characters and must be unique, so a name that is already taken is refused as you type.
3.  Tick **Make this workspace public** if every user should be able to access it; leave it unticked for a private workspace. Click **Next**.
4.  On **Team**, click the people who should be members. They join as viewers. You can skip this and add members later. Click **Next**.
5.  On **Sources**, optionally pick existing sources for the workspace, or click **New Source**. Then click **Create Workspace**.

![The Create Workspace button on the Workspace Management page](/help/img/guide-workspaces-1-create-button.png)

Workspace Management. The number marks the first click, step 1.

![Basic Info step with the Workspace Name field, the public checkbox, and Next](/help/img/guide-workspaces-2-basic-info.png)

Basic Info: 1 the name, 2 the public checkbox, 3 Next. The numbers match steps 2 and 3.

![Team step with the search box, one person selected, and Next](/help/img/guide-workspaces-3-team.png)

Team: 1 search the list, 2 click a person to select them, 3 Next. The numbers match step 4.

![Sources step with the New Source and Create Workspace buttons](/help/img/guide-workspaces-4-sources.png)

Sources: 1 New Source, 2 Create Workspace. The numbers match step 5.

You become a **Workspace Admin** of the workspace you create. The new workspace appears in the list with its **Status**, **Members**, **Created**, and **Last Activity**.

> [!NOTE]
> The **Status** column describes the workspace's own setting. It is not the same thing as your own **Private** workspace in Studio.

## Add members and change roles

1.  In **Platform Settings → Workspaces**, click the **⋮** at the end of the workspace's row, then choose **Manage Members**.
2.  In **Edit Workspace**, the **Members** list shows each person and a role badge such as **WORKSPACE\_ADMIN**, **EDITOR**, or **VIEWER**. Click **Add Members**.
3.  In **Add Members To Workspace**, choose a **Workspace Role**, either **Viewer**, **Contributor**, or **Editor**. Click the people to add, then click **Add Members**.
4.  To change a role, click a person's row to select them. Two buttons appear beside **Add Members**: a trash can to remove, and a role button to change the role.
5.  Click the role button. In **Change Role**, choose **Workspace Admin**, **Editor**, **Contributor**, or **Viewer**, then click **Change Role**.

![The Manage Members entry in a workspace row&#39;s menu](/help/img/guide-workspaces-5-row-menu.png)

The row menu: 1 the ⋮ button, 2 Manage Members. The numbers match step 1.

![The Edit Workspace dialog on the Members list](/help/img/guide-workspaces-6-members.png)

Members: 1 the Members section, 2 a member and their role badge, 3 Add Members. The numbers match step 2.

![Add Members To Workspace with the Editor role and one person selected](/help/img/guide-workspaces-7-add-members.png)

Adding people: 1 the role, 2 the person, 3 Add Members. The numbers match step 3.

![A selected member with the role and remove buttons beside Add Members](/help/img/guide-workspaces-8-change-role.png)

With a member selected: 1 the member, 2 change role, 3 remove. The numbers match step 4.

![The Change Role dialog with four roles](/help/img/guide-workspaces-9-role-dialog.png)

Change Role: 1 pick a role, 2 Change Role. The numbers match step 5.

Removing a member asks you to confirm first. You can select several people and add, change, or remove them in one go.

Members are chosen from the people who already have an account. To add someone new to the platform first, see [Users, Groups, and Teams](/platform-settings/users-groups-teams).

### Other places to see and change a workspace

-   In Studio, the gear in a shared workspace opens a menu whose entries depend on your role.
-   **Workspace Info** (Edit Workspace → **General**) shows the **Workspace Name** and **Description**. A **Workspace Admin** (or a System Admin or Data Admin) sees a pencil beside each to change it. Every member also sees **Default workspace**, which makes Studio open this workspace for them; see [Choose the workspace Studio opens on](/studio/overview#choose-the-workspace-studio-opens-on).
-   **Members** shows the member list. Only a **Workspace Admin** (or a System Admin or Security Admin) can add, remove, or change roles. Everyone else sees the list read-only.
-   **Assets** (Editor and above) and **Source** (Contributor and above) list what the workspace uses.
-   **Delete Workspace** is offered to System Admins only. It also exists in the row menu under **Platform Settings → Workspaces**.

![The workspace settings menu with Workspace Info, Members, and Delete Workspace](/help/img/guide-workspaces-12-settings-menu.png)

The gear menu as a System Admin sees it: 1 Workspace Info, 2 Members, 3 Delete Workspace. The numbers match the list above.

## Key Behaviors

-   Your **Private** workspace is yours alone. Nobody else can open what you save there, unless you share an item from it (see [Sharing an app](/studio/sharing-an-app)).
-   A person's tabs and menu entries follow their role in the workspace they are looking at.
-   The creator of a workspace is its first **Workspace Admin**.
-   An administrator can reorder shared workspaces with **Move Up** and **Move Down** in the row menu. The Studio picker follows that order.

## Notes / Limitations

-   The **Add Members To Workspace** dialog does not offer **Workspace Admin**. Add the person first, then use **Change Role**.
-   The member dialogs list people only. Groups are used when you share an item (see [Sharing an app](/studio/sharing-an-app)).

For the administrator's view of the same list, see [Workspaces in Platform Settings](/platform-settings/workspaces).

---
title: "Workspaces"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/workspaces
description: "A workspace groups people and the things they work on: apps, assets, filters and sources all belong to a workspace, and its members can open what is in it. This page is for administrators who create and manage shared workspaces from Platform Settings, then Workspaces. The page is titled Workspace Management."
---

# Workspaces

A workspace groups people and the things they work on: apps, assets, filters and sources all belong to a workspace, and its members can open what is in it. This page is for administrators who create and manage shared workspaces from **Platform Settings**, then **Workspaces**. The page is titled **Workspace Management**.

The list shows every shared workspace in the organization, whether or not you are a member. Each row has a **Workspace Name**, a **Status** (**Public** or **Private**), the number of **Members**, the **Created** date and the **Last Activity**. You can search by name and filter by **Status**.

## Create a workspace

The **Create New Workspace** dialog has three steps: **Basic Info**, **Team** and **Sources**.

1.  Click **Create Workspace**.
2.  On **Basic Info**, enter the **Workspace Name**, up to 100 characters. Tick **Make this workspace public** if every user should be able to access it; leave it unticked for a private workspace. Click **Next**.
3.  On **Team**, select the users to add as viewers. This step is optional. Click **Next**.
4.  On **Sources**, select the sources the workspace should start with. This step is also optional. Click **Create Workspace**.

You become the workspace's administrator automatically. The new workspace appears in the list.

![The Basic Info step with the name, the public option and Next marked](/help/img/guide-ps-workspaces-1-basic-info.png)

![The Sources step with Select all and Create Workspace marked](/help/img/guide-ps-workspaces-2-sources.png)

Creating a workspace. First picture: 1 is the Workspace Name, 2 the public option and 3 Next (steps 1 and 2). Second picture: 1 is Select all and 2 is Create Workspace (step 4).

![The Workspaces list showing the new workspace](/help/img/guide-ps-workspaces-3-list.png)

The Workspaces list after creating a workspace. 1 is Create Workspace and 2 is the new row.

## Manage members

1.  Open the menu of the workspace's row (the three dots at the end of the row, or right-click the row) and choose **Manage Members**. The **Edit Workspace** dialog opens on its members.
2.  The sidebar has four sections: **General**, **Members**, **Assets** and **Sources**. **Members** shows how many people belong to the workspace.
3.  Click **Add Members** to add users, or use the search box to find one. Each member shows a role tag such as **WORKSPACE\_ADMIN**, **EDITOR** or **VIEWER**.

![The Edit Workspace dialog on its Members section with the section, Add Members and a role tag marked](/help/img/guide-ps-workspaces-4-members.png)

The Edit Workspace dialog. 1 is the Members section (step 2), 2 the Add Members button and 3 a member's role tag (step 3).

## Other row actions

| Action | What it does |
| --- | --- |
| **Edit Workspace** | Opens the same dialog on **General**, where the name and description are edited. |
| **Move Up**, **Move Down** | Change the workspace's position in the stored order, which is the order the home page shows. You can also drag a row by its handle. They are disabled while the list is sorted by a column. |
| **Delete Workspace** | After a confirmation, permanently deletes the workspace and all associated data. |

> [!WARNING]
> Deleting a workspace removes it and everything in it. The dialog says the action cannot be undone, and there is no recycle bin.

## Key Behaviors

-   Members' roles apply inside the workspace only; a person's organization-wide role is set under [Users](/platform-settings/users-groups-teams).
-   A public workspace is accessible to all users; a private one only to its members.
-   Changes take effect as soon as you save them.

## Notes / Limitations

-   The list shows shared workspaces. Each person's own private workspace is separate and is not listed here.
-   Only administrators can reach this page.

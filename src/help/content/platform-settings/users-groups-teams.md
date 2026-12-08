---
title: "Users, Groups, and Teams"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/users-groups-teams
description: "The Users section manages the people in your organization. It has three tabs: Users, Groups and Teams. This page is for administrators who invite people, set their organization-wide role and keep the directory tidy. The page is titled User Management."
---

# Users, Groups, and Teams

The Users section manages the people in your organization. It has three tabs: **Users**, **Groups** and **Teams**. This page is for administrators who invite people, set their organization-wide role and keep the directory tidy. The page is titled **User Management**.

## Users tab

The **Users** tab lists every account. Each row shows the person's name and email, their **Global Roles**, their **Status** (**Active** or inactive) and when they were **Last Active**. You can search, and narrow the list with the **Global Roles** and **Status** menus.

### Invite a user

1.  Click **Invite User**. The **Invite User** dialog opens.
2.  Enter the **Email Address**. It must be a valid address.
3.  Choose the **Role**. **User** gives no organization-wide role. The other choices are **System Admin**, **Security Admin** and **Data Admin**.
4.  Click **Send Invitation**. The new account appears in the list straight away, with **Last Active** set to "Never" until the person signs in.

![The Invite User dialog with the email address, the role and Send Invitation marked](/help/img/guide-ps-users-1-invite.png)

![The user list narrowed by search, with Invite User, the search box and the new user marked](/help/img/guide-ps-users-2-list.png)

Inviting a user. First picture: 1 is the Email Address, 2 the Role and 3 Send Invitation. Second picture: 1 is Invite User, 2 the search box and 3 the new user's row.

Llumen emails the person an invitation link that works for seven days. If the email cannot be sent, the dialog says so and points you to the organization's email (SMTP) settings under **Organization**. An invitation is refused when the address already belongs to an account. Under some licenses the number of invited users from outside your organization's email domain is limited; a notice appears in the dialog when you reach the limit.

### Manage a user

Open a user's menu (the three dots at the end of the row, or right-click the row).

1.  **Edit User** opens **Edit User Information**: **Display name**, **Email**, **First name**, **Last name**, **Timezone**, **Avatar** and the **Global role**. Changing the role replaces any role the person held.
2.  **Reset Password** sends the person a password reset email.
3.  **Resend Invitation** appears while the invitation has not been accepted, or has expired. It issues a new seven-day link and cancels the old one.
4.  **Reset two-factor sign-in** is for a person who lost their authenticator app. After you confirm (**Reset**), it removes every authenticator app they set up. They can sign in with their password alone until they set one up again, and they are asked to if your organization requires two-factor sign-in. They add a new app from their profile. Llumen confirms with "Two-factor sign-in was reset for" the person's name, or says they had nothing set up, and the reset is recorded in the audit log. The entry is not offered on your own row: if you lose your own authenticator, ask another administrator. Only system and security administrators can reset.
5.  **Deactivate** suspends the account after a confirmation: the person can no longer sign in. For a deactivated user the menu shows **Activate** instead, which restores access.
6.  **Delete** deactivates the account and clears the person's personal information (name, email, avatar and preferences) while keeping the user record so that content they made stays consistent. It cannot be undone. It is not available for system administrators or for your own account.

Work that runs in a person's name stops with them. When you deactivate or delete someone, a Flow they own no longer runs from a schedule or a webhook, and the ETL Flow refreshes and file-upload schedules they created are switched off. Platform jobs such as asset refreshes are not affected. If you activate the person again, open **Scheduler** and turn each of those jobs back on. A schedule cannot be turned on while its owner is deactivated or deleted.

![A user&#39;s row menu with Edit User, Reset Password, Reset two-factor sign-in, Deactivate and Delete marked](/help/img/guide-ps-users-3-row-menu.png)

A user's row menu. 1 is Edit User, 2 Reset Password, 3 Reset two-factor sign-in, 4 Deactivate and 5 Delete. Resend Invitation, between 2 and 3, appears while the invitation is pending.

> [!WARNING]
> Delete cannot be undone and removes the person's name and email from the record. If you only need to stop someone signing in for a while, use **Deactivate**.

### Global roles

A global role applies across the whole organization. A person with no global role is a regular user, who works inside the workspaces they belong to.

| Role | What it is for |
| --- | --- |
| **System Admin** | Can open every section of Platform Settings, including Organization and Deployment, which other admin roles cannot use. Opens on **Organization**. |
| **Security Admin** | Can open Platform Settings. Opens on **Reporting**. |
| **Data Admin** | Can open Platform Settings. Opens on **Assets**. |

The three admin roles can open Platform Settings; no other role can. Each opens on the section named above, and some sections are further limited by role on the server. For example, only system administrators see **Deployment**. A person's role inside one workspace (for example **WORKSPACE\_ADMIN**, **EDITOR** or **VIEWER**) is separate and set under [Workspaces](/platform-settings/workspaces).

## Groups tab

A group is a named collection of users that you can manage together. The tab lists each group's **Group Name**, **Description**, **Members**, **Status** and **Last Activity**.

### Create a group

1.  Open the **Groups** tab and click **Create Group**. The **Create New Group** dialog has two steps: **Basic Info** and **Add Members**.
2.  Enter the **Group Name** and, optionally, a **Description**. Click **Next**.
3.  Select members, or skip the step and add them later. Click **Finish**.

![The Create New Group dialog with the group name, the description and Next marked](/help/img/guide-ps-users-4-create-group.png)

![The Groups list showing the new group](/help/img/guide-ps-users-5-groups-list.png)

Creating a group. First picture: 1 is the Group Name, 2 the Description and 3 Next (steps 1 and 2). Second picture: 1 is Create Group and 2 is the new group's row.

A group's menu offers **Edit Group**, **Manage Members** and **Delete Group**.

## Teams tab

The **Teams** tab lists teams with their **Team Name**, **Description**, **Members**, **Status** and **Last Activity**. In practice each shared workspace has a team of the same name, so the tab mirrors the workspaces in [Workspaces](/platform-settings/workspaces). **Create Team** adds a new team. A team's menu offers **Edit Team**, **Manage Members** and **Archive Team**.

## Key Behaviors

-   A newly invited user is listed immediately, even before they accept the invitation.
-   Deactivating a user does not remove anything they created; deleting a user clears their personal details but keeps their content. Either one also switches off the scheduled jobs the person owns; see [Scheduler](/platform-settings/scheduled-queries).
-   Role changes and deactivation apply immediately.

## Notes / Limitations

-   Only system and security administrators can invite users and change global roles.
-   If the invitation email cannot be sent, check the SMTP settings under [Organization](/platform-settings/organization).

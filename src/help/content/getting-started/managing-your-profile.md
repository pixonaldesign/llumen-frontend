---
title: "Managing your profile"
summary: "Change your name, tell the AI assistant about yourself, set a new password and manage two-factor sign-in on Account Settings."
type: task
for: "Everyone"
where: "Header → User Profile → Account Settings"
related:
  - getting-started/logging-in
  - findings/ask-llumen
  - getting-started/navigating-the-platform
source: https://staging.llumen.io/help/getting-started/managing-your-profile
---

## Open Account Settings

1. Select **User Profile**, the person icon at the top right of any screen.
2. Choose **Account Settings**.

## Change your name

1. Under **Personal Information**, edit **First Name** and **Last Name**. Llumen shows them together as your display name.
2. Select **Save Changes**.

![The top of Account Settings, with First Name, Last Name, Email, and Role numbered](/help/img/guide-profile-1-account-settings.png)

1 **First Name**, 2 **Last Name**, 3 **Email**, 4 **Role**.

**Email** (3) and **Role** (4), under **Account Information**, are read-only:

- **Email** cannot be changed in the app. The page tells you to contact support.
- **Role** decides what you can do. An administrator changes it.

## Set up two-factor sign-in

The **Two-Factor Sign-In** section lists the authenticator apps you use for sign-in codes, each with its name and the date you added it. With none set up, it reads "You have no authenticator app set up." Once you add an app, every password sign-in asks for a six-digit code from it. Your administrator can also require a code for everyone.

1. Select **Add authenticator app**.
2. In **Add an authenticator app**, scan the QR code with an authenticator app, such as Microsoft Authenticator, Google Authenticator or 1Password. If you cannot scan it, type the key shown instead.
3. Type the six-digit code the app shows and select **Verify and turn on**. The page says "Authenticator app added. You can use it the next time you sign in."

![Account Settings with the Two-Factor Sign-In section and Add authenticator app numbered](/help/img/guide-profile-4-two-factor.png)

1 the **Two-Factor Sign-In** section, 2 **Add authenticator app**.

## Remove an authenticator app

1. Select **Remove** beside the app.
2. If Llumen asks, enter a current code from one of your authenticator apps to confirm it is you.

If your administrator requires two-factor sign-in and you remove your last app, you set up a new one at your next sign-in.

> [!TIP]
> **Lost your phone?**
> Ask a system or security administrator to reset your two-factor sign-in (**Platform Settings → Users**). That removes your authenticator apps, and you add a new one from this page.

## Tell the AI about yourself

**Agent Settings**, further down, holds what the AI assistant should know about you.

1. Under **Context**, describe yourself in your own words. The box suggests what to include: your role or job title, the departments or teams you work with, the kind of data you usually analyze, and how you would like the AI to respond. The box counts your characters.
2. To add a document instead of typing, select **Upload files**. Accepted types: pdf, docx, pptx, xlsx, csv, html, json, xml, md and txt.
3. Use the **Technical details** switch to choose whether the assistant's answers may include technical details. It is on by default.
4. Select **Save Changes**.

![Agent Settings with the section title, the Technical Details switch, Save Changes, and Reset Password numbered](/help/img/guide-profile-2-agent-settings.png)

1 **Agent Settings**, 2 **Technical details**, 3 **Save Changes**, 4 **Reset Password**.

> [!WARNING]
> **Your context goes into every conversation**
> Do not put passwords, private keys, or personal data you are not allowed to share with an AI in it.

## Change your password

You do not need your old password. Signed in, you set a new one directly.

1. At the bottom of Account Settings, select **Reset Password**.
2. Type the new password in **New Password**.
3. Type it again in **Confirm Password**. The eye icons show or hide what you typed.
4. Check the conditions under the fields: the minimum length your administrator set (8 characters by default), a special character if your administrator requires one, and **Passwords must match**.
5. Select **Reset Password** in the dialog, or **Cancel** to leave without changing it.

![The Reset Password dialog with New Password, Confirm Password, and the Reset Password button numbered](/help/img/guide-profile-3-reset-password.png)

1 **New Password**, 2 **Confirm Password**, 3 **Reset Password**.

If you cannot sign in at all, use **Forgot password?** on the sign-in page. See [Logging in](/help/getting-started/logging-in#reset-a-forgotten-password).

## Sign out or go back

At the bottom of the page, **Sign Out** signs you out and **Back to Dashboard** returns you to the start page.

## Key behaviors

- **Save Changes covers name, context and Technical details.** Authenticator apps are added and removed straight away; they are not part of **Save Changes**.
- **Sign-out clears view settings, not your default workspace.** Signing out clears the view settings Llumen remembered on this browser. A default workspace you chose for Studio is kept, because it is saved with your profile (see [Studio](/help/studio/overview#choose-the-workspace-studio-opens-on)).
- **No language or notification settings.** The page does not offer them, and the sign-in email cannot be changed in the app.

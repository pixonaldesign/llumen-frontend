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

```walkthrough
{
  "label": "Change your name",
  "steps": [
    {
      "t": "Edit your name",
      "d": "Under **Personal Information**, edit **First Name** and **Last Name**. Llumen shows them together as your display name. **Email** and **Role** are read-only.",
      "img": "guide-profile-1-account-settings.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [24.03, 29.67, 25.76, 9.2], "t": "**First Name**"},
        {"b": [50.28, 29.67, 25.69, 9.2], "t": "**Last Name**"},
        {"b": [24.03, 46.44, 51.94, 9.3], "t": "**Email**, read-only"},
        {"b": [24.03, 60.44, 51.94, 9.3], "t": "**Role**, read-only"}
      ]
    },
    {
      "t": "Save",
      "d": "Scroll down and select **Save Changes**.",
      "img": "guide-profile-2-agent-settings.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [24.03, 68.89, 37.08, 6.0], "t": "**Save Changes**"}
      ]
    }
  ]
}
```

**Email** and **Role**, under **Account Information**, are read-only:

- **Email** cannot be changed in the app. The page tells you to contact support.
- **Role** decides what you can do. An administrator changes it.

## Set up two-factor sign-in

The **Two-Factor Sign-In** section lists the authenticator apps you use for sign-in codes, each with its name and the date you added it. With none set up, it reads "You have no authenticator app set up." Once you add an app, every password sign-in asks for a six-digit code from it. Your administrator can also require a code for everyone.

1. Select **Add authenticator app**.
2. In **Add an authenticator app**, scan the QR code with an authenticator app, such as Microsoft Authenticator, Google Authenticator or 1Password. If you cannot scan it, type the key shown instead.
3. Type the six-digit code the app shows and select **Verify and turn on**. The page says "Authenticator app added. You can use it the next time you sign in."

```shot
{
  "img": "guide-profile-4-two-factor.png",
  "alt": "Account Settings with the Two-Factor Sign-In section and Add authenticator app",
  "w": 1440,
  "h": 1300,
  "p": [
    {"b": [24.03, 52.54, 51.94, 13.5], "t": "The **Two-Factor Sign-In** section lists your authenticator apps."},
    {"b": [24.03, 67.08, 11.18, 3.85], "t": "**Add authenticator app** opens **Add an authenticator app**."}
  ]
}
```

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

```shot
{
  "img": "guide-profile-2-agent-settings.png",
  "alt": "Agent Settings with the Context box, Upload files, the Technical details switch and Save Changes",
  "w": 1440,
  "h": 900,
  "p": [
    {"b": [24.03, 12.67, 51.94, 4.22], "t": "**Agent Settings** holds what the AI assistant should know about you."},
    {"b": [24.5, 18.4, 51.0, 30.0], "t": "**Context**: describe yourself in your own words."},
    {"b": [26.2, 49.9, 29.7, 3.7], "t": "**Upload files** adds a document instead."},
    {"b": [24.03, 57.6, 51.94, 3.9], "t": "**Technical details** lets answers include technical details."},
    {"b": [24.03, 68.89, 37.08, 6.0], "t": "**Save Changes** saves your name, context and **Technical details**."}
  ]
}
```

> [!WARNING]
> **Your context goes into every conversation**
> Do not put passwords, private keys, or personal data you are not allowed to share with an AI in it.

## Change your password

You do not need your old password. Signed in, you set a new one directly.

```walkthrough
{
  "label": "Change your password",
  "steps": [
    {
      "t": "Open the dialog",
      "d": "At the bottom of Account Settings, select **Reset Password**.",
      "img": "guide-profile-2-agent-settings.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [61.25, 68.89, 8.82, 5.11], "t": "**Reset Password**"}
      ]
    },
    {
      "t": "Type the new password",
      "d": "Type the new password in **New Password**, then again in **Confirm Password**. The eye icons show or hide what you typed. Check the conditions under the fields: the minimum length your administrator set (8 characters by default), a special character if your administrator requires one, and **Passwords must match**.",
      "img": "guide-profile-3-reset-password.png",
      "w": 512,
      "h": 462,
      "p": [
        {"b": [6.45, 29.44, 87.11, 12.12], "t": "**New Password**"},
        {"b": [6.45, 48.05, 87.11, 12.12], "t": "**Confirm Password**"},
        {"b": [7.8, 62.1, 39.8, 14.5], "t": "The conditions"}
      ]
    },
    {
      "t": "Confirm",
      "d": "Select **Reset Password** in the dialog, or **Cancel** to leave without changing it.",
      "img": "guide-profile-3-reset-password.png",
      "w": 512,
      "h": 462,
      "p": [
        {"b": [63.87, 81.17, 29.69, 11.69], "t": "**Reset Password**"},
        {"b": [41.8, 82.7, 21.9, 8.7], "t": "**Cancel**"}
      ]
    }
  ]
}
```

If you cannot sign in at all, use **Forgot password?** on the sign-in page. See [Logging in](/help/getting-started/logging-in#reset-a-forgotten-password).

## Sign out or go back

At the bottom of the page, **Sign Out** signs you out and **Back to Dashboard** returns you to the start page.

## Key behaviors

- **Save Changes covers name, context and Technical details.** Authenticator apps are added and removed straight away; they are not part of **Save Changes**.
- **Sign-out clears view settings, not your default workspace.** Signing out clears the view settings Llumen remembered on this browser. A default workspace you chose for Studio is kept, because it is saved with your profile (see [Studio](/help/studio/overview#choose-the-workspace-studio-opens-on)).
- **No language or notification settings.** The page does not offer them, and the sign-in email cannot be changed in the app.

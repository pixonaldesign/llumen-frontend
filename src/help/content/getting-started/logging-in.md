---
title: "Logging in"
summary: "Sign in to Llumen in your browser, with a password, single sign-on or a two-factor code, and reset a forgotten password."
type: task
for: "Everyone"
where: "Your organization's Llumen address, in a web browser"
related:
  - getting-started/navigating-the-platform
  - getting-started/managing-your-profile
  - getting-started/onboarding
source: https://staging.llumen.io/help/getting-started/logging-in
---

Llumen runs in a web browser. There is nothing to install.

## Before you start

- **An invitation** from your administrator. Accounts are by invitation; there is no public sign-up link. You set up your account from the invitation, and if your organization requires two-factor sign-in, Llumen asks you to set up an authenticator app after you choose your password.
- **Your organization's Llumen address**, from your administrator.

## Sign in

```walkthrough
{
  "label": "Sign in",
  "steps": [
    {
      "t": "Email",
      "d": "Open your organization's Llumen address. If you are not signed in, you land on the sign-in page. Type your **Email**.",
      "img": "guide-login-1-form.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [37.36, 50.56, 25.28, 5.89], "t": "**Email**"}
      ]
    },
    {
      "t": "Password",
      "d": "Type your **Password**. It must be at least 8 characters and is case-sensitive. The eye icon at the end of the field shows or hides what you typed.",
      "img": "guide-login-1-form.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [37.36, 59.22, 25.28, 5.89], "t": "**Password**"}
      ]
    },
    {
      "t": "Sign in",
      "d": "Select **Sign in**. The button stays disabled until both fields are valid. Forgot your password? Select **Forgot password?** and see [Reset a forgotten password](#reset-a-forgotten-password).",
      "img": "guide-login-1-form.png",
      "w": 1440,
      "h": 900,
      "p": [
        {"b": [37.36, 65.33, 25.28, 5.6], "t": "**Sign in**"},
        {"b": [37.9, 71.0, 9.6, 3.8], "t": "**Forgot password?**"}
      ]
    }
  ]
}
```

You land on **Findings**, the start page. If you opened a shared link before you signed in, Llumen takes you to that link instead.

## Sign in with your organization's account

If your administrator has set up single sign-on, extra buttons appear under **Sign in**, such as **Sign in with** followed by the name of your identity provider. Select one to sign in through that provider instead of typing a password.

There can be several of these buttons, under **or continue with**. An administrator can rename a button or give it a logo and a colour, and turns them on under **Platform Settings → Security**. If you expect a single sign-on button and do not see one, ask your administrator.

## Enter a two-factor code

Llumen asks for a code after your password if you use an authenticator app, or if your administrator requires two-factor sign-in for password users.

1. Sign in with your **Email** and **Password** as usual.
2. On the **Two-factor sign-in** page, open your authenticator app and type the six-digit code it shows for Llumen into **Code from your authenticator app**.
3. Select **Verify**.

If you do not have an authenticator app yet, the page is called **Set up two-factor sign-in**:

1. Scan the QR code with an authenticator app, such as Microsoft Authenticator, Google Authenticator or 1Password. If you cannot scan it, type the key shown under the code instead.
2. Enter the six-digit code and select **Verify and turn on**.

**Sign out** on this page returns you to the sign-in page. To add or remove authenticator apps later, see [Managing your profile](/help/getting-started/managing-your-profile#set-up-two-factor-sign-in).

> [!NOTE]
> **Single sign-on skips the Llumen code**
> People who sign in with a single sign-on button are not asked for a code by Llumen. Their identity provider handles that step.

## Reset a forgotten password

1. On the sign-in page, select **Forgot password?**.
2. Enter your email address and select **Send reset link**. Llumen emails you a link, when email delivery is set up for your organization. **Back to Sign in** returns you to the sign-in page.
3. Open the link in the email and choose a new password.

![The Forgot password page](/help/img/forgot-password-view.png)

If your organization requires two-factor sign-in, Llumen asks for a code from your authenticator app before you choose the new password, then brings you back to the new-password page. If you have not set up an app yet, it shows the setup screen first.

If a reset link is invalid or has expired, the **Invalid Reset Link** page appears. Select **Request New Reset Link** to ask for another one.

![The Invalid Reset Link page with the Request New Reset Link and Back to Sign In buttons](/help/img/reset-password-view.png)

Already signed in and only want to change your password? Use **Reset Password** on your account page. See [Managing your profile](/help/getting-started/managing-your-profile#change-your-password).

## Fix sign-in problems

| Problem | What to do |
| --- | --- |
| The sign-in fails | Check your email and password. Passwords are case-sensitive. |
| The password field shows an error | A password must be at least 8 characters. |
| A single sign-on button leads to an error page | Tell your administrator. The provider's settings may need a check. |
| Your account is not recognized | Ask your administrator to invite you. |
| No reset email arrives | Check your spam folder. Reset emails go through the mail server your Llumen installation was set up with. If none arrive, ask your administrator or IT team to check it. |
| You are sent back to the sign-in page without selecting Logout | Your session ended: you signed out in another tab, your account was deactivated, or your organization upgraded Llumen. Sign in again. |
| The two-factor code is refused | Type the code your authenticator app shows at that moment. |
| You lost the phone with your authenticator app | Ask a system or security administrator to reset your two-factor sign-in. See [Users, Groups, and Teams](/help/platform-settings/users-groups-teams). |

## Key behaviors

- **Signing out clears this browser.** **Logout** is in the profile menu. It clears what this browser remembered for you, so the next person on the same computer starts clean. Your board and account settings are kept with your account. On a shared computer, use **Logout** when you are done.
- **Plain sign-in page after a session ends.** After you sign out, or when your session ends another way, Llumen shows the plain sign-in page.
- **Options vary by organization.** Single sign-on buttons and two-factor sign-in appear only when an administrator has turned them on.

---
title: "Logging In"
section: "Getting Started"
source: https://staging.llumen.io/help/getting-started/logging-in
description: "Llumen runs in a web browser. There is nothing to install. Your administrator gives you the address of your organization's Llumen and invites you to create an account."
---

# Logging In

Llumen runs in a web browser. There is nothing to install. Your administrator gives you the address of your organization's Llumen and invites you to create an account.

## Sign in

1.  Open your organization's Llumen address in your browser. If you are not signed in, you land on the sign-in page.
2.  Type your **Email**.
3.  Type your **Password**. It must be at least 8 characters, and it is case-sensitive. Click the eye icon at the end of the field to show or hide what you typed.
4.  Click **Sign in**. The button stays disabled until both fields are valid.

If you forgot your password, click **Forgot password?** (4) and follow the steps in [Reset a forgotten password](#reset-a-forgotten-password).

![The sign-in page with the Email field, the Password field, the Sign in button, and Forgot password? numbered](/help/img/guide-login-1-form.png)

The sign-in page. The numbers match the steps above.

## Sign in with your organization's account

If your administrator has set up single sign-on, extra buttons appear under **Sign in**, such as **Sign in with** followed by the name of your identity provider. Click one to sign in through that provider instead of typing a password.

There can be several of these buttons, under **or continue with**. An administrator can rename a button or give it a logo and a colour. Administrators turn them on under **Platform Settings → Security**. If you expect a single sign-on button and do not see one, ask your administrator.

## Two-factor sign-in

If you use an authenticator app, or your administrator requires two-factor sign-in for password users, Llumen asks for a code after your password.

1.  Sign in with your **Email** and **Password** as usual.
2.  On the **Two-factor sign-in** page, open your authenticator app and type the six-digit code it shows for Llumen into **Code from your authenticator app**.
3.  Click **Verify**.

If you do not have an authenticator app yet, the page is called **Set up two-factor sign-in**. Scan the QR code with an authenticator app, such as Microsoft Authenticator, Google Authenticator or 1Password. If you cannot scan it, type the key shown under the code instead. Then enter the six-digit code and click **Verify and turn on**.

**Sign out** on this page returns you to the sign-in page. People who sign in with a single sign-on button are not asked for a code by Llumen, because their identity provider handles that step. If you reset a forgotten password from the email link, Llumen asks for your code first and then lets you choose the new password.

You can add or remove authenticator apps on your account page. See [Managing Your Profile](/getting-started/managing-your-profile#set-up-two-factor-sign-in).

## After you sign in

You land on **Findings**, the start page. If you opened a link that was shared with you before you signed in, Llumen takes you to that link instead.

## Getting an account

Llumen accounts are by invitation. An administrator invites you, and you set up your account from the invitation. There is no public sign-up link on the sign-in page. After you choose your password from the invitation, Llumen asks you to set up an authenticator app first if your organization requires two-factor sign-in. See [Two-factor sign-in](#two-factor-sign-in).

## Reset a forgotten password

1.  On the sign-in page, click **Forgot password?**.
2.  Enter your email address and click **Send reset link**. Llumen sends you an email with a link, when email delivery is set up for your organization. **Back to Sign in** returns you to the sign-in page.
3.  Open the link in the email and choose a new password.

If your organization requires two-factor sign-in, Llumen asks for a code from your authenticator app before it lets you choose the new password, and then brings you back to the new-password page. If you have not set up an app yet, it shows the setup screen first.

![The Forgot password page](/help/img/forgot-password-view.png)

The Forgot password page.

![The Invalid Reset Link page with the Request New Reset Link and Back to Sign In buttons](/help/img/reset-password-view.png)

If a reset link is invalid or has expired, this page appears. Click Request New Reset Link to ask for another one.

If you are already signed in and only want to change your password, use **Reset Password** on your account page instead. See **[Managing Your Profile](/getting-started/managing-your-profile)**.

## Common sign-in problems

| Problem | What to do |
| --- | --- |
| The sign-in fails | Check your email and password. Passwords are case-sensitive. |
| The password field shows an error | A password must be at least 8 characters. |
| A single sign-on button leads to an error page | Tell your administrator. The provider's settings may need a check. |
| Your account is not recognized | Ask your administrator to invite you. |
| No reset email arrives | Check your spam folder. Password-reset emails are sent through the mail server your Llumen installation was set up with. If none arrive, ask your administrator or IT team to check it. |
| You are sent back to the sign-in page without clicking Logout | Your session ended: you signed out in another tab, your account was deactivated, or your organization upgraded Llumen. Sign in again. |
| The two-factor code is refused | Open your authenticator app and type the code it shows at that moment. |
| You lost the phone with your authenticator app | Ask a system or security administrator to reset your two-factor sign-in. See [Users, Groups, and Teams](/platform-settings/users-groups-teams). |

## Key Behaviors

-   Signing out is under **Logout** in the profile menu.
-   When you sign out, Llumen clears what this browser remembered for you, so the next person who signs in on the same computer starts clean. Your board and account settings are kept with your account. After you sign out, and when your session ends in another way, Llumen shows the plain sign-in page. On a shared computer, use **Logout** when you are done.
-   After your password, Llumen may ask for a six-digit code from an authenticator app.
-   Single sign-on buttons appear only when an administrator has turned them on.

## Notes / Limitations

-   Some options vary with how your organization has set up Llumen.

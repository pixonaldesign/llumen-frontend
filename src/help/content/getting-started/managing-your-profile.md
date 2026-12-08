---
title: "Managing Your Profile"
section: "Getting Started"
source: https://staging.llumen.io/help/getting-started/managing-your-profile
description: "Your account page is where you change your name, tell the AI assistant about yourself, choose how technical its answers are, set a new password, and manage your two-factor sign-in. The page is called Account Settings."
---

# Managing Your Profile

Your account page is where you change your name, tell the AI assistant about yourself, choose how technical its answers are, set a new password, and manage your two-factor sign-in. The page is called **Account Settings**.

## Open Account Settings

1.  Click **User Profile**, the person icon at the top right of any screen.
2.  Choose **Account Settings**.

## Change your name

1.  Open **Account Settings**.
2.  Edit **First Name** and **Last Name** under **Personal Information**. Llumen shows them together as your display name.
3.  Click **Save Changes**.

Under **Account Information** you can see your **Email** and your **Role**, but you cannot change them here:

-   **Email** cannot be changed in the app. The page tells you to contact support if you need to update it.
-   **Role** decides what you can do. An administrator changes it; the page tells you to contact one.

![The top of Account Settings, with First Name, Last Name, Email, and Role numbered](/help/img/guide-profile-1-account-settings.png)

The top of Account Settings. The numbers match First Name, Last Name, Email, and Role in that order.

## Set up two-factor sign-in

The **Two-Factor Sign-In** section lists the authenticator apps you use for sign-in codes. Each row shows the app's name and the date you added it. With none set up, it reads "You have no authenticator app set up." An authenticator app on your phone gives a six-digit code to enter after your password. Once you add one, every password sign-in asks for a code from it. Your administrator can also require a code for everyone.

1.  Click **Add authenticator app**.
2.  In **Add an authenticator app**, scan the QR code with your authenticator app, such as Microsoft Authenticator, Google Authenticator or 1Password. If you cannot scan it, type the key shown instead.
3.  Type the six-digit code the app shows and click **Verify and turn on**. The page says "Authenticator app added. You can use it the next time you sign in."

To remove an app, click **Remove** beside it. If Llumen asks, enter a current code from one of your authenticator apps to confirm it is you. If your administrator requires two-factor sign-in and you remove your last app, you set up a new one at your next sign-in.

**Lost your phone?** Ask a system or security administrator to reset your two-factor sign-in (**Platform Settings → Users**). That removes your authenticator apps, and you add a new one from this page.

![Account Settings with the Two-Factor Sign-In section and Add authenticator app numbered](/help/img/guide-profile-4-two-factor.png)

The Two-Factor Sign-In section: 1 its heading, 2 Add authenticator app. The numbers match step 1 above.

## Tell the AI about yourself

Further down, **Agent Settings** holds what the AI assistant should know about you.

1.  Under **Context**, describe yourself in your own words. The box suggests what to include: your role or job title, the departments or teams you work with, the kind of data you usually analyze, and how you would like the AI to respond. Llumen includes this context in every conversation you have with the assistant, and the box counts your characters.
2.  To add a document instead of typing, click **Upload files**. The accepted types are pdf, docx, pptx, xlsx, csv, html, json, xml, md, and txt.
3.  Use the **Technical details** switch to choose whether the assistant's answers may include technical details. It is on by default.
4.  Click **Save Changes**.

![Agent Settings with the section title, the Technical Details switch, Save Changes, and Reset Password numbered](/help/img/guide-profile-2-agent-settings.png)

Agent Settings and the buttons at the bottom of the page. The numbers are: 1 Agent Settings, 2 Technical details, 3 Save Changes, 4 Reset Password.

> [!CAUTION]
> Your context is included in every conversation with the assistant. Do not put passwords, private keys, or personal data you are not allowed to share with an AI in it.

## Change your password

You do not need your old password. Signed in, you set a new one directly.

1.  At the bottom of Account Settings, click **Reset Password**.
2.  Type the new password in **New Password**.
3.  Type it again in **Confirm Password**. The eye icons at the end of the fields show or hide what you typed.
4.  Check the conditions under the fields: the minimum length your administrator set (8 characters by default), a special character if your administrator requires one, and **Passwords must match**.
5.  Click **Reset Password** in the dialog. Click **Cancel** to leave without changing it.

![The Reset Password dialog with New Password, Confirm Password, and the Reset Password button numbered](/help/img/guide-profile-3-reset-password.png)

The Reset Password dialog. The numbers match steps 2, 3, and 5.

If you cannot sign in at all, use **Forgot password?** on the sign-in page instead. See **[Logging In](/getting-started/logging-in)**.

## Sign out or go back

At the bottom of the page, **Sign Out** signs you out and **Back to Dashboard** returns you to the start page. Signing out also clears the view settings Llumen remembered on this browser. A default workspace you chose for Studio is kept, because it is saved with your profile (see [Studio](/studio/overview#choose-the-workspace-studio-opens-on)).

## Key Behaviors

-   **Save Changes** saves your name, your context, and the **Technical details** setting.
-   Authenticator apps are added and removed straight away. They are not part of **Save Changes**.
-   Your email and role are read-only here.

## Notes / Limitations

-   Changing the sign-in email is not available in the app.
-   The page does not offer language or notification settings.

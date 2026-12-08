---
title: "Security"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/security
description: "The Security section holds three settings that apply to the whole organization Authentication, Sharing and File Uploads. Mapbox, email (SMTP) and organization branding are under Organization, not here."
---

# Security

The Security section holds three settings that apply to the whole organization: how people sign in, which share links are out in the world, and how large an uploaded file may be. This page is for administrators. It has three tabs: **Authentication**, **Sharing** and **File Uploads**. Mapbox, email (SMTP) and organization branding are under [Organization](/platform-settings/organization), not here.

## Authentication tab

The tab lists the ways people can sign in. Each provider is a card with an **Enabled** or **Disabled** badge, a switch and an arrow that expands its settings. **Email** (password sign-in) is always first. Single sign-on providers follow, each with its type and short name under its name, for example "Microsoft Entra ID · azure". Llumen starts with one provider of each kind: **Azure**, **Google** and **OpenID Connect**. You can add more.

1.  Open **Platform Settings**, then **Security**. The **Authentication** tab opens first.
2.  Click a provider's name to expand its settings. Clicking the name does not change anything; the switch turns the provider on or off.
3.  Fill in or review the fields (see below).
4.  Click **Save** at the foot of the expanded provider.

A provider cannot be switched on until the fields its sign-in needs are filled in: the **Application (Client) ID** for Azure, at least one **Client ID** for Google, and the **Client ID** and **Provider URL** for OpenID Connect. Hover over the dimmed switch to see what is missing.

![The Authentication tab with the tab, the email password settings, the Azure row and Save marked](/help/img/guide-ps-security-1-authentication.png)

The Authentication tab with the Email provider expanded. 1 is the tab, 2 Add Provider, 3 the Minimum Password Length, 4 the Two-Factor Sign-In switch, 5 the Azure provider row and 6 Save.

| Provider | Fields |
| --- | --- |
| **Email** | **Minimum Password Length** (8 to 72 characters) and **Password Requirements**: **Require uppercase letter**, **Require lowercase letter**, **Require number**, **Require special character**. **Two-Factor Sign-In**: the switch **Require two-factor sign-in for password users** (see below). One-time code expiry and length use system defaults and cannot be changed here. |
| **Azure** | **Display Name**, **Application (Client) ID**, **Client Secret**, **Tenant URL** (`https://login.microsoftonline.com/{tenant-id}/v2.0`) and a read-only **Callback URL** with a copy button. |
| **Google** | **Display Name**, **Client IDs** (one or more, separated by commas), **Client Secret** and the **Callback URL**. |
| **OpenID Connect** | **Display Name**, **Client ID**, **Client Secret**, **Provider URL** (the issuer URL; Llumen finds the endpoints through `/.well-known/openid-configuration`) and the **Callback URL**. |

Register the **Callback URL** shown in each provider's settings with that identity provider. Azure, Google and OpenID Connect also have a **Button Appearance** section: **Button Label** (overrides the default text on the login page), **Button Logo** (JPEG, PNG, SVG or WebP up to 2 MB, shown 20 px high; SVG or PNG is recommended) and **Button Background Color**, with a preview. **Upload logo** adds a logo, the small **×** on the preview removes it, and **Reset to default** restores the original.

A stored client secret is never shown again. The field says "Secret stored. Leave blank to keep it"; type a new value only to replace it.

For Microsoft Entra and other OpenID Connect providers, a person whose Llumen account already exists can sign in only when the provider marks the email address as verified, or when the same provider account created or has already signed in to that Llumen account. For Entra, add the optional ID-token claims `email` and `xms_edov` to the app registration.

> [!WARNING]
> Keep at least one sign-in method enabled that people can actually use. Switching off every provider stops people signing in.

### Add a provider

Use **Add Provider** when you need another identity provider, for example a second OpenID Connect provider for contractors.

1.  Click **Add Provider**.
2.  In **Add sign-in provider**, choose the **Type**: **Microsoft Entra ID**, **Google** or **OpenID Connect**.
3.  Enter a **Display Name**, such as "Contractors", and a **Slug**. The slug is 2 to 31 lowercase letters, digits and hyphens, and starts with a letter. It cannot be changed later, because it is part of the provider's **Callback URL**: `<your Llumen address>/auth/<slug>/callback`. Register that address as the redirect URI at the identity provider.
4.  Click **Add**. The new provider starts switched off, and its settings open. Fill them in, click **Save**, then switch it on.

![The Add Sign-In Provider dialog with the type, display name, slug, callback URL and Add button marked](/help/img/guide-ps-security-4-add-provider.png)

The Add Sign-In Provider dialog. 1 is the Type, 2 the Display Name, 3 the Slug, 4 the Callback URL and 5 Add. The numbers match the steps above.

Each enabled provider gets its own button on the sign-in page, labelled with its **Button Label** or, if that is empty, "Sign in with" and its display name.

### Delete a provider

Expand the provider, click **Delete** next to **Save**, and confirm in **Delete sign-in provider**. People who signed in with it can no longer use it. Their Llumen accounts are kept. Every provider except **Email** can be deleted.

### Require two-factor sign-in

On the **Email** card, **Require two-factor sign-in for password users** makes everyone who signs in with a password also enter a six-digit code from an authenticator app. People without an app set one up at their next sign-in. The requirement includes you, so keep your phone to hand. When you switch it on, Llumen asks you to confirm in **Require two-factor sign-in**. Click **Turn on**, then **Save**. Turning it off does not ask.

![The Require two-factor sign-in confirmation with its title and the Turn on button marked](/help/img/guide-ps-security-5-require-two-factor.png)

The confirmation that appears when you switch the requirement on: 1 its title, 2 Turn on.

Single sign-on users are not affected, because their identity provider handles the second step. Anyone who has set up an authenticator app is asked for a code even when this switch is off. If a person loses their app, an administrator can reset it under [Users, Groups, and Teams](/platform-settings/users-groups-teams#manage-a-user).

## Sharing tab

The **Sharing** tab lists every share link in the organization, so an administrator can see what is shared outside the workspace and revoke a link. It does not set sharing rules.

-   The tabs across the top filter by state: **All**, **Active**, **Expired** and **Revoked**, each with a count.
-   Search by title or issuer, narrow by type (**All Types**, for example **App**) and by permission (**All Permissions**, for example **View**), or choose a From and To date. The clear button resets the filters; the refresh button reloads the list.
-   Each row shows the **Entity** (its title, type and id), who it was **Created By**, the **Permission**, the **Status**, how many times it was **Accessed**, when it was **Created** and when it **Expires**. Open the access count to see the IP address, user agent and time of each visit.
-   **Revoke** ends a link at once.

![The Sharing tab with the status tabs, the search box and the two filter menus marked](/help/img/guide-ps-security-2-sharing.png)

The Sharing tab. 1 is the Active status tab, 2 the search box, 3 the type menu and 4 the permission menu.

## File Uploads tab

This tab sets the largest file people can upload to a source or attach in chat.

1.  Open the **File Uploads** tab.
2.  By default the limit is 100 MB, shown as the **Effective limit**. To raise it, switch on **Allow large file uploads**.
3.  Set the new limit with the slider or type a value in MB. It can be between 100 MB and 1 GB (1,024 MB).
4.  Click **Save**.

![The File Uploads tab with the large uploads switch, the effective limit and Save marked](/help/img/guide-ps-security-3-file-uploads.png)

The File Uploads tab. 1 is the Allow large file uploads switch, 2 the Effective limit and 3 Save. The numbers follow the steps above.

See [Supported file formats](/uploads/formats) for the file types and what happens to a file after it is uploaded.

## Key Behaviors

-   A provider's button text, logo and color replace the defaults on the login page once the provider is enabled and saved.
-   Each provider's callback address ends in its slug, so a provider you add needs its own redirect address registered with the identity provider.
-   The upload limit is for the whole organization and covers source uploads and chat attachments.

## Notes / Limitations

-   The guardrail that protects confidential data in AI conversations has no setting here. See [Data Protection Guardrail](/platform-settings/data-protection-guardrail).

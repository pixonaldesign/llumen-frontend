---
title: "First-time organization setup"
summary: "Administrators complete the onboarding wizard before anyone else signs in. It sets up the admin account, email, license, workspaces, users, AI models and maps."
type: tutorial
for: "System administrators"
where: "`/onboarding`"
skipIf: "Pixonal set up your organization"
related:
  - getting-started/logging-in
  - getting-started/navigating-the-platform
source: https://staging.llumen.io/help/getting-started/onboarding
---

## Before you start

- **License file or key** (self-hosted and keyed editions).
- **SMTP server details**: host, port, username, password.
- **Mapbox access token**.
- **API key** for at least one AI model provider.

## Run the wizard

Select a step to see its screen. Optional steps have a **Skip** button and can be completed later in Platform settings.

```walkthrough
{
  "label": "Onboarding wizard walkthrough",
  "ratio": "780 / 690",
  "steps": [
    { "t": "Open the wizard", "d": "Go to /onboarding, or use the link from your installer.", "img": "walkthrough/wz-wizard-view.jpg", "p": [[50, 70.3, "Select Get Started. To restore instead, select Or restore from backup below it."]] },
    { "t": "Admin account", "d": "Create the first system administrator.", "img": "walkthrough/wz-step-01-create-admin.jpg", "p": [[78.1, 85.7, "Select Create Admin Account."]] },
    { "t": "Organization", "d": "Name the organization shown across Llumen. Logo is optional.", "img": "walkthrough/wz-step-02-organization.jpg", "p": [[80.8, 85.9, "Select Save & Continue."]] },
    { "t": "SMTP", "o": true, "d": "Outbound email for invitations and share notifications.", "img": "walkthrough/wz-step-03-smtp.jpg", "p": [[79.1, 87.8, "Select Save SMTP Settings."], [61.3, 87.8, "Skip if you do not have the details. Invitations are not sent until SMTP is set."]] },
    { "t": "License", "o": true, "d": "Upload a license file or paste the key.", "img": "walkthrough/wz-step-04-license.jpg", "p": [[50, 54.2, "Drop the license file here, or switch to Manual Input."], [64.5, 85.8, "Skip if your edition does not need a license."]] },
    { "t": "Workspaces", "o": true, "d": "Create the first workspaces: teams, departments or projects.", "img": "walkthrough/wz-step-05-workspaces.jpg", "p": [[79.2, 85.7, "Select Create Workspaces."]] },
    { "t": "Invite users", "o": true, "d": "Send invitations to colleagues, with a role for each.", "img": "walkthrough/wz-step-06-invite-users.jpg", "p": [[80.5, 86.5, "Select Send Invitations. It is enabled after you add a user."]] },
    { "t": "Groups", "o": true, "d": "Create directory groups for access management.", "img": "walkthrough/wz-step-07-groups.jpg", "p": [[81.4, 88.6, "Select Create Groups."]] },
    { "t": "AI models", "o": true, "d": "Add provider keys and assign models to agent groups.", "img": "walkthrough/wz-step-08-ai-models.jpg", "p": [[83.8, 94.5, "Select Continue."]] },
    { "t": "Mapbox", "o": true, "d": "Mapbox token, default style and map position.", "img": "walkthrough/wz-step-09-mapbox.jpg", "p": [[78.2, 85.7, "Select Save Mapbox Settings."]] },
    { "t": "Geography", "o": true, "d": "Countries used for boundary data and scoped analysis.", "img": "walkthrough/wz-step-10-geography.jpg", "p": [[80.5, 86.5, "Select the countries, then Import Countries."]] },
    { "t": "Complete", "d": "Confirms the organization is ready for sign-ins.", "img": "walkthrough/wz-step-12-complete.jpg", "p": [[80.4, 85.7, "Select Go To Dashboard."]] }
  ]
}
```

> [!WARNING]
> **Some steps are validated by the server**
> Next stays disabled until the server accepts the values. Check what you entered if a step does not advance.

## Restore from a backup

Use this for disaster recovery or migration. On the welcome screen, select **Or restore from backup**, upload the encrypted backup, review the entities, resolve collisions and confirm.

> [!NOTE]
> **A safety backup is created first**
> The restore can create a backup of the current data before it applies the imported data. The confirm screen shows the default for your version.

Full details: [Backup and restore](/help/platform-settings/backup-and-restore).

## Key behaviors

- **License gating.** Without a valid license (when required), advanced features stay locked after onboarding.
- **SMTP dependency.** Invitation emails are not delivered until SMTP works. Test with a real mailbox. Password reset emails use the same mail settings.
- **Single sign-on.** Email changes for the first admin go through the sign-in service or your identity provider. Onboarding cannot bypass SSO if it is enforced later.

> [!TIP]
> **Every step can be changed later**
> Each wizard step has a matching page in Platform settings.

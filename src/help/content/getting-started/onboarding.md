---
title: "First-Time Organization Setup"
section: "Getting Started"
source: https://staging.llumen.io/help/getting-started/onboarding
description: "This page helps you complete this part of your Llumen setup confidently so you can keep moving without guesswork."
---

# First-Time Organization Setup

This page helps you complete this part of your Llumen setup confidently so you can keep moving without guesswork.

## Overview

When Llumen is installed for a **new organization** (or you are joining a **greenfield** tenant), administrators complete an **onboarding wizard** at `/onboarding`. The wizard collects license material, SMTP settings, Mapbox defaults, and other controls needed before everyday authors sign in.

> [!NOTE]
> If your organization was provisioned for you by Pixonal, onboarding may already be finished—you can skip this page unless you are rebuilding a self-hosted instance.

## How to Use

### Start the wizard

1.  Navigate to **`/onboarding`** in the browser (or follow the link your installer provides).
2.  On the welcome screen, click **Get Started** for a new platform, or the **Or restore from backup** link underneath it:
    -   **Get Started** walks through creating the first admin, organization profile, email delivery, license, workspaces, invites, groups, AI model assignments, Mapbox keys, geography scope, and a completion screen.
    -   **Restore from backup** guides you through uploading an encrypted backup, reviewing entities, resolving collisions, confirming restore, and viewing results—intended for disaster recovery or migration.

You should see a screen like this at this stage:

![Onboarding Wizard View](/help/img/onboarding-wizard-view.png)

Onboarding Wizard View

### Fresh path (typical order)

| Step | Purpose |
| --- | --- |
| Admin account | Create the first **system administrator** user. |
| Organization | Name the tenant that appears across the UI. |
| SMTP | Configure outbound email for invitations and share notifications. |
| License | Upload a license file or paste key material (self-hosted / keyed editions). |
| Workspaces | Seed initial workspaces (teams, departments, or projects). |
| Invite users | Send invitations to colleagues. |
| Groups | Create directory groups for easier access management. |
| AI models | Register provider keys and map models to platform agent groups. |
| Mapbox | Provide your Mapbox token and default map viewport. |
| Geography | Select countries used for boundary datasets and scoped analysis. |
| Complete | Confirms the tenant is ready for sign-ins. |

Step 1 starts with creating your first administrator account:

![Onboarding step 1: Create Admin Account](/help/img/onboarding-step-01-create-admin.png)

Onboarding step 1: Create Admin Account

Step 2 captures your organization profile details:

![Onboarding step 2: Organization Setup](/help/img/onboarding-step-02-organization.png)

Onboarding step 2: Organization Setup

Step 3 configures SMTP so invitations and share notifications can be delivered:

![Onboarding step 3: SMTP Configuration](/help/img/onboarding-step-03-smtp.png)

Onboarding step 3: SMTP Configuration

Step 4 applies your license details:

![Onboarding step 4: License Configuration](/help/img/onboarding-step-04-license.png)

Onboarding step 4: License Configuration

Step 5 creates your initial workspace structure:

![Onboarding step 5: Create Workspaces](/help/img/onboarding-step-05-workspaces.png)

Onboarding step 5: Create Workspaces

Step 6 sends invitations to your first users:

![Onboarding step 6: Invite Users](/help/img/onboarding-step-06-invite-users.png)

Onboarding step 6: Invite Users

Step 7 defines groups for access management:

![Onboarding step 7: Create Groups](/help/img/onboarding-step-07-groups.png)

Onboarding step 7: Create Groups

Step 8 connects and maps your AI models:

![Onboarding step 8: AI Models Configuration](/help/img/onboarding-step-08-ai-models.png)

Onboarding step 8: AI Models Configuration

Step 9 sets your default Mapbox settings:

![Onboarding step 9: Mapbox Configuration](/help/img/onboarding-step-09-mapbox.png)

Onboarding step 9: Mapbox Configuration

Step 10 sets geography scope for boundary data:

![Onboarding step 10: Geography Configuration](/help/img/onboarding-step-10-geography.png)

Onboarding step 10: Geography Configuration

The last step confirms setup completion and platform readiness:

![Onboarding: Setup Complete](/help/img/onboarding-step-12-complete.png)

Onboarding: Setup Complete

Use **Back** and **Next** carefully—some steps validate with the server before advancing.

## Key Behaviors

-   **License gating:** Without a valid license (when required), advanced features may remain locked even after onboarding UI completes.
-   **SMTP dependency:** Until SMTP succeeds, invitation emails are not delivered—test with a real mailbox. Password reset emails use your installation's own mail settings.
-   **Restore safety:** The restore branch can create a **safety backup** before applying imported data (wording on the confirm screen explains the default for your version).

## Notes / Limitations

-   **Email changes** for the first admin still go through the platform's sign-in service or your IdP rules—onboarding cannot bypass corporate SSO if it is enforced later.
-   **Detailed backup format** documentation lives with **[Backup & Restore](/platform-settings/backup-and-restore)**; onboarding restore is the subset needed for first boot.

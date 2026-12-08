---
title: "Deployment"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/deployment
description: "Deployment shows which version of Llumen your deployment is running, whether it is up to date, and lets a system administrator make the exceptions: pause updates, pin a version, ask for an immediate check, or approve a database change that destroys data. This page is for system administrators; the section is only visible to system administrators."
---

# Deployment

Deployment shows which version of Llumen your deployment is running, whether it is up to date, and lets a system administrator make the exceptions: pause updates, pin a version, ask for an immediate check, or approve a database change that destroys data. This page is for system administrators; the section is only visible to system administrators.

The Deployment page needs the Llumen deployment operator, which runs only on a Kubernetes installation.

## When the page shows an error

A deployment that was installed by hand and is not managed by the Llumen operator does not have a Deployment page to show. The section then reads that the deployment "may not be managed by the Llumen operator", adds that deployments installed by hand keep working, and offers a **Retry** button. This is expected, not a fault.

## What the page shows

A managed deployment shows four cards.

**Overview** has a status badge and a row of facts:

| Item | Meaning |
| --- | --- |
| **Installed** and **Target** | The version running now, and the version the deployment is moving to. |
| **Platform** | The platform the deployment runs on, as the operator reports it. |
| **Reconciler** | The version of the component that applies updates. |
| **Last reconcile** | When it last checked. It reads "never" if it has not. |
| **Rollback floor** | The oldest version the deployment may be rolled back to. |

The badge is one of: **Ready**, **Ahead of channel** (newer than the channel, which is normal between publishing a release and promoting it), **No channel** (nothing promoted yet), **Paused**, **Installing**, **Updating**, **Awaiting approval** (data-destroying schema changes are pending and nothing has been applied), **Blocked** (a precondition needs a person; the message below the badge says which), **Failed**, or **Interrupted** (an update was cut short, usually by a restart, so check whether it resumed).

Two buttons sit under the facts: **Reconcile now** asks the deployment to check and converge right away, and **Pause** stops updates (the page keeps reporting status). While paused the button reads **Resume**.

**Pending schema changes** lists database changes waiting for the next version. When none destroy data they apply automatically. When some do, the card lists them and the page waits for you.

**Update settings** has two fields:

-   **Channel**: the release channel to follow (**stable**, **early** or **canary**).
-   **Pinned version**: a specific version. A pin overrides the channel entirely; clear it to follow the channel again.

Click **Save** to apply. The message "Update settings saved." confirms it.

**Recent activity** is a table of **When**, **Phase**, **Version** and **Detail** for updates that changed something or failed.

## Approve a change that destroys data

When the badge reads **Awaiting approval**:

1.  Take a backup first. The upgrade will not proceed until a completed backup from the last 24 hours exists, and the page says so. Use [Backup & Restore](/platform-settings/backup-and-restore).
2.  In **Pending schema changes**, read the list of destructive changes.
3.  Click **Approve N destructive changes**.
4.  In **Approve changes that destroy data**, type the number of changes shown to confirm, then click **Approve**.

The approval covers exactly the listed changes. If the set changes, the approval stops applying and you are asked again. Rolling the application back later does not bring the data back; only restoring a backup does.

## Key Behaviors

-   New versions normally arrive when they are promoted to the channel you follow. This page is for exceptions to that.
-   Pause stops changes but not status reporting.
-   An update that needs your approval is not applied until you approve it and a recent backup exists.

## Notes / Limitations

-   Only system administrators can see or change Deployment.
-   Only the application release is managed here. The data layer, such as the database service, is not upgraded from this page.

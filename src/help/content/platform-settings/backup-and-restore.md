---
title: "Backup & Restore"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/backup-and-restore
description: "Backup & Restore lets a system administrator save an encrypted copy of the organization's data and bring it back later. This page is for system administrators. It has two tabs: Backups and Restore. Backups are written to a storage destination; you manage the destinations in Storage. It complements the restore path of First-Time Organization Setup, which is for the first start-up."
---

# Backup & Restore

Backup & Restore lets a system administrator save an encrypted copy of the organization's data and bring it back later. This page is for system administrators. It has two tabs: **Backups** and **Restore**. Backups are written to a storage destination; you manage the destinations in [Storage](/platform-settings/storage). It complements the restore path of [First-Time Organization Setup](/getting-started/onboarding), which is for the first start-up.

## Create a backup

1.  Open **Platform Settings**, then **Backup & Restore**. On the **Backups** tab, click **Create New Backup**.
2.  On **Select entities**, choose what to include. Use the search box, **Select all**, **Expand all** and **Collapse all** to work through the tree; dependencies are selected automatically. The footer counts the categories chosen and warns about groups that are picked item by item and have nothing ticked, for example "Assets are not included in this backup." Expand such a group and tick the items you want to include them. Click **Next**.
3.  On **Encryption password**, enter an **Encryption Password** and repeat it in **Confirm Password**. You can add a **Password Hint (Optional)**. You need this password to restore.
4.  Click **Create backup**. When it finishes, the dialog shows **Backup created** with the file name, for example `llumen-backup-2026-11-11-120404.llumen-backup`, its size and a count for each category it holds.
5.  Click **Download** to save the file, or **Done** to close.

![The Select entities step with the search box, Select all and Next marked](/help/img/guide-ps-backup-1-entities.png)

![The Encryption password step with the two password fields, the hint and Create backup marked](/help/img/guide-ps-backup-2-password.png)

![The Backup created step with the file name, Download and Done marked](/help/img/guide-ps-backup-3-created.png)

Creating a backup. First picture: 1 is the search box, 2 is Select all and 3 is Next (step 2). Second: 1 and 2 are the password fields, 3 the hint and 4 Create backup (steps 3 and 4). Third: 1 is the file name, 2 Download and 3 Done (step 5).

## The backup history

The **Backups** tab lists every backup with its **Date**, **Filename**, **Size**, **Status**, the **Storage** it is on and its **Actions**: **Download**, **Restore** and **Delete**.

![The backup history with Create New Backup, a file name, Download and Restore marked](/help/img/guide-ps-backup-4-history.png)

The backup history. 1 is Create New Backup, 2 a backup's file name, 3 Download and 4 Restore.

## Restore a backup

The **Restore** tab shows the **Restore History** and a **Restore from File** button. A restore has six steps:

1.  Click **Restore from File**. Under **Backup Source** choose **Upload file**, **From URL** or **From destination**. A direct upload is capped at 1 GiB by the ingress controller; for a larger archive use **From URL** or **From destination**. Choose the `.llumen-backup` file, enter the **Backup Password** and click **Decrypt & analyze**.
2.  **Review contents**: select which entities to restore. Dependencies are included automatically.
3.  **Collision strategy**: choose what to do when an item already exists. **Keep Original** keeps the existing item and skips the backup's version. **Overwrite** replaces existing items with the backup's version and is destructive for matched items. **Restore as copy** creates the item under a new identity, with "(restored)" added to its name, so the existing one is never touched.
4.  **Confirm restore**: review the summary. Llumen creates a safety backup first unless this is a fresh system.
5.  **Restoring**: wait while it runs.
6.  **Restore complete**: review the results. The result reads **Restore Completed**, **Partially Completed** or **Failed**, with warnings and a count of created, updated, skipped and failed items for each category.

The **Restore** button on a row of the backup history starts the same wizard from that backup.

![The Restore From Backup dialog with the upload and destination sources, the password and Decrypt and analyze marked](/help/img/guide-ps-backup-5-restore.png)

The first step of a restore. 1 is Upload file, 2 From destination, 3 the Backup Password and 4 Decrypt & analyze. The restore itself was not run for this picture.

## Key Behaviors

-   A backup is encrypted with the password you set. Keep that password in your organization's secret manager; Llumen cannot recover it for you.
-   A restore can overwrite existing items. Read the collision strategy and the confirmation carefully.
-   After a restore, check sign-in, source connections and AI model connections before inviting people back.
-   A backup does not carry the AI's search index. After a restore, sources can show **Inactive** with an **Agent Status** of **Pending**, and slides and assets are listed for analysis again. Llumen rebuilds them overnight and activates the sources; use **Reanalyze Source** on a source you need sooner.
-   Image and video cards placed on app pages are saved in a backup and restored with their app.

## Notes / Limitations

-   A backup holds only what you tick. Groups chosen item by item, such as Assets, are left out until you tick some of their items; the footer of the first step tells you which.
-   A restore on another environment may need source host names or secrets updated if connection details name the old environment.
-   Some items are skipped on purpose and counted as **skipped**: accounts that were deleted in Llumen, and colour palettes made before the palette redesign. Recreate custom palettes of that age by hand.
-   This tool saves the platform's data. It does not save infrastructure such as ingress certificates.
-   Only system administrators can use Backup & Restore.

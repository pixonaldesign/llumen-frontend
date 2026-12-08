---
title: "Storage"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/storage
description: "Storage is where you decide where Llumen keeps files that are not in the database: backups, uploaded files and archived logs. Each place is a destination, and each destination declares which of those three uses it may serve. Other parts of Llumen, such as Backup & Restore, then pick from the destinations that allow their use. This page is for system administrators. Open Platform Settings, then Storage."
---

# Storage

Storage is where you decide where Llumen keeps files that are not in the database: backups, uploaded files and archived logs. Each place is a **destination**, and each destination declares which of those three **uses** it may serve. Other parts of Llumen, such as [Backup & Restore](/platform-settings/backup-and-restore), then pick from the destinations that allow their use. This page is for system administrators. Open **Platform Settings**, then **Storage**.

A new deployment already has one destination, **Local Storage**, tagged **BUILT-IN**. It allows all three uses and is the default. You can add cloud or network destinations beside it.

## Read the destination list

Each row shows the destination's name, its type, the uses it allows (**Backups**, **Uploads**, **Logs**), a **Default** checkbox and an **Enabled** checkbox, and the buttons **Test**, **Browse** and **Edit**. Destinations you added also have **Remove**; the built-in one does not. The **Filter** chips above the list (**All**, **Backups**, **Uploads**, **Logs**) show only the destinations that allow that use.

-   **Default** marks the destination used when nothing more specific is chosen.
-   **Enabled** switches a destination on or off without deleting it.
-   **Test** checks the destination and reports "Connection successful" or "Connection test failed".
-   **Browse** opens a view of what the destination holds.

![The Storage page with Add Destination, the Backups filter, the Default checkbox, Test and Browse marked](/help/img/guide-ps-storage-1-list.png)

![The Connection successful message after testing the built-in destination](/help/img/guide-ps-storage-3-test.png)

The destination list and a test. First picture: 1 is Add Destination, 2 a filter chip, 3 the Default checkbox, 4 Test and 5 Browse. Second picture: 1 is the result message and 2 is OK.

## Add a destination

1.  Click **Add Destination**. The **Add Storage Destination** dialog opens.
2.  Choose the **Destination Type**: **Azure Blob Storage**, **AWS S3**, **Google Cloud Storage**, **OCI Object Storage** or **NFS / mounted volume**. The dialog shows the prerequisites and recommendations for that type.
3.  Under **Allowed Uses**, choose one or more of **Backups**, **Uploads** and **Logs**. At least one is required.
4.  Enter a **Display Name** and the fields for the type (see the table). Fields marked with an asterisk are required.
5.  Tick **Make This The Default Destination** if it should be the default.
6.  Click **Save**. Use **Test** on the new row to check it.

![The Add Storage Destination dialog with the type, an allowed use, the container name and Save marked](/help/img/guide-ps-storage-2-add.png)

The Add Storage Destination dialog. 1 is the Destination Type, 2 an allowed use, 3 a required field and 4 Save. The numbers follow the steps above.

| Type | Fields |
| --- | --- |
| **Azure Blob Storage** | **Container Name** (required), **Path Prefix (Optional)**, **Account URL (For AAD Auth)**, **Connection String (Account-Key Auth)**, **SAS Token (Optional)**. The container must already exist. |
| **AWS S3** | **Region** (required), **Bucket** (required), **Path Prefix**, **Access key ID**, **Secret access key** and **Session token**. The access keys are optional when the deployment uses an IAM role. |
| **Google Cloud Storage** | **Bucket** (required), **Path Prefix**, **Service account JSON**, which is optional with workload identity. |
| **OCI Object Storage** | **Tenancy OCID**, **User OCID**, **Region**, **Namespace**, **Bucket**, **API key fingerprint** and **API private key (PEM)** (all required), **Path Prefix** and **Passphrase** (if the key is encrypted). |
| **NFS / mounted volume** | **Mount path** in the pods (for example `/mnt/llumen-backups`) and **Path Prefix**. |

Secrets such as connection strings, keys and tokens are stored encrypted.

## Edit, disable or remove a destination

-   **Edit** changes the name, the allowed uses and whether it is the default. The connection settings and secrets cannot be edited: to change one, remove the destination and add it again. The built-in destination only accepts the **Default** and **Enabled** switches.
-   Untick **Enabled** to stop using a destination without losing its settings.
-   **Remove** asks for confirmation. Services that referred to the destination fall back to their default.

## Key Behaviors

-   Backups, uploads and archived logs each use a destination that allows that use.
-   The built-in **Local Storage** destination cannot be removed.
-   Destination secrets are never shown again after saving.

## Notes / Limitations

-   Some types show prerequisites that depend on your cloud account, such as the container already existing or the right access role.

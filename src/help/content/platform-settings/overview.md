---
title: "Platform Settings Overview"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/overview
description: "Platform Settings is the administration area of your Llumen organization. It is where you configure everything that applies across the whole platform: users, workspaces, data connections, AI behavior, branding, security and the health of the services. This page is for administrators; it lists the 18 sections and links to the page for each."
---

# Platform Settings Overview

Platform Settings is the administration area of your Llumen organization. It is where you configure everything that applies across the whole platform: users, workspaces, data connections, AI behavior, branding, security and the health of the services. This page is for administrators; it lists the 18 sections and links to the page for each.

## Open Platform Settings

1.  Click the **user icon** at the right end of the header.
2.  Choose **Platform Settings**. The page opens on the first section your role can use, and the left navigation lists every section. Click a section to open it.

![The user menu with the user icon and Platform Settings marked](/help/img/guide-ps-overview-1-user-menu.png)

![Platform Settings with its heading, the first section and the last section marked](/help/img/guide-ps-overview-2-navigation.png)

Opening Platform Settings. First picture: 1 is the user icon and 2 is Platform Settings (steps 1 and 2). Second: 1 is the Platform Settings navigation, 2 its first section (Organization) and 3 its last (Theme).

## Who can use it

Platform Settings opens for three roles: `system_admin`, `security_admin` and `data_admin`. If you do not see **Platform Settings** in the user menu, your account has none of them. The roles do not see the same things:

| Role | Opens on | Notes |
| --- | --- | --- |
| `system_admin` | **Organization** | Can use every section, including **Deployment** and **Monitoring**. |
| `security_admin` | **Reporting** | Can use **Reporting**. Some other sections refuse this role even though they are listed, for example **Organization** and **Monitoring**. |
| `data_admin` | **Assets** | Can use the data-focused sections such as **Assets** and **Filters**. Sections reserved for system administrators refuse this role. |

**Deployment** is only listed for system administrators. A section that your role cannot use shows an access error.

## Sections

| Section | What it is for |
| --- | --- |
| [Organization](/platform-settings/organization) | Organization name and logo, Mapbox key and map defaults, geographic scope, email (SMTP), feature settings and the license. |
| [Domain Context](/platform-settings/domain-context) | Describe your organization so the AI assistant answers with the right background. |
| [Assets](/platform-settings/components) | Create and manage the reusable charts, KPIs, tables and map layers that authors place in apps. |
| [Filters](/platform-settings/filters) | Define the shared filters that authors add to app pages. |
| [Events](/platform-settings/events) | Recurring named date ranges, such as holidays, that seasonal filters offer. |
| [AI Models](/platform-settings/ai-models-and-agents) | Connect language models and choose which model each AI agent uses. |
| [Sources](/platform-settings/sources) | Databases, APIs, ML models, uploaded files and [ETL Flows](/platform-settings/data-flows). |
| [Marketplace](/platform-settings/marketplace) | Switch on curated external data providers. |
| [Workspaces](/platform-settings/workspaces) | Create shared workspaces and manage their members. |
| [Users](/platform-settings/users-groups-teams) | Invite users, set global roles, manage groups and teams. |
| [Security](/platform-settings/security) | Sign-in providers, share links and the file upload limit. |
| [Reporting](/platform-settings/reporting) | Audit, access and permission logs, compliance reports, security monitoring and log retention. |
| [Scheduler](/platform-settings/scheduled-queries) | Every scheduled job: check, change, run or stop it. |
| [Backup & Restore](/platform-settings/backup-and-restore) | Create encrypted backups and restore from them. |
| [Deployment](/platform-settings/deployment) | The running version and its update settings (system administrators only). |
| [Storage](/platform-settings/storage) | Where backups, uploads and archived logs are kept. |
| [Monitoring](/platform-settings/monitoring) | Service health, logs and AI usage. |
| [Theme](/platform-settings/theme) | Colors, background and logo for the whole platform. |

One more page belongs with these: [Data Protection Guardrail](/platform-settings/data-protection-guardrail) explains how Llumen protects confidential data in AI conversations. It has no section of its own.

## Key Behaviors

-   A change here can affect many users or workspaces at once.
-   Most changes apply as soon as you save them.
-   Which sections you see, and what each lets you do, depends on your role and, for some sections, on your license.

## Notes / Limitations

-   Some sections need a service that is not part of every installation. For example, **Deployment** needs the deployment operator, which runs on Kubernetes, and AI features need the AI service.

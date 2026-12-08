---
title: "Reporting"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/reporting
description: "Reporting is the record of what happened on your platform: who changed what, who signed in or opened something, who was given or lost access, and how the system behaved. This page is for system administrators and security administrators, the two roles that can use it. Open Platform Settings, then Reporting. The section has nine tabs across the top."
---

# Reporting

Reporting is the record of what happened on your platform: who changed what, who signed in or opened something, who was given or lost access, and how the system behaved. This page is for system administrators and security administrators, the two roles that can use it. Open **Platform Settings**, then **Reporting**. The section has nine tabs across the top.

| Tab | What it shows |
| --- | --- |
| **Audit Logs** | Changes made on the platform: creating, updating and deleting things. Filter by action, entity type and date, and export to CSV. Columns: **Timestamp**, **User**, **Action**, **Entity Type**, **Description**. |
| **Agent Logs** | What the AI agent's safeguards did, with an **All Agent Events** filter, a date range and CSV export. Columns: **Timestamp**, **User**, **Event**, **Description**. |
| **Access Logs** | Who signed in or reached what. Filter by entity type and status. Columns: **Timestamp**, **User**, **Entity Type**, **Entity ID**, **Access Type** (for example **Sign In** or **API Mutation**), **Status** (for example **GRANTED**), **IP Address**. |
| **Permission Changes** | Grants and revocations of access. Columns: **Timestamp**, **Target User**, **Action** (for example **GRANT**), **Permission** (for example **Manage** or **View**), **Entity Type**, **Entity**, **Changed By**. |
| **Workflow Runs** | Runs of Flows, with filters for workspace, flow, status, trigger, mode and date. Columns include **Workflow**, **Workspace**, **Status**, **Trigger**, **Mode**, **Duration** and **Requested By**. |
| **Compliance Reports** | Reports you generate on demand (below). |
| **Security Monitoring** | A summary of the last 24 hours (below). |
| **Log Retention** | How long each log is kept (below). |
| **AI Analysis** | AI-written analyses of the platform's logs (below). |

The date filters use whole UTC calendar days and include both end dates.

## Filter the audit log

1.  Open the **Audit Logs** tab, which is the default.
2.  Choose an action from **All Actions** and an entity type from **All Entity Types**.
3.  Set **From** and **To** dates.
4.  Click **Export CSV** to download what the filters show.

![The Audit Logs tab with the tab, the action filter, the entity type filter and Export CSV marked](/help/img/guide-ps-reporting-1-audit-logs.png)

The Audit Logs tab. 1 is the tab, 2 the action filter, 3 the entity type filter and 4 Export CSV.

## Generate a compliance report

1.  Open the **Compliance Reports** tab.
2.  Choose the **Report Type**: **Access Review**, **Permission Audit**, **Data Modification**, **Security Events** or **User Activity**. A line under the menu describes the choice; for example, Access Review is a report of all access attempts, granted and denied, with user, entity and IP details.
3.  Set **Date From** and **Date To**.
4.  Click **Generate Report**. The report appears under **Generated Reports** with its time, type, period and status.
5.  Click **Preview** to read it on screen or **Download CSV** to save it.

![The Compliance Reports tab with the report type, the two dates and Generate Report marked](/help/img/guide-ps-reporting-2-compliance.png)

The Compliance Reports tab. 1 is the report type, 2 and 3 are the dates and 4 is Generate Report. The numbers follow the steps above.

## Security Monitoring

This tab summarizes the last 24 hours with four counters: **Total events**, **Failed access**, **Anomalies detected** and **Active alerts**. Below them it lists **Recent active alerts** (or says there are none) and charts **Access activity** as granted and denied events over the day. Llumen scans for anomalies on a schedule; see [Scheduler](/platform-settings/scheduled-queries).

![The Security Monitoring tab with the counters, the active alerts and the access chart marked](/help/img/guide-ps-reporting-3-monitoring.png)

Security Monitoring. 1 is the event counters, 2 the active alerts and 3 the access activity chart.

## Log Retention

This tab sets how long audit data is kept. For each of the **Audit Log**, **Access Log** and **Permission Changes** you set the **Hot retention (days)**, which is how long entries stay in the main database, switch **Cold storage** on or off and set the **Cold retention (days)** for the archive. **Cold storage backend** names where archives are kept. Click **Save Configuration** to apply. The **Archive Browser** below lets you browse and download archives.

Both system administrators and security administrators can read the settings, but only system administrators can save changes.

![The Log Retention tab with the hot retention field, the cold storage switch and Save Configuration marked](/help/img/guide-ps-reporting-4-retention.png)

Log Retention. 1 is a hot retention field, 2 a cold storage switch and 3 Save Configuration.

## AI Analysis

The **AI Analysis** tab keeps **Log analysis reports**: analyses written by the AI agent that point out anomalies, likely causes and recommendations across the platform's logs. Click **Analyze logs** to start one. Each saved report lists its date, the surfaces it covered (service logs, audit, access, agent, permissions, workflow runs and security), its size and its status, with **View**, **Download** and **Delete** buttons. Scheduled analysis also produces reports (see [Scheduler](/platform-settings/scheduled-queries)).

## Key Behaviors

-   Reporting is open to system administrators and security administrators only; other roles see an access message.
-   A license tier can unlock some tabs and not others.
-   Audit, access and permission entries are written automatically; there is nothing to switch on.
-   Narrow the date range before exporting, because a wide range can produce a very large file.

## Notes / Limitations

-   **AI Analysis** needs the AI service.
-   Compliance report types and their descriptions come from the server.

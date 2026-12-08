---
title: "Scheduler"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/scheduled-queries
description: "The Scheduler lists every job that Llumen runs on a timer in one place Schedules, Monitoring and Settings."
---

# Scheduler

The Scheduler lists every job that Llumen runs on a timer in one place: asset refreshes, Flow schedules, ETL Flow refreshes, file uploads and the platform's own maintenance and scanning jobs. This page is for administrators who check that jobs are running, change how often a job runs, run one by hand or stop one. Open **Platform Settings**, then **Scheduler**. It has three tabs: **Schedules**, **Monitoring** and **Settings**.

## Look at the schedules

The **Schedules** tab lists each job with its **Kind**, **Target**, **Cadence**, **Next run**, **Status** and **Last run**. Use the menu above the list to show one kind at a time, or **All kinds**: **Asset refresh**, **Workflow**, **ETL Flow refresh**, **File upload**, **GraphRAG reanalysis**, **Maintenance**, **Audit log rotation**, **Security anomaly scan**, **Automated log analysis** and **AI findings scan**. The search box and the sort menu narrow and order the list, and **Refresh** reloads it.

The **GraphRAG reanalysis** kind holds the jobs that keep the AI's view of your content up to date. The **Analyze missing …** rows retry sources, assets and slides that were never analyzed or failed. **Check schema changes** runs daily and analyzes again the sources whose tables or columns changed. **Refresh items** runs daily and rebuilds the AI's search index, including the values of your data.

The **Status** column reads **Active**, **Disabled**, or **Error** followed by the number of failures in a row, for example **Error (4)**. A job that fails repeatedly is disabled automatically after its retry limit.

1.  Open the **Schedules** tab.
2.  Choose a **Kind** to narrow the list.
3.  Check **Cadence**, **Next run** and **Status**; use **Refresh** to reload.
4.  Open a row's menu (the three dots at the end of the row) to act on a job.

![The Schedules tab narrowed to Maintenance jobs with the tab, the kind menu, Refresh and the Cadence column marked](/help/img/guide-ps-scheduler-1-schedules.png)

The Schedules tab. 1 is the tab (step 1), 2 the kind menu (step 2), 3 the Refresh button and 4 the Cadence column (step 3).

## Change, run or stop a job

A row's menu offers:

1.  **Edit schedule** changes how often the job runs.
2.  **Run now** queues the job to run as soon as possible. It is disabled for a job that is switched off.
3.  **Disable** stops the job without deleting it; for a disabled job the item reads **Enable**.
4.  **Delete** removes the job after a confirmation.

![A row menu with Edit schedule, Run now, Disable and Delete marked](/help/img/guide-ps-scheduler-2-row-menu.png)

A row's menu. 1 is Edit schedule, 2 Run now, 3 Disable and 4 Delete. The numbers match the list above.

To change the cadence, choose **Edit schedule**, set the **Schedule type** and click **Save schedule**:

-   **Interval (every N minutes/hours/days)**: set **Run every** a number and a unit. The minimum is one minute, measured from the previous run.
-   **Cron expression (advanced)**: enter a five-field cron expression.

![The Edit Schedule dialog with the schedule type, the interval and Save schedule marked](/help/img/guide-ps-scheduler-3-edit.png)

The Edit Schedule dialog. 1 is the schedule type, 2 the interval and 3 Save schedule.

Some schedules belong to the thing that created them, such as a source or an asset. The editor warns when that is the case: your change applies now but is overwritten the next time that item is saved.

Deleting a job warns you in these cases:

-   A **file upload** schedule also forgets which files it has already taken in, so a new schedule would take them in again.
-   Jobs that Llumen re-creates itself (for example after a publish or an update) may reappear. Disable them instead.
-   For other jobs, deleting stops all future automated runs.

## Monitoring tab

The **Monitoring** tab shows how the jobs have been doing. Counters give the **Total jobs**, **Active jobs**, **24h success rate**, **24h executions**, **24h failed** and **24h avg duration (s)**. Below them a table lists recent runs with **Time**, **Kind**, **Target**, **Trigger** (for example `timer`), **Status**, **Duration (s)** and **Detail**; menus filter it by kind, trigger and status. It is the first place to look when data looks stale.

## Settings tab

The **Settings** tab has one value, the **Refresh Dedup Window (seconds)**. A scheduled refresh of an asset is skipped when the asset was updated within this window. Click **Save Scheduler Config**; the change applies from the next scheduled refresh, with no restart. The setting covers scheduled asset refreshes only: Flows, file uploads and GraphRAG reanalysis run through their own services.

![The Settings tab with the Refresh Dedup Window field and Save Scheduler Config marked](/help/img/guide-ps-scheduler-4-settings.png)

The Settings tab. 1 is the Refresh Dedup Window and 2 is Save Scheduler Config.

## Key Behaviors

-   **Run now** works only for a job that is switched on.
-   Enabling a job that was switched off after repeated failures gives it a fresh set of retries.
-   A job that fails repeatedly is disabled automatically; the **Error (N)** status shows the count.

## Notes / Limitations

-   If your license does not include the Scheduler, a notice at the top says so.
-   Jobs that need the AI service, such as GraphRAG reanalysis and the AI findings scan, cannot run without it.
-   Heavy schedules can queue behind each other; avoid stacking many identical minute-level jobs.

---
title: "Monitoring"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/monitoring
description: "Monitoring shows how the Llumen platform is doing right now Topology, Logs and Usage."
---

# Monitoring

Monitoring shows how the Llumen platform is doing right now: whether each service is up and can reach the others, what the services have been logging, and what your AI models have used and cost. This page is for system administrators; the section needs the `system_admin` role. Open **Platform Settings**, then **Monitoring**. It has three tabs: **Topology**, **Logs** and **Usage**.

## Topology tab

The **Topology** tab is a live map of the platform. Each box is a component: the Llumen services (for example telemetry, content, runner, engine, scheduler, storage, upload, realtime, backup and the AI agent), the database, the cache and the browser you are using. Services that report their build also show their version.

Each line between two boxes shows whether the one can reach the other, with the time it took when it answered, such as `1.3 ms`. Colors and labels use four states:

| State | Meaning |
| --- | --- |
| **HEALTHY** | The component answers and the lines from it are fine. |
| **DEGRADED** | The component answers, but a line from it to something it depends on is failing. |
| **DOWN** | It could not be reached. The line carries the error text. |
| **NOT CONFIGURED** | The component is not configured in this deployment. |

Above the map an **Updated** time and a **Refresh** button show when the picture was taken. When something is wrong, a banner such as "17 issues detected" lists each failing line with its state and the error returned (for example "connection refused" for a service that is not running), so you can see which service to look at first. One extra box, **Browser (this device)**, shows whether your own browser can reach the content service, the runner and the backup service directly, which helps when the platform looks fine but a page will not load for you.

## Logs tab

The **Logs** tab is a tail of recent log lines from every onboarded service, so an error someone reports can be traced to what the services did.

1.  Open the **Logs** tab.
2.  Narrow the lines with the filters: **All services** (choose one or more services), **All levels** (**DEBUG**, **INFO**, **WARN** or **ERROR**) and **Any time** (**Last 15 minutes**, **Last hour**, **Last 6 hours** or **Last 24 hours**). **Search message** looks for text in the message.
3.  To follow one request through every service, paste a trace ID into **Trace ID from an error…**. The same ID is shown in each row's **Trace** column; click it to filter by it, or use the copy icon to copy it.
4.  Click **Refresh** to reload, or tick **Auto** to reload automatically. **Clear** resets the filters.
5.  The table shows the 200 most recent matches, with the total count above it. Click **Load older records** for earlier lines. Columns are **Time (UTC)**, **Level**, **Service**, **Message** and **Trace**.

![The Logs tab with the tab, the service, level and time filters, the trace ID box and Refresh marked](/help/img/guide-ps-monitoring-1-logs.png)

The Logs tab. 1 is the tab, 2 the service filter, 3 the level filter, 4 the time filter, 5 the trace ID box and 6 Refresh. The numbers follow the steps above.

## Usage tab

The **Usage** tab shows how much the AI agent's models have been used and what that cost. Choose the period (**Last 7 days**, **Last 30 days**, **Last 90 days** or **Last 12 months**), narrow it by **Models**, **Agents** and **Users**, and switch **Metric** between **Tokens** and **Cost**. The charts break usage down by day, model, agent and person.

Rows appear once a chat turn has completed; a turn that made no model call writes nothing, and until then the tab says "No agent usage recorded in this range". Cost appears only for models that have per-million-token prices, which you enter when you add a model under [AI Models](/platform-settings/ai-models-and-agents). A model without prices shows tokens without a cost.

## Key Behaviors

-   The Topology tab probes every service each time it loads, so it can take a moment to settle.
-   A service that is not running shows as **DOWN**, and the services that depend on it can show as **DEGRADED**.
-   The Logs tab and the Reporting audit logs are different: Monitoring shows what the services logged, while [Reporting](/platform-settings/reporting) shows who did what.

## Notes / Limitations

-   Only system administrators can use Monitoring. A security administrator who can open Reporting gets an access error here.

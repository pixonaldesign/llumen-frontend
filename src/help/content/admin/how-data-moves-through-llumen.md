---
title: "How Data Moves Through Llumen"
section: "Admin Controls"
source: https://staging.llumen.io/help/admin/how-data-moves-through-llumen
description: "This page explains how Llumen is put together and how your data travels from a source to a chart or map in an app. It is written for administrators, solution architects, and anyone who supports a Llumen deployment."
---

# How Data Moves Through Llumen

This page explains how Llumen is put together and how your data travels from a source to a chart or map in an app. It is written for administrators, solution architects, and anyone who supports a Llumen deployment.

![Llumen&#39;s logical architecture: external data sources feed data processing and storage, application services sit in the middle, and security and user access surround them](/help/img/logical-architecture.png)

Llumen's logical architecture, from the Llumen architecture documentation.

## The parts

Llumen is a set of cooperating services. Each one has one job.

| Part | What it does |
| --- | --- |
| **Web app** | What you see in the browser: Findings, Studio, the app editor, and Platform Settings. |
| **Content service** | The service the web app calls for everything you create and organize: apps, assets, filters, workspaces, sharing, and your organization's settings. It checks what each signed-in person is allowed to see. |
| **Query runner** | Runs every query against your data sources. Source credentials stay on the server: the browser never receives a database password. |
| **Sign-in service** | Handles passwords, two-factor codes, password-reset emails and sign-in through your organization's identity provider. It issues the token every other part checks before it answers you. |
| **Database** | Holds Llumen's own data, including users, permissions, and the records of your sources. |
| **Agent service** | Powers the **Ask Llumen** assistant and Findings, and keeps a **search index** of your sources, assets, and slides so the AI can find what fits a question. |
| **Engine, worker, and scheduler** | Run Flows and scheduled jobs: the engine plans the work, the worker carries it out, and the scheduler starts jobs on time. |
| **Upload and storage services** | Take in files you upload and keep them, along with exports and backups. |
| **Backup service** | Creates and restores backups. |
| **Telemetry** | Collects logs and reports the health of every service. This is what **Monitoring** shows. |

Some deployments also run **Neo4j**, which holds the AI's search index, and a **cache** next to these, to support the AI features.

## From a source to a chart

1.  **An administrator connects a source** under **Platform Settings → Sources**. The connection details are stored encrypted.
2.  **An asset is built on the source.** When someone previews or opens a chart, KPI, or map, the web app asks the query runner for the data.
3.  **The runner checks and queries.** It looks up the source, uses its credentials on the server, runs the query against your system, and returns only the result.
4.  **The app shows it.** The result appears in an asset on an app page. Anyone who can open the app sees it, within the permissions of its workspace.

Files you upload follow a similar path: the upload service reads the file, and the result is stored so that it can be queried like any other source.

## ETL Flows and Flows

-   **ETL Flows** are data pipelines. They read from sources, transform the rows, and publish a result that assets and the AI can use as a source. See [ETL Flows](/platform-settings/data-flows).
-   **Flows** run steps with AI agents. The engine and worker run them, and the scheduler can start them on a schedule.

## Key Behaviors

-   **The runner handles source access.** Queries against customer systems go through the query runner, not from the browser, and not with credentials embedded in the web app.
-   **Sources come before assets.** Assets depend on sources that are connected and healthy.
-   **Permissions are checked on the server.** What a person sees depends on their role and workspaces, whichever screen they use.
-   **Every part checks your sign-in itself.** Each service verifies your token before answering, so a request without a valid, current sign-in is refused wherever it comes from.

## Notes / Limitations

-   This page describes roles, not release numbers or hostnames. Your deployment documentation is the source of truth for what runs where.
-   Which optional parts are present depends on your deployment.

---
title: "What is Llumen?"
summary: "Llumen is a geo-intelligence platform for exploring data, building apps and deploying agents, with AI-assisted analysis, maps, charts and shareable apps."
type: concept
for: "Everyone"
where: "Whole platform"
skipIf: "You already know the Findings and Studio areas"
related:
  - getting-started/navigating-the-platform
  - findings/findings-and-my-board
  - studio/overview
source: https://staging.llumen.io/help/getting-started/what-is-llumen
---

Llumen lets a team connect its data, explore it, and turn what it finds into something others can read and act on. It is built for operations, security, planning and executive reporting.

## The two areas

- **Findings** is where you land after you sign in. It shows AI findings one at a time, and the **Command Board**, your own sheet of assets and apps.
- **Studio** is where you build and organize: assets, filters, sources, apps and Flows, inside a workspace.

Switch between them with the **Findings | Studio** switch in the header. See [Navigating the platform](/help/getting-started/navigating-the-platform).

## Core concepts

- **Workspace.** A place to keep your work. Every user has a **Private** workspace that only they can view and edit. Content others share with you is under **Shared with me**, and administrators can create shared workspaces for teams.
- **App.** What you build to tell a story with data: a set of pages, each with a layout, a map, and cards such as KPIs and charts. Viewers move between pages with tabs or previous and next arrows. See [Build an app](/help/studio/apps).
- **Asset.** A reusable chart, KPI or map made from your data. You place assets on the pages of an app.
- **Source.** A connection your data comes from: a database, an API or a model.
- **Filter.** A saved slice of your data that you can reuse, so everyone looks at the same selection.
- **Flow.** A set of steps that AI agents run for you.
- **Ask Llumen.** The bar at the bottom of every screen, where you talk to the AI assistant. Platform administrators choose which AI models the platform's agents use.

## How it fits together

```
Platform Settings (administrators)
  ├── Sources     the data you connect
  ├── Assets      charts, KPIs, and maps built on that data
  ├── Filters     saved slices of data
  └── AI Models   what the AI assistant runs on

Studio (your workspace)
  └── Apps        pages of maps and cards built from assets
        └── shared with people, groups, or a workspace
```

An administrator connects a source. Assets turn its data into charts, KPIs and maps. You build an app from those assets, then share it so others can open it.

## Key behaviors

- **Role and workspaces decide what you see.** What you can see and do depends on your role and the workspaces you belong to. If a control is missing, ask an administrator whether your role allows it.
- **Private until shared.** Content you create in your **Private** workspace is visible only to you until you share it.

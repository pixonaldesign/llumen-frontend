---
title: "Marketplace"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/marketplace
description: "The Marketplace is a short catalog of curated external data providers that you can switch on for your whole organization. Onboarding a provider makes its data available to the AI agent and to the context picker in chat, with no database or API connection to set up yourself. This page is for system administrators. Providers are managed here only, not under Sources."
---

# Marketplace

The Marketplace is a short catalog of curated external data providers that you can switch on for your whole organization. Onboarding a provider makes its data available to the AI agent and to the context picker in chat, with no database or API connection to set up yourself. This page is for system administrators. Providers are managed here only, not under **Sources**.

Open **Platform Settings**, then **Marketplace**. Each provider is a card with its name, a status badge, a description, a chip for every query it supports and a **Provider documentation** link. The catalog currently offers two providers: one for road-traffic data and **Flightradar24 API** for aviation data.

## Onboard a provider

1.  Find the provider's card. An unused provider carries an **Available** badge. The chips list the operations you will get, for example **Live flight positions** or **Flight summaries**.
2.  Click **Onboard**. A dialog named **Onboard** followed by the provider name opens.
3.  Enter the credential the provider asks for. For Flightradar24 this is the **API token**, which Llumen sends as a bearer token. Follow **Get a key** to obtain one from the provider. What the token can reach, such as rows per response, requests per minute and how far back history goes, depends on the subscription plan behind it.
4.  Click **Onboard**. A message confirms it and says the AI agent is indexing the provider.

![A provider card with the Available badge, an operation chip, the documentation link and Onboard marked](/help/img/guide-ps-marketplace-1-card.png)

![The Onboard dialog with the API token field, Get a key and Onboard marked](/help/img/guide-ps-marketplace-2-onboard.png)

Onboarding a provider. First picture: 1 is the Available badge, 2 one of the operation chips, 3 the Provider documentation link and 4 the Onboard button (steps 1 and 2). Second: 1 is the token field, 2 the Get a key link and 3 Onboard (steps 3 and 4).

## After a provider is onboarded

The card shows an **Onboarded** badge with small status tags for the AI agent's indexing (`agent: …`) and the last connection test (`test: …`), and its buttons change to:

| Button | What it does |
| --- | --- |
| **Test** | Runs a connection test; the result shows in the `test: …` tag. |
| **Update credentials** | Opens the same dialog so you can enter a new token. Saving shows "credentials updated". |
| **Reanalyze** | Asks the AI agent to index the provider again. |
| **Offboard** | Removes the provider. If it came with pre-built content, Llumen first tells you how many pre-built assets and filters will be removed and asks you to confirm. |
| **Manage junctions & routes** | Appears on the road-traffic provider only, to choose which junctions and routes it covers. |

Some providers come with pre-built assets and filters. If any of them could not be created, a warning lists them and the provider stays onboarded; onboarding again retries.

## Key Behaviors

-   An onboarded provider is available to the whole organization, and its credential is stored encrypted.
-   The AI agent needs a short time to index a provider after onboarding.
-   Offboarding permanently removes the provider's pre-built assets and filters.

## Notes / Limitations

-   Indexing a provider after onboarding needs the AI service.
-   If your license does not include the Marketplace, the section shows an upgrade notice.

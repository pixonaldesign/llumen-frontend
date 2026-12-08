---
title: "Data Protection Guardrail"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/data-protection-guardrail
description: "This page explains how Llumen's confidential-data guardrail protects sensitive information in AI conversations, so administrators can configure and support it with confidence."
---

# Data Protection Guardrail

This page explains how Llumen's confidential-data guardrail protects sensitive information in AI conversations, so administrators can configure and support it with confidence.

## Overview

The **guardrail** is a built-in safeguard that inspects the text moving in and out of Llumen's **AI assistant**. It looks for confidential data — **credit card numbers, bank details, email addresses, phone numbers, national IDs, dates of birth, postal addresses, IP and MAC addresses, cryptocurrency wallet addresses, passwords, and API keys** — and acts on what it finds before that text reaches the AI model, is saved, or is shown to other people.

It runs **inside the AI assistant itself**, within your own deployment, on ordinary CPUs. No message content is sent to any outside service to be checked.

## How to Use

The guardrail is a background safeguard — most users never interact with it directly. Platform Settings has no page for it. It is turned on by the deployment itself, and a standard deployment ships with it on. Keep **[Security](/platform-settings/security)** and **[AI Models](/platform-settings/ai-models-and-agents)** handy alongside this page.

### What it checks

-   **Messages you send** to the assistant — before they are stored or processed.
-   **Answers the assistant produces** — before they are saved to the conversation or shown to anyone.

### What it does when it finds something

Each piece of detected data leads to one of three outcomes:

-   **Allow** — nothing sensitive found; the message continues normally.
-   **Redact** — sensitive values are hidden from the AI model (replaced with a label like `<EMAIL>`), then the message continues.
-   **Block** — high-risk data (**passwords and API keys**) stops the message; the assistant returns a short notice instead.

### What you see vs. what the model sees

-   **The AI model only ever sees the label**, never the real value.
-   **You still see your own data.** When the answer comes back, the real values are put back in for you — except passwords and API keys, which are never shown again.

## Key Behaviors

-   **Precise rules.** Confidential data is matched by precise rules, so detection is fast and predictable. Passwords, dates of birth, postal addresses and bank account numbers are recognised from the label written next to them (for example "password: …").
-   **Protection against trick messages.** A small model running locally also checks messages for attempts to trick the assistant into ignoring its instructions.
-   **Privacy by design.** Detection happens locally; message content is never logged by the guardrail and never leaves your infrastructure.
-   **Stays available, without leaking.** If a check ever fails, sensitive-looking values are still hidden (or the text is held back), the conversation continues, and platform administrators are notified.

## Notes / Limitations

-   The guardrail focuses on the categories listed above; it is not a general content-moderation tool.
-   Detection is highly accurate on structured data (cards, emails, IDs) and best-effort on free-form secrets — treat it as a strong safeguard, not an absolute guarantee.
-   It protects AI chat conversations. Model calls that happen outside a chat turn, such as Flow steps and scheduled runs, are not masked.
-   The kinds of data it checks are fixed by the product rather than chosen in Platform Settings. Whether it runs at all is a deployment setting, not a Platform Settings control. For the technical details, see the internal service documentation.

---
title: "Domain Context"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/domain-context
description: "Domain Context is where you tell the AI assistant about your organization in your own words, so its answers use the right background, terms and abbreviations. What you write here, and the documents you upload, are given to the assistant at the start of every conversation in your organization. This page is for system administrators; the section is only available to the system_admin role."
---

# Domain Context

Domain Context is where you tell the AI assistant about your organization in your own words, so its answers use the right background, terms and abbreviations. What you write here, and the documents you upload, are given to the assistant at the start of every conversation in your organization. This page is for system administrators; the section is only available to the `system_admin` role.

## Write the general context

1.  Open **Platform Settings**, then **Domain Context**.
2.  In the **Context** box, describe your organization. Useful things to cover are what the organization does, its industry or sector, the kind of data you analyse, and any terminology or acronyms the assistant should know. The counter under the box shows how many characters you have written.
3.  To add documents, click **Upload files** and choose one or more files. The label lists the accepted types: pdf, docx, pptx, xlsx, csv, html, json, xml, md and txt. Each uploaded document appears in a list below, with a **Remove** button.
4.  Click **Save general context**. A **Saved** message confirms it. The button stays disabled until you change the text.

![The Domain Context page with the context box, the upload button and the character count marked](/help/img/guide-ps-domain-context-1-write.png)

![The same page after saving, with the character count and the disabled Save general context button marked](/help/img/guide-ps-domain-context-2-saved.png)

Domain Context. In the first picture, 1 is the Context box, 2 the Upload files button and 3 Save general context. In the second, 1 is the character count and 2 the Save general context button, which is disabled once the text is saved. The numbers follow the steps above.

## Key Behaviors

-   The text and the uploaded files are read by the assistant on every request, so keep them short, factual and current.
-   Uploading a file saves it straight away; **Save general context** is only for the text. If you upload a second file with the name of one already stored, Llumen keeps both by renaming the new one.
-   Llumen scans the text and each document for prompt injection, which is text written to trick the assistant into ignoring its instructions. If the scan finds some, the text is not saved or the document is not uploaded. The page shows a notice and quotes the lines that triggered it so you can remove them.
-   A single document can be up to 25 MB.

## Notes / Limitations

-   Only system administrators can see and edit this section. Anyone else gets a message that they do not have permission.
-   Uploading a document needs the AI service, because it reads and scans uploaded files.
-   Do not put passwords, keys or personal data in this box. Everything in it is given to the assistant, and so to its AI model, in every conversation.

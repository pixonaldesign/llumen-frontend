# Help: edge cases from chapters 1–3

A running list from building /help for Get started, Findings and Ask Llumen, and Studio (20 pages). Each entry says what came up and how it is handled now. **Decision** marks the ones that need a call.

## Rendering

| Case | Where | Handled |
| --- | --- | --- |
| Very long pages | assets-in-apps (≈1,450 words), findings-and-my-board (≈1,400), workspaces (≈1,390) | Rail plus one `##` per task keeps them navigable. Not split. Length now comes mostly from reference tables. |
| Pages with no headings | None left after the rewrite | The renderer copes anyway: with no `##`, the rail is hidden and the body renders as one intro block. |
| Text before the first `##` | 10 pages open with a definition or a hero screenshot | Rendered as an untitled intro block above the first section. Empty intros (blank lines only) are skipped. |
| Tables | 19 tables, all 2–3 columns | Wrapped in `.tbl`, which scrolls sideways inside the column. At 390px only one table on Filters scrolls, by 4%. |
| Nested lists | navigating-the-platform, pages-and-layouts, map-and-background | Standard GFM. Circle bullets for the second level. |
| Code blocks | One: the ASCII tree in What is Llumen? | Its line breaks had been collapsed by the importer and are restored. Scrolls inside its box on phones. |
| Images inside list items | filters, assets (loose lists), sharing-an-app (tight lists) | Tight list items used to render a screenshot as a 1.4em inline image. They now render as a full figure. |
| Baked-in red annotation boxes | Nearly every `guide-*` and `showcase-*` image | Left as they are. Where the numbers don't match the step list beside the image, a short legend line follows the image ("1 **Email**, 2 **Password**"). |
| Old captions repeating alt text | Onboarding (old version) only | An image followed by its alt text becomes a `figcaption`. No other page had exact repeats. |
| Wide or tall images | `guide-nav-1-header` 1440×93; showcase strips 1600×332 and 1600×472; portrait `showcase-myboard-geo` 588×868; `guide-sharing-3`/`-4` 592×831 and 592×872; `guide-assets-4` 892×1012 | Shown at natural size, never upscaled, capped at the column width and 80% of the viewport height. Each opens full size in a new tab. **Decision:** the 1440×93 header strip is unreadable at column width; crop it into pieces or replace it with a walkthrough. |
| Missing images | None (103 referenced, all present) | A missing image is shown as a striped red box with its path, plus a console warning in dev. |
| Links to old `/help/...` URLs | All pages | Page ids are the old paths, so old links keep working. Links written without `/help` (`/platform-settings/...`) are recognised too. |
| Links to pages not built yet | 12 links to Platform settings and Flows pages (see below) | Rendered as dotted text with the hint "Not in the new help yet", and logged in dev. |
| Anchor links | 9 cross-page anchors, for example `workspaces#what-each-role-can-do` and `overview#choose-the-workspace-studio-opens-on` | All resolve. Headings get unique slug ids. Anchored headings clear the sticky header, and on phones the sticky rail row too. |
| Pages mixing several tasks | logging-in, managing-your-profile, findings, ask-llumen, workspaces, apps, pages-and-layouts, assets-in-apps, filters, assets, sharing, viewing | One `##` per task in the same file. No page split. |
| Phone layout (390px) | All 24 routes | No horizontal page scroll. Fixed: the rail row's entries shrank and overlapped. The walkthrough stacks, with the step list scrolling in a 320px box. |
| GitHub Pages deep links | All routes | Pages has no SPA fallback, so the build writes `help/<route>/index.html` for each route. |

Links that point at pages not built yet:
- `platform-settings/users-groups-teams` (logging-in, workspaces)
- `platform-settings/organization` (navigating-the-platform, apps)
- `platform-settings/ai-models-and-agents` (findings, ask-llumen)
- `platform-settings/backup-and-restore` (onboarding)
- `platform-settings/overview` (studio/overview)
- `platform-settings/sources` (what-you-can-build)
- `platform-settings/workspaces` (workspaces)
- `platform-settings/components` (assets)
- `platform-settings/filters` (filters)
- `workflows/overview` (what-you-can-build)
- `workflows/nodes#output-agents` (findings)

## Content

- **"My Board" → Command Board.** Copy, titles and the alt text of `showcase-myboard-geo` are renamed. File names and page ids are unchanged. **Decision:** the button labels are now written as **Command Board** / **Close Command Board**. That assumes the app's labels were renamed too, but the screenshots still show the old name.
- **Overlapping pages.** **Decision:** merge, or keep with links between them?
  - filters-in-apps and filters: the duplicate "Use a filter in an app" section was removed from filters.
  - assets-in-apps and assets.
  - map-and-background and assets-in-apps: both explain "Map layers go on".
  - apps and pages-and-layouts: both cover navigation mode and autoplay.
  - apps, viewing-and-presenting and existing-slides: all describe the Apps tab controls.
- **Facts that may be outdated or that conflict.** **Decision:** check these against the current app.
  - "Shared with me" lists shared slides and dashboards but not apps.
  - Background video is limited to 50 MB, while the Video card allows 100 MB.
  - The KPI added from **Add Asset** "does not read a source", but What you can build describes KPI assets drawn from data.
  - The Add Members dialog lists roles as Viewer, Contributor, Editor.
  - The Platform Settings table lists 18 sections.
  - Capitalisation differs between screens: "Back to Sign in" and "Back to Sign In".
- **existing-slides** is a short concept page about legacy slides and dashboards in the Apps list. **Decision:** keep it in Studio, or move it to Reference.
- **`for:` values.** Filters and assets say "Editor role or above" and "Contributor or above" rather than "App authors". That's kept because the old text states the role.
- **"Where" for Logging in** says "Your organization's Llumen address". The old text names no login route.
- **First-time organization setup** stays in Get started until Administration is built (the mockup's breadcrumb says Administration). Its related links to admin pages wait for that chapter.

## Screenshots and annotations

Marks are drawn in code (`shot` and `walkthrough` fences). Images come from main captures (`img/main/`, data in `captures.json`) where main has the screen and the elements the text describes, and from the old website images otherwise. The help text was not changed to match main.

- **Walkthroughs built:** logging-in (sign in), managing-your-profile (change name, change password), workspaces (create, add members), filters (create a text filter), filters-in-apps (add a filter to a page), sharing-an-app (share), apps (create an app), map-and-background (choose a background, add map layers). navigating-the-platform and findings-and-my-board stay as annotated shots: they are not sequences.
- **Website fallbacks, because main lacks what the text describes:** Filters Scope menu; Hide page and page Confirm/Cancel; Seconds per page; the Add Asset tabs, Tools menu items and Configure KPI; app filter pills (drag grip, remove); Map Layers tab and target-map picker; Create → App (Soon in main) and the new-app flow; Platform Settings and Logout in the profile menu; Private and Shared with me in the workspace picker; workspace settings menu (main has a dialog with Archive); the share dialog (main's re-shoot has no recipient search, tags or Permission); asset wizard step names (main: Visualization & Mapping, Deep Dive, Access, General Info).
- **Main vs text, kept as text:** main says Story/Slide, Briefings, "Filters" for **Add Filters**; has a Context tab, Search button and settings gear in the header; "You're all caught up." without "!"; pages list rows read "Sidebar · Large sidebar · Focus off" and show no hidden rows; asset card menu has only Duplicate, Deactivate, Delete; Media tab has no link field; Add Asset reads "Add selected".
- **Cleaned fallbacks worth retaking** (red-box eraser left smudges; the drawn boxes cover most): `guide-app-filters-4-defaults` (worst), `guide-app-filters-2-pill`, `guide-layouts-2-page-menu` (tab end behind the old badge), `guide-login-1-form`, `guide-nav-3-profile-menu`, `guide-profile-1`/`-2`, `guide-workspaces-2`/`-3`/`-6`/`-7`/`-8`/`-10`, `guide-sharing-3`/`-4`, `guide-create-app-2`/`-3`, `guide-viewing-2`, `guide-layouts-3`, `guide-assets-in-apps-3`, `guide-assets-2`.
- **Name in main captures.** Main greets the signed-in user as "Omar" (e.g. `showcase-myboard-geo`). Confirm it is a demo persona; the website captures use "Omar Riverside".
- **Close marks.** Where boxes sit a row apart (workspace picker items), the number tags overlap. Hover and the legend still pick each one.
- **Thumbnails.** Get started and Studio chapter thumbnails both show the Studio header and look alike.

## Departures from the mockups

- **Shots and walkthroughs widen** into the two empty right columns from 1100px, so the legend sits beside the screen.

- **Home role cards.** The Admins card is replaced by "Everyone: Get started" until Administration exists. With only one built page it would have a single link.
- **Header nav** lists only the three built chapters. The home page shows three chapter cards.
- **Chapter page** has no mockup. It reuses the article head (mesh, breadcrumb, For, Pages) and the ledger rows from the plan page.
- **Feedback** shows a thank-you but stores nothing yet.
- **Search** is a plain substring search over titles, summaries and body text, from the header (Ctrl K) and the home hero.
- **Grid overlay** defaults to off; in the mockup it defaulted to on. Toggle it with G, dev builds only.

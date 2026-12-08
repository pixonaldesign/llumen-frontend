---
title: "Theme"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/theme
description: "A theme sets how Llumen looks for everyone in your organization: the page background, the logo in the top navigation bar, where the back button sits and 24 base colors that drive every surface, gradient and accent. This page is for administrators who create and apply themes in Platform Settings, then Theme."
---

# Theme

A theme sets how Llumen looks for everyone in your organization: the page background, the logo in the top navigation bar, where the back button sits and 24 base colors that drive every surface, gradient and accent. This page is for administrators who create and apply themes in **Platform Settings**, then **Theme**.

The list shows each theme's **Name** and **Status**. The built-in theme is called **Default** and carries a **DEFAULT** badge. A license can limit how many themes you can create; when you reach the limit, creating or duplicating a theme tells you so.

## Create a theme

1.  Open **Platform Settings**, then **Theme**, and click **Create theme**. The **Create Theme** dialog opens.
2.  Enter a **Name** (up to 100 characters).
3.  Choose the **Background**: **Default (Studio)**, **Solid color** (pick a color), **Image** or **Video** (choose a file).
4.  Choose the **Back button**, which sets where the back control appears when someone views an app: **Next to title**, **Icon only**, **Icon + label** or **Hidden**.
5.  Optionally click **Choose logo** to add a custom logo for the top-left navigation bar. SVG, PNG, WebP and GIF are supported; leave it empty for the default logo.
6.  Under **Palette colors**, change any of the 24 base colors by typing a hex value or using the color swatch. Each color's description says where it is used, for example **brand-start** is the start of the brand gradient used by buttons and the active navigation item.
7.  Click **Save**. The theme appears in the list.

![The theme list with the Create theme button and the Default theme marked](/help/img/guide-ps-theme-1-list.png)

![The Create Theme dialog with the name, solid color background, back button style and logo button marked](/help/img/guide-ps-theme-2-editor.png)

![The palette section of the dialog with a color field and Save marked](/help/img/guide-ps-theme-3-palette.png)

Creating a theme. First picture: 1 is the Create theme button and 2 the built-in Default theme (step 1). Second: 1 is the Name, 2 the Solid color background, 3 the Icon only back button style and 4 Choose logo (steps 2 to 5). Third: 1 is a palette color field and 2 is Save (steps 6 and 7).

## Apply, copy, edit or delete a theme

Open a theme's menu (the three dots at the end of its row).

1.  **Apply** makes it the organization's theme. The message "System theme has been updated" confirms it.
2.  **Duplicate** opens the editor on a copy so you can save it under a new name.
3.  **Edit** changes the theme. It is not offered for the built-in **Default** theme.
4.  **Delete** removes the theme after a confirmation ("This cannot be undone"). It is not offered for the built-in **Default** theme.

![A theme&#39;s row menu with Apply, Duplicate, Edit and Delete marked](/help/img/guide-ps-theme-4-row-menu.png)

A theme's menu. 1 is the theme, 2 is Apply, 3 Duplicate, 4 Edit and 5 Delete.

## Key Behaviors

-   Applying a theme restyles the product for everyone in the organization.
-   The built-in **Default** theme cannot be edited or deleted; duplicate it to start from its colors.
-   The organization logo set under [Organization](/platform-settings/organization) is separate from a theme's navigation bar logo.

## Notes / Limitations

-   The theme editor has no custom CSS field. Appearance is set through the options above.
-   Large changes to contrast or the logo can make text hard to read. Check a new theme with **Apply** on a test deployment before using it on a live one.
-   When you reach your license's theme limit, **Create theme** and **Duplicate** show an upgrade message instead of opening the editor.

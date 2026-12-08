---
title: "Organization"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/organization
description: "The Organization section controls platform-wide identity, map configuration, geographic scope, email delivery, and your license. It has seven tabs: General, Featured Slides, Mapbox, Geography, Email, Feature Settings, and License."
---

# Organization

The Organization section controls platform-wide identity, map configuration, geographic scope, email delivery, and your license. It has seven tabs: **General**, **Featured Slides**, **Mapbox**, **Geography**, **Email**, **Feature Settings**, and **License**.

Only users with the **system\_admin** role can change these settings.

![Platform Settings Organization, General tab](/help/img/platform-settings-organization.png)

Platform Settings Organization, General tab

## General Tab

### Organization Name

The organization name appears in platform headers, emails, and exported documents. To change it:

1.  Edit the **Organization Name** field.
2.  Click **Save Changes**.

### Organization Logo

You can upload a custom logo that replaces the default Llumen logo in the navigation bar and login screen.

-   **Supported formats:** JPEG, PNG, SVG, WebP. The maximum size is 5MB.
-   **Recommended size:** At minimum 200px wide. SVG preferred for sharp rendering at all sizes.
-   To upload: Click the upload button or drag a file onto the preview. Use the remove button to go back to the default logo. Click **Save Changes** to apply.

## Featured Slides Tab

Pick the slides shown on the Workspaces landing page. Leave the dropdown on **Auto-Select** and Llumen uses the first eligible recommended slides automatically.

Only slides with at least one map slide that contains asset layers are eligible. If none qualify, the tab tells you so. Click **Save Changes** after choosing.

## Mapbox Tab

The Mapbox tab controls the map engine used throughout the platform for all geospatial visualizations. It has two sub-tabs: **Configuration** and **Basemaps**.

### Configuration

![Mapbox configuration tab showing API key field, default view, and coordinate inputs](/help/img/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGM4ceLSfwAIIANi7Kp5MQAAAABJRU5ErkJggg==)

Mapbox configuration tab showing API key field, default view, and coordinate inputs

| Field | Description |
| --- | --- |
| **Mapbox API Key** | Your organization's Mapbox public token. Required for all map rendering. |
| **Default View** | A map you can pan and zoom to set the starting view for new maps. The fields below follow it. |
| **Default Latitude** | The center latitude for new maps (decimal degrees). |
| **Default Longitude** | The center longitude for new maps (decimal degrees). |
| **Default Zoom** | The default zoom level (0 = world view, 22 = building level). |
| **Default Pitch** | Camera tilt in degrees. 0 is flat overhead; 60 produces a strong 3D perspective. |
| **Default Bearing** | Map rotation in degrees. 0 points north. |
| **Buildings Min Zoom** | The zoom level at which buildings start rendering. Lower values show them from further out; the default is 13. Applies to every map in the platform. |

> [!NOTE]
> A valid Mapbox API key is required for any map-based asset to render. Without it, maps in apps will display an error. Obtain a key from [mapbox.com](https://www.mapbox.com) and paste it into the API Key field.

### Basemaps

The Basemaps list holds the base map styles authors can pick from. Add a basemap with a **Name**, a **Style URL** (for example `mapbox://styles/username/style-id`), and an optional **Description**. The basemap marked **Default** is applied to new maps.

## Geography Tab

The Geography tab (**Geographic Data**) lets you restrict data analysis and filtering to specific countries. Select the countries relevant to your organization's operations. AI agents and filters use this scope when generating suggestions.

## Email Tab

The Email tab configures the SMTP server Llumen uses to send system emails, including invitations and share notifications. Password reset emails use the mail settings your deployment was installed with, which are not edited here; ask whoever manages your deployment if they do not arrive.

| Field | Description |
| --- | --- |
| **SMTP Host** | The hostname of your outgoing mail server (e.g. `smtp.yourcompany.com`). |
| **SMTP Port** | Standard port values: 587 (TLS/STARTTLS), 465 (SSL), 25 (unencrypted). |
| **SMTP Username** | The account used to authenticate with the mail server. |
| **SMTP Password** | The password for the SMTP account. Stored encrypted. |
| **From Email** | The sender address that appears in outgoing emails (e.g. `noreply@yourcompany.com`). |
| **From Name** | The display name that appears alongside the sender address (e.g. "Llumen Platform"). |

After filling in all fields, click **Save Changes**. Use a test invitation to verify delivery.

## Feature Settings Tab

Feature Settings holds two organization-wide options.

### Advanced Settings

**Show advanced settings** turns on the advanced options in every editor in the organization.

### Granularity Options

Granularity options are the time steps (for example hourly or daily) that authors can choose when they set up time-based charts and filters.

-   **Presets** are always offered. They can't be changed or removed.
-   **Custom steps** are offered alongside the presets, up to a fixed maximum. Click a step to edit it, use the remove button to delete it, or add a new step with a value and a unit.

## License Tab

The License tab shows the license that unlocks features on your deployment. It does not show plans, invoices, or payment methods. Commercial changes are handled with Pixonal outside the product.

**To add a license:**

1.  Open **Platform Settings**, then **Organization**, then the **License** tab. The tab shows **No License Configured** until one is added.
2.  Click **Add License**.
3.  Either choose a license file (`.txt` or `.pem`), or paste the **License Key (Base64)** and the **Signature (Base64)**.
4.  Click **Add License** to confirm. Llumen validates the key against the signature before saving it.

Once a license is in place, the tab shows **License Information**, with a **Modify License** button to replace it. Below that:

-   **Details:** organization name, customer ID, product, quantity, license type, SKU, and the issue, start, and expiry dates.
-   **Features:** what your license allows, grouped as Limits & Caps, Sources, Product, Logging & Compliance, AI, Customization, and Access & Hosting.

## Key Behaviors

-   Changes in this area can affect multiple users or workspaces at once.
-   Most updates apply immediately after you save.
-   Role permissions determine who can view and edit these settings.

## Notes / Limitations

-   Some options vary based on your deployment, license tier, or integrations.
-   UI labels can differ slightly across versions while behavior remains the same.

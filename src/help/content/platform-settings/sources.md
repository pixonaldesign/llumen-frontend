---
title: "Sources"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/sources
description: "Sources are the connections that bring your data into Llumen: databases, files you upload, web APIs and machine-learning models. Once a source exists, assets, filters and AI agents can read from it. This page is for administrators who set up and maintain sources in Platform Settings, then Sources."
---

# Sources

Sources are the connections that bring your data into Llumen: databases, files you upload, web APIs and machine-learning models. Once a source exists, assets, filters and AI agents can read from it. This page is for administrators who set up and maintain sources in **Platform Settings**, then **Sources**.

The section has five tabs: **Database**, **APIs**, **ML Models**, **Files** and **ETL Flows**. The tabs that hold connections show a grid with a **Name**, a **Type**, a **User Status**, an **Agent Status** and the time it was **Last Tested**, with a search box and **Type**, **User Status** and **Agent Status** menus to narrow it. The same tabs appear under **Sources** in a Studio workspace.

![The Sources tabs with the Database tab, the Files tab and the Create Connection button marked](/help/img/guide-ps-sources-1-tabs.png)

The Sources section. 1 is the Database tab, 2 the Files tab and 3 the Create Connection button for the active tab.

## Databases

The **Database** tab manages connections to databases and warehouses.

### Supported Database Types

Click **Create Connection** and Llumen asks you to **Select Database Type**:

| Type | Notes |
| --- | --- |
| MySQL, PostgreSQL, MongoDB, SQL Server | Host, port, database, user and password. A connection string can be used instead (see below). |
| SQLite | You upload a `.db`, `.sqlite` or `.sqlite3` file. |
| Oracle Database | Supports Oracle 12c and later (12c through 23ai and later), on premises or in the cloud. |
| Snowflake | Account, warehouse, database, schema and role, with a password or key-pair sign-in. |
| BigQuery | Google Cloud project and credentials. No host or port. |
| Redshift | Provisioned cluster or Serverless workgroup. |
| Databricks | A SQL Warehouse in your Databricks workspace. |
| Apache Hive (HiveServer2), Apache Impala | Connect through the HiveServer2 protocol. |
| Fusion (Arrow Flight) | Connects to a remote Apache Arrow Flight server. The card is tagged **Custom**. |

### Creating a Database Connection

1.  On the **Database** tab, click **Create Connection**.
2.  Choose a database type. The dialog then shows the form for that type, with **Basic Information** (the **Selected Database**, with a **Change** link, a **Name** and an optional **Description**) and **Connection Details**.
3.  Fill in the connection details for the engine. The sections below list them.
4.  Click **Create & Test Connection**.

![The Select Database Type dialog with the PostgreSQL card marked](/help/img/guide-ps-sources-2-database-types.png)

The Create Database Connection dialog starts with the type. 1 marks one of the cards you can choose in step 2, here PostgreSQL.

| Field | Required | Description |
| --- | --- | --- |
| Name | Yes | A display name for this connection within Llumen. |
| Description | No | Optional notes about this data source. |
| Database Type | Yes | The database engine. You can switch it with **Change** while creating, but not when editing a saved connection. |

### Standard Connection Fields

These fields apply to PostgreSQL, MySQL, MongoDB, and SQL Server connections:

| Field | Required | Description |
| --- | --- | --- |
| Host | Yes | The hostname or IP address of the database server (e.g. `db.example.com`). |
| Port | Yes | The port number the database listens on. |
| Database Name | Yes | The name of the specific database to connect to. |
| Username | Yes (optional for MongoDB) | The database user account. |
| Password | Yes (optional for MongoDB) | The user's password. Stored encrypted. |
| Schema (PostgreSQL only) | No | The PostgreSQL schema to target. Defaults to `public`. |
| Character Set (MySQL only) | No | Character encoding. Defaults to `utf8mb4`. |
| Authentication Database (MongoDB only) | No | The authentication source database. Defaults to `admin`. |
| Default Collection (MongoDB only) | No | Optional default collection to scope queries. |

### Connection String Mode

For most database types, you can toggle **Use connection string** to enter the full connection string instead of individual fields. This is useful when you already have a connection string from another tool.

| Database | Example format |
| --- | --- |
| MongoDB | `mongodb://username:password@host:port/database` |
| PostgreSQL | `postgresql://username:password@host:port/database` |
| MySQL | `mysql://username:password@host:port/database` |
| SQL Server | `mssql+pyodbc://username:password@host:port/database?Encrypt=yes` |

### SQLite Connections

SQLite connections use a file upload instead of connection parameters. Click the file area to browse and select a `.db`, `.sqlite`, or `.sqlite3` file from your computer.

### BigQuery Connections

BigQuery is Google Cloud's managed data warehouse. Unlike the self-hosted databases above, BigQuery does not have a host or port — Llumen connects directly to Google's HTTPS APIs using credentials you provide.

#### Required fields

| Field | Required | Description |
| --- | --- | --- |
| Project ID | Yes | The Google Cloud project that owns the datasets you want to query (e.g. `acme-analytics-prod`). |
| Location | Yes | The single BigQuery region or multi-region where the data lives — `US`, `EU`, `us-central1`, `europe-west2`, etc. **One Llumen source = one BigQuery location**; if your datasets live in two regions, register two sources. |
| Default Dataset | No | When set, schema discovery and the AI Query Assistant scope to this dataset. Leave empty to expose every dataset the credential can see in the project. |
| Credential Mode | Yes | `Service Account JSON` (most common) or `Application Default` (advanced — relies on the Llumen runner pod's own GCP identity). |
| Service Account JSON | Conditional | The full JSON key file contents. Required when Credential Mode is `Service Account JSON`. **Stored encrypted**; never displayed in plaintext after save. |
| Billing Project ID | No | Defaults to Project ID. Set this when querying public or shared datasets where billing must hit a different project than the one that owns the data. |
| Maximum Bytes Billed | No | Optional **hard cap** on how many bytes a single query may scan (in raw bytes — `100000000` is 100 MB). When set, BigQuery rejects queries that would exceed the cap before they run. Useful as a runaway-cost safety net. Leave blank to use your project's default. |

#### Where to get a service account key

1.  Open the [Google Cloud Console](https://console.cloud.google.com/) and switch to the project hosting your BigQuery data.
2.  Navigate to **IAM & Admin → Service Accounts**.
3.  Create a new service account (or pick an existing one), then give it these IAM roles at minimum:
    -   `BigQuery Data Viewer` — read row data.
    -   `BigQuery Job User` — run query jobs (required even for previews).
    -   `BigQuery Metadata Viewer` — list datasets and read schema. (Often implied by Data Viewer.)
4.  On the service account's **Keys** tab, choose **Add Key → Create new key → JSON**. A `.json` file downloads to your computer.
5.  Open the file in a text editor, copy the entire contents, and paste it into the **Service Account JSON** field in Llumen.

> **Security tip**: treat the JSON key like a password. Llumen encrypts it at rest, but you should still store the original file in a secrets manager (or delete it from your downloads after pasting) and rotate it periodically.

#### The scan-size confirmation dialog

BigQuery prices queries by **bytes scanned**, not rows returned. When you preview a chart or run a query whose dry-run estimate exceeds 5 GB, Llumen surfaces a dialog like:

> "This query will scan ~12.4 GB before returning results. Continue with preview?"

This is your chance to refine the query before incurring the scan cost. Common ways to reduce a scan:

-   Add a `WHERE` clause on a partitioned column (e.g. `WHERE event_date >= "2026-01-01"`).
-   Restrict columns: `SELECT user_id, event_type` instead of `SELECT *`.
-   Sample with `TABLESAMPLE SYSTEM (1 PERCENT)` for ad-hoc exploration.

The scan-size threshold is a **soft prompt** — you can confirm and proceed. The **hard cap** is the optional `Maximum Bytes Billed` field above; queries exceeding that limit are rejected by BigQuery itself.

### Amazon Redshift Connections

Amazon Redshift is AWS's managed data-warehouse service. Llumen connects to Redshift over the standard PostgreSQL wire protocol on port `5439`, with three different ways to authenticate.

#### Required fields

| Field | Required | Description |
| --- | --- | --- |
| Cluster Type | Yes | `Provisioned` (a traditional Redshift cluster) or `Serverless` (Redshift Serverless workgroup). |
| Region | Yes | The AWS region where the cluster or workgroup lives — `us-east-1`, `eu-west-2`, etc. **One Llumen source = one region**; cross-region clusters require two sources. |
| Cluster Identifier | Conditional | Required when Cluster Type is `Provisioned`. The short name shown in the AWS Console (e.g. `prod-analytics`). |
| Workgroup Name | Conditional | Required when Cluster Type is `Serverless`. The Redshift Serverless workgroup name. You can also paste a fully-qualified endpoint hostname here (e.g. `mywg.123456789012.eu-west-1.redshift-serverless.amazonaws.com`) if you've copied it from the console. |
| Database | Yes | The single database name on the cluster/workgroup that this source is bound to. |
| Authentication Mode | Yes | `Database Credentials`, `IAM Temporary Credentials`, or `IAM Role ARN`. See below. |
| Port | No | Defaults to `5439`. Change only if your cluster is configured on a non-default port. |
| SSL Mode | No | Defaults to `require`. Other options: `verify-ca`, `verify-full`, `disable`. Use `verify-full` if you need certificate-name verification. |
| Query Group | No | An optional WLM hint that Llumen sends to Redshift via `SET query_group TO '<value>'` before each query. Bind it to a Workload Management queue or Concurrency Scaling group on the AWS side to control concurrency / memory limits. Restricted to `[A-Za-z_][A-Za-z0-9_-]{0,127}`. |
| Query Timeout (seconds) | No | When set, Llumen issues `SET statement_timeout TO <ms>` before each query so Redshift cancels statements that exceed the limit. Default fallback is 10 minutes. |

#### Authentication modes

##### Database Credentials

A Redshift username and password are stored encrypted in Llumen and used on every connection. Simplest mode; works on any cluster regardless of IAM federation. Recommended for breakglass / dev access.

##### IAM Temporary Credentials

Llumen stores a static AWS access key + secret key (encrypted at rest). On each query, Llumen exchanges those credentials for a short-lived database password via `redshift:GetClusterCredentials` (provisioned) or `redshift-serverless:GetCredentials` (serverless). Required additional fields:

-   **DB User** — the Redshift user (a row in `pg_user`) that the temporary password is requested for. **Distinct** from the AWS principal: the AWS principal grants the right to _request_ a password for this user.
-   **AWS Access Key ID** / **AWS Secret Access Key** — the AWS IAM user's static credentials.

The IAM principal (or the role tied to those keys) must allow:

```
{  "Effect": "Allow",  "Action": [    "redshift:GetClusterCredentials",    "redshift-serverless:GetCredentials"  ],  "Resource": [    "arn:aws:redshift:us-east-1:123456789012:dbuser:my-cluster/llumen_user",    "arn:aws:redshift:us-east-1:123456789012:dbname:my-cluster/analytics",    "arn:aws:redshift-serverless:us-east-1:123456789012:workgroup/<uuid>"  ]}
```

##### IAM Role ARN

The Llumen runner pod assumes the configured role via STS, then exchanges the assumed-role credentials for a Redshift temporary password the same way as above. Required additional fields:

-   **DB User** — same as above.
-   **AWS Role ARN** — the role Llumen will assume (e.g. `arn:aws:iam::123456789012:role/LlumenRedshiftAccess`). The role's trust policy must permit the runner pod's identity to call `sts:AssumeRole`. The role itself must carry the `redshift:GetClusterCredentials` / `redshift-serverless:GetCredentials` permissions shown above.

This is the recommended production pattern — no static AWS keys are stored in Llumen.

#### Required Redshift GRANTs

Whichever auth mode you pick, the database user that ends up logged in needs at minimum:

```
GRANT USAGE ON SCHEMA <schema_name> TO <db_user>;GRANT SELECT ON ALL TABLES IN SCHEMA <schema_name> TO <db_user>;ALTER DEFAULT PRIVILEGES IN SCHEMA <schema_name>  GRANT SELECT ON TABLES TO <db_user>;
```

If you use Redshift Spectrum (external tables), the user also needs `USAGE` on the external schema.

#### The row-count confirmation dialog

Unlike BigQuery, Redshift doesn't price queries by bytes scanned — it bills compute-hours (provisioned) or RPU-seconds (Serverless). To prevent runaway result sizes, Llumen inspects the EXPLAIN row estimate before running a query, and if it exceeds a configurable threshold you'll see a dialog like:

> "This query is estimated to return ~1,200,000 rows. Continue with preview?"

Tips for reducing the estimate:

-   Add a `WHERE` filter on a sortkey column.
-   `LIMIT N` for ad-hoc exploration.
-   Restrict columns: `SELECT user_id, event_type` instead of `SELECT *`.

The row-count threshold is a **soft prompt** — you can confirm and proceed. Llumen also caps how many rows cross the wire into the platform regardless (so you never accidentally blow up the browser).

#### What Llumen does **not** allow on Redshift

For safety, Redshift sources are read-only inside Llumen. The following statements are blocked at the safety layer and never reach your cluster:

-   `INSERT`, `UPDATE`, `DELETE`, `MERGE`, `TRUNCATE`
-   `CREATE`, `DROP`, `ALTER`, `GRANT`, `REVOKE`
-   `UNLOAD`, `COPY`, `VACUUM`, `ANALYZE`
-   `CALL <stored_proc>`, `DECLARE`, `EXECUTE`, `BEGIN`/`COMMIT`/`ROLLBACK`

`EXPLAIN SELECT ...` is allowed (it's how the row-count estimate works).

### Databricks Connections

Databricks is a managed Lakehouse platform (built on Spark + Delta Lake + Unity Catalog). Llumen connects to a **SQL Warehouse** in your Databricks workspace over HTTPS — there is no host or port to configure, just a workspace URL and an HTTP path that points at a specific warehouse.

#### Required fields

| Field | Required | Description |
| --- | --- | --- |
| Workspace Host | Yes | The hostname of your Databricks workspace, **without scheme, port, or path**. Llumen recognises three shapes and shows a small badge with the inferred cloud (AWS / Azure / GCP) once you start typing:  
• **AWS**: `dbc-12345abc-d123.cloud.databricks.com`  
• **Azure**: `adb-1234567890123456.7.azuredatabricks.net`  
• **GCP**: `1234567890123456.7.gcp.databricks.com` |
| HTTP Path | Yes | The endpoint path of the SQL Warehouse Llumen should target. Always begins with `/sql/` (e.g. `/sql/1.0/warehouses/abcd1234efgh5678`). Copy this verbatim from the Databricks UI — see "Where to find these values" below. |
| Authentication Mode | Yes | `Personal Access Token`, `OAuth M2M`, or `Azure AD Token`. See below. |
| Default Catalog | No | Unity Catalog catalog name (e.g. `main`). When set, schema discovery and the AI Query Assistant scope to this catalog and Llumen issues `USE CATALOG <name>` per session. Leave empty to expose every catalog the credential can see. |
| Default Schema | No | Unity Catalog schema name (e.g. `sales`). When set, Llumen issues `USE SCHEMA <name>` per session so unqualified table references resolve correctly. |
| Query Timeout (seconds) | No | When set, Llumen tells the driver to cancel statements that exceed the limit. Default fallback is 10 minutes. |
| Warehouse Cold-Start Timeout (seconds) | No | Per-source cap on how long Llumen waits for an auto-paused warehouse to wake up. When unset, falls back to the platform default (180 seconds). On timeout you'll see `"warehouse cold start exceeded N s"` rather than a generic transport error. |

#### Where to find these values in Databricks

1.  Open your Databricks workspace and navigate to **Compute → SQL Warehouses**.
2.  Click the warehouse you want Llumen to use (or create a new one).
3.  Open the **Connection Details** tab. You'll see two values:
    -   **Server hostname** — copy this into the **Workspace Host** field.
    -   **HTTP path** — copy this into the **HTTP Path** field.

#### Authentication modes

##### Personal Access Token (PAT)

The simplest mode: a single Databricks-issued token (`dapi…`) is stored encrypted in Llumen and sent on every connection.

To create a PAT:

1.  In Databricks, click your user icon (top-right) → **User Settings**.
2.  Open the **Developer** tab → **Access tokens**.
3.  Click **Generate new token**, give it a comment like "Llumen", and pick an expiry (we recommend ≤ 90 days and rotation thereafter).
4.  Copy the token (it begins with `dapi`) and paste it into the **Personal Access Token** field in Llumen.

PATs are best for dev / test. For production we recommend **OAuth M2M** instead.

##### OAuth M2M (recommended for production)

A Databricks-managed service principal `(client_id, client_secret)` pair is stored encrypted in Llumen. On each query, Llumen exchanges those credentials for a short-lived bearer token (typically 1-hour TTL). Llumen caches the token and refreshes it automatically before expiry.

To create the service principal and secret:

1.  Go to the **Account Console** (the URL is `https://accounts.cloud.databricks.com/` for AWS — your Account Console URL is shown in your workspace settings).
2.  Navigate to **User management → Service principals**.
3.  Click **Add service principal**, give it a name like "llumen-ingest".
4.  On the new service principal, open the **Secrets** tab → **Generate secret**. Copy the **Client ID** and **Secret** values immediately — the secret is shown only once.
5.  Add the service principal to your workspace (**Workspace settings → Identity and access → Service principals**) and grant it the permissions listed below.
6.  Paste the Client ID and Secret into Llumen's **OAuth Client ID** and **OAuth Client Secret** fields.

##### Azure AD Token (Azure only)

For environments with a strict "no client secrets in Llumen" policy: paste an Azure AD bearer token issued for the Azure Databricks resource ID (`2ff814a6-3304-4ab8-85cb-cd0e6f879c1d`). Llumen does **not** auto-refresh this — you must rotate the token before it expires, or move to OAuth M2M.

#### Required Unity Catalog grants

Whichever auth mode you pick, the principal that ends up logged in needs at minimum:

| Grant | Where to apply | Why |
| --- | --- | --- |
| `CAN_USE` | The SQL Warehouse | Lets the principal route queries to the warehouse. |
| `USE CATALOG <catalog>` | Each catalog Llumen will introspect | Required for any query against the catalog. |
| `USE SCHEMA <schema>` | Each schema Llumen will introspect | Required for any query against the schema. |
| `SELECT ON ALL TABLES IN SCHEMA <schema>` | Each schema Llumen will introspect | Read-only data access. |

Apply the warehouse grant in **Compute → SQL Warehouses → ⟨warehouse⟩ → Permissions**. Apply the catalog/schema/select grants in **Catalog → ⟨catalog⟩ → Permissions** (or via SQL — see Databricks' Unity Catalog grants reference).

#### The row-count confirmation dialog

Like Redshift, Databricks doesn't price queries by bytes scanned — it bills DBU-hours per warehouse uptime. To prevent runaway result sizes, Llumen inspects the `EXPLAIN COST` row estimate before running a query (when statistics are available), and if it exceeds a configurable threshold you'll see a dialog like:

> "This query is estimated to return ~1,200,000 rows. Continue with preview?"

Tips for reducing the estimate:

-   Add a `WHERE` filter on a partitioned column (e.g. `WHERE event_date >= "2026-01-01"`).
-   `LIMIT N` for ad-hoc exploration.
-   Restrict columns: `SELECT user_id, event_type` instead of `SELECT *`.
-   For Delta tables without recent statistics, run `ANALYZE TABLE <table> COMPUTE STATISTICS` in Databricks so future estimates have data to work with.

The row-count threshold is a **soft prompt** — you can confirm and proceed. Llumen also caps how many rows cross the wire into the platform regardless (so you never accidentally blow up the browser).

#### What "warehouse cold start exceeded N s" means

Databricks SQL Warehouses can auto-pause after an idle window (set in the warehouse's settings page in Databricks). The first query after pause has to wake the warehouse back up, which can take 30–120 seconds depending on warehouse size. Llumen waits up to your **Warehouse Cold-Start Timeout** (default 180 seconds) for the wake-up before failing with `"warehouse cold start exceeded N s"`.

If you see this:

1.  **Wait and retry** — the warehouse may have just needed more time on a cold morning.
2.  **Manually start the warehouse** — _Compute → SQL Warehouses → ⟨warehouse⟩ → Start_.
3.  **Increase the auto-stop window** in Databricks so the warehouse stays warm during business hours.

The connection-test path runs `SELECT 1` rather than just a metadata probe, which means Llumen always exercises the cold-start path on Test Connection. If your test connection is slow, that's why — better to discover this here than on your first chart preview.

#### What Llumen does **not** allow on Databricks

For safety, Databricks sources are read-only inside Llumen. The following statements are blocked at the safety layer and never reach your warehouse:

-   `INSERT`, `UPDATE`, `DELETE`, `MERGE`, `TRUNCATE`
-   `CREATE`, `DROP`, `ALTER`, `GRANT`, `REVOKE`
-   `OPTIMIZE`, `VACUUM`, `ANALYZE`, `REFRESH`, `MSCK REPAIR TABLE`
-   `COPY INTO <table> FROM '<path>'`
-   `CALL <stored_proc>`, `DECLARE`, `EXECUTE`

`EXPLAIN COST SELECT ...` is allowed (it's how the row-count estimate works).

### SSL / TLS (Advanced Options)

PostgreSQL and MySQL connections support SSL encryption. Click **Advanced Options** to expand the SSL section:

-   **Enable SSL/TLS** — Toggle to require encrypted connections.
-   **SSL Certificate (PEM)** — Client certificate for mutual TLS.
-   **SSL Key (PEM)** — Private key paired with the client certificate.
-   **SSL CA Certificate (PEM)** — Certificate authority to validate the server.
-   **Reject unauthorized certificates** — When enabled, connections fail if the server certificate cannot be verified against the CA.

### Testing a Connection

After filling in all required fields, click **Create & Test Connection**. Llumen will:

1.  Create the data source record.
2.  Attempt a live connection to the database server.
3.  Display a success or failure message with details.

If the test fails, the error message includes diagnostic information.

### Row actions

Open a connection's menu (the three dots at the end of its row, or right-click the row) to see its actions:

| Action | What it does |
| --- | --- |
| **Browse Schema** | Opens the schema browser to look at the tables and columns the connection exposes, and, on SQL databases, to choose which values the AI assistant can search (see [Choose which values the assistant can search](#choose-which-values-the-assistant-can-search)). |
| **Edit Database Connection** | Opens the form with the saved values. The database type cannot be changed. |
| **Test Database Connection** | Runs the connection test again. |
| **Refresh Cached Results** | After you confirm, every asset built on the connection re-queries the database the next time it is viewed. Nothing is deleted. |
| **Reanalyze Source** | Asks the AI agent to analyze the source's schema again. |
| **Delete Database Connection** | Removes the connection after a confirmation that lists what uses it. |

> [!NOTE]
> If the test passes but the agent status remains inactive, the infusion agent may still be processing the schema. Refresh the page after a few minutes to see the updated status.

### User Status vs. Agent Status

Each database connection shows two status indicators in the grid:

| Column | Meaning |
| --- | --- |
| **User Status** | Whether the connection test succeeded. A source that was never tested shows **Inactive**; one that is still being set up shows **Pending**. Uploaded files have no connection test: a file shows **Active** once it is imported, **Inactive** while it is still importing or after its first analysis failed, and **Error** when its last check failed. |
| **Agent Status** | Whether the AI agent has analyzed the source's schema so it can answer questions about it. **Pending** means the analysis is waiting or running. **Error** means the last analysis failed and will be retried. |

Both statuses need to be **Active** for the source to be fully available to the AI agents. Llumen checks every source for new or changed tables and columns once a day and analyzes again the ones that changed, and it reads the values of your data again on the schedule you chose under [Choose which values the assistant can search](#choose-which-values-the-assistant-can-search). To bring the agent up to date sooner, use **Reanalyze Source**. Agent Status goes back to **Pending** while it runs. If the analysis fails, Agent Status shows **Error** and Llumen tries again the next day.

> [!NOTE]
> Analysis is done by the AI service. Until it has run, Agent Status stays **Pending**. A source becomes **Active** for the agent only after the AI service has built its search index, which needs a model assigned to **Embedder** under [AI Models](/platform-settings/ai-models-and-agents).

### Choose which values the assistant can search

When someone asks the AI assistant about a place, a person's role or a category by name, for example "Al Noor Hospital", the assistant can find the table and column that hold that name because Llumen keeps a list of the names in your data. You control that list in the schema browser. This applies to SQL databases and to uploaded files.

1.  Open **Platform Settings → Sources → Database** (or **Files**), open the source's menu and choose **Browse Schema**.
2.  Click **Overview** at the top of the list on the left (it is the first thing you see when the browser opens). On the right, find **Assistant value search**. Under **Read this source's indexed values again**, choose **Every day**, **Every week**, **Every month** or **Only when the data changes**. The choice applies to every table in the source. **Every week** is the default.

![The Schema Browser overview with the Overview button and the value search interval menu marked](/help/img/guide-ps-sources-7-schema-overview.png)

The schema browser's overview: 1 is Overview, 2 the menu that sets how often values are read again. The numbers match step 2 above.

3.  Select a table on the left, open the **Structure** tab and look at the **Allow value search** column. Untick a column to stop the assistant from searching its values. Tick it again to allow it.

![A table&#39;s Structure tab with the Allow Value Search column marked](/help/img/guide-ps-sources-8-allow-value-search.png)

A table's Structure tab: 1 is the Structure tab, 2 the Allow Value Search column. The numbers match step 3 above.

The other tabs of a table are **Relationships**, **Sample Rows** and **Technical**. For databases that have more than one schema, database, dataset or catalog, a picker at the top of the list chooses which one to look at.

-   Each time Llumen reads a source's values it queries the source, which a data warehouse may bill. Uploads and ETL Flow runs are always picked up as they happen.
-   A ticked column is allowed, not guaranteed. The assistant still skips identifiers, numbers, dates, locations and any column whose values look like personal data.
-   You need permission to edit the source. Without it the controls are shown but cannot be changed.
-   If the source has several schemas or databases, the assistant searches values in the default one only. These settings appear only while you are viewing it.

### Deleting a Connection

Open the row's menu and choose **Delete Database Connection**. Before deleting, Llumen checks what uses the source and lists it in the dialog. If something depends on it the button reads **Delete Anyway**, and some sources are blocked from deletion while they are in use.

> [!WARNING]
> Deleting a source removes it from the platform. Assets and other items that read from it lose their data and may show errors. There is no undo.

* * *

## Files

### Overview

The **Files** tab turns files you upload, such as CSV spreadsheets, JSON, Excel and Parquet, into data sources. Llumen reads the file, loads its rows into a table and registers that table as a source. See [Supported file formats](/uploads/formats) for the accepted types and what each becomes.

### Upload a file

1.  Open **Platform Settings**, then **Sources**, and select the **Files** tab.
2.  Click **Upload File**. The **Upload Data File** dialog opens.
3.  Drop a file on the box or click it to browse. The box lists the **Supported formats** and the **Maximum size**.
4.  Check the **Database name**. Llumen fills it from the file name; it is the source name people see throughout the app and must be different from every other database name.
5.  On the **Configure** step, review the columns. Untick a column to leave it out, change its type, tick **Index** or **Unique** for a key, and choose what happens **When a value can't be converted** and **If the same row appears twice**.
6.  Click **Continue to Review**.
7.  Check the preview, then click **Start import**. A **Success** message confirms the import; click **OK**. The file appears in the grid.

![The Upload Data File dialog before a file is chosen, with the name, drop box, formats and size limit marked](/help/img/guide-ps-sources-3-upload-dialog.png)

![The Configure step with database name, conversion setting, Select all and Continue to Review marked](/help/img/guide-ps-sources-4-configure.png)

![The Review step with the preview message and Start import marked](/help/img/guide-ps-sources-5-review.png)

![The Files tab with the new source and the Upload File button marked](/help/img/guide-ps-sources-6-files-list.png)

Uploading a file. First picture: 1 is the Database name, 2 the drop box, 3 the supported formats and 4 the maximum size (steps 2 to 4). Second: 1 is the Database name, 2 the setting for values that cannot be converted, 3 Select all and 4 Continue to Review (steps 4 to 6). Third: 1 is the preview message and 2 is Start import (step 7). Fourth: 1 is the new source in the list and 2 is Upload File.

The **Advanced — reshape, link, project** section on the Configure step lets you reshape rows with SQL, link tables and choose which columns to keep.

### Row actions

A file source's menu depends on its state:

| State | Actions |
| --- | --- |
| Ready | **Upload new version**, **Browse Schema**, **Scheduled upload**, **Reanalyze Source**, **Delete File** |
| A preview waiting for import | **Continue import**, **Discard pending** |
| A failed import | **Upload again**, **Delete failed import** |

**Browse Schema** opens the same schema browser as for databases, including the value search settings described under [Choose which values the assistant can search](#choose-which-values-the-assistant-can-search).

Closing the upload dialog after choosing a file, before you click **Start import**, leaves a row that reads "Pending — preview ready, click Continue to import." Use **Continue import** to finish it or **Discard pending** to remove it.

### Key Behaviors

-   A file source behaves like any other source once imported: assets, filters and agents can read from it.
-   **Agent Status** stays **Pending** until the AI agent has analyzed the new source.
-   Upload errors give a plain-language reason and, where it helps, a link to [Supported file formats](/uploads/formats).

### Notes / Limitations

-   The maximum file size shown in the dialog is 100 MB.

* * *

## APIs

### Overview

The **APIs** tab connects Llumen to **REST-style HTTP endpoints** that return JSON — internal microservices, partner APIs, fleet management systems, ticketing platforms, anything that speaks HTTP and returns data. Each API connection is a **collection** of one or more **requests** (typed `GET`, `POST`, etc.), and you can build assets on individual requests just like you would on a SQL table.

You can import a collection with **Import collection**, or build one from scratch with **Create Connection**.

### Creating an API Collection

1.  Open **Platform Settings → Sources → APIs**.
    
2.  Click **Create Connection** (or **Import collection** if you have an OpenAPI or Postman file to start from).
    
3.  Choose the **API Connection Visibility**: **Global** (available to all workspaces and users in the organization), **Workspace** (only the current workspace) or **Private** (only you, in your private workspace). Click **Next**.
    
4.  In the **Create API Collection** dialog, fill in the collection-level fields:
    
    | Field | Required | Notes |
    | --- | --- | --- |
    | Collection Name | Yes | Shown in the source picker. |
    | Description | No | Free text. |
    | Base URL | Yes when requests use relative paths | e.g. `https://api.example.com`. |
    | Skip TLS certificate verification | No | Applies to every request in the collection. Insecure: use it only for self-signed or internally issued certificates on trusted networks. |
    | Auth Type | Yes | One of `No Auth`, `API Key`, `Bearer Token`, `Basic Auth`, `Client Credentials`. The **Authorization** tab holds the matching fields. See the matrix below. |
    | Variables | No | The **Variables** tab. Reusable `{{key}}` placeholders shared across all requests in the collection. |
    
5.  Click **Create Collection**.
    
6.  Add one or more **Requests** to the collection with **Add Request**. Each request has its own method, URL, default parameters, headers, body, and an optional **post-response script** (jq) that reshapes the response into tabular rows.
    

### Authentication Types

| Type | When to use |
| --- | --- |
| **No Auth** | Public endpoints. |
| **API Key** | The vendor gave you a fixed key/value pair to send as a header (e.g. `X-API-KEY: abcd1234`) or as a query parameter. |
| **Bearer Token** | The vendor gave you a long-lived token to send in `Authorization: Bearer …`. No automatic renewal. |
| **Basic Auth** | The endpoint accepts HTTP Basic with a fixed username + password. |
| **Client Credentials** | The endpoint issues short-lived tokens that you obtain by exchanging client credentials. Covers both **standard OAuth 2.0** (`grant_type=client_credentials`, form-encoded body, `access_token` in the response) AND custom flows that put credentials in a JSON body and nest the response (e.g. `data.access`). |

#### Client Credentials — field reference

Use this for any vendor that says "POST your client\_id and client\_secret to a token endpoint to get a short-lived access token." The form lets you tune every step so it fits both standard OAuth 2.0 and non-standard variants.

| Field | Default | What it does |
| --- | --- | --- |
| Token URL | required | Where Llumen POSTs to exchange credentials for an access token. |
| Client ID / Secret | required | Your credentials. Stored encrypted. |
| Request Body Format | `Form (RFC 6749)` | Pick **Form** for standard OAuth 2.0. Pick **JSON** when the vendor expects `{"client_id": …, "client_secret": …}` as JSON. |
| Grant Type | `Client Credentials` | Pick **Omit** if the vendor doesn't want a `grant_type` field (some custom endpoints reject it). |
| Access Token Path | `access_token` | Dot-path to the token in the response. For envelope responses like `{"data":{"access":"…"}}`, set this to `data.access`. |
| Token Expiry (s) | `3600` | Fallback TTL when the response doesn't carry `expires_in`. Llumen renews the token before it expires. |
| Refresh URL | empty | When set, Llumen will POST the cached refresh token here to renew the access token without re-sending your client\_id/secret. |
| Refresh Body Field | `refresh_token` | The JSON field name for the refresh token in the refresh request body. |
| Refresh Token Path | `refresh_token` | Dot-path to the refresh token in the response. For envelope responses, set this to e.g. `data.refresh`. |
| Scope | empty | OAuth scope, when applicable. |

If the vendor publishes a refresh endpoint, fill it in — Llumen will use it whenever the access token expires, falling back to a full credential exchange only if the refresh fails. This means the refresh-token mechanism is preserved across access-token renewals, which matters when your client\_id/secret rotation is governed by a security review.

#### Editing existing auth: the secrets stay

When you re-open a saved collection, the Client ID, Client Secret, and Bearer Token fields appear blank — Llumen does not display stored secrets. **If you save without re-typing them, the old values are preserved** (we decrypt the old payload server-side and only overwrite a secret when you actually provided a new one). So adding a jq script to a request or tweaking a header will never accidentally wipe your credentials.

### Using API Requests in Assets

After a collection is saved, the API source appears in the **Create Asset** wizard's source picker (choose **API Request**). Pick the collection, then pick a specific request from the dropdown. You can then:

-   Override parameter values, header values, or the body for this asset (defaults from the collection's request definition pre-populate).
-   **Bind a filter to any value field** — see [Filter bindings on API requests](#filter-bindings-on-api-requests) below.

The wizard's **Send** button runs the request once for preview using either the bound filters' default values or sample values you provide; the resulting JSON is then flattened via the request's jq post-response script (if any) and shown as a table.

### Filter bindings on API requests

You can dynamically substitute filter values into a request's parameters, headers, or body — the same mechanism that wires filters into SQL `$variables`, but using the `{{name}}` syntax for HTTP.

**How:**

1.  In the Create Asset wizard, after picking a request, type a placeholder like `{{plate_number}}` into any value field — a query parameter value, path parameter value, header value, or raw body field.
2.  A small clickable pill appears next to the input (or inline in the code editor for the raw body).
3.  Click the pill, pick a filter from the dropdown, click Done. The pill turns colored to show it's bound.
4.  Click **Send** to test. Llumen substitutes the bound filter's **default value** (or prompts you for a sample value if the filter has no default).
5.  Save the asset. When the asset is viewed, Llumen substitutes the filter's current value into the same placeholder every time the filter changes.

**Where bindings live:**

-   **Query parameter values** become `?key=substituted_value` on the URL.
-   **Path parameter values** substitute into `{{token}}` placeholders inside the URL path defined on the request.
-   **Header values** substitute into the header value sent on the wire.
-   **Raw body** (JSON, XML, or plain text) is treated as one string; any `{{name}}` token in it gets replaced before the request is sent.

**Tip:** Give every filter a sensible **default value** in its definition (see [Filters](/platform-settings/filters)). The wizard's Send button uses it automatically, and the app falls back to it whenever the viewer clears the filter, so a sensible default keeps your API request always returning something useful.

### Key Behaviors

-   API sources participate in the same downstream pickers as databases once registered.
-   Authentication secrets are encrypted at rest and never returned to the browser after save.
-   The token cache lives in the runner service; restarting the runner re-fetches a fresh access token on the next request.

### Notes / Limitations

-   File-upload request bodies are not currently supported by the runner.
-   Streaming / Server-Sent Events / WebSocket endpoints are not supported — Llumen treats every request as a single request/response cycle.
-   Authentication secrets should be rotated by the vendor side when staff change roles; Llumen does not enforce rotation schedules.

* * *

## ETL Flows

### Overview

An **ETL Flow** is a data pipeline: it reads from sources, transforms the rows and produces a result that assets and filters can use. The **ETL Flows** tab lists the ETL Flows you can see, with their **Name**, **Status** and when they were last **Updated**. The page [ETL Flows](/platform-settings/data-flows) describes the tab in more detail.

### Create or open an ETL Flow

1.  Open **Platform Settings → Sources → ETL Flows**.
2.  Click **Create ETL Flow**.
3.  In **Select Workspace for ETL Flow**, choose where it will live (**Private Workspace** or a shared workspace) and click **Continue**. The flow editor opens.
4.  To open an existing flow, open its row menu and choose **Edit Flow**. **Delete** removes it.

### Notes / Limitations

-   The flow editor is the same editor used for Flows; this section covers the tab that lists and opens them.

* * *

## ML Models

### Overview

The **ML Models** tab holds the machine-learning models your organization has registered, so that predictions can be used in assets and by the AI agents. Each model is a card with **Edit**, **Test** and **Delete** buttons; a tag on the card shows where it runs (uploaded, api, snowflake or databricks). An empty tab reads "No models registered".

### Registering a model

1.  Open **Platform Settings → Sources → ML Models**.
    
2.  Click **Create Connection**. The **Create Model Connection** dialog opens with a **Source** menu:
    
    | Source | What it is for |
    | --- | --- |
    | **Cloud endpoint** | A model deployed on Azure ML, AWS SageMaker or Google Cloud Vertex AI, reached by its inference endpoint URL. You enter a **Model name**, an optional **Description**, the **Prediction URL**, the **Authentication** (**No Auth**, or an API key, bearer token or basic credentials) and the **Response key**, the field in the response JSON that holds the prediction array. |
    | **Upload model file** | A trained model file of type `.joblib`, `.pkl`, `.onnx`, `.pt`, `.h5`, `.xgb` or `.lgb`. Llumen detects the framework from the file type and registers the model for predictions. You enter a **Model name** and choose the **Model file**. A model file can be up to 500 MiB; a larger one is refused with "This file is over 500 MiB. Please upload a smaller file." |
    | **Snowflake ML** | Choose models from a connected Snowflake source and give each one a name in Llumen. |
    | **Databricks ML** | Connect a Databricks model serving endpoint. See below. |
    
3.  For a cloud endpoint, paste one row of features under **Test the connection**, click **Run test** and check the **Prediction result**. The model is only saved if the test succeeds.
    
4.  Click **Save**.
    

### Registering a Databricks model serving endpoint

If your model is deployed on **Databricks Model Serving**, you can connect it directly — no Databricks source required.

1.  Open **Sources → ML Models → Create Connection** and choose **Databricks ML** as the **Source**.
    
2.  Fill in the three fields:
    
    | Field | Required | What to enter |
    | --- | --- | --- |
    | Serving endpoint URL | Yes | The full invocation URL from Databricks, e.g. `https://<workspace>.cloud.databricks.com/serving-endpoints/<endpoint-name>/invocations`. Paste it complete — don't trim the trailing `/invocations`. |
    | Access token | Yes | A Databricks personal access token (`dapi…`) with permission to query the serving endpoint. Stored encrypted and sent as a `Bearer` token. |
    | Model name | Yes | The name this model will have inside Llumen (letters, numbers, hyphens, underscores). |
    
3.  In **Test the connection**, paste **one row of features** as a JSON object, then **Run test**. The model is only saved if the test returns a prediction.
    
    ```
    { "Location": "Brisbane", "MinTemp": 18, "MaxTemp": 22, "Rainfall": 25.0 }
    ```
    
    Llumen wraps this into the Databricks `{"dataframe_records": [ … ]}` request format for you. If you prefer, you can paste the full envelope yourself (any of `dataframe_records`, `dataframe_split`, `instances`, or `inputs`) and it will be sent as-is.
    
4.  Click **Save**. The model is now registered like any other.
    

> [!TIP]
> Where to find the invocation URL
> 
> In Databricks, open **Serving → ⟨your endpoint⟩** and copy the URL shown under **Query endpoint** / **Use endpoint**. Generate a token under your user **Settings → Developer → Access tokens**.

### Key Behaviors

-   Use **Test** on a model card to run a prediction against it again.
-   Saving and editing a model that is reached by an access token or key stores the secret encrypted.

## Key Behaviors

-   Changes in this area can affect several workspaces at once, because a source can be shared across the organization.
-   Sources appear in the pickers of the Create Asset wizard, filters and the AI agents once they are saved.

## Notes / Limitations

-   Which tabs and options you see depends on your license tier.
-   A new source's **Agent Status** stays **Pending** until the AI service has analyzed it.

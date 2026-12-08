---
title: "Supported file formats"
section: "Uploads"
source: https://staging.llumen.io/help/uploads/formats
description: "This page lists the kinds of file you can upload to Llumen, how large a file may be, what each kind turns into, and how to fix the messages Llumen shows when an upload does not work. It is for anyone who uploads data, and for administrators who set the size limit. Llumen opens this page from the upload error message \"File type not supported\"."
---

# Supported file formats

This page lists the kinds of file you can upload to Llumen, how large a file may be, what each kind turns into, and how to fix the messages Llumen shows when an upload does not work. It is for anyone who uploads data, and for administrators who set the size limit. Llumen opens this page from the upload error message "File type not supported".

You can upload a file in three places: **Platform Settings → Sources → Files** (and the same **Files** tab under **Sources** in a Studio workspace), the file picker inside the Create Asset wizard, and as an attachment in chat. All of them use the same upload service. The steps below use the **Files** tab; see [Sources](/platform-settings/sources#upload-a-file) for the full walk-through of the upload dialog.

## Upload a file

1.  Open the **Upload Data File** dialog (**Upload File** on the **Files** tab). The **Database name** is the name people will see for the new source. Llumen fills it from the file name after you choose a file, and it must be different from every other database name.
2.  Drag the file onto the box, or click the box to browse.
3.  Check the **Supported formats** line under the box. It lists the file extensions this dialog accepts.
4.  Check the **Maximum size** line. A file over the limit is refused with "File size exceeds limit".

![The Upload Data File dialog with the database name, the drop box, the supported formats and the maximum size marked](/help/img/guide-ps-sources-3-upload-dialog.png)

The Upload Data File dialog before a file is chosen. 1 is the Database name, 2 the drop box, 3 the supported formats and 4 the maximum size. The numbers match the steps above.

## Which file types you can upload

| Type | Extensions | What it becomes |
| --- | --- | --- |
| CSV | `.csv` | One table. The first row is the column names. Llumen reads the first 100 data rows to choose each column's type, and dates and timestamps are recognized when every sampled value fits. Rows with too few values are accepted. |
| Tab-separated | `.tsv`, `.tab` | One table, in the same way as a CSV with tabs between values. |
| JSON | `.json` | One table. If the records are nested or not a simple list, the Configure step offers a jq expression (a small query language for JSON) that picks the rows. |
| GeoJSON | `.geojson` | One table with the location data (geometry) kept, in the same way as JSON. |
| Parquet | `.parquet` | One table. |
| XML | `.xml` | One table. |
| Excel | `.xlsx` | One table for each sheet. Only the `.xlsx` format is accepted. |
| SQLite database | `.db`, `.sqlite`, `.sqlite3` | One table for each table in the file, and one for each view. A view is stored as a snapshot of its rows at upload time, not a live view. A view that cannot be read, for example because it refers to a dropped table, is skipped. |
| Zipped shapefile | `.zip` | One table with each shape's geometry stored as text (WKT, a standard way of writing shapes). Coordinates are converted to longitude and latitude. See the notes below. |
| netCDF | `.nc`, `.cdf` | Two linked tables: one of grid cells and one of observations. See the notes below. |

Not every dialog lists every type. **Sources → Files**, the Studio **Sources** tab and the Create Asset wizard accept all of the extensions above. The chat attachment dialog accepts `.csv`, `.json`, `.geojson`, `.parquet`, `.db`, `.sqlite`, `.sqlite3`, `.zip`, `.nc`, `.cdf` and `.xlsx`, and does not accept `.tsv`, `.tab` or `.xml`.

Any other kind of file is refused in the dialog with "Invalid file type" and a list of the types that are accepted. That includes older Excel files (`.xls`), plain text, YAML and a zip of CSV files: a `.zip` is read as a zipped shapefile only.

Whatever the type, Llumen loads the rows into a table in the platform's own store and registers it as a source. On the **Files** tab the source is described as "PostgreSQL Store table from" your file name. From the **Configure** step you can leave columns out, change their types, mark a column as an index or as unique, choose what happens when a value cannot be converted or a row appears twice, and, for files that hold several tables, link the tables.

### Zipped shapefiles

-   Put the whole shapefile in one `.zip`, including its `.prj` file. The `.prj` file records the coordinate system, which Llumen needs to place the shapes on a map.
-   A shapefile whose `.prj` is missing or unreadable is accepted only if its coordinates already look like longitude and latitude. Otherwise it is refused with a message asking you to include the original `.prj`.
-   A zip that expands to more than 50 times its own size is refused.

### netCDF files

A netCDF file becomes a table of grid cells and a table of observations that refers to the cells. Longitude and latitude are worked out only for the projected grids Llumen supports, so a file on another projection can fail with "Couldn't convert the file".

## File size

The browser checks the size before it uploads. By default a file may be up to **100 MB**. A system administrator can raise the limit for the whole organization, up to **1 GB (1,024 MB)**: open **Platform Settings → Security → File Uploads**, switch on **Allow large file uploads**, set the limit and click **Save**. See [Security](/platform-settings/security#file-uploads-tab). The same limit applies to files you attach in chat.

An upload must also finish within 6 hours of starting.

## Fix an upload message

When an upload fails, Llumen shows a title, a sentence of explanation and often a button. These are all of the messages and what to do.

| Message | What it means | What to do |
| --- | --- | --- |
| **File doesn't match** | The file that arrived is not the file you picked. | Choose **Start over** and upload again. |
| **Upload didn't finish** | Part of the file is missing. | Choose **Try again**. |
| **Upload didn't arrive** | Llumen could not find the uploaded file; the connection may have dropped near the end. | Choose **Try again**. |
| **Upload window expired** | Uploads must finish within 6 hours. | Choose **Start over**, on a faster connection or with a smaller file. |
| **Couldn't convert the file** | A netCDF file or shapefile uses variables or a projection Llumen does not handle, or the archive is incomplete. | Choose **Try a different file**. For a shapefile, include the `.prj` file and every part of the bundle. |
| **File type not supported** | Llumen cannot read this kind of file. | Use one of the types in the table above. This page is what the **View supported types** button opens. |
| **Couldn't read the file** | The file looks damaged or is not in the format its extension says. | Open it in another program to check it, or export it again, then **Try a different file**. |
| **The file is empty** | There is no data to import. | Choose a file that has a header and at least one row. |
| **Filename rule invalid** | The pattern you wrote for the file name (a regular expression) is not valid. | Choose **Edit pattern** and correct it. |
| **Filename rule doesn't match** | The pattern does not match the name of your file. | Choose **Edit pattern**, or pick a different file. |
| **jq expression invalid** | Your jq expression did not compile, or returned a shape Llumen cannot use. | Choose **Edit expression** and correct it. jq applies to JSON and GeoJSON files. |
| **Transform SQL invalid** | Your SQL did not compile. The rows of the file are available to it as a table called `__SRC__`. | Choose **Edit SQL** and correct it. |
| **Pick different merge keys** | Some rows have empty values in the columns you chose to match rows by. | Choose **Change keys** and pick columns that have no empty values. |
| **Column name conflict** | A column you added or renamed has the same name as an existing one. | Choose **Rename** and give it another name. |
| **Can't link these tables** | A link between two tables could not be applied: the referenced key is missing or not unique, or some rows point at a parent row that does not exist. | Choose **Review links**. Fix the data or switch the link off, then upload again. |
| **Import took too long** | The file took too long to process. | Try a smaller file, for example by splitting it. If it keeps happening, [contact support](/contact). |
| **File too large to process** | The server ran out of memory. | Split the file and upload the parts. |
| **Columns don't match** | A new version of a file has different columns from the original. | Choose **Change operation**: use upsert with add column, or choose to create a new source. |
| **Try again** | Another upload was running for the same dataset. | Choose **Retry**. |
| **Dataset is busy** | Another upload is using this dataset. | Wait, then choose **Retry**. |
| **File is too large to ingest** | The file is over the server's ingest size cap. | Split it into smaller files, or compress it, and upload again. |
| **Couldn't start the upload** | Something is wrong with the upload request. | Choose **Refresh** and try again. |
| **This upload moved on** | Another tab or window already changed this upload's state. | Choose **Refresh** to see its current status. |
| **Uploads temporarily unavailable** | File uploads are not available right now. | Try again later. If it persists, [contact support](/contact). |
| **Something went wrong** | An unexpected error; Llumen has logged it. | Try again. If it keeps happening, [contact support](/contact) and give them the error ID shown with the message. |

## Key Behaviors

-   Every type goes through the same steps: the file is uploaded, Llumen previews a sample, you review the columns, and then the rows are loaded.
-   Files with several tables (Excel, SQLite, netCDF) become several tables that stay linked.
-   A file can be uploaded again as a new version of a source, to replace its rows, add to them or update matching rows.

## Notes / Limitations

-   The size limit applies to a single file. The preview samples the file, but the whole file is loaded.
-   Scheduled uploads, which fetch a file from a location on a timer, also have a server-side size cap on the fetched file.

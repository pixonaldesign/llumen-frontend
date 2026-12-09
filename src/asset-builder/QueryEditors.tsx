/** Query editing for the data-source step: the SQL editor and schema browser, and the API request, JSON body and parameter editors. */
import { portalRoot } from "./host";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import Dropdown from "./Dropdown";
import QueryAssistantChat from "./QueryAssistantChat";
import { ArrowClockwise, DotsSixVertical, MagnifyingGlass, Play, Sparkle, Trash, X } from "@phosphor-icons/react";
import { type ApiRequest, DATABASE_CONNECTION_META, type DatabaseConnection, type DatabaseType, SCHEMA_COLUMNS, SCHEMA_TABLES, type SchemaTable } from "./dataSourceCatalog";
import { SourcePickerModal } from "./SourcePickers";

export function ApiRequestPanel({
  request,
  requests,
}: {
  request: string;
  requests: ApiRequest[];
}) {
  const [activeTab, setActiveTab] = useState<"parameters" | "headers" | "body">("parameters");
  const [bodyType, setBodyType] = useState<"none" | "raw" | "form-data">("raw");
  const [bodyValue, setBodyValue] = useState("");
  const selectedRequest = requests.find((option) => option.id === request) ?? null;

  useEffect(() => {
    setActiveTab("parameters");
  }, [request]);

  return (
    <section className="ds-api-request">
      <header className="ds-api-request__header">
        <h3>API Request</h3>
        <button type="button" className="ds-api-request__send" disabled={!selectedRequest}>
          <Play size={14} weight="fill" aria-hidden="true" />
          Send
        </button>
      </header>
      <div className="ds-api-request__body">
        {selectedRequest && (
          <>
            <div className="ds-api-request__endpoint">
              <span className={`is-${selectedRequest.method.toLowerCase()}`}>
                {selectedRequest.method}
              </span>
              <code>{selectedRequest.endpoint}</code>
      </div>

            <div className="ds-api-request__tabs" role="tablist" aria-label="Request configuration">
              {(["parameters", "headers", "body"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
                  aria-selected={activeTab === tab}
                  className={activeTab === tab ? "is-active" : ""}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab[0].toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

            {activeTab === "parameters" ? (
              <div className="ds-api-request__parameters">
                <ApiParameterSection title="Query Parameters" />
                <ApiParameterSection title="Path Parameters" />
                </div>
            ) : activeTab === "headers" ? (
              <div className="ds-api-request__headers">
                <ApiParameterSection />
              </div>
            ) : (
              <div className="ds-api-request__body-config">
                <label>Body Type</label>
                <Dropdown
                  value={bodyType}
                  onChange={(value) =>
                    setBodyType(value as "none" | "raw" | "form-data")
                  }
                  options={[
                    { value: "none", label: "None" },
                    { value: "raw", label: "Raw (JSON)" },
                    { value: "form-data", label: "Form Data" },
                  ]}
                  ariaLabel="API request body type"
                  className="ds-api-request__body-dropdown"
                  compact
                />
                {bodyType === "raw" && (
                  <JsonBodyEditor value={bodyValue} onChange={setBodyValue} />
                )}
                {bodyType === "form-data" && (
                  <ApiParameterSection />
                )}
                {bodyType === "none" && (
                  <div className="ds-api-request__tab-empty">No request body.</div>
                )}
              </div>
            )}
          </>
        )}
              </div>
            </section>
  );
}

const JSON_EDITOR_TOKEN_PATTERN =
  /("(?:\\.|[^"\\])*"|\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)/g;

function HighlightedJson({ value }: { value: string }) {
  return (
    <pre className="ds-query__highlight ds-api-json-editor__highlight" aria-hidden="true">
      <code>
        {(value || " ").split(JSON_EDITOR_TOKEN_PATTERN).map((token, index) => {
          const className = token.startsWith('"')
            ? "is-string"
            : /^(?:true|false|null)$/.test(token)
              ? "is-keyword"
              : /^-?\d/.test(token)
                ? "is-number"
                : undefined;
          return (
            <span className={className} key={`${index}-${token}`}>
              {token}
            </span>
          );
        })}
      </code>
    </pre>
  );
}

function EditorLineNumbers({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) {
  const lineCount = Math.max(1, value.split("\n").length);

  return (
    <pre
      className={`ds-query__line-numbers ${className}`.trim()}
      aria-hidden="true"
      onWheel={(event) => {
        const textarea = event.currentTarget.parentElement?.querySelector("textarea");
        if (!textarea) return;
        event.preventDefault();
        textarea.scrollBy({ top: event.deltaY, left: event.deltaX });
      }}
    >
      {Array.from({ length: lineCount }, (_, index) => index + 1).join("\n")}
    </pre>
  );
}

function JsonBodyEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="ds-query__editor ds-api-json-editor">
      <EditorLineNumbers value={value} className="ds-api-json-editor__line-numbers" />
      <div className="ds-query__code-layer">
        <HighlightedJson value={value} />
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onScroll={(event) => {
            const highlight = event.currentTarget.previousElementSibling as HTMLElement | null;
            const lineNumbers = event.currentTarget
              .closest(".ds-api-json-editor")
              ?.querySelector<HTMLElement>(".ds-api-json-editor__line-numbers");
            if (highlight) {
              highlight.scrollTop = event.currentTarget.scrollTop;
              highlight.scrollLeft = event.currentTarget.scrollLeft;
            }
            if (lineNumbers) lineNumbers.scrollTop = event.currentTarget.scrollTop;
          }}
          aria-label="JSON request body"
          spellCheck={false}
        />
      </div>
    </div>
  );
}

type ApiParameterRow = { id: number; key: string; value: string };

function ApiParameterSection({ title }: { title?: string }) {
  const [rows, setRows] = useState<ApiParameterRow[]>([{ id: 1, key: "", value: "" }]);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const rowLabel = title ?? "Header";
  const canManageRows = rows.length > 1;

  const withTrailingEmptyRow = (nextRows: ApiParameterRow[]) => {
    const next = nextRows.length ? [...nextRows] : [{ id: 1, key: "", value: "" }];
    const isEmpty = (row: ApiParameterRow) => !row.key.trim() && !row.value.trim();
    while (
      next.length > 1 &&
      isEmpty(next[next.length - 1]) &&
      isEmpty(next[next.length - 2])
    ) {
      next.pop();
    }
    const last = next[next.length - 1];
    if (!isEmpty(last)) {
      next.push({
        id: next.reduce((highest, row) => Math.max(highest, row.id), 0) + 1,
        key: "",
        value: "",
      });
    }
    return next;
  };

  const updateRow = (id: number, field: "key" | "value", value: string) => {
    setRows((current) =>
      withTrailingEmptyRow(
        current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
      ),
    );
  };

  const removeRow = (id: number) => {
    if (!canManageRows) return;
    setRows((current) => withTrailingEmptyRow(current.filter((row) => row.id !== id)));
  };

  const moveRow = (targetId: number) => {
    if (!canManageRows || draggingId === null || draggingId === targetId) return;
    setRows((current) => {
      const fromIndex = current.findIndex((row) => row.id === draggingId);
      const targetIndex = current.findIndex((row) => row.id === targetId);
      if (fromIndex < 0 || targetIndex < 0) return current;
      const next = [...current];
      const [dragged] = next.splice(fromIndex, 1);
      next.splice(targetIndex, 0, dragged);
      return withTrailingEmptyRow(next);
    });
    setDraggingId(null);
  };

  return (
    <section className="ds-api-parameter-section">
      {title && <h4>{title}</h4>}
      <div
        className={
          "ds-api-parameter-table" + (!canManageRows ? " is-single-row" : "")
        }
      >
        <header>
          {canManageRows && <span aria-hidden="true" />}
          <span className="ds-api-parameter-table__heading">Key</span>
          <span className="ds-api-parameter-table__heading">Value</span>
          {canManageRows && <span aria-hidden="true" />}
        </header>
        <div className="ds-api-parameter-table__rows">
          {rows.map((row) => (
            <div
              className={
                "ds-api-parameter-row" + (draggingId === row.id ? " is-dragging" : "")
              }
              key={row.id}
              onDragOver={(event) => {
                if (canManageRows) event.preventDefault();
              }}
              onDrop={(event) => {
                event.preventDefault();
                moveRow(row.id);
              }}
            >
              {canManageRows ? (
                <button
                  type="button"
                  className="ds-api-parameter-row__drag"
                  draggable
                  aria-label={`Reorder ${rowLabel} row`}
                  onDragStart={(event) => {
                    setDraggingId(row.id);
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", String(row.id));
                  }}
                  onDragEnd={() => setDraggingId(null)}
                >
                  <DotsSixVertical size={18} weight="bold" aria-hidden="true" />
                </button>
              ) : null}
                  <input
                  className="ds-api-parameter-row__key"
                  value={row.key}
                  onChange={(event) => updateRow(row.id, "key", event.target.value)}
                    placeholder="Key"
                  aria-label={`${rowLabel} key`}
                  />
                  <input
                  className="ds-api-parameter-row__value"
                  value={row.value}
                  onChange={(event) => updateRow(row.id, "value", event.target.value)}
                    placeholder="Value"
                  aria-label={`${rowLabel} value`}
              />
              {canManageRows && (
                <button
                  type="button"
                  className="ds-api-parameter-row__delete"
                  aria-label={`Remove ${rowLabel} row`}
                  onClick={() => removeRow(row.id)}
                >
                  <Trash size={17} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
                </div>
              </div>
            </section>
  );
}

const SQL_EDITOR_TOKEN_PATTERN =
  /(\$[A-Za-z_][A-Za-z0-9_]*|'(?:''|[^'])*'|\b(?:SELECT|FROM|JOIN|ON|WHERE|AND|OR|BETWEEN|ORDER|BY|AS|LIMIT|GROUP|HAVING|DESC|ASC)\b|\b\d+(?:\.\d+)?\b)/gi;

const SQL_EDITOR_KEYWORD_PATTERN =
  /^(?:SELECT|FROM|JOIN|ON|WHERE|AND|OR|BETWEEN|ORDER|BY|AS|LIMIT|GROUP|HAVING|DESC|ASC)$/i;

const QUERY_FILTER_OPTIONS = [
  "Airports",
  "AQI Timeseries",
  "CalendarTimeSeries",
  "Delay Severity",
  "Dubai Top Transit Destination Station",
  "Forecast Date & Time",
  "FusionWhereboutCatFilter",
  "Fusion Timeseries",
  "gender",
  "Incident Type",
  "Junction Locations",
  "Location",
  "Location Filter",
  "Riyadh Air Quality Index Timeseries",
  "Riyadh Traffic — Hourly Timeline",
  "Riyadh Traffic",
  "Riyadh Traffic Timeseries",
  "Sample Date",
  "Test-TimeSeries-2",
  "TestCallIcon",
  "TestCAtIcon",
  "TestLocation",
  "Time Horizon",
  "Time Period",
  "Time Range",
  "Violation Type",
];

function HighlightedSql({
  value,
  filterBindings,
  onVariableClick,
}: {
  value: string;
  filterBindings: Record<string, string>;
  onVariableClick: (variable: string, rect: DOMRect) => void;
}) {
  return (
    <pre className="ds-query__highlight" aria-hidden="true">
      <code>
        {(value || " ").split(SQL_EDITOR_TOKEN_PATTERN).map((token, index) => {
          const className = token.startsWith("$")
            ? "is-variable"
            : token.startsWith("'")
            ? "is-string"
            : SQL_EDITOR_KEYWORD_PATTERN.test(token)
              ? "is-keyword"
              : /^\d/.test(token)
                ? "is-number"
                : undefined;
          return (
            <span
              className={className}
              key={`${index}-${token}`}
              {...(token.startsWith("$")
                ? {
                    role: "button",
                    tabIndex: 0,
                    onClick: (event: ReactMouseEvent<HTMLSpanElement>) => {
                      event.stopPropagation();
                      onVariableClick(token, event.currentTarget.getBoundingClientRect());
                    },
                    onKeyDown: (event: ReactKeyboardEvent<HTMLSpanElement>) => {
                      if (event.key !== "Enter" && event.key !== " ") return;
                      event.preventDefault();
                      onVariableClick(token, event.currentTarget.getBoundingClientRect());
                    },
                  }
                : {})}
            >
              {token}
              {token.startsWith("$") && filterBindings[token] && (
                <span className="is-variable__binding">: {filterBindings[token]}</span>
              )}
            </span>
          );
        })}
      </code>
    </pre>
  );
}

export function DatabaseSchemaBrowser({
  database,
  onClose,
}: {
  database: DatabaseConnection;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const [selectedTable, setSelectedTable] = useState<SchemaTable | null>(null);
  const [activeSchemaTab, setActiveSchemaTab] = useState<
    "structure" | "relationships" | "samples" | "technical"
  >("structure");
  const [payloadExpanded, setPayloadExpanded] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const meta = DATABASE_CONNECTION_META[database.id] ?? {
    type: "PostgreSQL" as DatabaseType,
    lastUpdated: "Just now",
    updatedMinutes: 0,
  };
  const namespace =
    database.schema && database.schema !== "Database"
      ? database.schema
      : `${database.name.toLowerCase().replace(/\s+/g, "_")}_dm`;
  const visibleTables = SCHEMA_TABLES.filter((table) =>
    table.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const totalRows = SCHEMA_TABLES.reduce((total, table) => total + table.rows, 0);
  const rawSchemaPayload = JSON.stringify(
    {
      source: {
        id: database.id,
        name: database.name,
        type: "database",
        database_type: meta.type.toLowerCase(),
        metadata: {
          active: database.active,
          namespace,
        },
      },
      normalized: {
        engine: meta.type.toLowerCase(),
        sourceFamily: "database",
        sourceType: meta.type.toLowerCase(),
        entityCount: SCHEMA_TABLES.length,
        relationshipCount: 21,
        namespaces: [namespace],
        capabilities: {
          queryable: true,
          previewable: true,
          supportsFilters: true,
        },
      },
      selectedEntity: selectedTable
        ? {
            name: selectedTable.name,
            columns: selectedTable.columns,
            rows: selectedTable.rows,
          }
        : null,
    },
    null,
    2,
  );
  const selectTable = (table: SchemaTable) => {
    setSelectedTable(table);
    setActiveSchemaTab("structure");
  };

  useEffect(() => {
    if (!refreshing) return;
    const timer = window.setTimeout(() => setRefreshing(false), 900);
    return () => window.clearTimeout(timer);
  }, [refreshing]);

  return (
    <section className="ds-schema-browser">
      <header className="ds-schema-browser__titlebar">
        <h2>Schema Browser</h2>
        <button type="button" aria-label="Close schema browser" onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <div className="ds-schema-browser__source">
        <div>
          <div className="ds-schema-browser__source-title">
            <strong>{database.name}</strong>
            <div className="ds-schema-browser__badges">
              <span>{meta.type}</span>
              <span className={database.active ? "is-active" : ""}>
                {database.active ? "Active" : "Inactive"}
              </span>
          </div>
          </div>
          <small>Read-only schema visibility for this database connection.</small>
        </div>
      </div>

      <div className="ds-schema-browser__body">
        <aside className="ds-schema-browser__sidebar">
          <button
            type="button"
            className={!selectedTable ? "is-selected" : ""}
            onClick={() => setSelectedTable(null)}
          >
            Overview
          </button>
          <div className="ds-schema-browser__objects-heading">
            <strong>Objects</strong>
            <span>{SCHEMA_TABLES.length} total</span>
          </div>
          <label className="ds-schema-browser__search settings__search">
            <MagnifyingGlass
              className="settings__search-ico"
              size={20}
              aria-hidden="true"
            />
            <input
              className="settings__search-input"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search objects..."
            />
            {search && (
              <button
                type="button"
                className="settings__search-clear"
                aria-label="Clear object search"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => setSearch("")}
              >
                <X size={14} weight="regular" aria-hidden="true" />
              </button>
            )}
          </label>
          <div className="ds-schema-browser__table-list">
            {visibleTables.map((table) => (
              <button
                type="button"
                key={table.name}
                className={selectedTable?.name === table.name ? "is-selected" : ""}
                onClick={() => selectTable(table)}
              >
                <strong>{table.name}</strong>
                <span>
                  {table.columns} columns · {table.rows.toLocaleString()}
                </span>
              </button>
            ))}
            {visibleTables.length === 0 && <p>No tables match your search.</p>}
          </div>
        </aside>

        <main className="ds-schema-browser__content">
          {refreshing ? (
            <div className="ds-schema-browser__loading" role="status">
              <i aria-hidden="true" />
              Refreshing schema…
          </div>
          ) : selectedTable ? (
            <>
              <div className="ds-schema-browser__object-header">
                <div>
                  <span>{namespace}</span>
                  <h3>
                    {namespace}.{selectedTable.name}
                  </h3>
                  <p>
                    {selectedTable.rows.toLocaleString()} rows, {selectedTable.columns} columns
                  </p>
                </div>
                <div className="ds-schema-browser__object-badges">
                  <span>Table</span>
                  <span>
                    PK:{" "}
                    {selectedTable.name === "dim_emirate"
                      ? "emirate_id"
                      : selectedTable.name.replace(/^(?:dim|fact)_/, "") + "_id"}
                  </span>
                </div>
              </div>
              <nav className="ds-schema-browser__tabs" aria-label="Object details">
                {(
                  [
                    ["structure", "Structure"],
                    ["relationships", "Relationships"],
                    ["samples", "Sample Rows"],
                    ["technical", "Technical"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    type="button"
                    key={id}
                    className={activeSchemaTab === id ? "is-selected" : ""}
                    onClick={() => setActiveSchemaTab(id)}
                  >
                    {label}
                  </button>
                ))}
              </nav>
              {activeSchemaTab === "structure" ? (
                <>
                  <section className="ds-schema-browser__columns-table">
                    <header>
                      <span>Column</span>
                      <span>Type</span>
                      <span>Nullable</span>
                      <span>Default</span>
                      <span>Primary Key</span>
                    </header>
                    {SCHEMA_COLUMNS.slice(
                      0,
                      Math.min(selectedTable.columns, SCHEMA_COLUMNS.length),
                    ).map(([name, type, nullable, defaultValue, primaryKey]) => (
                      <div key={name}>
                        <strong>{name}</strong>
                        <code>{type}</code>
                        <span>{nullable}</span>
                        <span>{defaultValue}</span>
                        <span>{primaryKey}</span>
                      </div>
                    ))}
                  </section>
                  <section className="ds-schema-browser__indexes">
                    <h3>Indexes</h3>
                    <div>
                      {[
                        [`${selectedTable.name}_name_key`, "name", "Unique"],
                        [
                          `${selectedTable.name}_pkey`,
                          selectedTable.name === "dim_emirate"
                            ? "emirate_id"
                            : selectedTable.name.replace(/^(?:dim|fact)_/, "") + "_id",
                          "Unique",
                        ],
                        [`idx_${selectedTable.name}_geometry`, "geometry", ""],
                      ].map(([name, column, badge]) => (
                        <article key={name}>
                          <header>
                            <strong>{name}</strong>
                            {badge && <span>{badge}</span>}
                          </header>
                          <p>{column}</p>
                        </article>
                      ))}
                    </div>
                  </section>
                </>
              ) : activeSchemaTab === "relationships" ? (
                <section className="ds-schema-browser__relationships">
                  <p>
                    Showing relationships involving{" "}
                    <code>
                      {namespace}.{selectedTable.name}
                    </code>
                    .
                  </p>
                  <div className="ds-schema-browser__relationships-table">
                    <header>
                      <span>From</span>
                      <span>From Fields</span>
                      <span>To</span>
                      <span>To Fields</span>
                      <span>Type</span>
                    </header>
                    {[
                      "dim_facility",
                      "dim_zone",
                      "fact_consumption",
                      "fact_emission",
                      "fact_grid_event",
                      "fact_inspection",
                      "fact_violation",
                      "fact_zone_load",
                    ].map((name) => (
                      <div key={name}>
                        <span>
                          {namespace}.{name}
                        </span>
                        <span>emirate_id</span>
                        <span>
                          {namespace}.{selectedTable.name}
                        </span>
                        <span>emirate_id</span>
                        <span>Foreign Key</span>
                      </div>
                    ))}
                  </div>
                </section>
              ) : activeSchemaTab === "samples" ? (
                <section className="ds-schema-browser__samples">
                  <p>
                    Showing only the sample data returned by the runner. No paging or ad-hoc querying
                    is included in v1.
                  </p>
                  <div className="ds-schema-browser__sample-table">
                    <header>
                      {["Area_km2", "Centroid", "Emirate_id", "Geometry", "Name", "Population"].map(
                        (column) => <span key={column}>{column}</span>,
                      )}
                    </header>
                    {[
                      ["{5873856 -2 false finite…", "0101000020E610…", "1", "0106000020E610…", "Abu Dhabi Emirate", "3800000"],
                      ["{26234 -2 false finite…", "0101000020E610…", "2", "0106000020E610…", "Ajman", "550000"],
                      ["{377314 -2 false finite…", "0101000020E610…", "3", "0106000020E610…", "Dubai", "3600000"],
                    ].map((row) => (
                      <div key={row[2]}>
                        {row.map((value, index) => (
                          <span key={`${index}-${value}`}>{value}</span>
                        ))}
                      </div>
                    ))}
                  </div>
      </section>
              ) : (
                <section className="ds-schema-browser__technical">
                  <div className="ds-schema-browser__technical-grid">
                    <section>
                      <h3>Capabilities</h3>
                      <dl>
                        {[
                          ["Source type", meta.type.toLowerCase()],
                          ["Source family", "database"],
                          ["Schema version", "v1"],
                          ["Runner engine", meta.type.toLowerCase()],
                          ["Generated", "Aug 25, 2026, 10:11 AM"],
                          ["Queryable", "Yes"],
                          ["Previewable", "Yes"],
                          ["Supports filters", "Yes"],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <dt>{label}</dt>
                            <dd>{value}</dd>
    </div>
                        ))}
                      </dl>
                    </section>
                    <section>
                      <h3>Physical Objects</h3>
                      <p>Nothing to show.</p>
                    </section>
                  </div>
                  <section className="ds-schema-browser__payload">
                    <h3>Raw Schema Payload</h3>
                    <div className="ds-schema-browser__payload-actions">
                      <button type="button" onClick={() => setPayloadExpanded(true)}>
                        Expand All
                      </button>
                      <button type="button" onClick={() => setPayloadExpanded(false)}>
                        Collapse All
                      </button>
                      <button
                        type="button"
                        onClick={() => navigator.clipboard?.writeText(rawSchemaPayload)}
                      >
                        Copy All
                      </button>
                    </div>
                    <pre>
                      <code>
                        {payloadExpanded
                          ? rawSchemaPayload
                          : `${rawSchemaPayload.split("\n").slice(0, 12).join("\n")}\n  …\n}`}
                      </code>
                    </pre>
                  </section>
                </section>
              )}
            </>
          ) : (
            <>
              <p className="ds-schema-browser__summary">
                Summary for this source. Select a table in the list to inspect its structure and
                sample metadata.
              </p>
              <div className="ds-schema-browser__metrics">
                {[
                  ["Engine", meta.type],
                  ["Tables", String(SCHEMA_TABLES.length)],
                  ["Relationships", "21"],
                  ["Namespaces", "1"],
                  ["Rows", totalRows.toLocaleString()],
                  ["Generated", "Aug 25, 2026 · 10:11 AM"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <div className="ds-schema-browser__overview-grid">
                <section>
                  <h3>Top tables</h3>
                  {SCHEMA_TABLES.slice(6, 11).map((table) => (
                    <button type="button" key={table.name} onClick={() => selectTable(table)}>
                      <span>
                        {namespace}.{table.name}
                      </span>
                      <strong>{table.rows.toLocaleString()}</strong>
                    </button>
                  ))}
                </section>
                <section>
                  <h3>Namespaces</h3>
                  <span>{namespace}</span>
                </section>
              </div>
            </>
          )}
        </main>
      </div>

      <footer className="ds-schema-browser__footer">
        <button type="button" onClick={() => setRefreshing(true)} disabled={refreshing}>
          <ArrowClockwise size={16} aria-hidden="true" />
          Refresh
        </button>
      </footer>
    </section>
  );
}

function QueryAssistantModal({
  onClose,
  onGenerate,
}: {
  onClose: () => void;
  onGenerate: (prompt: string) => string;
}) {
  return (
    <SourcePickerModal variant="query-assistant" onClose={onClose}>
      <QueryAssistantChat onClose={onClose} onGenerate={onGenerate} />
    </SourcePickerModal>
  );
}

export function QueryEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [filterBindings, setFilterBindings] = useState<Record<string, string>>({});
  const [filterPopover, setFilterPopover] = useState<{
    variable: string;
    top: number;
    left: number;
  } | null>(null);
  const [filterSearch, setFilterSearch] = useState("");
  const filterPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filterPopover) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (filterPopoverRef.current?.contains(target)) return;
      if (target.closest(".cp-picker-menu")) return;
      setFilterPopover(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFilterPopover(null);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [filterPopover]);

  return (
    <>
      <section className="ds-query">
        <header className="ds-query__header">
          <h3>Query</h3>
          <div className="ds-query__actions">
            <button
              type="button"
              className="ds-query__generate"
              onClick={() => setAssistantOpen(true)}
            >
              <Sparkle size={14} weight="fill" aria-hidden="true" />
              {hasGenerated ? "Regenerate" : "Generate"}
            </button>
            <button type="button" className="ds-query__execute">
              <Play size={14} weight="fill" aria-hidden="true" />
              Execute
            </button>
          </div>
        </header>
        <div className="ds-query__editor">
          <EditorLineNumbers value={value} />
          <div className="ds-query__code-layer">
            <HighlightedSql
              value={value}
              filterBindings={filterBindings}
              onVariableClick={(variable, rect) => {
                const width = 280;
                const height = 320;
                setFilterSearch("");
                setFilterPopover({
                  variable,
                  left: Math.max(
                    12,
                    Math.min(rect.left, window.innerWidth - width - 12),
                  ),
                  top: Math.max(
                    12,
                    Math.min(rect.bottom + 8, window.innerHeight - height - 12),
                  ),
                });
              }}
            />
            <textarea
              value={value}
              onChange={(event) => onChange(event.target.value)}
              onScroll={(event) => {
                setFilterPopover(null);
                const highlight = event.currentTarget.previousElementSibling;
                if (highlight instanceof HTMLElement) {
                  highlight.scrollTop = event.currentTarget.scrollTop;
                  highlight.scrollLeft = event.currentTarget.scrollLeft;
                }
                const lineNumbers = event.currentTarget
                  .closest(".ds-query__editor")
                  ?.querySelector<HTMLElement>(".ds-query__line-numbers");
                if (lineNumbers) lineNumbers.scrollTop = event.currentTarget.scrollTop;
              }}
              aria-label="SQL query"
              spellCheck={false}
            />
          </div>
        </div>
        <footer className="ds-query__footer">
          <span>Dialect: SQL (Standard SQL)</span>
        </footer>
      </section>

      {assistantOpen && (
        <QueryAssistantModal
          onClose={() => setAssistantOpen(false)}
          onGenerate={(prompt) => {
            const currentQuery =
              value.trim() || "SELECT *\nFROM source_data\nLIMIT 100;";
            const generatedQuery = `-- Generated from: ${prompt}\n${currentQuery}`;
            onChange(generatedQuery);
            setHasGenerated(true);
            return generatedQuery;
          }}
        />
      )}

      {filterPopover &&
        createPortal(
          <div
            ref={filterPopoverRef}
            className="cp-picker-menu cp-picker-menu--flyout ds-query-filter-menu"
            role="listbox"
            aria-label={`Bind ${filterPopover.variable} to a filter`}
            style={{ top: filterPopover.top, left: filterPopover.left }}
          >
            <div className="dropdown-menu__inner">
              <div className="cp-picker-search">
                <input
                  autoFocus
                  type="search"
                  value={filterSearch}
                  placeholder="Search filters"
                  aria-label="Search filters"
                  onChange={(event) => setFilterSearch(event.target.value)}
                />
                {filterSearch && (
                  <button
                    type="button"
                    className="cp-picker-search-clear"
                    aria-label="Clear filter search"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setFilterSearch("")}
                  >
                    <X size={14} weight="regular" aria-hidden="true" />
                  </button>
                )}
                <MagnifyingGlass
                  className="cp-picker-search-ico"
                  size={16}
                  aria-hidden="true"
                />
              </div>
              <div className="cp-picker-list">
                {[
                  { value: "", label: "— unbound —" },
                  ...QUERY_FILTER_OPTIONS.map((filter) => ({
                    value: filter,
                    label: filter,
                  })),
                ]
                  .filter((filter) =>
                    filter.label.toLowerCase().includes(filterSearch.trim().toLowerCase()),
                  )
                  .map((filter) => {
                    const selected =
                      (filterBindings[filterPopover.variable] ?? "") === filter.value;
                    return (
                      <button
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className={"cp-picker-row" + (selected ? " is-selected" : "")}
                        key={filter.value || "unbound"}
                        onClick={() => {
                          setFilterBindings((current) => {
                            if (!filter.value) {
                              const next = { ...current };
                              delete next[filterPopover.variable];
                              return next;
                            }
                            return {
                              ...current,
                              [filterPopover.variable]: filter.value,
                            };
                          });
                          setFilterPopover(null);
                        }}
                      >
                        <span className="cp-picker-row-name">{filter.label}</span>
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>,
          portalRoot(),
        )}
    </>
  );
}

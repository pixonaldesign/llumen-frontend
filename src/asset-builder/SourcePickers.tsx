/** Source pickers for the data-source step: databases, APIs, files, marketplace providers and data flows. */
import { portalRoot } from "./host";
import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Dropdown from "./Dropdown";
import { CaretDown, FileArrowUp, FunnelSimple, Info, MagnifyingGlass, Plus, UploadSimple, X } from "@phosphor-icons/react";
import { API_AUTH_OPTIONS, API_METHOD_OPTIONS, API_SORT_LABELS, API_SOURCES, type ApiAuth, type ApiMethod, type ApiSort, DATA_FLOW_SORT_LABELS, DATA_FLOWS, DATABASE_CONNECTION_META, DATABASE_CONNECTIONS, DATABASE_TYPES, type DatabaseSort, type DatabaseType, type DataFlowSort, FILE_SORT_LABELS, FILE_SOURCES, type FileSort, MARKETPLACE_PROVIDERS, relativeTimeMinutes } from "./dataSourceCatalog";

export function FieldHeader({
  title,
  required = true,
  action,
}: {
  title: string;
  required?: boolean;
  action?: ReactNode;
}) {
  return (
    <div className="ds-config__header">
      <h3>{title}</h3>
      {(required || action) && (
        <div className="ds-config__header-actions">
          {required && (
            <span className="ds-config__required">
              <Info size={16} aria-hidden="true" />
              Required
            </span>
          )}
          {action}
        </div>
      )}
    </div>
  );
}

export function SourceActionField({
  label,
  icon,
  description,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  description?: string;
  onClick?: () => void;
}) {
  return (
    <>
      <button type="button" className="ds-config__action" onClick={onClick}>
        <span className="ds-config__action-icon">{icon}</span>
        <span>{label}</span>
      </button>
      {description && <p className="ds-config__helper">{description}</p>}
    </>
  );
}

export function LocalFileUpload({
  variant = "ml",
  onFileChange,
}: {
  variant?: "ml" | "source";
  onFileChange?: (file: File | null) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const selectFile = (nextFile: File | null) => {
    setFile(nextFile);
    onFileChange?.(nextFile);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    const nextFile = event.dataTransfer.files[0];
    if (nextFile) selectFile(nextFile);
  };

  return (
    <label
      className={
        "ds-local-file-upload" +
        (variant === "source" ? " ds-local-file-upload--source" : "") +
        (dragging ? " is-dragging" : "")
      }
      onDragEnter={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept=".csv,.json,.geojson,application/json,text/csv,application/geo+json"
        onChange={(event) => selectFile(event.target.files?.[0] ?? null)}
      />
      {variant === "source" ? (
        <>
          <FileArrowUp size={24} aria-hidden="true" />
          <strong>{file?.name ?? "Drag and drop your file here, or"}</strong>
          <span className="ds-local-file-upload__select">
            <Plus size={18} aria-hidden="true" />
            Select File
          </span>
          <span className="ds-local-file-upload__limit">
            {file
              ? `${Math.max(1, Math.round(file.size / 1024))} KB`
              : "Maximum file size: 20MB"}
          </span>
        </>
      ) : (
        <>
          <UploadSimple size={30} aria-hidden="true" />
          <strong>{file?.name ?? "Click to upload"}</strong>
          <span>
            {file ? `${Math.max(1, Math.round(file.size / 1024))} KB` : "CSV, JSON, or GeoJSON"}
          </span>
        </>
      )}
    </label>
  );
}

export function UploadFileModal({ onClose }: { onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null);

  return (
    <section className="ds-upload-file-modal">
      <header>
        <h2>Upload New File</h2>
        <button type="button" aria-label="Close upload modal" onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      <div className="ds-upload-file-modal__body">
        <LocalFileUpload variant="source" onFileChange={setFile} />
      </div>
      <footer>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
        <button type="button" disabled={!file} onClick={onClose}>
          Upload File
        </button>
      </footer>
    </section>
  );
}

function CreateDatabaseConnectionForm({ onClose }: { onClose: () => void }) {
  const [connectionName, setConnectionName] = useState("");
  const [databaseType, setDatabaseType] = useState("");
  const [host, setHost] = useState("localhost");
  const [port, setPort] = useState("3306");
  const [databaseName, setDatabaseName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const canCreate =
    connectionName.trim() &&
    databaseType &&
    host.trim() &&
    port.trim() &&
    databaseName.trim() &&
    username.trim() &&
    password;

  return (
    <form
      className="ds-create-db"
      onSubmit={(event) => {
        event.preventDefault();
        if (canCreate) onClose();
      }}
    >
      <header className="ds-create-db__header">
        <h2>Create Database Connection</h2>
        <button type="button" aria-label="Close" onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <div className="ds-create-db__fields">
        <label>
          <span>
            Connection Name <i>*</i>
          </span>
      <input
            value={connectionName}
            onChange={(event) => setConnectionName(event.target.value)}
            placeholder="Enter connection name"
            autoFocus
          />
        </label>

        <label>
          <span>
            Database Type <i>*</i>
          </span>
          <Dropdown
            value={databaseType}
            onChange={setDatabaseType}
            options={DATABASE_TYPES.map((type) => ({ value: type, label: type }))}
            placeholder="Select database type"
            ariaLabel="Database type"
            compact
          />
        </label>

        <label>
          <span>
            Host <i>*</i>
          </span>
          <input
            value={host}
            onChange={(event) => setHost(event.target.value)}
            placeholder="localhost"
          />
        </label>

        <label>
          <span>
            Port <i>*</i>
          </span>
          <input
            value={port}
            onChange={(event) => setPort(event.target.value)}
            placeholder="3306"
            inputMode="numeric"
          />
        </label>

        <label>
          <span>
            Database Name <i>*</i>
          </span>
          <input
            value={databaseName}
            onChange={(event) => setDatabaseName(event.target.value)}
            placeholder="Enter database name"
          />
        </label>

        <label>
          <span>
            Username <i>*</i>
          </span>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Enter username"
            autoComplete="username"
          />
        </label>

        <label>
          <span>
            Password <i>*</i>
          </span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter password"
            autoComplete="new-password"
          />
        </label>
    </div>

      <footer className="ds-create-db__footer">
        <button type="button" className="ds-create-db__cancel" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="ds-create-db__submit" disabled={!canCreate}>
          Create Connection
        </button>
      </footer>
    </form>
  );
}

export function DatabaseConnectionPicker({
  selectedId,
  onChange,
  onCancel,
  onSelect,
}: {
  selectedId: string | null;
  onChange: (id: string) => void;
  onCancel: () => void;
  onSelect: () => void;
}) {
  const [search, setSearch] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<DatabaseType[]>([]);
  const [sort, setSort] = useState<DatabaseSort>("default");
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const filteredConnections = DATABASE_CONNECTIONS.filter((connection) => {
    const meta = DATABASE_CONNECTION_META[connection.id];
    const matchesSearch = `${connection.name} ${connection.description} ${connection.schema} ${meta.type}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesType = selectedTypes.length === 0 || selectedTypes.includes(meta.type);
    return matchesSearch && matchesType;
  });
  const visibleConnections = [...filteredConnections].sort((left, right) => {
    if (sort === "updated") {
  return (
        DATABASE_CONNECTION_META[left.id].updatedMinutes -
        DATABASE_CONNECTION_META[right.id].updatedMinutes
      );
    }
    if (sort === "name-asc") return left.name.localeCompare(right.name);
    if (sort === "name-desc") return right.name.localeCompare(left.name);
    return 0;
  });
  const canSelectConnection = DATABASE_CONNECTIONS.some(
    (connection) => connection.id === selectedId && connection.active,
  );
  const sortLabel: Record<DatabaseSort, string> = {
    default: "Default",
    updated: "Last Tested",
    "name-asc": "Name (A-Z)",
    "name-desc": "Name (Z-A)",
  };

  const toggleType = (type: DatabaseType) => {
    setSelectedTypes((current) =>
      current.includes(type) ? current.filter((item) => item !== type) : [...current, type],
    );
  };

  return (
    <>
      <section className="ds-db-manager">
      <header className="ds-db-manager__titlebar">
        <h2>Select Database Connection</h2>
        <button type="button" aria-label="Close" onClick={onCancel}>
          <X size={18} aria-hidden="true" />
      </button>
      </header>

      <div className="ds-db-manager__toolbar">
        <h3>Database Connections</h3>
        <div className="ds-db-manager__toolbar-actions">
          <label className="ds-db-manager__search">
            <MagnifyingGlass size={17} aria-hidden="true" />
      <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search connections..."
            />
          </label>
          <button
            type="button"
            className="ds-db-manager__new"
            disabled
            onClick={() => setCreateModalOpen(true)}
          >
            <Plus size={17} aria-hidden="true" />
            New Connection
          </button>
          </div>
        </div>

      <div className="ds-db-manager__filters">
        <div className="ds-db-manager__menu-wrap">
          <button
            type="button"
            className={typeMenuOpen ? "is-open" : ""}
            aria-expanded={typeMenuOpen}
            aria-haspopup="menu"
            onClick={() => {
              setTypeMenuOpen((open) => !open);
              setSortMenuOpen(false);
            }}
          >
            Type{selectedTypes.length ? ` (${selectedTypes.length})` : ""}
            <CaretDown size={15} aria-hidden="true" />
          </button>
          {typeMenuOpen && (
            <div className="ds-db-manager__menu ds-db-manager__type-menu" role="menu">
              <div className="dropdown-menu__inner">
                {DATABASE_TYPES.map((type) => (
                  <label key={type}>
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes(type)}
                      onChange={() => toggleType(type)}
                    />
                    <span aria-hidden="true" />
                    {type}
                  </label>
                ))}
      </div>
            </div>
          )}
        </div>

        <div className="ds-db-manager__menu-wrap">
          <button
            type="button"
            className={sortMenuOpen ? "is-open" : ""}
            aria-expanded={sortMenuOpen}
            aria-haspopup="menu"
            onClick={() => {
              setSortMenuOpen((open) => !open);
              setTypeMenuOpen(false);
            }}
          >
            <FunnelSimple size={15} aria-hidden="true" />
            {sortLabel[sort]}
            <CaretDown size={15} aria-hidden="true" />
      </button>
          {sortMenuOpen && (
            <div className="ds-db-manager__menu ds-db-manager__sort-menu" role="menu">
              <div className="dropdown-menu__inner">
                {(Object.entries(sortLabel) as [DatabaseSort, string][]).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={sort === value ? "is-selected" : ""}
                    role="menuitem"
                    onClick={() => {
                      setSort(value);
                      setSortMenuOpen(false);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="ds-db-manager__columns" aria-hidden="true">
        <span>Database Connections</span>
        <span>Last Tested</span>
      </div>

      <div className="ds-db-manager__list" role="listbox" aria-label="Database connections">
        {visibleConnections.map((connection) => {
          const selected = connection.active && selectedId === connection.id;
          const meta = DATABASE_CONNECTION_META[connection.id];
          return (
            <div
              key={connection.id}
              role="option"
              tabIndex={connection.active ? 0 : -1}
              aria-selected={selected}
              aria-disabled={!connection.active}
              className={
                "ds-db-manager-row" +
                (selected ? " is-selected" : "") +
                (!connection.active ? " is-disabled" : "")
              }
              onClick={() => {
                if (connection.active) onChange(connection.id);
              }}
              onKeyDown={(event) => {
                if (
                  connection.active &&
                  event.currentTarget === event.target &&
                  (event.key === "Enter" || event.key === " ")
                ) {
                  event.preventDefault();
                  onChange(connection.id);
                }
              }}
            >
              <div className="ds-db-manager-row__connection">
                <strong>{connection.name}</strong>
                {connection.description.trim().toLowerCase() !== "no description" && (
                  <div>
                    <span>{connection.description}</span>
                  </div>
                )}
              </div>
              <span className="ds-db-manager-row__actions">
                <time className="ds-db-manager-row__updated">{meta.lastUpdated}</time>
                <button
                  type="button"
                  aria-label={`Information about ${connection.name}`}
                  onClick={(event) => event.stopPropagation()}
                >
                  <Info size={20} aria-hidden="true" />
                </button>
              </span>
    </div>
          );
        })}
        {visibleConnections.length === 0 && (
          <p className="ds-db-manager__empty">No database connections match your search.</p>
        )}
      </div>

      <footer className="ds-db-manager__footer">
        <button type="button" className="ds-db-manager__cancel" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="ds-db-manager__select"
          disabled={!canSelectConnection}
          onClick={onSelect}
        >
          Select Connection
        </button>
      </footer>
    </section>
      {createModalOpen && (
        <SourcePickerModal variant="create-database" onClose={() => setCreateModalOpen(false)}>
          <CreateDatabaseConnectionForm onClose={() => setCreateModalOpen(false)} />
        </SourcePickerModal>
      )}
    </>
  );
}

function CreateApiCollectionForm({ onClose }: { onClose: () => void }) {
  const [connectionName, setConnectionName] = useState("");
  const [apiUrl, setApiUrl] = useState("");
  const [authenticationMethod, setAuthenticationMethod] =
    useState<ApiAuth>("No Authentication");
  const [requestMethod, setRequestMethod] = useState<ApiMethod>("GET");
  const canCreate = connectionName.trim() && apiUrl.trim();

  return (
    <form
      className="ds-create-db ds-create-api"
      onSubmit={(event) => {
        event.preventDefault();
        if (canCreate) onClose();
      }}
    >
      <header className="ds-create-db__header">
        <h2>Create API Collection</h2>
        <button type="button" aria-label="Close" onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <div className="ds-create-db__fields">
        <label>
          <span>
            Connection Name <i>*</i>
          </span>
          <input
            value={connectionName}
            onChange={(event) => setConnectionName(event.target.value)}
            placeholder="Enter connection name"
            autoFocus
          />
        </label>

        <label>
          <span>
            API URL <i>*</i>
          </span>
          <input
            type="url"
            value={apiUrl}
            onChange={(event) => setApiUrl(event.target.value)}
            placeholder="https://api.example.com/data"
          />
        </label>

        <label>
          <span>Authentication Method</span>
          <Dropdown
            value={authenticationMethod}
            onChange={(value) => setAuthenticationMethod(value as ApiAuth)}
            options={API_AUTH_OPTIONS.map((method) => ({ value: method, label: method }))}
            ariaLabel="Authentication method"
            compact
          />
        </label>

        <label>
          <span>Request Method</span>
          <Dropdown
            value={requestMethod}
            onChange={(value) => setRequestMethod(value as ApiMethod)}
            options={API_METHOD_OPTIONS.map((method) => ({ value: method, label: method }))}
            ariaLabel="Request method"
            compact
          />
        </label>
      </div>

      <footer className="ds-create-db__footer">
        <button type="button" className="ds-create-db__cancel" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="ds-create-db__submit" disabled={!canCreate}>
          Create Connection
        </button>
      </footer>
    </form>
  );
}

export function ApiSourcePicker({
  selectedId,
  selectedRequestId,
  onChange,
  onCancel,
  onSelect,
}: {
  selectedId: string | null;
  selectedRequestId: string;
  onChange: (collectionId: string, requestId: string) => void;
  onCancel: () => void;
  onSelect: () => void;
}) {
  const [search, setSearch] = useState("");
  const [openCollections, setOpenCollections] = useState<Set<string>>(() => new Set());
  const [loadingCollections, setLoadingCollections] = useState<Set<string>>(() => new Set());
  const loadingTimers = useRef<Map<string, number>>(new Map());
  const [selectedAuths, setSelectedAuths] = useState<ApiAuth[]>([]);
  const [selectedMethods, setSelectedMethods] = useState<ApiMethod[]>([]);
  const [sort, setSort] = useState<ApiSort>("default");
  const [authMenuOpen, setAuthMenuOpen] = useState(false);
  const [methodMenuOpen, setMethodMenuOpen] = useState(false);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const selectedCollection = API_SOURCES.find((collection) => collection.id === selectedId);
  const canSelectRequest = Boolean(
    selectedCollection?.active &&
      selectedCollection.requests.some((request) => request.id === selectedRequestId),
  );
  const searchValue = search.trim().toLowerCase();
  const hasRequestFilters = selectedAuths.length > 0 || selectedMethods.length > 0;
  const compareItems = (
    left: { name: string; lastUpdated: string },
    right: { name: string; lastUpdated: string },
  ) => {
    if (sort === "updated") {
      return relativeTimeMinutes(left.lastUpdated) - relativeTimeMinutes(right.lastUpdated);
    }
    if (sort === "name-asc") return left.name.localeCompare(right.name);
    if (sort === "name-desc") return right.name.localeCompare(left.name);
    return 0;
  };
  const filteredCollections = API_SOURCES.map((collection) => {
    const collectionMatchesSearch =
      !searchValue ||
      `${collection.name} ${collection.description}`.toLowerCase().includes(searchValue);
    const requests = collection.requests
      .filter((request) => {
        const requestMatchesSearch =
          !searchValue ||
          collectionMatchesSearch ||
          `${request.name} ${request.description} ${request.method} ${request.auth}`
            .toLowerCase()
            .includes(searchValue);
        const matchesAuth =
          selectedAuths.length === 0 || selectedAuths.includes(request.auth);
        const matchesMethod =
          selectedMethods.length === 0 || selectedMethods.includes(request.method);
        return requestMatchesSearch && matchesAuth && matchesMethod;
      })
      .sort(compareItems);
    return { ...collection, requests, collectionMatchesSearch };
  })
    .filter(
      (collection) =>
        collection.requests.length > 0 ||
        (!hasRequestFilters && collection.collectionMatchesSearch),
    )
    .sort(compareItems);

  const toggleAuth = (auth: ApiAuth) => {
    setSelectedAuths((current) =>
      current.includes(auth) ? current.filter((item) => item !== auth) : [...current, auth],
    );
  };
  const toggleMethod = (method: ApiMethod) => {
    setSelectedMethods((current) =>
      current.includes(method)
        ? current.filter((item) => item !== method)
        : [...current, method],
    );
  };

  useEffect(
    () => () => {
      loadingTimers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const toggleCollection = (id: string) => {
    const isOpen = openCollections.has(id);
    setOpenCollections((current) => {
      const next = new Set(current);
      if (isOpen) next.delete(id);
      else next.add(id);
      return next;
    });

    const existingTimer = loadingTimers.current.get(id);
    if (existingTimer) window.clearTimeout(existingTimer);

    if (isOpen) {
      loadingTimers.current.delete(id);
      setLoadingCollections((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
      return;
    }

    setLoadingCollections((current) => new Set(current).add(id));
    loadingTimers.current.set(
      id,
      window.setTimeout(() => {
        setLoadingCollections((current) => {
          const next = new Set(current);
          next.delete(id);
          return next;
        });
        loadingTimers.current.delete(id);
      }, 1600),
    );
  };

  return (
    <>
      <section className="ds-api-manager">
      <header className="ds-db-manager__titlebar">
        <h2>Select API Request</h2>
        <button type="button" aria-label="Close" onClick={onCancel}>
          <X size={18} aria-hidden="true" />
          </button>
      </header>

      <div className="ds-db-manager__toolbar">
        <h3>API Collections &amp; Requests</h3>
        <div className="ds-db-manager__toolbar-actions">
          <label className="ds-db-manager__search ds-api-manager__search">
            <MagnifyingGlass size={17} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search collections and requests..."
            />
          </label>
          <button
            type="button"
            className="ds-db-manager__new"
            disabled
            onClick={() => setCreateModalOpen(true)}
          >
            <Plus size={17} aria-hidden="true" />
            New Collection
          </button>
          </div>
        </div>

      <div className="ds-db-manager__filters">
        <div className="ds-api-manager__filter-group">
          <div className="ds-db-manager__menu-wrap">
            <button
              type="button"
              className={authMenuOpen ? "is-open" : ""}
              aria-expanded={authMenuOpen}
              aria-haspopup="menu"
              onClick={() => {
                setAuthMenuOpen((open) => !open);
                setMethodMenuOpen(false);
                setSortMenuOpen(false);
              }}
            >
              Auth{selectedAuths.length ? ` (${selectedAuths.length})` : ""}
              <CaretDown size={15} aria-hidden="true" />
            </button>
            {authMenuOpen && (
              <div
                className="ds-db-manager__menu ds-db-manager__type-menu ds-api-manager__auth-menu"
                role="menu"
              >
                <div className="dropdown-menu__inner">
                  {API_AUTH_OPTIONS.map((auth) => (
                    <label key={auth}>
                      <input
                        type="checkbox"
                        checked={selectedAuths.includes(auth)}
                        onChange={() => toggleAuth(auth)}
                      />
                      <span aria-hidden="true" />
                      {auth}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="ds-db-manager__menu-wrap">
            <button
              type="button"
              className={methodMenuOpen ? "is-open" : ""}
              aria-expanded={methodMenuOpen}
              aria-haspopup="menu"
              onClick={() => {
                setMethodMenuOpen((open) => !open);
                setAuthMenuOpen(false);
                setSortMenuOpen(false);
              }}
            >
              Method{selectedMethods.length ? ` (${selectedMethods.length})` : ""}
              <CaretDown size={15} aria-hidden="true" />
            </button>
            {methodMenuOpen && (
              <div
                className="ds-db-manager__menu ds-db-manager__type-menu ds-api-manager__method-menu"
                role="menu"
              >
                <div className="dropdown-menu__inner">
                  {API_METHOD_OPTIONS.map((method) => (
                    <label key={method}>
                      <input
                        type="checkbox"
                        checked={selectedMethods.includes(method)}
                        onChange={() => toggleMethod(method)}
                      />
                      <span aria-hidden="true" />
                      {method}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="ds-db-manager__menu-wrap">
          <button
            type="button"
            className={sortMenuOpen ? "is-open" : ""}
            aria-expanded={sortMenuOpen}
            aria-haspopup="menu"
            onClick={() => {
              setSortMenuOpen((open) => !open);
              setAuthMenuOpen(false);
              setMethodMenuOpen(false);
            }}
          >
            <FunnelSimple size={15} aria-hidden="true" />
            {API_SORT_LABELS[sort]}
            <CaretDown size={15} aria-hidden="true" />
          </button>
          {sortMenuOpen && (
            <div className="ds-db-manager__menu ds-db-manager__sort-menu" role="menu">
              <div className="dropdown-menu__inner">
                {(Object.entries(API_SORT_LABELS) as [ApiSort, string][]).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={sort === value ? "is-selected" : ""}
                    role="menuitem"
                    onClick={() => {
                      setSort(value);
                      setSortMenuOpen(false);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="ds-api-manager__columns" aria-hidden="true">
        <span>API Collections &amp; Requests</span>
        <span>Last Tested</span>
        <span />
      </div>

      <div className="ds-api-manager__list" role="listbox" aria-label="API requests">
        {filteredCollections.map((collection) => {
          const open = openCollections.has(collection.id);
          const loading = loadingCollections.has(collection.id);
          return (
            <div
              className="ds-api-collection"
              key={collection.id}
              aria-busy={open && loading}
            >
              <div
                className={
                  "ds-api-collection__row" + (!collection.active ? " is-disabled" : "")
                }
                role="button"
                tabIndex={collection.active ? 0 : -1}
                aria-expanded={open}
                aria-disabled={!collection.active}
                onClick={() => {
                  if (collection.active) toggleCollection(collection.id);
                }}
                onKeyDown={(event) => {
                  if (
                    collection.active &&
                    (event.key === "Enter" || event.key === " ")
                  ) {
                    event.preventDefault();
                    toggleCollection(collection.id);
                  }
                }}
              >
                <CaretDown
                  className={"ds-api-collection__caret" + (open ? " is-open" : "")}
                  size={16}
                  aria-hidden="true"
                />
                <span className="ds-api-collection__content">
                  <strong>{collection.name}</strong>
                  <small>{collection.description}</small>
                </span>
                <time>{collection.lastUpdated}</time>
                <span className="ds-api-manager__view">
                  <Info size={20} aria-hidden="true" />
                </span>
              </div>
              {open &&
                (loading ? (
                  <div
                    className="ds-api-request-skeleton-list"
                    aria-label="Loading API requests"
                    data-demo-loading
                  >
                    {Array.from(
                      { length: Math.max(2, Math.min(collection.requests.length, 4)) },
                      (_, index) => (
                        <div className="ds-api-request-skeleton" key={index} aria-hidden="true">
                          <span className="ds-api-request-skeleton__content">
                            <i />
                            <i />
                          </span>
                          <i className="ds-api-request-skeleton__updated" />
                          <i className="ds-api-request-skeleton__action" />
                        </div>
                      ),
                    )}
                  </div>
                ) : (
                  collection.requests.map((request) => {
                  const selected =
                    collection.active &&
                    selectedId === collection.id &&
                    selectedRequestId === request.id;
                  return (
                    <button
                      key={request.id}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      disabled={!collection.active}
                      className={"ds-api-request-row" + (selected ? " is-selected" : "")}
                      onClick={() => onChange(collection.id, request.id)}
                    >
                      <span className="ds-api-request-row__content">
                        <strong>{request.name}</strong>
                        <span>
                          <small>{request.method}</small>
                          {request.description}
                        </span>
                      </span>
                      <time>{request.lastUpdated}</time>
                      <span className="ds-api-manager__view">
                        <Info size={20} aria-hidden="true" />
                      </span>
                    </button>
                  );
                  })
                ))}
            </div>
          );
        })}
        {filteredCollections.length === 0 && (
          <p className="ds-db-manager__empty">No API collections match your search.</p>
        )}
      </div>

      <footer className="ds-db-manager__footer">
        <button type="button" className="ds-db-manager__cancel" onClick={onCancel}>
          Cancel
            </button>
        <button
          type="button"
          className="ds-db-manager__select"
          disabled={!canSelectRequest}
          onClick={onSelect}
        >
          Select Request
            </button>
      </footer>
      </section>
      {createModalOpen && (
        <SourcePickerModal variant="create-api" onClose={() => setCreateModalOpen(false)}>
          <CreateApiCollectionForm onClose={() => setCreateModalOpen(false)} />
        </SourcePickerModal>
      )}
    </>
  );
}

export function MarketplaceProviderPicker({
  selectedId,
  onChange,
  onCancel,
  onSelect,
}: {
  selectedId: string | null;
  onChange: (id: string) => void;
  onCancel: () => void;
  onSelect: () => void;
}) {
  const [search, setSearch] = useState("");
  const visibleProviders = MARKETPLACE_PROVIDERS.filter((provider) =>
    `${provider.name} ${provider.description} ${provider.category}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  const canSelectProvider = MARKETPLACE_PROVIDERS.some(
    (provider) => provider.id === selectedId && provider.active,
  );

  return (
    <section className="ds-db-manager ds-marketplace-manager">
      <header className="ds-db-manager__titlebar">
        <h2>Select Marketplace Provider</h2>
        <button type="button" aria-label="Close" onClick={onCancel}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <div className="ds-db-manager__toolbar">
        <h3>Marketplace Providers</h3>
        <div className="ds-db-manager__toolbar-actions">
          <label className="ds-db-manager__search">
            <MagnifyingGlass size={17} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search marketplace providers..."
            />
          </label>
        </div>
      </div>

      <div className="ds-db-manager__columns" aria-hidden="true">
        <span>Marketplace Providers</span>
        <span>Last Updated</span>
      </div>

      <div
        className="ds-db-manager__list"
        role="listbox"
        aria-label="Marketplace providers"
      >
        {visibleProviders.map((provider) => {
          const selected = provider.active && selectedId === provider.id;
          return (
            <div
              key={provider.id}
              role="option"
              tabIndex={provider.active ? 0 : -1}
              aria-selected={selected}
              aria-disabled={!provider.active}
              className={
                "ds-db-manager-row" +
                (selected ? " is-selected" : "") +
                (!provider.active ? " is-disabled" : "")
              }
              onClick={() => {
                if (provider.active) onChange(provider.id);
              }}
              onKeyDown={(event) => {
                if (
                  provider.active &&
                  event.currentTarget === event.target &&
                  (event.key === "Enter" || event.key === " ")
                ) {
                  event.preventDefault();
                  onChange(provider.id);
                }
              }}
            >
              <div className="ds-db-manager-row__connection">
                <strong>{provider.name}</strong>
                <div>
                  <span>{provider.description}</span>
                  <span>{provider.category}</span>
                </div>
              </div>
              <span className="ds-db-manager-row__actions">
                <time className="ds-db-manager-row__updated">{provider.lastUpdated}</time>
                <button
                  type="button"
                  aria-label={`Information about ${provider.name}`}
                  onClick={(event) => event.stopPropagation()}
                >
                  <Info size={20} aria-hidden="true" />
                </button>
              </span>
            </div>
          );
        })}
        {visibleProviders.length === 0 && (
          <p className="ds-db-manager__empty">No marketplace providers match your search.</p>
        )}
      </div>

      <footer className="ds-db-manager__footer">
        <button type="button" className="ds-db-manager__cancel" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="ds-db-manager__select"
          disabled={!canSelectProvider}
          onClick={onSelect}
        >
          Select Provider
        </button>
      </footer>
    </section>
  );
}

export function FileSourcePicker({
  selectedId,
  onChange,
  onCancel,
  onSelect,
  onUploadNewFile,
}: {
  selectedId: string | null;
  onChange: (id: string) => void;
  onCancel: () => void;
  onSelect: () => void;
  onUploadNewFile: () => void;
}) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<FileSort>("default");
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const filteredFiles = FILE_SOURCES.filter((source) =>
    `${source.name} ${source.fileName} ${source.tableName}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  const visibleFiles = [...filteredFiles].sort((left, right) => {
    if (sort === "updated") {
      return new Date(right.lastUpdated).getTime() - new Date(left.lastUpdated).getTime();
    }
    if (sort === "name-asc") return left.name.localeCompare(right.name);
    if (sort === "name-desc") return right.name.localeCompare(left.name);
    return 0;
  });
  const canSelectFile = FILE_SOURCES.some(
    (source) => source.id === selectedId && source.active,
  );

  return (
    <section className="ds-db-manager ds-file-manager">
      <header className="ds-db-manager__titlebar">
        <h2>Select File</h2>
        <button type="button" aria-label="Close" onClick={onCancel}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <div className="ds-db-manager__toolbar">
        <h3>Uploaded Files</h3>
        <div className="ds-db-manager__toolbar-actions">
          <label className="ds-db-manager__search">
            <MagnifyingGlass size={17} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search files..."
            />
          </label>
          <button
            type="button"
            className="ds-db-manager__new"
            onClick={onUploadNewFile}
          >
            <Plus size={17} aria-hidden="true" />
            Upload New File
          </button>
        </div>
      </div>

      <div className="ds-db-manager__filters">
        <div className="ds-db-manager__menu-wrap">
          <button
            type="button"
            className={sortMenuOpen ? "is-open" : ""}
            aria-expanded={sortMenuOpen}
            aria-haspopup="menu"
            onClick={() => setSortMenuOpen((open) => !open)}
          >
            <FunnelSimple size={15} aria-hidden="true" />
            {FILE_SORT_LABELS[sort]}
            <CaretDown size={15} aria-hidden="true" />
          </button>
          {sortMenuOpen && (
            <div className="ds-db-manager__menu ds-db-manager__sort-menu" role="menu">
              <div className="dropdown-menu__inner">
                {(Object.entries(FILE_SORT_LABELS) as [FileSort, string][]).map(
                  ([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      className={sort === value ? "is-selected" : ""}
                      role="menuitem"
                      onClick={() => {
                        setSort(value);
                        setSortMenuOpen(false);
                      }}
                    >
                      {label}
                    </button>
                  ),
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="ds-db-manager__columns" aria-hidden="true">
        <span>Uploaded Files</span>
        <span>Last Tested</span>
      </div>

      <div className="ds-db-manager__list" role="listbox" aria-label="Uploaded files">
        {visibleFiles.map((source) => {
          const selected = source.active && selectedId === source.id;
  return (
            <div
              key={source.id}
              role="option"
              tabIndex={source.active ? 0 : -1}
              aria-selected={selected}
              aria-disabled={!source.active}
              className={
                "ds-db-manager-row ds-file-manager-row" +
                (selected ? " is-selected" : "") +
                (!source.active ? " is-disabled" : "")
              }
              onClick={() => {
                if (source.active) onChange(source.id);
              }}
              onKeyDown={(event) => {
                if (
                  source.active &&
                  event.currentTarget === event.target &&
                  (event.key === "Enter" || event.key === " ")
                ) {
                  event.preventDefault();
                  onChange(source.id);
                }
              }}
            >
              <div className="ds-file-manager-row__file ds-file-manager-row__file--without-icon">
                <div className="ds-db-manager-row__connection">
                  <strong>{source.name}</strong>
                  <div>
                    <span>{source.fileName}</span>
                    <span>
                      Uploaded File · {source.rows.toLocaleString()} rows · {source.tableName}
                    </span>
                  </div>
                </div>
              </div>
              <span className="ds-db-manager-row__actions">
                <time className="ds-db-manager-row__updated">{source.lastUpdated}</time>
                <button
                  type="button"
                  aria-label={`Information about ${source.name}`}
                  onClick={(event) => event.stopPropagation()}
                >
                  <Info size={20} aria-hidden="true" />
          </button>
              </span>
            </div>
          );
        })}
        {visibleFiles.length === 0 && (
          <p className="ds-db-manager__empty">No uploaded files match your search.</p>
        )}
      </div>

      <footer className="ds-db-manager__footer">
        <button type="button" className="ds-db-manager__cancel" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="ds-db-manager__select"
          disabled={!canSelectFile}
          onClick={onSelect}
        >
          Select File
        </button>
      </footer>
    </section>
  );
}

export function DataFlowPicker({
  selectedId,
  flowMode,
  onChange,
  onCancel,
  onSelect,
}: {
  selectedId: string | null;
  flowMode: "data-flow" | "etl-flow";
  onChange: (id: string) => void;
  onCancel: () => void;
  onSelect: () => void;
}) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<DataFlowSort>("default");
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const isEtlFlow = flowMode === "etl-flow";
  const filteredFlows = DATA_FLOWS.filter((flow) =>
    `${flow.name} ${flow.description}`.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const visibleFlows = [...filteredFlows].sort((left, right) => {
    if (sort === "updated") {
      return new Date(right.lastUpdated).getTime() - new Date(left.lastUpdated).getTime();
    }
    if (sort === "name-asc") return left.name.localeCompare(right.name);
    if (sort === "name-desc") return right.name.localeCompare(left.name);
    return 0;
  });

  return (
    <section className="ds-db-manager ds-data-flow-manager">
      <header className="ds-db-manager__titlebar">
        <h2>{isEtlFlow ? "Select ETL Flow" : "Select Data Flow"}</h2>
        <button type="button" aria-label="Close" onClick={onCancel}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <div className="ds-db-manager__toolbar">
        <h3>{isEtlFlow ? "ETL Flows" : "Data Flows"}</h3>
        <div className="ds-db-manager__toolbar-actions">
          <label className="ds-db-manager__search">
            <MagnifyingGlass size={17} aria-hidden="true" />
        <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={isEtlFlow ? "Search ETL flows..." : "Search data flows..."}
            />
          </label>
        </div>
      </div>

      <div className="ds-db-manager__filters">
        <div className="ds-db-manager__menu-wrap">
          <button
            type="button"
            className={sortMenuOpen ? "is-open" : ""}
            aria-expanded={sortMenuOpen}
            aria-haspopup="menu"
            onClick={() => setSortMenuOpen((open) => !open)}
          >
            <FunnelSimple size={15} aria-hidden="true" />
            {DATA_FLOW_SORT_LABELS[sort]}
            <CaretDown size={15} aria-hidden="true" />
        </button>
          {sortMenuOpen && (
            <div className="ds-db-manager__menu ds-db-manager__sort-menu" role="menu">
              <div className="dropdown-menu__inner">
                {(Object.entries(DATA_FLOW_SORT_LABELS) as [DataFlowSort, string][]).map(
                  ([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      className={sort === value ? "is-selected" : ""}
                      role="menuitem"
                      onClick={() => {
                        setSort(value);
                        setSortMenuOpen(false);
                      }}
                    >
                      {label}
                    </button>
                  ),
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="ds-db-manager__columns" aria-hidden="true">
        <span>{isEtlFlow ? "ETL Flows" : "Data Flows"}</span>
        <span>Last Updated</span>
      </div>

      <div className="ds-db-manager__list" role="listbox" aria-label="Data flows">
        {visibleFlows.map((flow) => {
          const selected = selectedId === flow.id;
          return (
            <div
              key={flow.id}
              role="option"
              tabIndex={0}
              aria-selected={selected}
              className={
                "ds-db-manager-row ds-data-flow-manager-row" + (selected ? " is-selected" : "")
              }
              onClick={() => onChange(flow.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onChange(flow.id);
                }
              }}
            >
              <div className="ds-file-manager-row__file">
                <div className="ds-db-manager-row__connection">
                  <strong>{flow.name}</strong>
                  {flow.description.trim().toLowerCase() !== "no description" && (
                    <div>
                      <span>{flow.description}</span>
                    </div>
                  )}
                </div>
              </div>
              <span className="ds-db-manager-row__actions">
                <time className="ds-db-manager-row__updated">{flow.lastUpdated}</time>
                <button
                  type="button"
                  aria-label={`Information about ${flow.name}`}
                  onClick={(event) => event.stopPropagation()}
                >
                  <Info size={20} aria-hidden="true" />
        </button>
              </span>
            </div>
          );
        })}
        {visibleFlows.length === 0 && (
          <p className="ds-db-manager__empty">
            No {isEtlFlow ? "ETL flows" : "data flows"} match your search.
          </p>
        )}
      </div>

      <footer className="ds-db-manager__footer">
        <button type="button" className="ds-db-manager__cancel" onClick={onCancel}>
          Cancel
            </button>
        <button
          type="button"
          className="ds-db-manager__select"
          disabled={!selectedId}
          onClick={onSelect}
        >
          {isEtlFlow ? "Select ETL Flow" : "Select Data Flow"}
        </button>
      </footer>
    </section>
  );
}

export function SourcePickerModal({
  children,
  onClose,
  variant = "default",
}: {
  children: ReactNode;
  onClose: () => void;
  variant?:
    | "default"
    | "database"
    | "create-database"
    | "create-api"
    | "api"
    | "marketplace"
    | "file"
    | "data-flow"
    | "query-assistant"
    | "schema-browser"
    | "upload-file";
}) {
  useEffect(() => {
    if (variant === "query-assistant") return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, variant]);

  return createPortal(
    <div
      className="ds-source-picker-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={
          "ds-source-picker-modal" +
          (variant === "database"
            ? " ds-source-picker-modal--database"
            : variant === "create-database"
              ? " ds-source-picker-modal--create-database"
              : variant === "create-api"
                ? " ds-source-picker-modal--create-api"
              : variant === "api"
                ? " ds-source-picker-modal--api"
                : variant === "marketplace"
                  ? " ds-source-picker-modal--marketplace"
                  : variant === "file"
                    ? " ds-source-picker-modal--file"
                    : variant === "data-flow"
                      ? " ds-source-picker-modal--data-flow"
                      : variant === "query-assistant"
                        ? " ds-source-picker-modal--query-assistant"
                      : variant === "schema-browser"
                        ? " ds-source-picker-modal--schema-browser"
                        : variant === "upload-file"
                          ? " ds-source-picker-modal--upload-file"
                    : "")
        }
        role="dialog"
        aria-modal="true"
      >
        {children}
          </div>
    </div>,
    portalRoot(),
  );
}

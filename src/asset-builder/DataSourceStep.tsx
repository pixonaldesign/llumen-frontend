import { ASSET_BASE } from "./host";
import {
  useEffect,
  useState,
} from "react";
import {
  ArrowLeft,
  CheckCircle,
  Database,
  File,
  Globe,
  Play,
} from "@phosphor-icons/react";
import {
  API_SOURCES,
  type ApiSource,
  DATA_FLOWS,
  DATABASE_CONNECTIONS,
  type DatabaseConnection,
  type DataFlow,
  DEFAULT_DATABASE_QUERY,
  FILE_SOURCES,
  type FileSource,
  MARKETPLACE_PROVIDERS,
  type MarketplaceProvider,
  type MlInputOption,
  type MlInputSource,
  type PickerContext,
  type SourceType,
  type SourceTypeOption,
} from "./dataSourceCatalog";
import {
  ApiSourcePicker,
  DatabaseConnectionPicker,
  DataFlowPicker,
  FieldHeader,
  FileSourcePicker,
  LocalFileUpload,
  MarketplaceProviderPicker,
  SourceActionField,
  SourcePickerModal,
  UploadFileModal,
} from "./SourcePickers";
import { ApiRequestPanel, DatabaseSchemaBrowser, QueryEditor } from "./QueryEditors";

export type DataSourceSummary = {
  type: string;
  name: string;
  detail: string;
};

const SOURCE_TYPE_ICON_BASE_URL = `${ASSET_BASE}figma/source-types`;

function SourceTypeIcon({ name, size }: { name: string; size?: number }) {
  return (
    <img
      src={`${SOURCE_TYPE_ICON_BASE_URL}/${name}.svg?v=2`}
      className={`source-type-icon source-type-icon--${name}`}
      style={size ? { width: size, height: size } : undefined}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}

const SOURCE_TYPES: SourceTypeOption[] = [
  {
    id: "database",
    title: "Database",
    description: "Connect to SQL, PostgreSQL, MySQL, or other databases",
    icon: <SourceTypeIcon name="database" />,
  },
  {
    id: "api",
    title: "API Request",
    description: "Connect to REST APIs, GraphQL, or web services",
    icon: <SourceTypeIcon name="api-request" />,
  },
  {
    id: "file-upload",
    title: "File",
    description: "Select from source-backed uploaded files",
    icon: <SourceTypeIcon name="file" />,
  },
  {
    id: "marketplace",
    title: "Marketplace",
    description: "Query an onboarded data marketplace provider",
    icon: <SourceTypeIcon name="marketplace" />,
  },
  {
    id: "ml-model",
    title: "ML Model",
    description: "Connect prediction APIs or upload PKL/Joblib model files",
    icon: <SourceTypeIcon name="ml-model" />,
  },
  {
    id: "etl-flow",
    title: "ETL Flow",
    description: "Use an ETL flow pipeline with transformations and analytics",
    icon: <SourceTypeIcon name="etl-flow" />,
  },
];

const ML_INPUT_SOURCES: MlInputOption[] = [
  {
    id: "database",
    title: "Database",
    description: "PostgreSQL, Snowflake, and other SQL connections from Platform Settings",
    icon: <Database size={20} aria-hidden="true" />,
  },
  {
    id: "api",
    title: "API",
    description: "REST or GraphQL API sources, same flow as standard components",
    icon: <Globe size={20} aria-hidden="true" />,
  },
  {
    id: "file-source",
    title: "File source",
    description: "Files uploaded to Llumen and registered as queryable tables",
    icon: <File size={20} aria-hidden="true" />,
  },
];

function SourceConfiguration({
  sourceType,
  mlInputSource,
  onMlInputSourceChange,
  selectedDatabase,
  isDatabaseConnecting,
  onOpenDatabasePicker,
  onOpenDatabaseSchemaBrowser,
  selectedApi,
  onOpenApiPicker,
  selectedRequest,
  selectedFile,
  onOpenFilePicker,
  onOpenFileSchemaBrowser,
  fileQuery,
  onFileQueryChange,
  mlSelectedDatabase,
  isMlDatabaseConnecting,
  onOpenMlDatabasePicker,
  onOpenMlDatabaseSchemaBrowser,
  mlDatabaseQuery,
  onMlDatabaseQueryChange,
  mlSelectedApi,
  onOpenMlApiPicker,
  mlSelectedRequest,
  mlSelectedFile,
  onOpenMlFilePicker,
  mlFileQuery,
  onMlFileQueryChange,
  selectedDataFlow,
  onOpenDataFlowPicker,
  outputProjection,
  onOutputProjectionChange,
  selectedMarketplaceProvider,
  onOpenMarketplacePicker,
  query,
  onQueryChange,
}: {
  sourceType: SourceType;
  mlInputSource: MlInputSource | null;
  onMlInputSourceChange: (source: MlInputSource | null) => void;
  selectedDatabase: DatabaseConnection | null;
  isDatabaseConnecting: boolean;
  onOpenDatabasePicker: () => void;
  onOpenDatabaseSchemaBrowser: () => void;
  selectedApi: ApiSource | null;
  onOpenApiPicker: () => void;
  selectedRequest: string;
  selectedFile: FileSource | null;
  onOpenFilePicker: () => void;
  onOpenFileSchemaBrowser: () => void;
  fileQuery: string;
  onFileQueryChange: (query: string) => void;
  mlSelectedDatabase: DatabaseConnection | null;
  isMlDatabaseConnecting: boolean;
  onOpenMlDatabasePicker: () => void;
  onOpenMlDatabaseSchemaBrowser: () => void;
  mlDatabaseQuery: string;
  onMlDatabaseQueryChange: (query: string) => void;
  mlSelectedApi: ApiSource | null;
  onOpenMlApiPicker: () => void;
  mlSelectedRequest: string;
  mlSelectedFile: FileSource | null;
  onOpenMlFilePicker: () => void;
  mlFileQuery: string;
  onMlFileQueryChange: (query: string) => void;
  selectedDataFlow: DataFlow | null;
  onOpenDataFlowPicker: () => void;
  outputProjection: string;
  onOutputProjectionChange: (query: string) => void;
  selectedMarketplaceProvider: MarketplaceProvider | null;
  onOpenMarketplacePicker: () => void;
  query: string;
  onQueryChange: (query: string) => void;
}) {
  const selectedApiRequest =
    selectedApi?.requests.find((request) => request.id === selectedRequest) ?? null;
  const mlSelectedApiRequest =
    mlSelectedApi?.requests.find((request) => request.id === mlSelectedRequest) ?? null;

  if (sourceType === "database") {
    return (
      <div className="ds-config-stack">
        <section className="ds-config">
          <FieldHeader title="Database Connection" />
          {selectedDatabase ? (
            <div className="ds-db-selected">
              <SourceTypeIcon name="database" size={20} />
              <span className="ds-db-selected__content ds-db-selected__content--database">
                <strong>{selectedDatabase.name}</strong>
              </span>
              <span className="ds-db-selected__actions">
                {!isDatabaseConnecting && (
                  <span className="ds-db-selected__success" role="status">
                    <CheckCircle size={16} weight="bold" aria-hidden="true" />
                    Connection established
                  </span>
                )}
                {isDatabaseConnecting ? (
                  <span className="ds-db-selected__loading" role="status">
                    <i aria-hidden="true" />
                    Connecting...
                  </span>
                ) : (
                  <button
                    type="button"
                    className="ds-db-selected__schema-browser"
                    onClick={onOpenDatabaseSchemaBrowser}
                  >
                    Schema
                  </button>
                )}
                <button
                  type="button"
                  className="ds-db-selected__change"
                  onClick={onOpenDatabasePicker}
                >
                  Change
                </button>
              </span>
            </div>
          ) : (
            <SourceActionField
              label="Select Database Connection"
              icon={<SourceTypeIcon name="database" size={20} />}
              onClick={onOpenDatabasePicker}
            />
        )}
      </section>
        {selectedDatabase && !isDatabaseConnecting && (
          <QueryEditor value={query} onChange={onQueryChange} />
        )}
    </div>
    );
  }

  if (sourceType === "api") {
    return (
      <div className="ds-config-stack">
        <section className="ds-config">
          <FieldHeader title="API Request" />
          {selectedApi && selectedApiRequest ? (
            <div className="ds-db-selected ds-db-selected--no-trailing">
              <SourceTypeIcon name="api-request" size={20} />
              <span className="ds-db-selected__content">
                <strong>{selectedApiRequest.name}</strong>
                <small>Collection: {selectedApi.name}</small>
              </span>
              <button type="button" className="ds-db-selected__change" onClick={onOpenApiPicker}>
                Change
              </button>
            </div>
          ) : (
            <SourceActionField
              label="Select API Request"
              icon={<SourceTypeIcon name="api-request" size={20} />}
              onClick={onOpenApiPicker}
            />
          )}
        </section>
        {selectedApi && (
          <ApiRequestPanel
            request={selectedRequest}
            requests={selectedApi.requests}
          />
        )}
      </div>
    );
  }

  if (sourceType === "file-upload") {
    return (
      <>
        <div className="ds-config-stack">
          {selectedFile && (
            <section className="ds-config">
              <FieldHeader title="Apply ML Prediction (Optional)" required={false} />
              <div className="ds-config__notice" role="note">
                Enhance your data with machine learning predictions by selecting a model below.
                <br />
                No ML models available. Configure models in Platform Settings.
              </div>
            </section>
          )}
          <section className="ds-config">
            <FieldHeader title="Select File" required={false} />
            {selectedFile ? (
              <div className="ds-db-selected ds-db-selected--no-trailing">
                <SourceTypeIcon name="file" size={20} />
                <span className="ds-db-selected__content">
                  <strong>{selectedFile.name}</strong>
                  <small>
                    {selectedFile.fileName} · {selectedFile.rows.toLocaleString()} rows
                  </small>
                </span>
                <span className="ds-db-selected__actions">
                  <button
                    type="button"
                    className="ds-db-selected__schema-browser"
                    onClick={onOpenFileSchemaBrowser}
                  >
                    Schema
                  </button>
                  <button
                    type="button"
                    className="ds-db-selected__change"
                    onClick={onOpenFilePicker}
                  >
                    Change
                  </button>
                </span>
              </div>
            ) : (
              <SourceActionField
                label="Select File"
                icon={<SourceTypeIcon name="file" size={20} />}
                onClick={onOpenFilePicker}
              />
            )}
            <p className="ds-config__helper">
              Uploaded files are stored as source-backed tables. Select an existing file or upload a
              new one.
            </p>
          </section>
          {selectedFile && <QueryEditor value={fileQuery} onChange={onFileQueryChange} />}
        </div>
      </>
    );
  }

  if (sourceType === "ai-model") {
    return (
      <section className="ds-config">
        <FieldHeader title="AI Model Configuration" required={false} />
        <div className="ds-config__notice" role="note">
          AI Models are for conversational AI and language processing tasks. Configure your AI model
          settings in Platform Settings → AI Models.
        </div>
      </section>
    );
  }

  if (sourceType === "ml-model") {
    return (
      <div className="ds-config-stack">
        <section className="ds-config">
          <FieldHeader title="Select ML Model" />
          <p className="ds-config__empty">
            No ML models available. Please create an ML model first in Platform Settings.
          </p>
        </section>

        <section className="ds-config ds-config--separated">
          <FieldHeader title="Input Data For Predictions" />
          {mlInputSource ? (
            <button type="button" className="ds-ml-change-input" onClick={() => onMlInputSourceChange(null)}>
              <ArrowLeft size={14} aria-hidden="true" />
              Change input type
            </button>
          ) : (
            <>
              <div className="ds-ml-input-grid">
                {ML_INPUT_SOURCES.map((source) => (
                  <button
                    key={source.id}
                    type="button"
                    className={
                      "ds-ml-input-card" +
                      (source.id === "file-source" ? " ds-ml-input-card--full" : "")
                    }
                    aria-pressed={false}
                    onClick={() => onMlInputSourceChange(source.id)}
                  >
                    <span className="ds-ml-input-card__icon">{source.icon}</span>
                    <strong>{source.title}</strong>
                    <span>{source.description}</span>
            </button>
                ))}
              </div>
            </>
          )}
        </section>

        {mlInputSource === "database" && (
          <>
            <section className="ds-config">
              <FieldHeader title="Database Connection" />
              {mlSelectedDatabase ? (
                <div className="ds-db-selected">
                  <SourceTypeIcon name="database" size={20} />
                  <span className="ds-db-selected__content ds-db-selected__content--database">
                    <strong>{mlSelectedDatabase.name}</strong>
                  </span>
                  <span className="ds-db-selected__actions">
                    {!isMlDatabaseConnecting && (
                      <span className="ds-db-selected__success" role="status">
                        <CheckCircle size={16} weight="bold" aria-hidden="true" />
                        Connection established
                      </span>
                    )}
                    {isMlDatabaseConnecting ? (
                      <span className="ds-db-selected__loading" role="status">
                        <i aria-hidden="true" />
                        Connecting...
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="ds-db-selected__schema-browser"
                        onClick={onOpenMlDatabaseSchemaBrowser}
                      >
                        Schema
                      </button>
                    )}
                    <button
                      type="button"
                      className="ds-db-selected__change"
                      onClick={onOpenMlDatabasePicker}
                    >
                      Change
                    </button>
                  </span>
                </div>
              ) : (
                <SourceActionField
                  label="Select Database Connection"
                  icon={<SourceTypeIcon name="database" size={20} />}
                  onClick={onOpenMlDatabasePicker}
                />
              )}
            </section>
            {mlSelectedDatabase && !isMlDatabaseConnecting && (
              <QueryEditor value={mlDatabaseQuery} onChange={onMlDatabaseQueryChange} />
            )}
          </>
        )}

        {mlInputSource === "api" && (
          <>
            <section className="ds-config">
              <FieldHeader title="API Request" />
              {mlSelectedApi && mlSelectedApiRequest ? (
                <div className="ds-db-selected">
                  <SourceTypeIcon name="api-request" size={20} />
                  <span className="ds-db-selected__content">
                    <strong>{mlSelectedApiRequest.name}</strong>
                    <small>Collection: {mlSelectedApi.name}</small>
                  </span>
                  <span className="ds-db-selected__trailing">
                    <Globe size={16} aria-hidden="true" />
                  </span>
                  <button type="button" className="ds-db-selected__change" onClick={onOpenMlApiPicker}>
                    Change
                  </button>
                </div>
              ) : (
                <SourceActionField
                  label="Select API Request"
                  icon={<SourceTypeIcon name="api-request" size={20} />}
                  onClick={onOpenMlApiPicker}
                />
              )}
            </section>
            {mlSelectedApi && (
              <ApiRequestPanel
                request={mlSelectedRequest}
                requests={mlSelectedApi.requests}
              />
            )}
          </>
        )}

        {mlInputSource === "file-source" && (
          <>
            <section className="ds-config">
              <FieldHeader title="File Source" />
              {mlSelectedFile ? (
                <div className="ds-db-selected">
                  <SourceTypeIcon name="file" size={20} />
                  <span className="ds-db-selected__content">
                    <strong>{mlSelectedFile.name}</strong>
                    <small>
                      {mlSelectedFile.fileName} · {mlSelectedFile.rows.toLocaleString()} rows
                    </small>
                  </span>
                  <span className="ds-db-selected__trailing">
                    <Database size={16} aria-hidden="true" />
                  </span>
                  <button type="button" className="ds-db-selected__change" onClick={onOpenMlFilePicker}>
                    Change
        </button>
      </div>
              ) : (
                <SourceActionField
                  label="Select File"
                  icon={<SourceTypeIcon name="file" size={20} />}
                  onClick={onOpenMlFilePicker}
                />
              )}
              <p className="ds-config__helper">
                Pick an existing upload or use + New in the picker to upload a file to the store.
              </p>
            </section>
            {mlSelectedFile && <QueryEditor value={mlFileQuery} onChange={onMlFileQueryChange} />}
          </>
        )}

        {mlInputSource === "local-file" && (
          <section className="ds-config">
            <FieldHeader title="Local File" />
            <LocalFileUpload />
          </section>
        )}

        {mlInputSource && (
            <button
              type="button"
            className="ds-ml-run-prediction ds-ml-run-prediction--full"
            disabled
          >
            <Play size={14} weight="fill" aria-hidden="true" />
            Run Prediction
            </button>
        )}
        </div>
    );
  }

  if (sourceType === "marketplace") {
    return (
      <section className="ds-config">
        <FieldHeader title="Marketplace Provider" />
        {selectedMarketplaceProvider ? (
          <div className="ds-db-selected ds-db-selected--no-trailing">
            <SourceTypeIcon name="marketplace" size={20} />
            <span className="ds-db-selected__content">
              <strong>{selectedMarketplaceProvider.name}</strong>
              <small>{selectedMarketplaceProvider.category}</small>
            </span>
            <button
              type="button"
              className="ds-db-selected__change"
              onClick={onOpenMarketplacePicker}
            >
              Change
            </button>
          </div>
        ) : (
          <SourceActionField
            label="Select Marketplace Provider"
            icon={<SourceTypeIcon name="marketplace" size={20} />}
            onClick={onOpenMarketplacePicker}
          />
        )}
      </section>
    );
  }

  const isEtlFlow = sourceType === "etl-flow";
  return (
    <div className="ds-config-stack">
      <section className="ds-config">
        <FieldHeader title={isEtlFlow ? "Select ETL Flow" : "Select Data Flow"} />
        {selectedDataFlow ? (
          <div className="ds-db-selected ds-db-selected--no-trailing">
            <SourceTypeIcon name="etl-flow" size={20} />
            <span className="ds-db-selected__content">
              <strong>{selectedDataFlow.name}</strong>
              <small>{selectedDataFlow.columns.length} columns</small>
            </span>
            <button
              type="button"
              className="ds-db-selected__change"
              onClick={onOpenDataFlowPicker}
            >
              Change
            </button>
          </div>
        ) : (
          <SourceActionField
            label={isEtlFlow ? "Select ETL Flow" : "Select Data Flow"}
            icon={<SourceTypeIcon name="etl-flow" size={20} />}
            onClick={onOpenDataFlowPicker}
          />
        )}
      </section>
      {selectedDataFlow && (
        <QueryEditor value={outputProjection} onChange={onOutputProjectionChange} />
      )}
    </div>
  );
}

export default function DataSourceStep({
  onConfigurationChange,
  onSourceTypeChange,
  onSelectedDatabaseChange,
  onSourceSummaryChange,
  onQueryPreviewChange,
  onLoadingChange,
}: {
  onConfigurationChange?: (configured: boolean) => void;
  onSourceTypeChange?: (selected: boolean) => void;
  onSelectedDatabaseChange?: (databaseId: string | null) => void;
  onSourceSummaryChange?: (summary: DataSourceSummary | null) => void;
  onQueryPreviewChange?: (query: string) => void;
  onLoadingChange?: (loading: boolean) => void;
}) {
  const [sourceType, setSourceType] = useState<SourceType | null>(null);
  const [mlInputSource, setMlInputSource] = useState<MlInputSource | null>(null);
  const [databasePickerOpen, setDatabasePickerOpen] = useState(false);
  const [databasePickerContext, setDatabasePickerContext] =
    useState<PickerContext>("source");
  const [selectedDatabaseId, setSelectedDatabaseId] = useState<string | null>(null);
  const [draftDatabaseId, setDraftDatabaseId] = useState<string | null>(null);
  const [apiPickerOpen, setApiPickerOpen] = useState(false);
  const [apiPickerContext, setApiPickerContext] = useState<PickerContext>("source");
  const [selectedApiId, setSelectedApiId] = useState<string | null>(null);
  const [draftApiId, setDraftApiId] = useState<string | null>(null);
  const [draftApiRequest, setDraftApiRequest] = useState("");
  const [selectedRequest, setSelectedRequest] = useState("");
  const [filePickerOpen, setFilePickerOpen] = useState(false);
  const [uploadFileModalOpen, setUploadFileModalOpen] = useState(false);
  const [filePickerContext, setFilePickerContext] = useState<PickerContext>("source");
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [draftFileId, setDraftFileId] = useState<string | null>(null);
  const [fileQuery, setFileQuery] = useState("");
  const [mlSelectedDatabaseId, setMlSelectedDatabaseId] = useState<string | null>(null);
  const [mlDatabaseQuery, setMlDatabaseQuery] = useState("");
  const [mlSelectedApiId, setMlSelectedApiId] = useState<string | null>(null);
  const [mlSelectedRequest, setMlSelectedRequest] = useState("");
  const [mlSelectedFileId, setMlSelectedFileId] = useState<string | null>(null);
  const [mlFileQuery, setMlFileQuery] = useState("");
  const [dataFlowPickerOpen, setDataFlowPickerOpen] = useState(false);
  const [selectedDataFlowId, setSelectedDataFlowId] = useState<string | null>(null);
  const [draftDataFlowId, setDraftDataFlowId] = useState<string | null>(null);
  const [outputProjection, setOutputProjection] = useState("");
  const [marketplacePickerOpen, setMarketplacePickerOpen] = useState(false);
  const [selectedMarketplaceProviderId, setSelectedMarketplaceProviderId] = useState<
    string | null
  >(null);
  const [draftMarketplaceProviderId, setDraftMarketplaceProviderId] = useState<
    string | null
  >(null);
  const [query, setQuery] = useState("");
  const [databaseConnecting, setDatabaseConnecting] = useState(false);
  const [mlDatabaseConnecting, setMlDatabaseConnecting] = useState(false);
  const [schemaBrowserDatabase, setSchemaBrowserDatabase] =
    useState<DatabaseConnection | null>(null);
  const selectedDatabase =
    DATABASE_CONNECTIONS.find(
      (connection) => connection.id === selectedDatabaseId && connection.active,
    ) ?? null;
  const selectedApi =
    API_SOURCES.find((source) => source.id === selectedApiId && source.active) ?? null;
  const selectedApiRequest =
    selectedApi?.requests.find((request) => request.id === selectedRequest) ?? null;
  const selectedFile =
    FILE_SOURCES.find((source) => source.id === selectedFileId && source.active) ?? null;
  const mlSelectedDatabase =
    DATABASE_CONNECTIONS.find(
      (connection) => connection.id === mlSelectedDatabaseId && connection.active,
    ) ?? null;
  const mlSelectedApi =
    API_SOURCES.find((source) => source.id === mlSelectedApiId && source.active) ?? null;
  const mlSelectedApiRequest =
    mlSelectedApi?.requests.find((request) => request.id === mlSelectedRequest) ?? null;
  const hasSelectedApiRequest =
    selectedApi?.requests.some((request) => request.id === selectedRequest) ?? false;
  const hasMlSelectedApiRequest =
    mlSelectedApi?.requests.some((request) => request.id === mlSelectedRequest) ?? false;
  const mlSelectedFile =
    FILE_SOURCES.find((source) => source.id === mlSelectedFileId && source.active) ?? null;
  const selectedDataFlow = DATA_FLOWS.find((flow) => flow.id === selectedDataFlowId) ?? null;
  const selectedMarketplaceProvider =
    MARKETPLACE_PROVIDERS.find(
      (provider) => provider.id === selectedMarketplaceProviderId && provider.active,
    ) ?? null;
  const selectedSourceOption =
    SOURCE_TYPES.find((source) => source.id === sourceType) ?? null;
  const hasConfiguredSource =
    (sourceType === "database" && Boolean(selectedDatabase)) ||
    (sourceType === "api" && hasSelectedApiRequest) ||
    (sourceType === "file-upload" && Boolean(selectedFile)) ||
    (sourceType === "ml-model" &&
      Boolean(mlSelectedDatabase || hasMlSelectedApiRequest || mlSelectedFile)) ||
    ((sourceType === "data-flow" || sourceType === "etl-flow") && Boolean(selectedDataFlow)) ||
    (sourceType === "marketplace" && Boolean(selectedMarketplaceProvider));
  const shouldFillQuery =
    (sourceType === "database" && Boolean(selectedDatabase)) ||
    (sourceType === "file-upload" && Boolean(selectedFile)) ||
    ((sourceType === "data-flow" || sourceType === "etl-flow") &&
      Boolean(selectedDataFlow)) ||
    (sourceType === "ml-model" &&
      ((mlInputSource === "database" && Boolean(mlSelectedDatabase)) ||
        (mlInputSource === "file-source" && Boolean(mlSelectedFile))));
  const activeQueryPreview =
    sourceType === "database"
      ? query
      : sourceType === "file-upload"
        ? fileQuery
        : sourceType === "ml-model" && mlInputSource === "database"
          ? mlDatabaseQuery
          : sourceType === "ml-model" && mlInputSource === "file-source"
            ? mlFileQuery
            : sourceType === "data-flow" || sourceType === "etl-flow"
              ? outputProjection
              : "";

  useEffect(() => {
    onConfigurationChange?.(hasConfiguredSource);
  }, [hasConfiguredSource, onConfigurationChange]);

  useEffect(() => {
    onSourceTypeChange?.(Boolean(sourceType));
  }, [onSourceTypeChange, sourceType]);

  useEffect(() => {
    onSelectedDatabaseChange?.(
      sourceType === "database" ? selectedDatabaseId : null,
    );
  }, [onSelectedDatabaseChange, selectedDatabaseId, sourceType]);

  useEffect(() => {
    let summary: DataSourceSummary | null = null;
    if (sourceType === "database" && selectedDatabase) {
      summary = {
        type: "Database",
        name: selectedDatabase.name,
        detail: selectedDatabase.description || selectedDatabase.schema,
      };
    } else if (sourceType === "api" && selectedApi && selectedApiRequest) {
      summary = {
        type: "API Request",
        name: selectedApiRequest.name,
        detail: `${selectedApiRequest.method} ${selectedApiRequest.endpoint} · ${selectedApi.name}`,
      };
    } else if (sourceType === "file-upload" && selectedFile) {
      summary = {
        type: "File",
        name: selectedFile.name,
        detail: `${selectedFile.fileName} · ${selectedFile.rows.toLocaleString()} rows`,
      };
    } else if (
      (sourceType === "data-flow" || sourceType === "etl-flow") &&
      selectedDataFlow
    ) {
      summary = {
        type: sourceType === "etl-flow" ? "ETL Flow" : "Data Flow",
        name: selectedDataFlow.name,
        detail: selectedDataFlow.description,
      };
    } else if (sourceType === "marketplace" && selectedMarketplaceProvider) {
      summary = {
        type: "Marketplace",
        name: selectedMarketplaceProvider.name,
        detail: selectedMarketplaceProvider.description,
      };
    } else if (sourceType === "ml-model") {
      if (mlInputSource === "database" && mlSelectedDatabase) {
        summary = {
          type: "ML Model · Database",
          name: mlSelectedDatabase.name,
          detail: mlSelectedDatabase.description || mlSelectedDatabase.schema,
        };
      } else if (
        mlInputSource === "api" &&
        mlSelectedApi &&
        mlSelectedApiRequest
      ) {
        summary = {
          type: "ML Model · API Request",
          name: mlSelectedApiRequest.name,
          detail: `${mlSelectedApiRequest.method} ${mlSelectedApiRequest.endpoint} · ${mlSelectedApi.name}`,
        };
      } else if (mlInputSource === "file-source" && mlSelectedFile) {
        summary = {
          type: "ML Model · File",
          name: mlSelectedFile.name,
          detail: mlSelectedFile.fileName,
        };
      }
    }
    onSourceSummaryChange?.(summary);
  }, [
    mlInputSource,
    mlSelectedApi,
    mlSelectedApiRequest,
    mlSelectedDatabase,
    mlSelectedFile,
    onSourceSummaryChange,
    selectedApi,
    selectedApiRequest,
    selectedDataFlow,
    selectedDatabase,
    selectedFile,
    selectedMarketplaceProvider,
    sourceType,
  ]);

  useEffect(() => {
    onQueryPreviewChange?.(activeQueryPreview);
  }, [activeQueryPreview, onQueryPreviewChange]);

  useEffect(() => {
    onLoadingChange?.(databaseConnecting || mlDatabaseConnecting);
  }, [databaseConnecting, mlDatabaseConnecting, onLoadingChange]);

  useEffect(() => {
    if (selectedDatabaseId) {
      setQuery((current) => current.trim() ? current : DEFAULT_DATABASE_QUERY);
    }
  }, [selectedDatabaseId]);

  useEffect(() => {
    if (!selectedDatabaseId || sourceType !== "database") {
      setDatabaseConnecting(false);
      return;
    }

    setDatabaseConnecting(true);
    const timer = window.setTimeout(() => setDatabaseConnecting(false), 1400);
    return () => window.clearTimeout(timer);
  }, [selectedDatabaseId, sourceType]);

  useEffect(() => {
    if (mlSelectedDatabaseId) {
      setMlDatabaseQuery((current) => current.trim() ? current : DEFAULT_DATABASE_QUERY);
    }
  }, [mlSelectedDatabaseId]);

  useEffect(() => {
    if (
      !mlSelectedDatabaseId ||
      sourceType !== "ml-model" ||
      mlInputSource !== "database"
    ) {
      setMlDatabaseConnecting(false);
      return;
    }

    setMlDatabaseConnecting(true);
    const timer = window.setTimeout(() => setMlDatabaseConnecting(false), 1400);
    return () => window.clearTimeout(timer);
  }, [mlInputSource, mlSelectedDatabaseId, sourceType]);

  const openDatabasePickerFor = (context: PickerContext) => {
    setDatabasePickerContext(context);
    setDraftDatabaseId(context === "ml" ? mlSelectedDatabaseId : selectedDatabaseId);
    setDatabasePickerOpen(true);
  };
  const openDatabasePicker = () => openDatabasePickerFor("source");
  const openMlDatabasePicker = () => openDatabasePickerFor("ml");

  const openApiPickerFor = (context: PickerContext) => {
    setApiPickerContext(context);
    setDraftApiId(context === "ml" ? mlSelectedApiId : selectedApiId);
    setDraftApiRequest(context === "ml" ? mlSelectedRequest : selectedRequest);
    setApiPickerOpen(true);
  };
  const openApiPicker = () => openApiPickerFor("source");
  const openMlApiPicker = () => openApiPickerFor("ml");

  const openFilePickerFor = (context: PickerContext) => {
    setFilePickerContext(context);
    setDraftFileId(context === "ml" ? mlSelectedFileId : selectedFileId);
    setFilePickerOpen(true);
  };
  const openFilePicker = () => openFilePickerFor("source");
  const openMlFilePicker = () => openFilePickerFor("ml");
  const openDataFlowPicker = () => {
    setDraftDataFlowId(selectedDataFlowId);
    setDataFlowPickerOpen(true);
  };
  const openMarketplacePicker = () => {
    setDraftMarketplaceProviderId(selectedMarketplaceProviderId);
    setMarketplacePickerOpen(true);
  };

  const clearSourceSelections = () => {
    setSelectedDatabaseId(null);
    setDraftDatabaseId(null);
    setQuery("");
    setSelectedApiId(null);
    setDraftApiId(null);
    setDraftApiRequest("");
    setSelectedRequest("");
    setSelectedFileId(null);
    setDraftFileId(null);
    setFileQuery("");
    setMlInputSource(null);
    setMlSelectedDatabaseId(null);
    setMlDatabaseQuery("");
    setMlSelectedApiId(null);
    setMlSelectedRequest("");
    setMlSelectedFileId(null);
    setMlFileQuery("");
    setSelectedDataFlowId(null);
    setDraftDataFlowId(null);
    setOutputProjection("");
    setSelectedMarketplaceProviderId(null);
    setDraftMarketplaceProviderId(null);
  };

  const pickerModal = databasePickerOpen ? (
    <SourcePickerModal
      variant="database"
      onClose={() => setDatabasePickerOpen(false)}
    >
        <DatabaseConnectionPicker
          selectedId={draftDatabaseId}
          onChange={setDraftDatabaseId}
          onCancel={() => setDatabasePickerOpen(false)}
          onSelect={() => {
            if (!draftDatabaseId) return;
            if (databasePickerContext === "ml") {
              setMlSelectedDatabaseId(draftDatabaseId);
            } else {
              setSelectedDatabaseId(draftDatabaseId);
            }
            setDatabasePickerOpen(false);
          }}
        />
    </SourcePickerModal>
  ) : apiPickerOpen ? (
    <SourcePickerModal variant="api" onClose={() => setApiPickerOpen(false)}>
        <ApiSourcePicker
          selectedId={draftApiId}
          selectedRequestId={draftApiRequest}
          onChange={(collectionId, requestId) => {
            setDraftApiId(collectionId);
            setDraftApiRequest(requestId);
          }}
          onCancel={() => setApiPickerOpen(false)}
          onSelect={() => {
            if (!draftApiId || !draftApiRequest) return;
            if (apiPickerContext === "ml") {
              setMlSelectedApiId(draftApiId);
              setMlSelectedRequest(draftApiRequest);
            } else {
              setSelectedApiId(draftApiId);
              setSelectedRequest(draftApiRequest);
            }
            setApiPickerOpen(false);
          }}
        />
    </SourcePickerModal>
  ) : uploadFileModalOpen ? (
    <SourcePickerModal
      variant="upload-file"
      onClose={() => setUploadFileModalOpen(false)}
    >
      <UploadFileModal onClose={() => setUploadFileModalOpen(false)} />
    </SourcePickerModal>
  ) : filePickerOpen ? (
    <SourcePickerModal variant="file" onClose={() => setFilePickerOpen(false)}>
        <FileSourcePicker
          selectedId={draftFileId}
          onChange={setDraftFileId}
          onCancel={() => setFilePickerOpen(false)}
          onUploadNewFile={() => setUploadFileModalOpen(true)}
          onSelect={() => {
            if (!draftFileId) return;
            const file = FILE_SOURCES.find((source) => source.id === draftFileId);
            const nextQuery = file ? `SELECT * FROM ${file.tableName} LIMIT 50000;` : "";
            if (filePickerContext === "ml") {
              setMlSelectedFileId(draftFileId);
              setMlFileQuery(nextQuery);
            } else {
              setSelectedFileId(draftFileId);
              setFileQuery(nextQuery);
            }
            setFilePickerOpen(false);
          }}
        />
    </SourcePickerModal>
  ) : marketplacePickerOpen ? (
    <SourcePickerModal variant="marketplace" onClose={() => setMarketplacePickerOpen(false)}>
      <MarketplaceProviderPicker
        selectedId={draftMarketplaceProviderId}
        onChange={setDraftMarketplaceProviderId}
        onCancel={() => setMarketplacePickerOpen(false)}
        onSelect={() => {
          if (!draftMarketplaceProviderId) return;
          setSelectedMarketplaceProviderId(draftMarketplaceProviderId);
          setMarketplacePickerOpen(false);
        }}
      />
    </SourcePickerModal>
  ) : dataFlowPickerOpen ? (
    <SourcePickerModal variant="data-flow" onClose={() => setDataFlowPickerOpen(false)}>
        <DataFlowPicker
          selectedId={draftDataFlowId}
          flowMode={sourceType === "etl-flow" ? "etl-flow" : "data-flow"}
          onChange={setDraftDataFlowId}
          onCancel={() => setDataFlowPickerOpen(false)}
          onSelect={() => {
            if (!draftDataFlowId) return;
            setSelectedDataFlowId(draftDataFlowId);
            const flow = DATA_FLOWS.find((item) => item.id === draftDataFlowId);
            setOutputProjection(
              flow ? `SELECT\n  ${flow.columns.join(",\n  ")}\nFROM flow;` : "",
            );
            setDataFlowPickerOpen(false);
          }}
        />
    </SourcePickerModal>
  ) : null;

  return (
    <>
      <div className={"ds-step" + (shouldFillQuery ? " ds-step--query-fill" : "")}>
        {selectedSourceOption ? (
          <section
            className="ds-selected-source-type"
            aria-labelledby="ds-selected-source-type-label"
          >
            <h3 id="ds-selected-source-type-label">Selected Source Type</h3>
            <div className="ds-selected-source-type__card">
              <span className="ds-selected-source-type__icon">{selectedSourceOption.icon}</span>
              <strong>{selectedSourceOption.title}</strong>
              <button
                type="button"
                onClick={() => {
                  clearSourceSelections();
                  setSourceType(null);
                  setDatabasePickerOpen(false);
                  setApiPickerOpen(false);
                  setFilePickerOpen(false);
                  setUploadFileModalOpen(false);
                  setDataFlowPickerOpen(false);
                  setMarketplacePickerOpen(false);
                }}
              >
                Change
              </button>
              </div>
            </section>
        ) : (
          <section className="ds-source-types" aria-labelledby="ds-source-types-label">
            <h3 id="ds-source-types-label" className="ds-source-types__label">
              Select Source Type
            </h3>
            <div className="ds-source-types__grid">
              {SOURCE_TYPES.map((source) => (
                <button
                  key={source.id}
                  type="button"
                  className="ds-source-type-card"
                  aria-pressed="false"
                  onClick={() => {
                    clearSourceSelections();
                    setSourceType(source.id);
                    setDatabasePickerOpen(false);
                    setApiPickerOpen(false);
                    setFilePickerOpen(false);
                    setUploadFileModalOpen(false);
                    setDataFlowPickerOpen(false);
                    setMarketplacePickerOpen(false);
                  }}
                >
                  <span className="ds-source-type-card__icon">{source.icon}</span>
                  <span className="ds-source-type-card__content">
                    <strong>{source.title}</strong>
                    <span>{source.description}</span>
                  </span>
                </button>
              ))}
          </div>
          </section>
        )}

        {sourceType && (
          <SourceConfiguration
            sourceType={sourceType}
            mlInputSource={mlInputSource}
            onMlInputSourceChange={setMlInputSource}
            selectedDatabase={selectedDatabase}
            isDatabaseConnecting={databaseConnecting}
            onOpenDatabasePicker={openDatabasePicker}
            onOpenDatabaseSchemaBrowser={() => setSchemaBrowserDatabase(selectedDatabase)}
            selectedApi={selectedApi}
            onOpenApiPicker={openApiPicker}
            selectedRequest={selectedRequest}
            selectedFile={selectedFile}
            onOpenFilePicker={openFilePicker}
            onOpenFileSchemaBrowser={() => {
              if (!selectedFile) return;
              setSchemaBrowserDatabase({
                id: `file-${selectedFile.id}`,
                name: selectedFile.name,
                description: selectedFile.fileName,
                schema: selectedFile.tableName,
                active: selectedFile.active,
              });
            }}
            fileQuery={fileQuery}
            onFileQueryChange={setFileQuery}
            mlSelectedDatabase={mlSelectedDatabase}
            isMlDatabaseConnecting={mlDatabaseConnecting}
            onOpenMlDatabasePicker={openMlDatabasePicker}
            onOpenMlDatabaseSchemaBrowser={() => setSchemaBrowserDatabase(mlSelectedDatabase)}
            mlDatabaseQuery={mlDatabaseQuery}
            onMlDatabaseQueryChange={setMlDatabaseQuery}
            mlSelectedApi={mlSelectedApi}
            onOpenMlApiPicker={openMlApiPicker}
            mlSelectedRequest={mlSelectedRequest}
            mlSelectedFile={mlSelectedFile}
            onOpenMlFilePicker={openMlFilePicker}
            mlFileQuery={mlFileQuery}
            onMlFileQueryChange={setMlFileQuery}
            selectedDataFlow={selectedDataFlow}
            onOpenDataFlowPicker={openDataFlowPicker}
            outputProjection={outputProjection}
            onOutputProjectionChange={setOutputProjection}
            selectedMarketplaceProvider={selectedMarketplaceProvider}
            onOpenMarketplacePicker={openMarketplacePicker}
            query={query}
            onQueryChange={setQuery}
          />
        )}
    </div>
      {pickerModal}
      {schemaBrowserDatabase && (
        <SourcePickerModal
          variant="schema-browser"
          onClose={() => setSchemaBrowserDatabase(null)}
        >
          <DatabaseSchemaBrowser
            database={schemaBrowserDatabase}
            onClose={() => setSchemaBrowserDatabase(null)}
          />
        </SourcePickerModal>
      )}
    </>
  );
}

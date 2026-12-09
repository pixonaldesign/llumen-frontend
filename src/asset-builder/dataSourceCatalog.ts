/** Types and demo catalogues for the data-source step: databases, APIs, files and data flows. */
import type { ReactNode } from "react";

export type SourceType =
  | "database"
  | "api"
  | "file-upload"
  | "ai-model"
  | "ml-model"
  | "data-flow"
  | "marketplace"
  | "etl-flow";

export type MlInputSource = "database" | "api" | "file-source" | "local-file";

export type PickerContext = "source" | "ml";

export type DatabaseType = "Fusion" | "PostgreSQL";

export type DatabaseSort = "default" | "updated" | "name-asc" | "name-desc";

export type SchemaTable = {
  name: string;
  columns: number;
  rows: number;
};

export type DatabaseConnection = {
  id: string;
  name: string;
  description: string;
  schema: string;
  active: boolean;
};

export type ApiSource = {
  id: string;
  name: string;
  description: string;
  active: boolean;
  lastUpdated: string;
  requests: ApiRequest[];
};

export type ApiMethod = "GET" | "POST";

export type ApiAuth = "No Authentication" | "Bearer Token" | "Basic Auth" | "API Key";

export type ApiSort = "default" | "updated" | "name-asc" | "name-desc";

export type FileSort = "default" | "updated" | "name-asc" | "name-desc";

export type DataFlowSort = "default" | "updated" | "name-asc" | "name-desc";

export type ApiRequest = {
  id: string;
  name: string;
  method: ApiMethod;
  endpoint: string;
  description: string;
  auth: ApiAuth;
  lastUpdated: string;
};

export type FileSource = {
  id: string;
  name: string;
  fileName: string;
  rows: number;
  tableName: string;
  active: boolean;
  lastUpdated: string;
};

export type DataFlow = {
  id: string;
  name: string;
  description: string;
  columns: string[];
  lastUpdated: string;
};

export type MarketplaceProvider = {
  id: string;
  name: string;
  description: string;
  category: string;
  active: boolean;
  lastUpdated: string;
};

export type SourceTypeOption = {
  id: SourceType;
  title: string;
  description: string;
  icon: ReactNode;
};

export type MlInputOption = {
  id: MlInputSource;
  title: string;
  description: string;
  icon: ReactNode;
};

export const DEFAULT_DATABASE_QUERY = `SELECT
    g.grid_id,
    g.longitude,
    g.latitude,
    g.area_size_km2,
    p.population_count,
    p.population_count / g.area_size_km2 AS population_density
FROM grid g
JOIN population_data p ON g.grid_id = p.grid_id
WHERE g.district_name = $district_filter
    AND p.date BETWEEN '2024-04-10 00:00:00'
    AND '2024-04-12 23:59:59'
ORDER BY population_density DESC;`;

export const MARKETPLACE_PROVIDERS: MarketplaceProvider[] = [
  {
    id: "tomtom-traffic-api",
    name: "TomTom Traffic API",
    description:
      "Road-traffic data from TomTom: live incidents and flow, junction-level delays and turn ratios",
    category: "Marketplace",
    active: true,
    lastUpdated: "8/17/2026",
  },
  {
    id: "here-traffic-api",
    name: "HERE Traffic API",
    description:
      "Real-time traffic flow, incidents, road closures, and travel-time analytics",
    category: "Marketplace",
    active: true,
    lastUpdated: "8/16/2026",
  },
  {
    id: "google-maps-platform",
    name: "Google Maps Platform",
    description:
      "Routes, places, geocoding, distance matrices, and mobility intelligence",
    category: "Marketplace",
    active: true,
    lastUpdated: "8/15/2026",
  },
  {
    id: "openweather",
    name: "OpenWeather",
    description:
      "Current weather, forecasts, historical observations, and environmental conditions",
    category: "Marketplace",
    active: true,
    lastUpdated: "8/14/2026",
  },
  {
    id: "arcgis-living-atlas",
    name: "ArcGIS Living Atlas",
    description:
      "Curated global geographic layers for demographics, land use, and infrastructure",
    category: "Marketplace",
    active: true,
    lastUpdated: "8/13/2026",
  },
  {
    id: "mapbox-traffic-data",
    name: "Mapbox Traffic Data",
    description:
      "Live road speeds, congestion patterns, routing conditions, and map-ready traffic data",
    category: "Marketplace",
    active: true,
    lastUpdated: "8/12/2026",
  },
  {
    id: "safegraph-places",
    name: "SafeGraph Places",
    description:
      "Points of interest, business attributes, brand relationships, and location metadata",
    category: "Marketplace",
    active: true,
    lastUpdated: "8/11/2026",
  },
];

export const DATABASE_CONNECTIONS: DatabaseConnection[] = [
  { id: "itc", name: "ITC", description: "No description", schema: "fusion", active: true },
  { id: "dubai", name: "Dubai", description: "No description", schema: "Database", active: true },
  {
    id: "aimsun",
    name: "Aimsun",
    description: "Traffic management data for road network. Includes road sections with geometry and sensors.",
    schema: "Database",
    active: true,
  },
  {
    id: "energy",
    name: "Energy",
    description: "UAE Energy & Sustainability Operations",
    schema: "Database",
    active: true,
  },
  { id: "itc-pg", name: "ITC PG", description: "No description", schema: "Database", active: true },
  {
    id: "itc-fusion",
    name: "ITC Fusion DB",
    description: "No description",
    schema: "Database",
    active: true,
  },
  { id: "waste", name: "Waste", description: "UAE Waste Data", schema: "Database", active: true },
  {
    id: "itc-postgres",
    name: "ITC - Postgres",
    description: "No description",
    schema: "Database",
    active: true,
  },
  {
    id: "security",
    name: "Security",
    description: "UAE Safety & Security Data",
    schema: "Database",
    active: true,
  },
  {
    id: "employees",
    name: "Employees",
    description: "Sample Employee Database",
    schema: "Database",
    active: true,
  },
  {
    id: "commerce",
    name: "Commerce",
    description: "Sample Retail & Fulfillment Operations Data",
    schema: "Database",
    active: true,
  },
];

export const DATABASE_TYPES: DatabaseType[] = ["Fusion", "PostgreSQL"];

export const DATABASE_CONNECTION_META: Record<
  string,
  { type: DatabaseType; lastUpdated: string; updatedMinutes: number }
> = {
  itc: { type: "Fusion", lastUpdated: "8/17/2026", updatedMinutes: 60 },
  dubai: { type: "PostgreSQL", lastUpdated: "8/11/2026", updatedMinutes: 180 },
  aimsun: { type: "PostgreSQL", lastUpdated: "8/11/2026", updatedMinutes: 360 },
  energy: { type: "PostgreSQL", lastUpdated: "8/16/2026", updatedMinutes: 120 },
  "itc-pg": { type: "PostgreSQL", lastUpdated: "8/17/2026", updatedMinutes: 30 },
  "itc-fusion": { type: "Fusion", lastUpdated: "8/12/2026", updatedMinutes: 300 },
  waste: { type: "PostgreSQL", lastUpdated: "8/17/2026", updatedMinutes: 45 },
  "itc-postgres": { type: "PostgreSQL", lastUpdated: "8/13/2026", updatedMinutes: 240 },
  security: { type: "PostgreSQL", lastUpdated: "8/16/2026", updatedMinutes: 120 },
  employees: { type: "PostgreSQL", lastUpdated: "8/11/2026", updatedMinutes: 1440 },
  commerce: { type: "PostgreSQL", lastUpdated: "8/11/2026", updatedMinutes: 1440 },
};

export const SCHEMA_TABLES: SchemaTable[] = [
  { name: "dim_emirate", columns: 6, rows: 7 },
  { name: "dim_facility", columns: 11, rows: 660 },
  { name: "dim_pollution_source", columns: 4, rows: 3 },
  { name: "dim_sector", columns: 6, rows: 3 },
  { name: "dim_violation_type", columns: 5, rows: 3 },
  { name: "dim_zone", columns: 8, rows: 197 },
  { name: "fact_consumption", columns: 7, rows: 319731 },
  { name: "fact_emission", columns: 9, rows: 106577 },
  { name: "fact_zone_load", columns: 8, rows: 106577 },
  { name: "fact_inspection", columns: 10, rows: 17500 },
  { name: "fact_grid_event", columns: 8, rows: 8020 },
  { name: "fact_asset_status", columns: 7, rows: 5240 },
  { name: "fact_daily_summary", columns: 12, rows: 1946 },
];

export const SCHEMA_COLUMNS = [
  ["emirate_id", "smallint", "No", "—", "Yes"],
  ["name", "text", "No", "—", "No"],
  ["area_km2", "numeric", "No", "—", "No"],
  ["population", "integer", "No", "—", "No"],
  ["centroid", "USER-DEFINED", "No", "—", "No"],
  ["geometry", "USER-DEFINED", "No", "—", "No"],
];

export const API_SOURCES: ApiSource[] = [
  {
    id: "weather-services",
    name: "Weather Services",
    description: "Real-time weather data and forecasts",
    active: true,
    lastUpdated: "2 hours ago",
    requests: [
      {
        id: "get-current-weather",
        name: "Get Current Weather",
        method: "GET",
        endpoint: "https://api.weather.example.com/v1/current",
        description: "Retrieve current weather conditions",
        auth: "API Key",
        lastUpdated: "1 hour ago",
      },
      {
        id: "get-weather-forecast",
        name: "Get Weather Forecast",
        method: "POST",
        endpoint: "https://api.weather.example.com/v1/forecast",
        description: "Get 7-day weather forecast for location",
        auth: "No Authentication",
        lastUpdated: "45 mins ago",
      },
    ],
  },
  {
    id: "traffic-services",
    name: "Traffic Services",
    description: "Real-time traffic data and route optimization",
    active: true,
    lastUpdated: "1 day ago",
    requests: [
      {
        id: "get-traffic-flow",
        name: "Get Traffic Flow",
        method: "POST",
        endpoint: "https://api.traffic.example.com/v1/flow",
        description: "Retrieve real-time traffic flow data",
        auth: "Bearer Token",
        lastUpdated: "3 hours ago",
      },
    ],
  },
  {
    id: "customer-services",
    name: "Customer Services",
    description: "Customer data and account management",
    active: true,
    lastUpdated: "4 hours ago",
    requests: [
      {
        id: "customer-portal-api",
        name: "Customer Portal API",
        method: "GET",
        endpoint: "https://api.customer.example.com/v1/accounts",
        description: "Internal customer data and account information",
        auth: "Bearer Token",
        lastUpdated: "2 hours ago",
      },
      {
        id: "hr-system-api",
        name: "HR System API",
        method: "GET",
        endpoint: "https://api.hr.example.com/v1/employees",
        description: "Employee data and organizational structure",
        auth: "Basic Auth",
        lastUpdated: "1 day ago",
      },
    ],
  },
  {
    id: "business-services",
    name: "Business Services",
    description: "Business operations and reporting",
    active: true,
    lastUpdated: "6 hours ago",
    requests: [
      {
        id: "inventory-management-api",
        name: "Inventory Management API",
        method: "POST",
        endpoint: "https://api.business.example.com/v1/inventory",
        description: "Real-time inventory tracking and stock management",
        auth: "Bearer Token",
        lastUpdated: "30 mins ago",
      },
      {
        id: "financial-reporting-api",
        name: "Financial Reporting API",
        method: "GET",
        endpoint: "https://api.business.example.com/v1/financial-reports",
        description: "Financial data and reporting metrics",
        auth: "API Key",
        lastUpdated: "1 hour ago",
      },
    ],
  },
];

export const API_AUTH_OPTIONS: ApiAuth[] = [
  "No Authentication",
  "Bearer Token",
  "Basic Auth",
  "API Key",
];

export const API_METHOD_OPTIONS: ApiMethod[] = ["GET", "POST"];

export const API_SORT_LABELS: Record<ApiSort, string> = {
  default: "Default",
  updated: "Last Tested",
  "name-asc": "Name (A-Z)",
  "name-desc": "Name (Z-A)",
};

export const FILE_SORT_LABELS: Record<FileSort, string> = {
  default: "Default",
  updated: "Last Tested",
  "name-asc": "Name (A-Z)",
  "name-desc": "Name (Z-A)",
};

export const DATA_FLOW_SORT_LABELS: Record<DataFlowSort, string> = {
  default: "Default",
  updated: "Last Updated",
  "name-asc": "Name (A-Z)",
  "name-desc": "Name (Z-A)",
};

export function relativeTimeMinutes(value: string) {
  const amount = Number.parseInt(value, 10);
  if (value.includes("min")) return amount;
  if (value.includes("hour")) return amount * 60;
  if (value.includes("day")) return amount * 1440;
  return Number.MAX_SAFE_INTEGER;
}

export const FILE_SOURCES: FileSource[] = [
  {
    id: "forecast-results",
    name: "Forecast_results_20260513new",
    fileName: "Forecast_results_20260513.db",
    rows: 15940,
    tableName: "ds_5cccff50c4644f7b5068a48711efe4e__results",
    active: true,
    lastUpdated: "8/17/2026",
  },
  {
    id: "sultan-workflow-1",
    name: "Sultan Bin Zayed The First Street ridership trend chart (workflow run 1)",
    fileName: "Sultan_Bin_Zayed_The_First_Street_ridership_trend_chart_workflow_run_4103ee14.parquet",
    rows: 21,
    tableName: "ds_d0b8d812bd040be9573ada2db652221",
    active: true,
    lastUpdated: "8/11/2026",
  },
  {
    id: "sultan-workflow-2",
    name: "Sultan Bin Zayed The First Street ridership trend chart (workflow run 2)",
    fileName: "Sultan_Bin_Zayed_The_First_Street_ridership_trend_chart_workflow_run_5be66496.parquet",
    rows: 21,
    tableName: "ds_5ae68eef3f184554810c382be0a6d394",
    active: true,
    lastUpdated: "8/11/2026",
  },
  {
    id: "capacity-region",
    name: "2050 Capacity by Region",
    fileName: "2050_Capacity_by_Region.parquet",
    rows: 18,
    tableName: "ds_288a25da839945228c93b8674181d1a8",
    active: true,
    lastUpdated: "8/11/2026",
  },
  {
    id: "capacity-trajectory",
    name: "Abu Dhabi Capacity Trajectory to 2050",
    fileName: "Abu_Dhabi_Capacity_Trajectory_to_2050.parquet",
    rows: 18,
    tableName: "ds_e39d26283ab647839634e0bb225fe507",
    active: true,
    lastUpdated: "8/11/2026",
  },
  {
    id: "workflow-asset-1",
    name: "Workflow Asset",
    fileName: "Workflow_Asset.parquet",
    rows: 26,
    tableName: "ds_70bf6e1c09eb42179ba6376650178f8e",
    active: true,
    lastUpdated: "8/11/2026",
  },
  {
    id: "workflow-asset-2",
    name: "Workflow Asset",
    fileName: "Hamdan_Bin_Mohammed_Street_Weekly_Trips_In.parquet",
    rows: 26,
    tableName: "ds_3633efaf71da4ec88df18de7454f3c22",
    active: true,
    lastUpdated: "8/11/2026",
  },
  {
    id: "wind-hour",
    name: "wind_hour_06",
    fileName: "wind_hour_06.geojson",
    rows: 1024,
    tableName: "ds_378739805bf04501932b2ff632cdd153",
    active: true,
    lastUpdated: "8/11/2026",
  },
  {
    id: "climatology",
    name: "CLIMATOLOGY_SERIES_EAD_WRF_20260406_20260408_d01",
    fileName: "CLIMATOLOGY_SERIES_EAD_WRF_20260406_20260408_d01.csv",
    rows: 4,
    tableName: "ds_900907603ae14ce09b4398d222c035e4",
    active: true,
    lastUpdated: "8/11/2026",
  },
];

export const DATA_FLOWS: DataFlow[] = [
  {
    id: "untitled-etl-flow",
    name: "Untitled ETL Flow",
    description: "No description",
    columns: ["id", "source", "transformed_value", "status", "updated_at"],
    lastUpdated: "8/17/2026",
  },
  {
    id: "incident",
    name: "incident",
    description: "No description",
    columns: [
      "coords",
      "description",
      "end_time",
      "id",
      "in_simulation",
      "incident_type",
      "name",
      "section_id",
      "start_time",
      "id_1",
      "name_1",
    ],
    lastUpdated: "8/16/2026",
  },
  {
    id: "untitled-data-flow-1",
    name: "Untitled DataFlow",
    description: "No description",
    columns: ["id", "name", "value", "category", "created_at", "updated_at"],
    lastUpdated: "8/12/2026",
  },
  {
    id: "untitled-data-flow-2",
    name: "Untitled DataFlow",
    description: "No description",
    columns: ["id", "source", "status", "result", "timestamp"],
    lastUpdated: "8/11/2026",
  },
];

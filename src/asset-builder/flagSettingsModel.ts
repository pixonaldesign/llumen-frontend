/** The conditions a map's flags are raised on, and how they read in a summary. */
type FlagPropertyMode = "select" | "expression";

export type FlagValueMode = "string" | "expression";

export type FlagCondition = {
  id: number;
  propertyMode: FlagPropertyMode;
  property: string;
  operatorType: FlagOperatorType;
  operator: string;
  valueMode: FlagValueMode;
  value: string;
};

export type FlagSettingsValue = {
  label: string;
  conditionJoin: string;
  conditions: Array<Omit<FlagCondition, "id">>;
  tooltipMode: FlagValueMode;
  tooltipInsight: string;
};

export type FlagPropertyType = "text" | "number" | "boolean" | "date";

export type FlagPropertyGroup = {
  id: "asset" | "series";
  label: string;
  fields: Array<{ name: string; type: FlagPropertyType }>;
};

export const FLAG_PROPERTY_GROUPS: FlagPropertyGroup[] = [
  {
    id: "asset",
    label: "Asset Data",
    fields: [
      { name: "region", type: "text" },
      { name: "category", type: "text" },
      { name: "status", type: "text" },
      { name: "score", type: "number" },
      { name: "density", type: "number" },
      { name: "alertLevel", type: "text" },
      { name: "isCritical", type: "boolean" },
      { name: "updatedAt", type: "date" },
    ],
  },
  {
    id: "series",
    label: "Series Metrics",
    fields: [
      { name: "populationCount", type: "number" },
      { name: "growthRate", type: "number" },
      { name: "anomalyScore", type: "number" },
      { name: "variance", type: "number" },
      { name: "hasDrift", type: "boolean" },
    ],
  },
];

export type FlagOperatorType = "string" | "number" | "datetime" | "boolean" | "array" | "object";

export const FLAG_OPERATOR_GROUPS: Array<{
  id: FlagOperatorType;
  label: string;
  operators: string[];
}> = [
  {
    id: "string",
    label: "String",
    operators: [
      "exists",
      "does not exist",
      "is empty",
      "is not empty",
      "is equal to",
      "is equal to (case insensitive)",
      "is not equal to",
      "is not equal to (case insensitive)",
      "contains",
      "contains (case insensitive)",
      "does not contain",
      "does not contain (case insensitive)",
      "starts with",
      "starts with (case insensitive)",
      "does not start with",
      "does not start with (case insensitive)",
      "ends with",
      "ends with (case insensitive)",
      "does not end with",
      "does not end with (case insensitive)",
      "matches regex",
      "matches regex (case insensitive)",
      "does not match regex",
      "does not match regex (case insensitive)",
    ],
  },
  {
    id: "number",
    label: "Number",
    operators: [
      "exists",
      "does not exist",
      "is empty",
      "is not empty",
      "is equal to",
      "is not equal to",
      "is greater than",
      "is less than",
      "is greater than or equal to",
      "is less than or equal to",
    ],
  },
  {
    id: "datetime",
    label: "Date & Time",
    operators: [
      "exists",
      "does not exist",
      "is empty",
      "is not empty",
      "is equal to",
      "is not equal to",
      "is after",
      "is before",
      "is after or equal to",
      "is before or equal to",
    ],
  },
  {
    id: "boolean",
    label: "Boolean",
    operators: ["exists", "does not exist", "is empty", "is not empty", "is true", "is false"],
  },
  {
    id: "array",
    label: "Array",
    operators: [
      "exists",
      "does not exist",
      "is empty",
      "is not empty",
      "contains",
      "does not contain",
      "length equal to",
      "length not equal to",
      "length greater than",
      "length less than",
      "length greater than or equal to",
      "length less than or equal to",
    ],
  },
  {
    id: "object",
    label: "Object",
    operators: ["exists", "does not exist", "is empty", "is not empty"],
  },
];

export function isFlagSettingsValue(value: unknown): value is FlagSettingsValue {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<FlagSettingsValue>;
  return typeof candidate.label === "string" && Array.isArray(candidate.conditions);
}

export function flagConditionSummary(condition: FlagSettingsValue["conditions"][number]): string {
  const source =
    condition.propertyMode === "select"
      ? `asset.${condition.property || "property"}`
      : condition.property || "Expression";
  const operatorNeedsValue = ![
    "exists",
    "does not exist",
    "is empty",
    "is not empty",
    "is true",
    "is false",
  ].includes(condition.operator);
  const formattedValue =
    condition.valueMode === "string" ? `"${condition.value}"` : condition.value;
  return [source, condition.operator, operatorNeedsValue ? formattedValue : ""]
    .filter(Boolean)
    .join(" ");
}

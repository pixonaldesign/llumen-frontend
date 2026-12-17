/** Points fields whose value depends on another one, or on the data. Null leaves a field to the catalog. */
import type { Opt } from "./chartModel";
import { OUTLINE_STROKE } from "../llumen-assistant/markers/markerDesign";
import type { IconName } from "../llumen-assistant/markers/markerIcons";
import { MOCK_DATASET, uniqueValues } from "./mockDataset";
import { asRecord } from "./previewTheme";

/** Far enough apart in hue to tell markers apart on the dark map. The last is for values outside the list. */
const CATEGORY_COLORS = ["#70aeff", "#f5c542", "#a67bff", "#2fe0c0", "#ff8a5c", "#f58fc4"];
const OTHER_COLOR = "#9aa7bd";
const ICON_OF: Record<string, IconName> = {
  Residential: "House",
  Commercial: "Storefront",
  Industrial: "Factory",
  "Mixed use": "Buildings",
  "On track": "CheckFat",
  Watch: "Eye",
  "At risk": "Warning",
  Other: "MapPin",
};
const SPARE_ICONS: IconName[] = ["MapPin", "Star", "Flag", "Heart", "Diamond", "Lightning"];

/** A category column's values. Anything else a live source brings falls under Other. */
export const categoriesOf = (column: string) => [...uniqueValues(column), "Other"];

function perCategory(column: unknown, saved: unknown, standard: (label: string, index: number) => string) {
  const known = MOCK_DATASET.columns.some(({ name }) => name === column) ? String(column) : "";
  const own = asRecord(saved);
  return Object.fromEntries(categoriesOf(known).map((label, i) => [label, own[label] ?? standard(label, i)]));
}

export function pointsValue(config: Record<string, unknown>, o: Opt): unknown {
  const saved = config[`${o.group}::${o.name}`];
  switch (`${o.group}::${o.name}`) {
    case "Color::Categorical color stops + Other":
      return perCategory(config["Color::Color by category field"] ?? "category", saved, (label, i) =>
        label === "Other" ? OTHER_COLOR : CATEGORY_COLORS[i % CATEGORY_COLORS.length],
      );
    case "Marker Shape::Icon by category":
      return perCategory(config["Marker Shape::Icon category field"] ?? "category", saved, (label, i) => ICON_OF[label] ?? SPARE_ICONS[i % SPARE_ICONS.length]);
    case "Marker appearance::Stroke width":
      /* All of an outlined marker's color is in its edge, so it starts wider. */
      return saved === undefined && config["Marker appearance::Style"] === "Outline" ? (OUTLINE_STROKE / 24) * 100 : null;
    case "Ground disc::Disc fill opacity":
      /* Dots cover less ground than a solid fill, so they start stronger. */
      return saved === undefined && config["Ground disc::Fill style"] === "Dotted" ? ((50 - 5) / 95) * 100 : null;
    default:
      return null;
  }
}

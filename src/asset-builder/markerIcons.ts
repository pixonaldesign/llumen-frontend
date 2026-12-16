/** Which icon each category of 2D points carries: the picked one, or a starting one that suits it. */

import { PHOSPHOR_ICON_OPTIONS } from "./phosphorIconCatalog";

/** Starting icons for the categories of the sample data. */
const ICON_BY_CATEGORY: Record<string, string> = {
  "hatchback-sports": "CarProfile",
  "suv-luxury": "Jeep",
  sedan: "Car",
  van: "Van",
  delivery: "Package",
  police: "PoliceCar",
  truck: "Truck",
  "garbage-truck": "Recycle",
  Other: "MapPin",
};

export function categoryIcons(labels: readonly string[], picked: Record<string, string> = {}): Record<string, string> {
  return Object.fromEntries(
    [...new Set([...labels, "Other"])].map((label, i) => [
      label,
      picked[label] ?? ICON_BY_CATEGORY[label] ?? PHOSPHOR_ICON_OPTIONS[i % PHOSPHOR_ICON_OPTIONS.length]!.name,
    ]),
  );
}

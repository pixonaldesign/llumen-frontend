/** Pure helpers that pair, order and cluster setting fields before they are rendered. */
import { visibleWhenConditions } from "./chartModel";
import type { Opt } from "./chartModel";

/* Pair adjacent X / Y mapping fields and min / max siblings so they render side-by-side. */
export const isXField = (o: Opt) => /^x[\s-]?(axis|value|category)\b/i.test(o.name);

export const isYField = (o: Opt) => /^y[\s-]?(axis|value|category)\b/i.test(o.name);

const minMaxPairKey = (name: string) =>
  name.replace(/\bmin(?:imum)?\b/gi, "§").replace(/\bmax(?:imum)?\b/gi, "§");

const isMinName = (name: string) => /\bmin(?:imum)?\b/i.test(name) && !/\bmax(?:imum)?\b/i.test(name);

const isMaxName = (name: string) => /\bmax(?:imum)?\b/i.test(name) && !/\bmin(?:imum)?\b/i.test(name);

export function pairAxes(items: Opt[]): (Opt | [Opt, Opt])[] {
  const rows: (Opt | [Opt, Opt])[] = [];
  for (let i = 0; i < items.length; i++) {
    const cur = items[i];
    const next = items[i + 1];
    if (next && isXField(cur) && isYField(next)) {
      rows.push([cur, next]);
      i++;
    } else if (next && isMinName(cur.name) && isMaxName(next.name) && minMaxPairKey(cur.name) === minMaxPairKey(next.name)) {
      rows.push([cur, next]);
      i++;
    } else if (next && cur.name === "Wind speed" && next.name === "Band") {
      rows.push([cur, next]);
      i++;
    } else {
      rows.push(cur);
    }
  }
  return rows;
}

function visibleWhenKey(o: Opt): string | null {
  const conditions = visibleWhenConditions(o.visibleWhen);
  if (!conditions.length) return null;
  return conditions
    .map((c) => {
      const [op, v] = "is" in c ? ["is", c.is] : ["not", c.isNot];
      return `${c.group}::${c.name}::${op}::${Array.isArray(v) ? v.join("|") : v}`;
    })
    .join("&&");
}

function revealsFrom(item: Opt, parent: Opt): boolean {
  const first = visibleWhenConditions(item.visibleWhen)[0];
  return first?.group === parent.group && first?.name === parent.name;
}

type RevealGroup = { key: string; fields: Opt[] };

type FieldCluster = { parent: Opt | null; reveals: RevealGroup[] };

export function clusterFields(items: Opt[]): FieldCluster[] {
  const clusters: FieldCluster[] = [];
  let i = 0;
  while (i < items.length) {
    const o = items[i];
    if (o.visibleWhen) {
      const key = visibleWhenKey(o)!;
      const fields: Opt[] = [];
      while (i < items.length && visibleWhenKey(items[i]) === key) fields.push(items[i++]);
      clusters.push({ parent: null, reveals: [{ key, fields }] });
      continue;
    }
    i += 1;
    const reveals: RevealGroup[] = [];
    while (i < items.length && revealsFrom(items[i], o)) {
      const key = visibleWhenKey(items[i])!;
      const fields: Opt[] = [];
      while (i < items.length && visibleWhenKey(items[i]) === key) fields.push(items[i++]);
      reveals.push({ key, fields });
    }
    clusters.push({ parent: o, reveals });
  }
  return clusters;
}

// The visible texts, from the same files as the app (src/core/i18n/locales/nl). The test finds a button
// by its text, so a text that changes in the TEKSTEN documents does not break the test.
import { readdirSync, readFileSync } from "node:fs";

const dir = new URL("../../src/core/i18n/locales/nl/", import.meta.url);
const all = new Map<string, string>();
for (const file of readdirSync(dir)) {
  if (!file.endsWith(".json")) continue;
  const area = file.replace(/\.json$/, "");
  const texts = JSON.parse(readFileSync(new URL(file, dir), "utf8")) as Record<string, string>;
  for (const [key, value] of Object.entries(texts)) all.set(`${area}:${key}`, value);
}

/** The text of `area:key`, with {name} filled in. Throws when the key does not exist. */
export function t(key: string, values: Record<string, string | number> = {}): string {
  const text = all.get(key);
  if (text === undefined) throw new Error(`No text ${key}`);
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in values ? String(values[name]) : whole));
}

/** The text as a pattern, for a text with a {value} the test does not know. */
export function tPattern(key: string): RegExp {
  const parts = t(key).split(/\{\w+\}/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(parts.join(".+"));
}

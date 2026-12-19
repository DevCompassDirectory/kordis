import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

// Proves the rule kordis/no-visible-text in eslint.config.js (CLAUDE.md: no visible text in a component).
const eslint = new ESLint();

async function visibleText(code: string): Promise<number> {
  const [result] = await eslint.lintText(code, { filePath: "src/core/ui/Example.tsx" });
  return (result?.messages ?? []).filter((m) => m.ruleId === "kordis/no-visible-text").length;
}

const refused: Array<[string, string]> = [
  ["text between tags", "export const A = () => <p>Opslaan</p>;"],
  ["a string in braces", 'export const A = () => <p>{"Opslaan"}</p>;'],
  ["a template string", "export const A = () => <p>{`Opslaan`}</p>;"],
  ["an aria-label", 'export const A = () => <button aria-label="Sluiten" />;'],
  ["a title in braces", 'export const A = () => <span title={"Uitleg"} />;'],
  ["an alt text", 'export const A = () => <img alt="Foto" />;'],
];

const allowed: Array<[string, string]> = [
  ["a text from a key", 'declare const t: (k: string) => string;\nexport const A = () => <p>{t("common.save")}</p>;'],
  ["punctuation and numbers", "export const A = () => <p>{1} / 2 · 3</p>;"],
  ["a class name", 'export const A = () => <p className="mt-2" />;'],
  ["an id and a type", 'export const A = () => <input id="email" type="email" />;'],
];

describe("no visible text in a component", () => {
  it.each(refused)("refuses %s", async (_, code) => {
    expect(await visibleText(code)).toBe(1);
  });

  it.each(allowed)("allows %s", async (_, code) => {
    expect(await visibleText(code)).toBe(0);
  });
});

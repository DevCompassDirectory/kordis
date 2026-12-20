import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { legalDocuments } from "~shared/legal.ts";
import {
  compileContent,
  fillDetails,
  legalText,
  parseDetails,
} from "./compile";

// The check on the legal versions (ARCHITECTUUR 3.6 and 3.30), part of npm run check. Each text in
// content/juridisch has its version and fingerprint in supabase/functions/_shared/legal.ts.
const folder = new URL("../../../content/juridisch/", import.meta.url);
const details = parseDetails(
  readFileSync(new URL("gegevens.yaml", folder), "utf8"),
);
const files = readdirSync(folder).filter((file) => file.endsWith(".md"));
const read = (file: string) => readFileSync(new URL(file, folder), "utf8");
const fingerprint = (source: string) =>
  createHash("sha256")
    .update(legalText(source, details))
    .digest("hex")
    .slice(0, 16);

describe("the legal versions", () => {
  it("has every file in legal.ts, and nothing in legal.ts without a file", () => {
    expect(files.map((file) => file.slice(0, -3)).sort()).toEqual(
      Object.values(legalDocuments)
        .map((entry) => entry.file)
        .sort(),
    );
  });

  it.each(Object.entries(legalDocuments))(
    "%s: the version in the file is the version in legal.ts",
    (_key, entry) => {
      const compiled = compileContent(
        read(`${entry.file}.md`),
        `content/juridisch/${entry.file}.md`,
        details,
      );
      expect(compiled.kind).toBe("legal");
      expect(
        compiled.meta,
        `zet in _shared/legal.ts de versie van ${entry.file} op "${(compiled.meta as { version: string }).version}"`,
      ).toMatchObject({
        version: entry.version,
      });
    },
  );

  it.each(Object.entries(legalDocuments))(
    "%s: the text has not changed without a new version",
    (_key, entry) => {
      const now = fingerprint(read(`${entry.file}.md`));
      expect(
        now,
        `de tekst van ${entry.file} is veranderd. Geef het bestand een nieuwe versie en zet in _shared/legal.ts version en fingerprint "${now}"`,
      ).toBe(entry.fingerprint);
    },
  );

  it("changes the fingerprint with a word of the text, or with a detail of the company, but not with the version", () => {
    const source = read("voorwaarden.md");
    expect(fingerprint(source.replace("Je account", "Jouw account"))).not.toBe(
      fingerprint(source),
    );
    expect(
      createHash("sha256")
        .update(legalText(source, { ...details, naam: "Andere naam" }))
        .digest("hex"),
    ).not.toBe(
      createHash("sha256").update(legalText(source, details)).digest("hex"),
    );
    expect(
      fingerprint(source.replace("version: pilot 0.1", "version: pilot 0.2")),
    ).toBe(fingerprint(source));
  });

  it("fills in every detail, and stops on a name that is not in gegevens.yaml", () => {
    for (const file of files)
      expect(fillDetails(read(file), details), file).not.toMatch(/\{\{/);
    expect(() => fillDetails("{{onbekend}}", details)).toThrow("{{onbekend}}");
    expect(details.adres).toBe(
      "Heinsberger Strasse 40, 52538 Saeffelen, Duitsland",
    );
  });

  it("has no spot left to fill in, between square brackets", () => {
    for (const file of files)
      expect(read(file), file).not.toMatch(/\[(?![^\]]*\]\()/);
  });
});

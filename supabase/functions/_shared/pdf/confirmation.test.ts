import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { confirmationFields, fileHash, fillTemplate, outcomeLine, renderPdf, termsLines } from "./confirmation.ts";
import texts from "./texts.json" with { type: "json" };

const root = process.cwd();
const body = readFileSync(join(root, "docs", "sjablonen", "opdrachtbevestiging.md"), "utf8").replace(/^<!--[\s\S]*?-->\n+/, "");

const snapshot = {
  content: {
    projectName: "Festival Noord",
    personName: "Sven de Vries",
    roles: ["Rigger", "Stagehand"],
    startsOn: "2099-06-11",
    endsOn: "2099-06-13",
    source: { version: "2027.1" },
    terms: { values: { rate_cents: 36000, rate_unit: "day", hours_per_day: 10, payment_term_days: 30, surcharge_night_pct: 125, cancellation: "" }, agreementName: null },
    viewpoints: [
      { name: "Aard en duur", direction: "independent", questions: [{ number: 1, answer: "Een afgebakend resultaat", note: "De opbouw van het podium" }] },
      { name: "Ondernemerschap", direction: "employment", includeClause: true, clause: "De opdrachtnemer werkt ook voor anderen.", questions: [] },
    ],
  },
  parties: [
    { side: "hiring_org", name: "Podium Noord", legalName: "Podium Noord BV", countryCode: "NL", registrationKind: "kvk", registrationNumber: "12345678", vatNumber: null },
    { side: "worker", name: "Sven de Vries", legalName: null, countryCode: "DE", registrationKind: "ust_id", registrationNumber: "DE123456789", vatNumber: null },
  ],
  place: "Stadspark, Groningen",
  foreign: true,
  inquiry: null,
};
const lock = { lockedBy: "Petra Jansen", lockedAt: "2099-06-02T10:00:00Z", snapshotHash: "a".repeat(64) };

describe("de opdrachtbevestiging", () => {
  it("de teksten zijn dezelfde als in de app", () => {
    for (const [key, value] of Object.entries(texts)) {
      const [ns, ...rest] = key.split(".");
      if (key.startsWith("dossier.document.")) continue;
      const file = JSON.parse(readFileSync(join(root, "src", "core", "i18n", "locales", "nl", `${ns}.json`), "utf8")) as Record<string, string>;
      expect(file[rest.join(".")], key).toBe(value);
    }
    const own = JSON.parse(readFileSync(join(root, "src", "core", "i18n", "locales", "nl", "dossier.json"), "utf8")) as Record<string, string>;
    for (const key of Object.keys(texts).filter((k) => k.startsWith("dossier.document."))) {
      expect(own[key.slice("dossier.".length)], key).toBe((texts as Record<string, string>)[key]);
    }
  });

  it("vult alles in uit de momentopname, zonder velden over te houden", () => {
    const { fields, conditions } = confirmationFields(snapshot, lock);
    const filled = fillTemplate(body, fields, conditions);
    expect(filled).not.toMatch(/\{\{|\}\}/);
    expect(filled).toContain("Podium Noord BV");
    expect(filled).toContain("Rigger, Stagehand");
    expect(filled).toContain("De opbouw van het podium");
    expect(filled).toContain("Van 11-06-2099 tot en met 13-06-2099, in Stadspark, Groningen.");
    expect(filled).toContain("€ 360 per dag van 10 uur, zonder btw");
    expect(filled).toContain("Uit een rechtstreekse uitnodiging");
    expect(filled).toContain("De opdrachtnemer werkt ook voor anderen.");
    expect(filled).toContain("Eén gezichtspunt wijst richting dienstbetrekking: Ondernemerschap.");
    expect(filled).toContain("Het kader van dit dossier is Nederlands.");
    expect(filled).not.toContain("Voor deze klus geldt de vaste afspraak");
    expect(filled).not.toContain("## 10. Bemiddeling");
  });

  it("een onbekend veld is een fout, geen lege plek", () => {
    expect(() => fillTemplate("{{bestaat.niet}}", {}, {})).toThrow();
  });

  it("de uitkomst staat er in de lange vorm", () => {
    expect(outcomeLine([{ name: "A", direction: "independent" }])).toBe("Alle negen gezichtspunten wijzen naar zelfstandigheid.");
    expect(outcomeLine([{ name: "A", direction: "employment" }, { name: "B", direction: "employment" }])).toMatch(/gezichtspunten wijzen richting dienstbetrekking: A, B\.$/);
    expect(termsLines(null)).toEqual([]);
  });

  it("wordt een pdf met een vaste hash voor dezelfde tekst", async () => {
    const { fields, conditions } = confirmationFields(snapshot, lock);
    const filled = fillTemplate(body, fields, conditions);
    const at = new Date("2099-06-02T10:00:00Z");
    const one = await renderPdf(filled, "Opdrachtbevestiging Festival Noord", at);
    const two = await renderPdf(filled, "Opdrachtbevestiging Festival Noord", at);
    expect(new TextDecoder().decode(one.slice(0, 5))).toBe("%PDF-");
    expect(await fileHash(one)).toBe(await fileHash(two));
    expect(await fileHash(one)).toMatch(/^[0-9a-f]{64}$/);
    expect((await PDFDocument.load(one)).getPageCount()).toBeGreaterThan(0);
  });
});

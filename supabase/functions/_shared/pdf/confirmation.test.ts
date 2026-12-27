import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { agreementFields, confirmationFields, evidenceMarkdown, fileHash, fillTemplate, outcomeLine, renderPdf, termsLines, withEvidence } from "./confirmation.ts";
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
      if (key.startsWith("dossier.document.") || key.startsWith("history.")) continue;
      const file = JSON.parse(readFileSync(join(root, "src", "core", "i18n", "locales", "nl", `${ns}.json`), "utf8")) as Record<string, string>;
      expect(file[rest.join(".")], key).toBe(value);
    }
    // The sentences of the timeline are not in a locale file yet (E4.4 comes later): they are as in TEKSTEN M2C.
    const m2c = readFileSync(join(root, "docs", "claude", "KORDIS-TEKSTEN-APP-M2C.md"), "utf8");
    for (const key of Object.keys(texts).filter((k) => k.startsWith("history."))) {
      expect(m2c, key).toContain(`| \`${key}\` | ${(texts as Record<string, string>)[key]} |`);
    }
    const own = JSON.parse(readFileSync(join(root, "src", "core", "i18n", "locales", "nl", "dossier.json"), "utf8")) as Record<string, string>;
    for (const key of Object.keys(texts).filter((k) => k.startsWith("dossier.document."))) {
      expect(own[key.slice("dossier.".length)], key).toBe((texts as Record<string, string>)[key]);
    }
  });

  it("een klus uit een uitvraag: de dag van de uitvraag staat erin, zonder velden over te houden", () => {
    const fromAsk = { ...snapshot, inquiry: { title: "Zomer", answer: "yes", sentAt: "2099-05-01T10:00:00+02:00", assignedAt: "2099-05-03T10:00:00Z" } };
    const { fields, conditions } = confirmationFields(fromAsk, lock);
    const filled = fillTemplate(body, fields, conditions);
    expect(filled).not.toMatch(/\{\{|\}\}/);
    expect(filled).toContain("Uit een uitvraag van 01-05-2099");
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

  it("bij een vaste afspraak staat ook wat er in die afspraak is afgesproken", () => {
    const standing = {
      ...snapshot,
      deviates: false,
      content: {
        ...snapshot.content,
        terms: {
          agreementName: "Podium Bouw",
          agreementFrom: "2099-01-01",
          agreementSignedAt: "2098-12-20T10:00:00Z",
          values: { rate_cents: 4500, rate_unit: "hour", payment_term_days: 14, surcharge_holiday_pct: 175, travel_cost_kind: "per_km", travel_cost_cents_per_km: 23, lodging: "hotel", meal_lunch: true },
        },
      },
    };
    const { fields, conditions } = confirmationFields(standing, lock);
    const filled = fillTemplate(body, fields, conditions);
    expect(filled).not.toMatch(/\{\{|\}\}/);
    expect(filled).toContain("Voor deze klus geldt de vaste afspraak Podium Bouw, met ingang van 01-01-2099");
    expect(filled).toContain("Daarin is afgesproken:");
    expect(filled).toContain("€ 45 per uur, zonder btw");
    for (const line of termsLines(standing.content.terms.values)) expect(filled).toContain(line);
    expect(filled).not.toContain("Voor deze klus is anders afgesproken");

    // Another agreement for this job: what holds is the job's own terms, once.
    const other = confirmationFields({ ...standing, deviates: true }, lock);
    const deviating = fillTemplate(body, other.fields, other.conditions);
    expect(deviating).not.toContain("Daarin is afgesproken:");
    expect(deviating).toContain("Voor deze klus is anders afgesproken:");
    expect(deviating.split("€ 45 per uur").length - 1).toBe(1);
  });

  it("versie 2027.1 van het sjabloon vult nog steeds, zonder de nieuwe regels", () => {
    const old = readFileSync(join(root, "docs", "sjablonen", "2027.1", "opdrachtbevestiging.md"), "utf8").replace(/^<!--[\s\S]*?-->\n+/, "");
    const { fields, conditions } = confirmationFields({ ...snapshot, content: { ...snapshot.content, terms: { ...snapshot.content.terms, agreementName: "Podium Bouw" } } }, lock);
    const filled = fillTemplate(old, fields, conditions);
    expect(filled).not.toMatch(/\{\{|\}\}/);
    expect(filled).not.toContain("Daarin is afgesproken:");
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

  it("de vaste afspraak vult alles in uit de afspraak, met de wettelijke betaaltermijn als er geen is", () => {
    const standing = readFileSync(join(root, "docs", "sjablonen", "vaste-afspraak.md"), "utf8").replace(/^<!--[\s\S]*?-->\n+/, "");
    const filled = fillTemplate(
      standing,
      agreementFields({
        name: "Geluid",
        effectiveFrom: "2099-07-01",
        terms: { rate_cents: 4500, rate_unit: "hour", payment_term_days: null, cancellation: "" },
        parties: snapshot.parties,
        insurance: { insurer: "Verzekeraar", policyNumber: "AB-1" },
        actorName: "Petra",
        workerName: "Sven",
      }),
      {},
    );
    expect(filled).not.toMatch(/\{\{|\}\}/);
    expect(filled).toContain("# Vaste afspraak Geluid");
    expect(filled).toContain("€ 45 per uur, zonder btw");
    expect(filled).toContain("binnen 30 dagen");
    expect(filled).toContain("Verzekeraar, polis AB-1");
    expect(filled).toContain("Deze afspraak geldt vanaf 01-07-2099.");
    expect(filled).toContain("Partijen hebben geen afspraak over annulering gemaakt.");
  });

  it("het bewijsblad komt achter het origineel, dat zelf niet verandert", async () => {
    const at = new Date("2099-06-02T10:00:00Z");
    const original = await renderPdf("# Document\n\nTekst", "Document", at);
    const evidence = [
      { method: "email_link", at: "2099-06-03T09:15:00Z", name: "Sven", email: "sven@example.nl", ip: "203.0.113.7", documentHash: "a".repeat(64) },
      { method: "session", at: "2099-06-03T10:00:00Z", name: "Petra", email: "petra@podium.nl", ip: "203.0.113.8", documentHash: "a".repeat(64) },
    ];
    expect(evidenceMarkdown(evidence)).toContain("Getekend op 03-06-2099 om 11:15");
    expect(evidenceMarkdown(evidence)).toContain("Via de link die naar dit e-mailadres is gestuurd");
    const signed = await withEvidence(original, evidence, at);
    expect((await PDFDocument.load(signed)).getPageCount()).toBe((await PDFDocument.load(original)).getPageCount() + 1);
  });
});


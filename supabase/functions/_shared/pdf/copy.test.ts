import { decodePDFRawStream, PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream, type PDFString, type PDFHexString } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { copyMarkdown, DATA_FILE, type MyData, renderCopy } from "./copy.ts";

const made = new Date("2099-06-20T09:30:00Z");

/** His own data, as my_data_as gives it, with in one row a field of someone else that the copy must not show. */
const data = (): MyData => ({
  profile: {
    firstName: "Sven",
    lastName: "de Vries",
    email: "sven@devries.nl",
    phone: "06 12345678",
    dateOfBirth: "1990-04-02",
    nationality: "DE",
    createdAt: "2099-01-05T10:00:00Z",
  },
  orgs: [
    {
      name: "De Vries Rigging",
      kind: "sole_trader",
      role: "owner",
      registrationKind: "kvk",
      registrationNumber: "12345678",
      vatNumber: "NL001234567B01",
      countryCode: "NL",
      businessEmail: "info@devries.nl",
    },
    { name: "Podium Noord", kind: "company", role: "planner" },
  ],
  certificates: [
    { type: "VCA Basis", typeKey: "vca", issuer: null, validUntil: "2100-03-01", number: "VCA-778", issuedOn: "2090-03-01", archived: false },
    { type: "Eigen cursus", typeKey: "other", issuer: "Stichting Podium", validUntil: null, archived: false },
  ],
  insurances: [{ kind: "Aansprakelijkheid", insurer: "Verzekeraar Noord", validUntil: "2100-01-01", policyNumber: "P-12" }],
  intake: {
    filledAt: "2099-02-01T08:00:00Z",
    validUntil: "2100-02-01",
    answers: [
      { question: "Voor hoeveel verschillende opdrachtgevers heb je de afgelopen twaalf maanden gewerkt?", answer: "4 tot 6" },
      { question: "Hoe kom je aan werk?", answer: ["Eigen netwerk", "Website"] },
    ],
  },
  terms: [{ name: "Mijn dagprijs", terms: { rate_cents: 36000, rate_unit: "day", hours_per_day: 10, payment_term_days: 30 } }],
  availability: {
    rules: [{ weekday: 1, isAvailable: true, startsAt: "08:00:00", endsAt: "17:00:00", validFrom: "2099-01-01", validUntil: null }],
    blocks: [{ startsOn: "2099-07-01", endsOn: "2099-07-14", hours: null, reason: "Vakantie" }],
  },
  connections: [
    { orgName: "Podium Noord", state: "active", sharesPassport: true, since: "2099-03-01T10:00:00Z" },
    { orgName: "Hal Zuid", state: "ended", sharesPassport: false, since: "2099-01-10T10:00:00Z" },
  ],
  jobs: [{ orgName: "Podium Noord", projectName: "Festival Noord", startsOn: "2099-06-11", endsOn: "2099-06-13", state: "accepted", plannerName: "Petra Jansen" }],
  legal: [{ document: "terms", version: "2099.1", acceptedAt: "2099-01-05T10:00:00Z" }],
  support: {
    grants: [
      { orgName: null, grantedAt: "2099-05-01T10:00:00Z", validUntil: "2099-05-03T10:00:00Z", revokedAt: "2099-05-02T10:00:00Z" },
      { orgName: "De Vries Rigging", grantedAt: "2099-04-01T10:00:00Z", validUntil: "2099-04-02T10:00:00Z", revokedAt: null },
    ],
    log: [{ occurredAt: "2099-05-01T12:00:00Z", subject: "dossiers" }, { occurredAt: "2099-05-01T13:00:00Z", subject: "certificates" }],
  },
});

const empty = (): MyData => ({
  profile: { firstName: "Sven", lastName: "de Vries", email: "sven@devries.nl" },
  orgs: [],
  certificates: [],
  insurances: [],
  intake: null,
  terms: [],
  availability: { rules: [], blocks: [] },
  connections: [],
  jobs: [],
  legal: [],
  support: { grants: [], log: [] },
});

/** The attachments of a pdf: name and bytes, read from the name tree of the catalog. */
async function attachments(bytes: Uint8Array): Promise<Record<string, Uint8Array>> {
  const pdf = await PDFDocument.load(bytes);
  const names = pdf.catalog.lookup(PDFName.of("Names"), PDFDict);
  const tree = names.lookup(PDFName.of("EmbeddedFiles"), PDFDict).lookup(PDFName.of("Names"), PDFArray);
  const out: Record<string, Uint8Array> = {};
  for (let i = 0; i < tree.size(); i += 2) {
    const name = (tree.lookup(i) as PDFString | PDFHexString).decodeText();
    const spec = tree.lookup(i + 1, PDFDict);
    const stream = spec.lookup(PDFName.of("EF"), PDFDict).lookup(PDFName.of("F")) as PDFRawStream;
    out[name] = decodePDFRawStream(stream).decode();
  }
  return out;
}

/** The text drawn on the pages, as the standard font writes it: hex strings in Windows-1252. */
async function drawn(bytes: Uint8Array): Promise<string> {
  const pdf = await PDFDocument.load(bytes);
  let out = "";
  for (const page of pdf.getPages()) {
    const contents = page.node.Contents();
    const streams = contents instanceof PDFArray ? contents.asArray().map((r) => pdf.context.lookup(r)) : [contents];
    for (const s of streams) {
      const raw = new TextDecoder("latin1").decode(decodePDFRawStream(s as PDFRawStream).decode());
      for (const m of raw.matchAll(/<([0-9A-Fa-f]+)> Tj/g)) out += `${Buffer.from(m[1]!, "hex").toString("latin1")}\n`;
    }
  }
  return out;
}

describe("de kopie van je gegevens", () => {
  it("de pdf is te lezen en heeft de titel, de regel van het maken en elk onderdeel", async () => {
    const bytes = await renderCopy(data(), made);
    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getTitle()).toBe("Een kopie van je gegevens");
    expect(pdf.getPageCount()).toBeGreaterThan(0);
    const text = await drawn(bytes);
    expect(text).toContain("Gemaakt op 20-06-2099 voor Sven de Vries");
    for (const heading of [
      "Je account",
      "Je ondernemingen",
      "Je certificaten",
      "Je verzekeringen",
      "Je intake",
      "Je voorwaarden",
      "Je beschikbaarheid",
      "Je opdrachtgevers",
      "Je klussen",
      "Waar je mee akkoord ging",
      "Meekijken door Kordis",
    ]) {
      expect(text, heading).toContain(heading);
    }
    expect(text).toContain("Pagina 1 van");
  });

  it("de rijen zijn leesbaar, met de labels uit de teksten en Nederlandse data", () => {
    const md = copyMarkdown(data(), made);
    expect(md).toContain("- Naam: Sven de Vries");
    expect(md).toContain("- E-mailadres: sven@devries.nl");
    expect(md).toContain("- Telefoonnummer: 06 12345678");
    expect(md).toContain("- 02-04-1990");
    expect(md).toContain("- Duitsland");
    expect(md).toContain("- De Vries Rigging, Eigenaar, KvK 12345678, Btw-nummer NL001234567B01, Nederland, E-mailadres voor zaken: info@devries.nl");
    expect(md).toContain("- Podium Noord, Planner\n");
    expect(md).toContain("- VCA Basis, geldig tot 01-03-2100, Nummer: VCA-778, Datum van afgifte: 01-03-2090");
    expect(md).toContain("- Eigen cursus, zonder einddatum, Uitgegeven door Stichting Podium");
    expect(md).toContain("- Aansprakelijkheid, Bij Verzekeraar Noord, Polisnummer: P-12, Vervaldatum: 01-01-2100");
    expect(md).toContain("- Intake geldig tot 01-02-2100");
    expect(md).toContain("- Hoe kom je aan werk?: Eigen netwerk, Website");
    expect(md).toContain("### Mijn dagprijs");
    expect(md).toContain("per dag van 10 uur, zonder btw");
    expect(md).toContain("- maandag: 08:00-17:00");
    expect(md).toContain("- Niet beschikbaar: Van 01-07-2099 tot en met 14-07-2099, Vakantie");
    expect(md).toContain("- Podium Noord: In je netwerk, Sinds 01-03-2099, Je deelt je paspoort met Podium Noord.");
    expect(md).toContain("- Hal Zuid: Beeindigd, Sinds 10-01-2099");
    expect(md).toContain("- Festival Noord, Podium Noord: Van 11-06-2099 tot en met 13-06-2099, Geaccepteerd");
    expect(md).toContain("- Voorwaarden, versie 2099.1, op 05-01-2099");
    expect(md).toContain("- 01-05-2099: Kordis mag meekijken tot 03-05-2099. De toestemming is ingetrokken.");
    expect(md).toContain("- 01-04-2099: Kordis mag meekijken tot 02-04-2099, De Vries Rigging.");
    expect(md).toContain("- 01-05-2099: een dossier");
    // A subject without a text of its own is your data.
    expect(md).toContain("- 01-05-2099: je gegevens");
    expect(md).toContain("Bestanden van certificaten en verzekeringen staan niet in de kopie.");
    expect(md).toContain("gegevens.json");
    expect(md).toContain("privacyverklaring van Kordis");
  });

  it("ruwe antwoorden van de intake staan er met hun waarde", () => {
    const input = data();
    input.intake = { version: "1.0", filledAt: "2099-02-01T08:00:00Z", validUntil: "2100-02-01", answers: { kvk_since: 2015, acquisition: ["own_network", "website"] } };
    const md = copyMarkdown(input, made);
    expect(md).toContain("- 2015\n- own_network, website");
  });

  it("een leeg onderdeel zegt Niets", () => {
    const md = copyMarkdown(empty(), made);
    const sections = md.split("\n\n## ").slice(1);
    expect(sections).toHaveLength(11);
    for (const s of sections.slice(1)) expect(s.split("\n\n")[1], s).toBe("Niets");
  });

  it("de gegevens zitten erin als gegevens.json, gelijk aan wat my_data_as gaf", async () => {
    const input = data();
    const files = await attachments(await renderCopy(input, made));
    expect(Object.keys(files)).toEqual([DATA_FILE]);
    expect(JSON.parse(new TextDecoder().decode(files[DATA_FILE]))).toEqual(input);
  });

  it("niets van een ander op de pagina's: alleen de velden die de kopie kent", async () => {
    const text = await drawn(await renderCopy(data(), made));
    expect(text).not.toContain("Petra");
    expect(copyMarkdown(data(), made)).not.toContain("Petra");
  });

  it("wat iemand typte, wordt nooit opmaak", () => {
    const input = data();
    input.insurances = [{ kind: "# Kop\n\n- lijst", insurer: null, validUntil: null }];
    const md = copyMarkdown(input, made);
    expect(md).not.toMatch(/^# Kop/m);
    expect(md).toContain("-  # Kop  - lijst");
  });

  it("dezelfde gegevens en hetzelfde moment geven hetzelfde bestand", async () => {
    expect(await renderCopy(data(), made)).toEqual(await renderCopy(data(), made));
  });
});

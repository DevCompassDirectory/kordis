import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { attachmentsOf, type Bundle, bundleMarkdown, free, renderBundle } from "./bundle.ts";
import { winAnsi } from "./layout.ts";
import { renderPdf } from "./confirmation.ts";

const made = { at: new Date("2099-06-20T09:30:00Z"), by: "Petra Jansen" };

function bundle(overrides: Partial<Bundle> = {}): Bundle {
  return {
    code: "ok",
    dossierId: "d1",
    bookingId: "b1",
    projectId: "p1",
    orgId: "o1",
    projectOrgName: "Podium Noord",
    state: "locked",
    snapshotHash: "a".repeat(64),
    lockedBy: "Petra Jansen",
    lockedAt: "2099-06-02T10:00:00Z",
    withdrawnBy: null,
    withdrawnAt: null,
    withdrawnReason: null,
    actorName: "Petra Jansen",
    snapshot: {
      version: 1,
      content: {
        projectName: "Festival Noord",
        personName: "Sven de Vries",
        orgName: "Podium Noord",
        roles: ["Rigger"],
        startsOn: "2099-06-11",
        endsOn: "2099-06-13",
        outcome: "attention",
        confirmedBy: "Petra Jansen",
        confirmedAt: "2099-06-01T15:00:00Z",
        source: { version: "2027.1", note: "Handleiding bedrijfsbezoeken", lastCheckedAt: "2099-01-01" },
        terms: { values: { rate_cents: 36000, rate_unit: "day", hours_per_day: 10, payment_term_days: 30 }, agreementName: null },
        decisions: [{ decision: "proceed", rationale: "Hij werkt voor drie opdrachtgevers", by: "Petra Jansen", at: "2099-06-01T16:00:00Z" }],
        viewpoints: [
          {
            name: "Aard en duur",
            direction: "independent",
            questions: [{ number: 1, question: "Wat is de opdracht?", answer: "Een afgebakend resultaat", note: "De opbouw van het podium", source: "role", roleName: "Rigger", roleValues: [] }],
          },
          {
            name: "Ondernemerschap",
            direction: "employment",
            note: "Hij werkt hier vooral voor ons",
            includeClause: true,
            clause: "De opdrachtnemer werkt ook voor anderen.",
            questions: [{ number: 13, question: "Heeft hij meer opdrachtgevers?", answer: "Nee", note: null, source: "person", roleValues: [] }],
          },
        ],
      },
      requirements: [{ roleName: "Rigger", certificates: ["VCA"] }],
      certificates: [{ name: "VCA", validUntil: "2099-06-12", validThroughJob: false }],
      intake: { filledAt: "2099-05-01T10:00:00Z", clients: ["Drie of meer"], share: ["Minder dan de helft"], acquisition: ["Eigen netwerk"], declines: ["Ja"] },
      terms: { proposals: [{ side: "worker", by: "Sven de Vries", state: "accepted", at: "2099-05-20T10:00:00Z", values: { rate_cents: 36000, rate_unit: "day", hours_per_day: 10 } }] },
      inquiry: null,
      chain: { supervision: "end_client", checks: null, pointsAtClient: true },
      parties: [
        { side: "hiring_org", name: "Podium Noord", legalName: "Podium Noord BV", countryCode: "NL", registrationKind: "kvk", registrationNumber: "12345678", vatNumber: null },
        { side: "worker", name: "Sven de Vries", legalName: null, countryCode: "DE", registrationKind: "ust_id", registrationNumber: "DE123456789", vatNumber: null },
      ],
      place: "Stadspark, Groningen",
      foreign: true,
    },
    documents: [
      {
        id: "x1",
        title: "Opdrachtbevestiging",
        kind: "agreement",
        state: "signed",
        withdrawnAt: null,
        filePath: "o1/b1/opdrachtbevestiging-d1.pdf",
        signedFilePath: "o1/b1/opdrachtbevestiging-d1-getekend.pdf",
        signers: [
          { name: "Petra Jansen", signedAt: "2099-06-02T10:00:00Z", method: "click" },
          { name: "Sven de Vries", signedAt: "2099-06-03T08:00:00Z", method: "email_link" },
        ],
      },
      { id: "x2", title: "Huisregels", kind: "other", state: "added", withdrawnAt: null, filePath: "o1/p1/huisregels.pdf", signedFilePath: null, signers: [] },
    ],
    abroad: { items: [{ name: "Melding bij de Zoll", state: "submitted", dueOn: "2099-06-08" }] },
    timeline: [
      { at: "2099-05-19T09:00:00Z", kind: "booking.sent", actor: "Petra Jansen", name: "Sven de Vries", document: null, reason: null },
      { at: "2099-06-02T10:00:00Z", kind: "dossier.locked", actor: "Petra Jansen", name: "Sven de Vries", document: null, reason: null },
      { at: "2099-06-03T08:00:00Z", kind: "document.signed", actor: "", name: "Sven de Vries", document: "Opdrachtbevestiging", reason: null },
    ],
    ...overrides,
  };
}

describe("de bundel", () => {
  it("staat in de volgorde van een controle, met wat vastgelegd is en wat er nu omheen staat", () => {
    const md = bundleMarkdown(bundle(), [{ title: "Opdrachtbevestiging", bytes: new Uint8Array() }], made);
    const order = ["# Dossier van Sven de Vries", "## Inhoud", "# De afspraken", "# De beoordeling", "# De ondernemer", "# Het werk", "# Handtekeningen en documenten", "# Wie wat deed en wanneer", "# Bijlagen"];
    const at = order.map((h) => md.indexOf(`${h}\n`));
    expect(at.every((n) => n >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(md).toContain("Podium Noord BV");
    expect(md).toContain("Vastgelegd door Petra Jansen op 02-06-2099.");
    expect(md).toContain(`Kenmerk van het vastgelegde dossier: ${"a".repeat(64)}`);
    expect(md).toContain("Gemaakt op 20-06-2099 om 11:30 door Petra Jansen.");
    expect(md).toContain("Kordis oordeelt niet. De beoordeling in dit dossier is die van Podium Noord.");
    expect(md).toContain("- € 360 per dag van 10 uur, zonder btw");
    expect(md).toContain("Sven de Vries stelde op 20-05-2099 voor: aangenomen");
    expect(md).toContain("Eén gezichtspunt wijst richting dienstbetrekking: Ondernemerschap.");
    expect(md).toContain("Vraag 1: Wat is de opdracht?");
    expect(md).toContain("Een afgebakend resultaat\nOvergenomen van de rol Rigger\nDe opbouw van het podium");
    expect(md).toContain("In de opdrachtbevestiging: De opdrachtnemer werkt ook voor anderen.");
    expect(md).toContain("### Toch doorgaan");
    expect(md).toContain("VCA, geldig tot 12-06-2099: dat is voor het einde van de klus");
    expect(md).toContain("Opdrachtgevers in twaalf maanden: Drie of meer");
    expect(md).toContain("Sven de Vries is meegenomen door Podium Noord, opdrachtnemer van Podium Noord.");
    expect(md).toContain("Leiding en toezicht: onder die van Podium Noord");
    expect(md).toContain("- Melding bij de Zoll: Ingediend");
    expect(md).toContain("Sven de Vries tekende op 03-06-2099");
    expect(md).toContain("- 02-06-2099 om 12:00: Petra Jansen legde het dossier van Sven de Vries vast");
    expect(md).toContain("Bijlage 1: Opdrachtbevestiging");
    expect(md).not.toMatch(/\{\w+\}/);
  });

  it("een ingetrokken dossier draagt de intrekking op de omslag", () => {
    const md = bundleMarkdown(bundle({ state: "withdrawn", withdrawnBy: "Omar Bakker", withdrawnAt: "2099-06-05T10:00:00Z", withdrawnReason: "Andere afspraken" }), [], made);
    expect(md).toContain("## Ingetrokken");
    expect(md).toContain("Ingetrokken door Omar Bakker op 05-06-2099. Reden: Andere afspraken");
    expect(md).toContain("Er zijn geen getekende documenten om bij te voegen.");
  });

  it("een momentopname met weinig erin geeft geen fout en geen lege velden", () => {
    const md = bundleMarkdown(bundle({ snapshot: { content: { projectName: "Afronden" } }, documents: [], timeline: [], abroad: null }), [], made);
    expect(md).toContain("Er zijn nog geen documenten.");
    expect(md).toContain("Er staat niets in de tijdlijn.");
    expect(md).not.toMatch(/\{\w+\}/);
  });

  it("alleen de getekende opdrachtbevestiging en vaste afspraak gaan erachter", () => {
    expect(attachmentsOf(bundle()).map((d) => d.id)).toEqual(["x1"]);
  });

  it("een pdf met de getekende documenten erachter; dezelfde gegevens geven hetzelfde bestand", async () => {
    const signed = await renderPdf("# Opdrachtbevestiging\n\nDe tekst.", "Opdrachtbevestiging", made.at);
    const parts = [{ bundle: bundle(), attachments: [{ title: "Opdrachtbevestiging", bytes: signed }] }];
    const one = await renderBundle(parts, made, "Dossier van Sven de Vries");
    const two = await renderBundle(parts, made, "Dossier van Sven de Vries");
    expect(Buffer.from(one).equals(Buffer.from(two))).toBe(true);
    const pdf = await PDFDocument.load(one);
    const own = await PDFDocument.load(await renderBundle([{ bundle: bundle(), attachments: [] }], made, "x"));
    expect(pdf.getPageCount()).toBe(own.getPageCount() + 1);
    expect(pdf.getTitle()).toBe("Dossier van Sven de Vries");
  });

  it("alle dossiers van een project in een bestand, met een omslag", async () => {
    const parts = [{ bundle: bundle(), attachments: [] }, { bundle: bundle({ dossierId: "d2" }), attachments: [] }];
    const single = await PDFDocument.load(await renderBundle([parts[0]!], made, "x"));
    const all = await PDFDocument.load(await renderBundle(parts, made, "Alle dossiers van Festival Noord", { name: "Festival Noord" }));
    expect(all.getPageCount()).toBe(2 * single.getPageCount() + 1);
  });

  it("in een keten: de opdrachtnemer die inhuurt en het bedrijf van het project, met de antwoorden als het verschilt", () => {
    const base = bundle();
    const snapshot = {
      ...base.snapshot,
      content: { ...(base.snapshot.content as object), orgName: "Licht en Geluid Bakker" },
      chain: { supervision: "varies", checks: { morning: "end_client", report: "own" }, pointsAtClient: true },
    };
    const md = bundleMarkdown(bundle({ snapshot, projectOrgName: "Festival Groep" }), [], made);
    expect(md).toContain("Sven de Vries is meegenomen door Licht en Geluid Bakker, opdrachtnemer van Festival Groep.");
    expect(md).toContain("Leiding en toezicht: dat verschilt per dag of per onderdeel");
    expect(md).toContain("Wie Sven de Vries 's ochtends zegt wat er gebeurt: Festival Groep");
    expect(md).toContain("Bij wie Sven de Vries zich meldt als iets niet lukt: de opdrachtnemer die Sven de Vries meenam");
    const endClient = bundleMarkdown(bundle({ snapshot: { ...snapshot, chain: { supervision: "end_client" } }, projectOrgName: "Festival Groep" }), [], made);
    expect(endClient).toContain("Leiding en toezicht: onder die van Festival Groep");
  });

  it("bij elk antwoord hoe het bevestigd is, en bij 7, 8 en 9 welke afspraak op het scherm stond (P.11a)", () => {
    const base = bundle();
    const content = base.snapshot.content as { viewpoints: Array<Record<string, unknown>> };
    const confirmed = { confirmedBy: "Petra Jansen", confirmedAt: "2099-06-01T14:00:00Z" };
    const viewpoints = [
      {
        name: "Aard en duur",
        direction: "independent",
        questions: [
          { number: 1, question: "Wat is de opdracht?", answer: "Een afgebakend resultaat", note: null, source: "role", roleName: "Rigger", roleValues: [], confirmedHow: "all_role", ...confirmed },
          {
            number: 7, question: "Hoe kwamen de voorwaarden tot stand?", answer: "Hij bracht ze in", note: null, source: "role", roleName: "Rigger", roleValues: [],
            confirmedHow: "all_person", fact: "terms_origin", factsSeen: { termsBy: "Sven de Vries", adjustedBy: null, deviates: false, rateUnit: "day", rateCents: 36000, fingerprint: "x" }, ...confirmed,
          },
          {
            number: 9, question: "Wie bepaalt de prijs?", answer: "Hij", note: null, source: "role", roleName: "Rigger", roleValues: [],
            confirmedHow: "single", fact: "rate", factsSeen: { termsBy: "Sven de Vries", adjustedBy: null, deviates: false, rateUnit: "day", rateCents: 36000, fingerprint: "x" }, ...confirmed,
          },
        ],
      },
      content.viewpoints[1]!,
    ];
    const md = bundleMarkdown(bundle({ snapshot: { ...base.snapshot, content: { ...content, viewpoints } } }), [], made);
    expect(md).toContain("Bevestigd voor meer mensen van de rol Rigger tegelijk, door Petra Jansen op 01-06-2099");
    expect(md).toContain("Bevestigd met Ik heb alles gelezen, door Petra Jansen op 01-06-2099");
    expect(md).toContain("Op het scherm stond de afspraak: De voorwaarden zijn ingebracht door Sven de Vries. De ander heeft ze niet aangepast.");
    expect(md).toContain("Per vraag bevestigd door Petra Jansen op 01-06-2099");
    expect(md).toContain("Op het scherm stond de afspraak: De prijs is € 360.");
    // A snapshot from before 0081 has no confirmedHow: then no line.
    const before = bundleMarkdown(base, [], made);
    expect(before).not.toContain("Per vraag bevestigd");
    expect(before).not.toContain("Op het scherm stond");
  });

  it("een ingetrokken document staat als ingetrokken, ook als het geen afspraak is", () => {
    const b = bundle();
    const md = bundleMarkdown(bundle({ documents: [{ ...b.documents[1]!, kind: "safety", state: "awaiting_signature", withdrawnAt: "2099-06-04T10:00:00Z" }] }), [], made);
    expect(md).toContain("### Huisregels (Veiligheidsinstructie): Ingetrokken");
  });

  it("wat iemand typte wordt nooit opmaak: geen eigen hoofdstuk, lijst of inhoud", async () => {
    expect(free("A\n\n# Conclusie\n\n- punt\ntoc: x|9")).toBe("A\n\u00a0# Conclusie\n\u00a0- punt\n\u00a0toc: x|9");
    const b = bundle();
    const content = b.snapshot.content as Record<string, unknown>;
    const decisions = [{ decision: "proceed", rationale: "Eerst\n\n# Nep\n\nDaarna", by: "Petra Jansen", at: "2099-06-01T16:00:00Z" }];
    const tricky = bundle({ snapshot: { ...b.snapshot, content: { ...content, decisions } }, withdrawnReason: "# Ook nep" });
    const md = bundleMarkdown(tricky, [], made);
    expect(md.split("\n\n").filter((block) => /^# /.test(block))).toHaveLength(8);
    // A note in the terms, a mark that vanishes before a "# ", and a reason over two lines.
    const values = { rate_cents: 36000, rate_unit: "day", hours_per_day: 10, note: "Zie hieronder\n\n# Parkeren" };
    const terms = { ...(content.terms as object), values };
    const timeline = [{ at: "2099-05-19T09:00:00Z", kind: "booking.cancelled", actor: "Petra Jansen", name: "Sven", document: null, reason: "Ziek.\nSorry" }, ...b.timeline];
    const more = bundleMarkdown(bundle({ snapshot: { ...b.snapshot, content: { ...content, projectName: "\u200e# Festival", terms } }, timeline }), [], made);
    expect(more.split("\n\n").filter((block) => /^# /.test(block))).toHaveLength(8);
    // A name or a title over two lines stays a heading.
    const named = bundle({ snapshot: { ...b.snapshot, content: { ...content, personName: "Jan\nJansen" } }, documents: [{ ...b.documents[1]!, title: "Draaiboek\nversie 2" }] });
    const headings = bundleMarkdown(named, [], made).split("\n\n");
    expect(headings).toContain("# Dossier van Jan Jansen");
    expect(headings).toContain("### Draaiboek versie 2 (Document): Toegevoegd");
    const block = more.split("\n\n").find((x) => x.includes("Ziek."))!;
    expect(block.split("\n").every((line) => line.startsWith("- "))).toBe(true);
    const one = await PDFDocument.load(await renderBundle([{ bundle: tricky, attachments: [] }], made, "x"));
    const plain = await PDFDocument.load(await renderBundle([{ bundle: b, attachments: [] }], made, "x"));
    expect(one.getPageCount()).toBe(plain.getPageCount());
  });

  it("een partij in een ander land en namen met letters buiten het lettertype", () => {
    const b = bundle();
    const parties = [{ side: "worker", name: "Łukasz Wiśniewski", legalName: null, countryCode: "ZZ", registrationKind: "other", registrationNumber: "PL123", vatNumber: null }];
    const md = bundleMarkdown(bundle({ snapshot: { ...b.snapshot, parties } }), [], made);
    expect(md).toContain("Nummer PL123");
    expect(winAnsi("Łukasz Wiśniewski, Škoda „Events” … ™")).toBe("Lukasz Wisniewski, Škoda „Events” … ™");
  });

  it("een getekend stuk dat niet te lezen is, staat als niet bijgevoegd en de bundel gaat door", async () => {
    const attachments = [{ title: "Opdrachtbevestiging", bytes: new Uint8Array([1, 2, 3]) }];
    const pdf = await PDFDocument.load(await renderBundle([{ bundle: bundle(), attachments }], made, "x"));
    expect(attachments[0]!.bytes).toBeNull();
    const own = await PDFDocument.load(await renderBundle([{ bundle: bundle(), attachments: [] }], made, "x"));
    expect(pdf.getPageCount()).toBe(own.getPageCount());
    expect(bundleMarkdown(bundle(), attachments, made)).toContain("Opdrachtbevestiging kon niet worden bijgevoegd.");
  });
});

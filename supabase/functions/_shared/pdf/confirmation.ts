// The assignment confirmation as a pdf (DOSSIER 10.4, ARCHITECTUUR 3.72). Filled from the snapshot of the
// locked dossier, so the document says exactly what was frozen. Nobody types a price or a date over. The
// texts come from texts.json, a copy of keys from the TEKSTEN documents that a test keeps equal.
import { PDFDocument, type PDFFont, StandardFonts, rgb } from "pdf-lib";
import texts from "./texts.json" with { type: "json" };

type Values = Record<string, string | number>;
type Json = Record<string, unknown>;

export function text(key: string, values: Values = {}): string {
  const template = (texts as Record<string, string>)[key];
  if (template === undefined) throw new Error(`pdf text ${key} is missing`);
  return template.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ""));
}

const money = (cents: number) =>
  `€ ${(cents / 100).toLocaleString("nl-NL", { minimumFractionDigits: cents % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
export const day = (value: string | null | undefined) => (value ? value.slice(0, 10).split("-").reverse().join("-") : "");

/** The terms of the job as lines, the same as TermsSummary shows them. */
export function termsLines(row: Json | null): string[] {
  if (!row) return [];
  const lines: string[] = [];
  const rate = row.rate_cents as number | null;
  if (rate !== null && rate !== undefined) {
    const unit = String(row.rate_unit);
    lines.push(
      unit === "day" && row.hours_per_day !== null
        ? text("terms.summary.rate.day", { amount: money(rate), hours: String(row.hours_per_day).replace(".", ",") })
        : text(`terms.summary.rate.${unit}`, { amount: money(rate) }),
    );
  }
  for (const kind of ["night", "weekend", "holiday"]) {
    const name = text(`terms.surcharge.${kind}`);
    const pct = row[`surcharge_${kind}_pct`] as number | null;
    const cents = row[`surcharge_${kind}_cents`] as number | null;
    if (pct !== null && pct !== undefined) lines.push(text("terms.summary.surcharge.percent", { kind: name, pct }));
    else if (cents !== null && cents !== undefined) {
      lines.push(text(`terms.summary.surcharge.amount.${row[`surcharge_${kind}_unit`] ?? "hour"}`, { kind: name, amount: money(cents) }));
    }
  }
  if (row.travel_time_own_minutes !== null && row.travel_time_paid_pct !== null && row.travel_time_own_minutes !== undefined) {
    lines.push(`${text("terms.travelTime.title")}: ${text("terms.summary.travelTime", { minutes: row.travel_time_own_minutes as number, pct: row.travel_time_paid_pct as number })}`);
  }
  if (row.travel_cost_kind === "per_km" && row.travel_cost_cents_per_km !== null) {
    lines.push(`${text("terms.travelCost.title")}: ${text("terms.summary.travelCost.perKm", { amount: money(row.travel_cost_cents_per_km as number) })}`);
  }
  if (row.travel_cost_kind === "actual") lines.push(`${text("terms.travelCost.title")}: ${text("terms.travelCost.actual")}`);
  if (row.lodging && row.lodging !== "none") lines.push(`${text("terms.summary.lodging")}: ${text(`terms.lodging.${row.lodging}`)}`);
  const meals = ["breakfast", "lunch", "dinner"].filter((meal) => row[`meal_${meal}`]).map((meal) => text(`terms.meals.${meal}`));
  if (meals.length) lines.push(`${text("terms.meals.title")}: ${meals.join(", ")}`);
  if (row.payment_term_days !== null && row.payment_term_days !== undefined) {
    lines.push(`${text("terms.payment.title")}: ${text("terms.summary.payment", { days: row.payment_term_days as number })}`);
  }
  for (const [title, key] of [["terms.cancellation.title", "cancellation"], ["terms.note.title", "note"]] as const) {
    const value = String(row[key] ?? "").trim();
    if (value) lines.push(`${text(title)}: ${value}`);
  }
  return lines;
}

/** The outcome in its long form (DOSSIER 10.4, 12): never only the label. */
export function outcomeLine(viewpoints: Array<{ name: string; direction: string }>): string {
  const employment = viewpoints.filter((v) => v.direction === "employment");
  if (employment.length === 0) {
    const all = viewpoints.length > 0 && viewpoints.every((v) => v.direction === "independent");
    return text(all ? "dossier.outcome.sentence.all" : "dossier.outcome.sentence.none");
  }
  const names = employment.map((v) => v.name).join(", ");
  if (employment.length === 1) return `${text("dossier.outcome.sentence.one")} ${names}.`;
  return `${text("dossier.outcome.sentence.many", { count: text(`common.count.${Math.min(employment.length, 9)}`) })} ${names}.`;
}

function partyCard(party: Json | undefined): string {
  if (!party) return "";
  const lines = [String(party.legalName ?? party.name ?? "")];
  if (party.legalName && party.name && party.legalName !== party.name) lines.push(String(party.name));
  const country = String(party.countryCode ?? "").toLowerCase();
  if (country) lines.push(text(`common.country.${country}`));
  if (party.registrationNumber) {
    lines.push(text("passport.business.registration", { kind: text(`passport.business.kind.${party.registrationKind}`), number: String(party.registrationNumber) }));
  }
  if (party.vatNumber) lines.push(`${text("settings.org.vat")} ${party.vatNumber}`);
  return lines.join("\n");
}

function answerOf(content: Json, number: number): { answer: string; note: string | null } {
  for (const viewpoint of (content.viewpoints as Json[]) ?? []) {
    for (const q of (viewpoint.questions as Json[]) ?? []) {
      if (q.number === number) return { answer: String(q.answer ?? ""), note: (q.note as string | null) ?? null };
    }
  }
  return { answer: "", note: null };
}

/** Everything the template fills in, from the snapshot alone. */
export function confirmationFields(snapshot: Json, lock: { lockedBy: string; lockedAt: string; snapshotHash: string }) {
  const content = (snapshot.content ?? {}) as Json;
  const terms = (content.terms ?? {}) as Json;
  const parties = (snapshot.parties as Json[]) ?? [];
  const viewpoints = ((content.viewpoints as Json[]) ?? []).map((v) => ({ name: String(v.name), direction: String(v.direction) }));
  const first = answerOf(content, 1);
  const clauses = ((content.viewpoints as Json[]) ?? [])
    .filter((v) => v.includeClause && typeof v.clause === "string")
    .map((v) => String(v.clause));
  const signers = [
    text("dossier.document.signer.hiring_org", { name: lock.lockedBy }),
    text("dossier.document.signer.worker", { name: String(content.personName ?? "") }),
  ];
  const fields: Record<string, string> = {
    "opdrachtgever.kaart": partyCard(parties.find((p) => p.side === "hiring_org")),
    "opdrachtnemer.kaart": partyCard(parties.find((p) => p.side === "worker")),
    "project.naam": String(content.projectName ?? ""),
    "klus.rollen": ((content.roles as string[]) ?? []).join(", "),
    "klus.resultaat": first.note ?? first.answer,
    "klus.van": day(content.startsOn as string),
    "klus.tot": day(content.endsOn as string),
    "klus.plaats": String(snapshot.place ?? ""),
    "klus.voorwaarden": termsLines((terms.values as Json) ?? null).join("\n"),
    "klus.afwijkingen": termsLines((terms.values as Json) ?? null).join("\n"),
    "afspraak.naam": String(terms.agreementName ?? ""),
    "afspraak.ingangsdatum": day(terms.agreementFrom as string),
    "afspraak.getekend": day(terms.agreementSignedAt as string),
    "dossier.vervanging": answerOf(content, 6).answer,
    "dossier.materiaal": answerOf(content, 11).answer,
    "dossier.checklistversie": String(((content.source as Json) ?? {}).version ?? ""),
    "dossier.uitkomst": outcomeLine(viewpoints),
    "dossier.vastgelegd_door": lock.lockedBy,
    "dossier.vastgelegd_op": day(lock.lockedAt),
    clausules: clauses.join("\n\n"),
    bewijsblad: [...signers, "", text("dossier.document.signatures"), text("dossier.document.snapshot", { hash: lock.snapshotHash })].join("\n"),
  };
  const conditions: Record<string, boolean> = {
    vaste_afspraak: Boolean(terms.agreementName),
    geen_vaste_afspraak: !terms.agreementName,
    afwijkingen: Boolean(terms.agreementName) && snapshot.deviates === true,
    uitvraag: Boolean(snapshot.inquiry),
    uitnodiging: !snapshot.inquiry,
    buitenland: false,
    bemiddeling: false,
    keten: false,
    ander_land_van_vestiging: snapshot.foreign === true,
  };
  return { fields, conditions };
}

/** The template with its blocks kept or dropped and its fields filled. An unknown field is an error. */
export function fillTemplate(body: string, fields: Record<string, string>, conditions: Record<string, boolean>): string {
  const kept = body.replace(/\{\{#als (\w+)\}\}\n?([\s\S]*?)\{\{\/als\}\}\n?/g, (_, name: string, inner: string) => {
    if (!(name in conditions)) throw new Error(`unknown block ${name}`);
    return conditions[name] ? inner : "";
  });
  return kept
    .replace(/\{\{([\w.]+)\}\}/g, (_, name: string) => {
      if (!(name in fields)) throw new Error(`unknown field ${name}`);
      return fields[name] ?? "";
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// The standard font knows Windows-1252: ë, é and € are there; quotes and dashes that are not become plain.
const plain = (value: string) => value.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\x7e\xa0-\xff€\n]/g, "");

function wrap(value: string, font: PDFFont, size: number, width: number): string[] {
  const out: string[] = [];
  for (const paragraph of value.split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) > width && line) {
        out.push(line);
        line = word;
      } else line = next;
    }
    out.push(line);
  }
  return out;
}

/** Markdown with headings and paragraphs to an A4 pdf. Fixed metadata, so the same text gives the same file. */
export async function renderPdf(markdown: string, title: string, created: Date): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  pdf.setCreator("Kordis");
  pdf.setProducer("Kordis");
  pdf.setCreationDate(created);
  pdf.setModificationDate(created);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const [width, height, margin] = [595.28, 841.89, 56];
  let page = pdf.addPage([width, height]);
  let y = height - margin;
  const draw = (line: string, font: PDFFont, size: number, gap: number) => {
    if (y - size < margin) {
      page = pdf.addPage([width, height]);
      y = height - margin;
    }
    page.drawText(line, { x: margin, y: y - size, size, font, color: rgb(0.1, 0.1, 0.1) });
    y -= size + gap;
  };
  for (const block of plain(markdown).split(/\n{2,}/)) {
    const heading = block.match(/^(#{1,3}) (.*)$/);
    if (heading) {
      const size = heading[1]!.length === 1 ? 18 : 13;
      y -= heading[1]!.length === 1 ? 0 : 8;
      for (const line of wrap(heading[2]!, bold, size, width - 2 * margin)) draw(line, bold, size, 4);
      y -= 4;
      continue;
    }
    for (const line of wrap(block, regular, 10.5, width - 2 * margin)) draw(line, regular, 10.5, 4);
    y -= 8;
  }
  return pdf.save({ useObjectStreams: false });
}

/** The sha256 of the file, as the database keeps it. */
export async function fileHash(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new Uint8Array(bytes));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// De kopie van je gegevens (H7, step 2.18): one pdf with what Kordis has of you, in readable sections, and the
// same data as gegevens.json inside it, to take along to another service. Everything comes from my_data_as,
// which only gives your own data: never another person's name, phone or email, never a company's answers.
// The readable part shows only the fields it knows; whatever else the json holds stays in the attachment.
import { PDFDocument } from "pdf-lib";
import { free } from "./bundle.ts";
import { day, dayOf, termsLines, text as fill } from "./confirmation.ts";
import { embedFonts, numberPages, writeMarkdown } from "./layout.ts";
import texts from "./texts.json" with { type: "json" };

type Json = Record<string, unknown>;

/** What my_data_as gives (0059). The fields are read leniently: a missing one is left out of the readable part. */
export interface MyData {
  profile: Json;
  orgs?: Json[];
  certificates?: Json[];
  insurances?: Json[];
  intake?: Json | null;
  terms?: Json[];
  availability?: { rules?: Json[]; blocks?: Json[] } | null;
  connections?: Json[];
  jobs?: Json[];
  legal?: Json[];
  support?: { grants?: Json[]; log?: Json[] } | null;
  [key: string]: unknown;
}

/** The name of the attachment, as privacy.copy.pdf.data names it. */
export const DATA_FILE = "gegevens.json";

const list = (value: unknown) => (Array.isArray(value) ? (value as Json[]) : []);
const obj = (value: unknown) => (value && typeof value === "object" && !Array.isArray(value) ? (value as Json) : {});
/** A value as one line of typed text: never layout. */
const str = (value: unknown) => (value === null || value === undefined ? "" : free(String(value)).replace(/\n/g, " ").replace(/^[ \t]+|[ \t]+$/g, ""));
const has = (key: string) => (texts as Record<string, string>)[key] !== undefined;
/** A text of the copy, with every value treated as typed text. */
const text = (key: string, values: Record<string, string | number> = {}) =>
  fill(key, Object.fromEntries(Object.entries(values).map(([k, v]) => [k, typeof v === "string" ? str(v) : v])));
const item = (line: string) => `- ${line}`;
const joined = (parts: Array<string | null | undefined | false>) => parts.filter((p): p is string => !!p).join(", ");
const fullName = (p: Json) => [str(p.firstName), str(p.lastName)].filter(Boolean).join(" ");

/** A day (2099-06-20) or a moment (2099-06-20T09:30:00Z), as a Dutch date. */
const date = (value: unknown): string => {
  const v = str(value);
  if (!v) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return day(v);
  const at = new Date(v);
  return Number.isNaN(at.getTime()) ? v : dayOf(at.toISOString());
};
const country = (code: unknown) => {
  const key = `common.country.${str(code).toLowerCase()}`;
  return has(key) ? text(key) : str(code);
};
// The names of the days come from the language itself, as the dates do: no text of ours says them.
const weekday = (n: unknown) =>
  new Intl.DateTimeFormat("nl-NL", { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 7 + Number(n))));
const hhmm = (value: unknown) => str(value).slice(0, 5);
const days = (from: unknown, to: unknown) => (from && to ? text("dossier.bundle.days", { from: date(from), to: date(to) }) : date(from || to));

/** A section: its heading and its rows as one list, or privacy.copy.pdf.none. Extra blocks come after the rows. */
function section(key: string, rows: string[], blocks: string[] = []): string[] {
  const filled = rows.filter(Boolean);
  if (!filled.length && !blocks.length) return [`## ${text(`privacy.copy.pdf.${key}`)}`, text("privacy.copy.pdf.none")];
  return [`## ${text(`privacy.copy.pdf.${key}`)}`, ...(filled.length ? [filled.map(item).join("\n")] : []), ...blocks];
}

function accountRows(p: Json): string[] {
  const name = fullName(p);
  return [
    name && `${text("settings.account.name")}: ${name}`,
    str(p.email) && `${text("settings.account.email")}: ${str(p.email)}`,
    str(p.phone) && `${text("settings.account.phone")}: ${str(p.phone)}`,
    // No label of its own in the texts: the value alone.
    date(p.dateOfBirth),
    p.nationality ? country(p.nationality) : "",
    p.createdAt ? text("clients.row.since", { date: date(p.createdAt) }) : "",
  ];
}

function orgRow(o: Json): string {
  const role = `common.role.${str(o.role)}`;
  const kind = `passport.business.kind.${str(o.registrationKind)}`;
  const place = [str(o.postalCode), str(o.city)].filter(Boolean).join(" ");
  return joined([
    str(o.name),
    o.legalName && o.legalName !== o.name ? str(o.legalName) : null,
    o.tradeName && o.tradeName !== o.name ? str(o.tradeName) : null,
    has(role) ? text(role) : null,
    o.registrationNumber ? text("passport.business.registration", { kind: has(kind) ? text(kind) : "", number: str(o.registrationNumber) }).trim() : null,
    str(o.tradeRegisterNumber),
    o.vatNumber ? `${text("settings.org.vat")} ${str(o.vatNumber)}` : null,
    str(o.addressLine),
    place,
    o.countryCode ? country(o.countryCode) : null,
    o.businessEmail ? `${text("settings.org.contact.email")}: ${str(o.businessEmail)}` : null,
    o.businessPhone ? `${text("settings.org.contact.phone")}: ${str(o.businessPhone)}` : null,
  ]);
}

function certificateRow(c: Json): string {
  const name = str(c.name ?? c.customName ?? c.type);
  return joined([
    c.validUntil ? text("dossier.snapshot.certificate", { name, date: date(c.validUntil) }) : text("dossier.snapshot.certificate.open", { name }),
    c.issuer ? text("passport.certificate.issuerLine", { issuer: str(c.issuer) }) : null,
    c.number ? `${text("passport.certificate.number")}: ${str(c.number)}` : null,
    c.issuedOn ? `${text("passport.certificate.issuedOn")}: ${date(c.issuedOn)}` : null,
  ]);
}

function insuranceRow(i: Json): string {
  return joined([
    str(i.kind),
    i.insurer ? text("passport.insurance.insurerLine", { insurer: str(i.insurer) }) : null,
    i.policyNumber ? `${text("passport.insurance.policy")}: ${str(i.policyNumber)}` : null,
    i.validUntil ? `${text("passport.insurance.expiresOn")}: ${date(i.validUntil)}` : null,
  ]);
}

const answerOf = (value: unknown) => (Array.isArray(value) ? value.map(str).filter(Boolean).join(", ") : str(value));

function intakeRows(intake: Json | null, name: string): string[] {
  if (!intake) return [];
  const rows = [
    intake.filledAt ? text("intake.summary.title", { name, date: date(intake.filledAt) }) : "",
    intake.validUntil ? text("hire.who.intake.valid", { date: date(intake.validUntil) }) : "",
  ];
  // Best as the question with the label of the answer; raw answers without their question show the value alone.
  const answers = intake.answers;
  if (Array.isArray(answers)) {
    for (const a of answers as Json[]) {
      const question = str(a.question);
      const answer = answerOf(a.answer);
      rows.push(question && answer ? `${question}: ${answer}` : question || answer);
    }
  } else {
    for (const value of Object.values(obj(answers))) rows.push(answerOf(value));
  }
  return rows;
}

/** Each set of terms under its own name, with the lines TermsSummary shows. */
function termsBlocks(terms: Json[]): string[] {
  return terms.flatMap((t) => {
    // my_data_as gives the row of terms_sets under terms; a flat row works too.
    const nested = t.terms ?? t.values;
    const values = nested && typeof nested === "object" ? obj(nested) : t;
    const lines = termsLines(values).map((l) => item(str(l)));
    return [`### ${str(t.name)}`, lines.length ? lines.join("\n") : text("privacy.copy.pdf.none")];
  });
}

function availabilityRows(a: MyData["availability"]): string[] {
  const rules = list(a?.rules).map((r) => {
    const hours = r.isAvailable === false ? text("network.row.unavailable") : r.startsAt ? `${hhmm(r.startsAt)}-${hhmm(r.endsAt)}` : "";
    return joined([hours ? `${weekday(r.weekday)}: ${hours}` : weekday(r.weekday), r.validUntil ? days(r.validFrom, r.validUntil) : null]);
  });
  // The number of hours of a block has no text: the days and the reason say what it is.
  const blocks = list(a?.blocks).map((b) => joined([`${text("network.row.unavailable")}: ${days(b.startsOn, b.endsOn)}`, str(b.reason)]));
  return [...rules, ...blocks];
}

function connectionRow(c: Json): string {
  const state = `status.connection.${str(c.state)}`;
  return joined([
    has(state) ? `${str(c.orgName)}: ${text(state)}` : str(c.orgName),
    c.since ? text("clients.row.since", { date: date(c.since) }) : null,
    c.sharesPassport === true ? text("passport.sharing.turnedOn", { orgName: str(c.orgName) }) : null,
  ]);
}

function jobRow(j: Json): string {
  const state = `status.booking.${str(j.state)}`;
  const when = days(j.startsOn, j.endsOn);
  return joined([str(j.projectName), when ? `${str(j.orgName)}: ${when}` : str(j.orgName), has(state) ? text(state) : null]);
}

function legalRow(l: Json): string {
  const doc = `privacy.accepted.doc.${str(l.document)}`;
  return text("privacy.accepted.row", { document: has(doc) ? text(doc) : str(l.document), version: str(l.version), date: date(l.acceptedAt) });
}

function supportRows(s: MyData["support"]): string[] {
  const grants = list(s?.grants).map((g) => {
    const line = joined([text("privacy.support.active", { date: date(g.validUntil) }).replace(/\.$/, ""), str(g.orgName)]) + ".";
    const revoked = g.revokedAt ? ` ${text("privacy.support.revoked")}` : "";
    return g.grantedAt ? `${date(g.grantedAt)}: ${line}${revoked}` : `${line}${revoked}`;
  });
  const log = list(s?.log).map((l) => {
    const what = `privacy.support.what.${str(l.subject)}`;
    return text("privacy.support.log.row", { date: date(l.occurredAt), what: text(has(what) ? what : "privacy.support.what.other") });
  });
  // Once there was a permission, the log says what we opened, or that we opened nothing.
  return [...grants, ...(log.length ? log : grants.length ? [text("privacy.support.log.empty")] : [])];
}

/** The readable part of the copy as markdown for the layout of layout.ts. */
export function copyMarkdown(data: MyData, made: Date): string {
  const p = obj(data.profile);
  const name = fullName(p);
  return [
    `# ${text("privacy.copy.pdf.title")}`,
    text("privacy.copy.pdf.made", { date: dayOf(made.toISOString()), name }),
    text("privacy.copy.pdf.data"),
    text("privacy.copy.pdf.files"),
    ...section("account", accountRows(p)),
    ...section("orgs", list(data.orgs).map(orgRow)),
    ...section("certificates", list(data.certificates).map(certificateRow)),
    ...section("insurances", list(data.insurances).map(insuranceRow)),
    ...section("intake", intakeRows(data.intake ? obj(data.intake) : null, name)),
    ...section("terms", [], termsBlocks(list(data.terms))),
    ...section("availability", availabilityRows(data.availability)),
    ...section("connections", list(data.connections).map(connectionRow)),
    ...section("jobs", list(data.jobs).map(jobRow)),
    ...section("legal", list(data.legal).map(legalRow)),
    ...section("support", supportRows(data.support)),
    text("privacy.copy.pdf.more"),
  ].join("\n\n");
}

/** The copy: the readable pages, numbered, with the data as gegevens.json inside. The same data and moment give the same file. */
export async function renderCopy(data: MyData, made: Date): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(text("privacy.copy.pdf.title"));
  pdf.setCreator("Kordis");
  pdf.setProducer("Kordis");
  pdf.setCreationDate(made);
  pdf.setModificationDate(made);
  const fonts = await embedFonts(pdf);
  const { pages } = writeMarkdown(pdf, fonts, copyMarkdown(data, made));
  numberPages(pages, fonts, (page, total) => text("dossier.bundle.page", { page, total }));
  await pdf.attach(new TextEncoder().encode(JSON.stringify(data, null, 2)), DATA_FILE, {
    mimeType: "application/json",
    creationDate: made,
    modificationDate: made,
  });
  return pdf.save({ useObjectStreams: false });
}

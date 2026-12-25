// De bundel als pdf (step 2.16, E8 7, ARCHITECTUUR 3.78): one dossier as a controller reads it. The order
// follows what the Handleiding bedrijfsbezoeken v6.0 of the Belastingdienst asks a company: which agreements
// there are and where, how the company assesses the relation along the nine viewpoints of Deliveroo, how it
// makes sure the work goes as agreed, and the documents. Everything comes from what dossier_bundle_as gives:
// the snapshot of the moment the dossier was locked, and around it what stays live. Kordis judges nothing:
// the outcome is the count of the company's own answers, in its long form, never only a label.
import { PDFDocument } from "pdf-lib";
import { day, dayOf, money, outcomeLine, partyCard, termsLines, text as fill, time } from "./confirmation.ts";
import { appendPdf, embedFonts, numberPages, winAnsi, writeMarkdown } from "./layout.ts";

type Json = Record<string, unknown>;
const list = (value: unknown) => (Array.isArray(value) ? (value as Json[]) : []);

/**
 * What someone typed (a note, a reason, a name) is text, never layout: no empty line that would end the block,
 * and no line that would read as a heading, a list or the contents. Such a line gets a space in front.
 */
// First what the font can draw: a mark that would vanish later cannot hide a "# " from the test.
export const free = (value: string) =>
  winAnsi(value)
    .replace(/\r/g, "")
    .replace(/\n{2,}/g, "\n")
    .split("\n")
    .map((line) => (/^[ \t]*(#|- |toc:)/.test(line) ? `\u00a0${line}` : line))
    .join("\n");

/** A line of a list: one line, whatever was typed in it. */
const item = (line: string) => `- ${free(line).replace(/\n/g, " ")}`;
/** A heading: one line too, or it would be read as a paragraph and the contents would shift. */
const heading = (level: 1 | 2 | 3, value: string) => `${"#".repeat(level)} ${free(value).replace(/\n/g, " ")}`;
const str = (value: unknown) => (value === null || value === undefined ? "" : free(String(value)));

/** A text of the bundle, with every value treated as typed text. */
const text = (key: string, values: Record<string, string | number> = {}) =>
  fill(key, Object.fromEntries(Object.entries(values).map(([k, v]) => [k, typeof v === "string" ? free(v) : v])));
const obj = (value: unknown) => (value && typeof value === "object" && !Array.isArray(value) ? (value as Json) : {});

export interface BundleSigner {
  name: string;
  signedAt: string | null;
  method: string | null;
}

export interface BundleDocument {
  id: string;
  title: string;
  kind: string;
  state: string | null;
  withdrawnAt: string | null;
  filePath: string;
  signedFilePath: string | null;
  signers: BundleSigner[];
}

export interface TimelineEvent {
  at: string;
  kind: string;
  actor: string;
  name: string;
  document: string | null;
  reason: string | null;
}

/** What dossier_bundle_as gives for one dossier. */
export interface Bundle {
  code: string;
  dossierId: string;
  bookingId: string;
  projectId: string;
  orgId: string;
  /** The company of the project: in a chain the one at the top, not the main contractor that hires. */
  projectOrgName: string;
  state: "locked" | "withdrawn";
  snapshot: Json;
  snapshotHash: string;
  lockedBy: string;
  lockedAt: string;
  withdrawnBy: string | null;
  withdrawnAt: string | null;
  withdrawnReason: string | null;
  actorName: string;
  documents: BundleDocument[];
  abroad: Json | null;
  timeline: TimelineEvent[];
}

/** A signed document to add behind the bundle, or the title of one that could not be fetched. */
export interface Attachment {
  title: string;
  bytes: Uint8Array | null;
}

/** The signed copies that go behind the bundle: the confirmation and the standing agreement, with their evidence sheet. */
export function attachmentsOf(bundle: Bundle): BundleDocument[] {
  return bundle.documents.filter((d) => (d.kind === "agreement" || d.kind === "standing_agreement") && d.signedFilePath);
}

const moment = (value: string) => text("dossier.bundle.timeline.at", { date: dayOf(value), time: time(value) });

function cover(bundle: Bundle, made: { at: Date; by: string }): string[] {
  const content = obj(bundle.snapshot.content);
  const parties = list(bundle.snapshot.parties);
  const out = [
    heading(1, text("dossier.bundle.title", { name: str(content.personName) })),
    str(content.projectName),
    text("dossier.bundle.days", { from: day(str(content.startsOn)), to: day(str(content.endsOn)) }),
  ];
  const cards = ["hiring_org", "worker"].map((side) => free(partyCard(parties.find((p) => p.side === side)))).filter(Boolean);
  if (cards.length) out.push(heading(2, text("dossier.bundle.parties")), ...cards);
  out.push(heading(2, text(`status.dossier.${bundle.state}`)));
  out.push(text("dossier.locked.notice", { actor: bundle.lockedBy, date: dayOf(bundle.lockedAt) }));
  if (bundle.state === "withdrawn") {
    out.push(
      text("dossier.withdrawn.notice", {
        actor: bundle.withdrawnBy ?? "",
        date: bundle.withdrawnAt ? dayOf(bundle.withdrawnAt) : "",
        reason: bundle.withdrawnReason ?? "",
      }),
    );
  }
  out.push(text("dossier.document.snapshot", { hash: bundle.snapshotHash }));
  out.push(text("dossier.bundle.made", { date: dayOf(made.at.toISOString()), time: time(made.at.toISOString()), name: made.by }));
  out.push(text("dossier.bundle.records", { orgName: str(content.orgName) }));
  return out;
}

function termsSection(snapshot: Json): string[] {
  const content = obj(snapshot.content);
  const terms = obj(content.terms);
  const out = [heading(1, text("dossier.terms.title"))];
  out.push(
    terms.agreementName
      ? text("dossier.terms.agreement", { name: str(terms.agreementName), date: day(str(terms.agreementSignedAt)) })
      : text("dossier.terms.job"),
  );
  const lines = termsLines((terms.values as Json) ?? null);
  out.push(lines.length ? lines.map(item).join("\n") : text("dossier.terms.none"));
  out.push(heading(2, text("dossier.bundle.proposals")));
  const proposals = list(obj(snapshot.terms).proposals);
  if (!proposals.length) out.push(text("dossier.bundle.proposals.none"));
  for (const p of proposals) {
    out.push(
      text("dossier.bundle.proposal", {
        name: str(p.by),
        date: dayOf(str(p.at)),
        state: text(`dossier.bundle.proposal.${str(p.state)}`),
      }),
    );
    const values = termsLines((p.values as Json) ?? null);
    if (values.length) out.push(values.map(item).join("\n"));
  }
  return out;
}

function origin(q: Json): string {
  const roleValues = list(q.roleValues);
  switch (q.source) {
    case "role":
      return text("dossier.origin.role", { role: str(q.roleName) });
    case "deviation":
      return text("dossier.origin.deviation", { role: str(roleValues[0]?.roleName ?? q.roleName) });
    case "chosen":
      return [
        text("dossier.origin.chosen", { roles: roleValues.map((r) => str(r.roleName)).join(", ") }),
        ...roleValues.map((r) => `${str(r.roleName)}: ${str(r.label)}`),
      ].join("\n");
    default:
      return text("dossier.origin.person");
  }
}

/** The agreement that was on the screen at question 7, 8 or 9, in the sentences of E9 (complete.facts). */
function factsSeenLines(fact: string, seen: Json): string[] {
  const lines: string[] = [];
  if (fact === "terms_origin") {
    if (seen.termsBy) {
      lines.push(text("complete.facts.terms.by", { name: str(seen.termsBy) }));
      lines.push(seen.adjustedBy ? text("complete.facts.terms.adjusted", { name: str(seen.adjustedBy) }) : text("complete.facts.terms.notAdjusted"));
    } else lines.push(text("complete.facts.none"));
    if (seen.deviates === true) lines.push(text("complete.facts.terms.deviates"));
  } else if (fact === "rate_unit") {
    const unit = str(seen.rateUnit);
    if (unit === "hour" || unit === "day" || unit === "fixed") lines.push(text(`complete.facts.rate.${unit}`));
  } else if (fact === "rate") {
    if (typeof seen.rateCents === "number") lines.push(text("complete.facts.price", { price: money(seen.rateCents) }));
  }
  return lines;
}

/** How an answer was confirmed (P.11a), and at 7, 8 and 9 the agreement on the screen. Nothing before 0081. */
export function confirmedLines(q: Json): string[] {
  const how = str(q.confirmedHow);
  if (how !== "single" && how !== "all_person" && how !== "all_role") return [];
  const out = [text(`dossier.confirmedHow.${how}`, { name: str(q.confirmedBy), date: q.confirmedAt ? dayOf(str(q.confirmedAt)) : "", role: str(q.roleName) })];
  const seen = q.factsSeen ? obj(q.factsSeen) : null;
  const facts = seen ? factsSeenLines(str(q.fact), seen) : [];
  if (facts.length) out.push(text("dossier.factsSeen", { facts: facts.join(" ") }));
  return out;
}

function reviewSection(snapshot: Json): string[] {
  const content = obj(snapshot.content);
  const viewpoints = list(content.viewpoints);
  const out = [heading(1, text("dossier.bundle.section.review"))];
  out.push(outcomeLine(viewpoints.map((v) => ({ name: str(v.name), direction: str(v.direction) }))));
  const roles = (content.roles as string[] | undefined) ?? [];
  if (roles.length) out.push(text("dossier.outcome.roles", { roles: roles.join(", ") }));
  const source = obj(content.source);
  if (source.version) {
    out.push(text("common.source", { note: str(source.note), version: str(source.version), date: day(str(source.lastCheckedAt)) }));
  }
  if (content.confirmedBy) {
    out.push(text("dossier.bundle.confirmed", { name: str(content.confirmedBy), date: dayOf(str(content.confirmedAt)) }));
  }

  out.push(heading(2, text("dossier.viewpoints.title")));
  for (const v of viewpoints) {
    out.push(heading(3, str(v.name)), text(`dossier.viewpoint.${str(v.direction)}`));
    for (const q of list(v.questions)) {
      out.push(`${text("dossier.question.number", { number: str(q.number) })}: ${str(q.question)}`);
      out.push([str(q.answer), origin(q), str(q.note), ...confirmedLines(q)].filter(Boolean).join("\n"));
    }
  }

  out.push(heading(2, text("dossier.attention.title")));
  const attention = viewpoints.filter((v) => v.direction === "employment");
  if (!attention.length) out.push(text("dossier.bundle.attention.none"));
  for (const v of attention) {
    out.push(heading(3, str(v.name)));
    if (v.note) out.push(`${text("dossier.attention.note")}: ${str(v.note)}`);
    if (v.includeClause && v.clause) out.push(text("dossier.bundle.clause", { clause: str(v.clause) }));
  }

  out.push(heading(2, text("dossier.decisions.title")));
  const decisions = list(content.decisions);
  if (!decisions.length) out.push(text("dossier.decisions.empty"));
  for (const d of decisions) {
    out.push(heading(3, text(`dossier.decision.${str(d.decision)}`, { name: str(content.personName) })));
    out.push([str(d.rationale), text("dossier.decision.by", { name: str(d.by), date: dayOf(str(d.at)) })].join("\n"));
  }
  return out;
}

function intakeLines(intake: Json, name: string): string[] {
  const join = (key: string) => (Array.isArray(intake[key]) ? (intake[key] as string[]).join(", ") : "");
  return [
    text("intake.summary.title", { name, date: dayOf(str(intake.filledAt)) }),
    [
      text("intake.summary.clients", { value: join("clients") }),
      text("intake.summary.share", { value: join("share") }),
      text("intake.summary.acquisition", { value: join("acquisition") }),
      text("intake.summary.declines", { value: join("declines") }),
    ]
      .map(item)
      .join("\n"),
  ];
}

function workerSection(snapshot: Json): string[] {
  const content = obj(snapshot.content);
  const out = [heading(1, text("dossier.bundle.section.worker")), heading(2, text("dossier.snapshot.title")), text("dossier.bundle.certificates.note")];
  const requirements = list(snapshot.requirements).map((r) => {
    const certificates = (r.certificates as string[] | undefined) ?? [];
    return certificates.length
      ? text("dossier.snapshot.requirements", { role: str(r.roleName), certificates: certificates.join(", ") })
      : text("dossier.snapshot.requirements.none", { role: str(r.roleName) });
  });
  if (requirements.length) out.push(requirements.map(item).join("\n"));
  const certificates = list(snapshot.certificates).map((c) =>
    !c.validUntil
      ? text("dossier.snapshot.certificate.open", { name: str(c.name) })
      : c.validThroughJob === false
        ? text("dossier.snapshot.certificate.expires", { name: str(c.name), date: day(str(c.validUntil)) })
        : text("dossier.snapshot.certificate", { name: str(c.name), date: day(str(c.validUntil)) }),
  );
  out.push(certificates.length ? certificates.map(item).join("\n") : text("dossier.snapshot.none"));
  const intake = snapshot.intake ? obj(snapshot.intake) : null;
  if (intake) out.push(...intakeLines(intake, str(content.personName)));
  else out.push(text("dossier.snapshot.intake.none"));
  const fast = snapshot.fastRoute ? obj(snapshot.fastRoute) : null;
  if (fast) out.push(text("dossier.bundle.fastRoute", { date: dayOf(str(fast.confirmedAt)) }));
  return out;
}

function abroadState(item: Json): string {
  const state = str(item.state);
  const date = day(str(item.dueOn));
  return text(`status.foreign.${state}`, { date });
}

function workSection(bundle: Bundle, made: Date): string[] {
  const snapshot = bundle.snapshot;
  const content = obj(snapshot.content);
  const out = [heading(1, text("dossier.bundle.section.work"))];
  const roles = (content.roles as string[] | undefined) ?? [];
  const facts = [
    roles.length ? text("dossier.outcome.roles", { roles: roles.join(", ") }) : "",
    text("dossier.bundle.days", { from: day(str(content.startsOn)), to: day(str(content.endsOn)) }),
    snapshot.place ? text("dossier.bundle.place", { place: str(snapshot.place) }) : "",
  ].filter(Boolean);
  out.push(facts.join("\n"));

  const inquiry = snapshot.inquiry ? obj(snapshot.inquiry) : null;
  if (inquiry) {
    out.push(heading(2, text("dossier.inquiry.title")));
    out.push(
      text("dossier.bundle.inquiry", { title: str(inquiry.title), date: dayOf(str(inquiry.sentAt)), answered: dayOf(str(inquiry.respondedAt)) }),
    );
  } else out.push(text("dossier.bundle.invite"));

  // In a chain the company that hires is the main contractor; leiding en toezicht points at the company of
  // the project, at the top (DOSSIER 7.3).
  const chain = snapshot.chain ? obj(snapshot.chain) : null;
  if (chain) {
    const orgName = str(bundle.projectOrgName);
    const name = str(content.personName);
    out.push(text("dossier.bundle.chain", { name, contractor: str(content.orgName), orgName }));
    if (chain.supervision) {
      const lines = [
        text("dossier.bundle.supervision", {
          answer: text(`dossier.bundle.supervision.${str(chain.supervision)}`, { name, orgName }),
        }),
      ];
      const checks = obj(chain.checks);
      for (const key of ["morning", "report"] as const) {
        const answer = str(checks[key]);
        if (answer === "own" || answer === "end_client") {
          lines.push(text(`dossier.bundle.check.${key}`, { name, answer: text(`dossier.bundle.check.${answer}`, { name, orgName }) }));
        }
      }
      out.push(lines.join("\n"));
    }
  }
  if (snapshot.foreign === true) out.push(text("dossier.bundle.foreign"));

  // Abroad is the state on the day of the export: what was handed in can still come later (E4.3).
  const abroad = bundle.abroad;
  if (abroad) {
    out.push(heading(2, text("dossier.bundle.abroad", { date: dayOf(made.toISOString()) })));
    const items = list(abroad.items);
    out.push(
      items.length
        ? items.map((i) => item(text("dossier.bundle.abroad.item", { name: str(i.name), state: abroadState(i) }))).join("\n")
        : text("dossier.bundle.abroad.none"),
    );
  }
  return out;
}

function documentState(d: BundleDocument): string {
  // A document other than an agreement keeps its state when it is withdrawn; withdrawn_at says it (0051).
  if (d.withdrawnAt || d.state === "withdrawn") return text("status.agreement.withdrawn");
  if (!d.state) return "";
  const kind = d.kind === "agreement" || d.kind === "standing_agreement" ? "agreement" : "document";
  return text(`status.${kind}.${d.state}`);
}

function documentsSection(bundle: Bundle): string[] {
  const out = [heading(1, text("dossier.bundle.section.documents"))];
  if (!bundle.documents.length) out.push(text("dossier.documents.empty"));
  for (const d of bundle.documents) {
    out.push(heading(3, text("dossier.bundle.document", { title: d.title, kind: text(`status.document.kind.${d.kind}`), state: documentState(d) })));
    const signers = d.signers.map((s) =>
      s.signedAt ? text("dossier.documents.signed", { name: s.name, date: dayOf(s.signedAt) }) : text("dossier.documents.waiting", { name: s.name }),
    );
    if (signers.length) out.push(signers.map(item).join("\n"));
  }
  return out;
}

function timelineSection(bundle: Bundle): string[] {
  const out = [heading(1, text("dossier.bundle.section.timeline"))];
  if (!bundle.timeline.length) out.push(text("dossier.bundle.timeline.none"));
  else {
    out.push(
      bundle.timeline
        .map((e) => {
          const sentence = text(`history.event.${e.kind}`, {
            actor: e.actor,
            name: e.name,
            document: e.document ?? "",
            reason: e.reason ?? "",
          });
          return item(`${moment(e.at)}: ${sentence}`);
        })
        .join("\n"),
    );
  }
  return out;
}

function attachmentsSection(attachments: Attachment[]): string[] {
  const out = [heading(1, text("dossier.bundle.section.attachments"))];
  if (!attachments.length) out.push(text("dossier.bundle.attachments.none"));
  attachments.forEach((a, i) => {
    out.push(a.bytes ? text("dossier.bundle.attachment", { number: i + 1, title: a.title }) : text("dossier.bundle.attachments.missing", { title: a.title }));
  });
  return out;
}

const SECTIONS = 7;

/** The bundle of one dossier as markdown, with the contents filled from the pages of a first pass. */
export function bundleMarkdown(bundle: Bundle, attachments: Attachment[], made: { at: Date; by: string }, pages: number[] = []): string {
  const sections = [
    termsSection(bundle.snapshot),
    reviewSection(bundle.snapshot),
    workerSection(bundle.snapshot),
    workSection(bundle, made.at),
    documentsSection(bundle),
    timelineSection(bundle),
    attachmentsSection(attachments),
  ];
  const contents = sections.map((s, i) => `toc: ${s[0]!.replace(/^# /, "")}|${pages[i] ?? 0}`).join("\n");
  return [...cover(bundle, made), heading(2, text("dossier.bundle.contents")), contents, ...sections.flat()].join("\n\n");
}

export interface Part {
  bundle: Bundle;
  attachments: Attachment[];
}

/**
 * One pdf: for each dossier its bundle with its signed documents behind it. With more than one dossier, a cover
 * page first. Our own pages are numbered; an attached document keeps its pages as they were signed. The same
 * data and the same moment give the same file.
 */
export async function renderBundle(parts: Part[], made: { at: Date; by: string }, title: string, project?: { name: string }): Promise<Uint8Array> {
  // A signed copy that cannot be read is named as not attached, and the rest goes on (ARCHITECTUUR 3.78).
  for (const part of parts) {
    for (const a of part.attachments) {
      if (a.bytes) await PDFDocument.load(a.bytes).catch(() => (a.bytes = null));
    }
  }
  // First pass: where each section of each dossier starts, counted in our own pages of the whole file.
  const first = await PDFDocument.create();
  const firstFonts = await embedFonts(first);
  const ownBefore: number[] = [];
  let own = 0;
  if (project) own += writeMarkdown(first, firstFonts, projectCover(parts, made, project.name)).pages.length;
  const starts: number[][] = [];
  for (const part of parts) {
    ownBefore.push(own);
    const written = writeMarkdown(first, firstFonts, bundleMarkdown(part.bundle, part.attachments, made));
    starts.push(written.sections.slice(1, 1 + SECTIONS).map((s) => own + s.page + 1));
    own += written.pages.length;
  }

  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  pdf.setCreator("Kordis");
  pdf.setProducer("Kordis");
  pdf.setCreationDate(made.at);
  pdf.setModificationDate(made.at);
  const fonts = await embedFonts(pdf);
  const ours = [];
  if (project) ours.push(...writeMarkdown(pdf, fonts, projectCover(parts, made, project.name)).pages);
  for (const [i, part] of parts.entries()) {
    ours.push(...writeMarkdown(pdf, fonts, bundleMarkdown(part.bundle, part.attachments, made, starts[i])).pages);
    for (const a of part.attachments) if (a.bytes) await appendPdf(pdf, a.bytes);
  }
  numberPages(ours, fonts, (page, total) => text("dossier.bundle.page", { page, total }));
  return pdf.save({ useObjectStreams: false });
}

function projectCover(parts: Part[], made: { at: Date; by: string }, projectName: string): string {
  const count = parts.length;
  return [
    heading(1, text("dossier.bundle.project.title", { projectName })),
    text(count === 1 ? "dossier.bundle.project.count_one" : "dossier.bundle.project.count_other", { count }),
    parts.map((p) => item(str(obj(p.bundle.snapshot.content).personName))).join("\n"),
    text("dossier.bundle.made", { date: dayOf(made.at.toISOString()), time: time(made.at.toISOString()), name: made.by }),
  ].join("\n\n");
}

// submit-contact: a question through Contact (A10) and the sign-up for the pilot (A10a), told apart by
// `topic` (DATABASE 12.2, ARCHITECTUUR 3.23). Open without a session. Order: count the attempt, drop
// what a program filled in, check the fields, write the row, then the two mails. A mail that fails
// does not undo the row: it stays in mail_log as failed.
import { type Pilot, type Question, type Submission, partyKind, submitSchema } from "../_shared/contact.ts";
import { clientIp, corsHeaders, fail, ok } from "../_shared/http.ts";
import type { Mail, SendMail } from "../_shared/mail/send.ts";
import { mailText, render } from "../_shared/mail/templates.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";

export const ACTION = "submit-contact";
export const MAX_PER_HOUR = 10;
const WINDOW_SECONDS = 3600;
const MAX_BODY = 20_000;

export interface Deps {
  hit: RateLimitHit;
  insert: (table: "pilot_applications" | "contact_messages", row: Record<string, unknown>) => Promise<{ id: string }>;
  send: SendMail;
  contactTo: string | undefined;
  origins: string[];
  now: () => Date;
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const headers = corsHeaders(request.headers.get("origin"), deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail({ code: "invalid_input" }, headers);
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return fail({ code: "invalid_input" }, headers);
  }

  // Every attempt counts, per address and per e-mail address, also one with a wrong field. Both
  // forms share the count. Without an address only the e-mail address counts, so visitors never
  // share one count.
  const ip = clientIp(request);
  const keys = ip ? [`ip:${ip}`] : [];
  if (typeof body.email === "string" && body.email.trim()) keys.push(`email:${body.email.trim().toLowerCase()}`);
  let minutes: number | null;
  try {
    minutes = await limit(deps.hit, keys, ACTION, MAX_PER_HOUR, WINDOW_SECONDS, deps.now());
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);

  // A program fills the field a person does not see. It hears that it worked, and nothing happens.
  if (typeof body.website === "string" && body.website.trim() !== "") return ok({}, headers);

  const result = submitSchema.safeParse(body);
  if (!result.success) {
    const field = String(result.error.issues[0]?.path[0] ?? "");
    return fail({ code: "invalid_input", ...(field ? { field } : {}) }, headers);
  }
  const submission = result.data;

  let id: string;
  try {
    ({ id } =
      submission.topic === "pilot"
        ? await deps.insert("pilot_applications", pilotRow(submission))
        : await deps.insert("contact_messages", questionRow(submission)));
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  await deps.send(confirmMail(submission, id));
  if (deps.contactTo) await deps.send(internalMail(submission, id, deps.contactTo));
  return ok({}, headers);
}

export function pilotRow(pilot: Pilot): Record<string, unknown> {
  return {
    name: pilot.name,
    email: pilot.email,
    company_name: pilot.company || null,
    party_kind: partyKind[pilot.kind],
    hires_per_year: pilot.volume ?? null,
    message: pilot.message || null,
    locale: "nl",
  };
}

export function questionRow(question: Question): Record<string, unknown> {
  return {
    name: question.name,
    email: question.email,
    company_name: question.company || null,
    message: question.message,
    locale: "nl",
  };
}

const volumeKey = { "1-5": "pilot.volume.small", "6-20": "pilot.volume.medium", "20+": "pilot.volume.large" } as const;
const table = { pilot: "pilot_applications", question: "contact_messages" } as const;
const mailKind = { pilot: "pilot", question: "contact" } as const;

function footer(): string[] {
  return [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];
}

export function confirmMail(submission: Submission, id: string): Mail {
  const kind = mailKind[submission.topic];
  const { text, html } = render({ paragraphs: [mailText(`${kind}.confirm`)], footer: footer() });
  return {
    kind: `${kind}.confirm`,
    to: submission.email,
    toName: submission.name,
    subject: mailText(`${kind}.confirm`, "subject"),
    text,
    html,
    subjectTable: table[submission.topic],
    subjectId: id,
  };
}

export function internalMail(submission: Submission, id: string, to: string): Mail {
  const kind = mailKind[submission.topic];
  const empty = mailText("form.empty");
  const rows: Array<[string, string]> = [
    [mailText("form.field.name"), submission.name],
    [mailText("form.field.email"), submission.email],
    [mailText("form.field.company"), submission.company || empty],
  ];
  if (submission.topic === "pilot") {
    rows.push(
      [mailText("form.field.kind"), mailText(`pilot.kind.${submission.kind}`)],
      [mailText("form.field.volume"), submission.volume ? mailText(volumeKey[submission.volume]) : empty],
    );
  }
  rows.push([mailText("form.field.message"), submission.message || empty]);
  const { text, html } = render({ paragraphs: [mailText(`${kind}.internal`)], rows, footer: [] });
  return {
    kind: `${kind}.internal`,
    to,
    replyTo: submission.email,
    subject: mailText(`${kind}.internal`, "subject", { name: submission.name }),
    text,
    html,
    subjectTable: table[submission.topic],
    subjectId: id,
  };
}

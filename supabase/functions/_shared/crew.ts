// The edge functions of a crew supplier, its agreement and its requests (J2, J10 to J14, DATABASE 12, ARCHITECTUUR
// 3.107 and 3.108). Each calls one write function of 0071, 0083 or 0084 with a p_actor, with the service role. That
// function decides who may, writes the notifications and gives their ids back. Then the mails: a relation or an
// agreement from crew_mail_rows (0083), a request from crew_request_mail_rows (0084), each in the group of the side
// that gets it (loggedSender). After each mail reminder_emailed: the names of a request within an hour are one mail
// (TEKSTEN-MAILS 0, 11), and that rule reads it. A mail that fails never stops the answer. "Not there" and "not
// allowed" are the same answer (DATABASE 12.1).
import type { z } from "zod";
import { corsHeaders, type FunctionError, fail, ok, readObject, siteOrigin } from "./http.ts";
import { type AskMailRow, mailAsks } from "./mail/askMails.ts";
import { type CrewMailRow, type CrewRequestMailRow, bundleSignedOff, crewMail, crewRequestMail } from "./mail/crewMails.ts";
import { type PlanningMailRow, planningMail } from "./mail/planningMails.ts";
import type { Mail, SendMail } from "./mail/send.ts";
import { type RateLimitHit, limit } from "./rateLimit.ts";
import type { GetUser } from "./session.ts";

/** As the functions of a standing agreement (_shared/agreement.ts). */
export const MAX_CREW_CALLS_PER_HOUR = 60;
/** As Iemand uitnodigen (invite-connection). */
export const MAX_CREW_INVITES_PER_HOUR = 30;

/** As Inplannen (plan-member): a crewlid on many slots at once, one call per choice. */
export const MAX_CREW_ASSIGNS_PER_HOUR = 300;

/** What every write function of a relation, an agreement or a request answers. */
export interface CrewResult {
  code: string;
  notificationIds?: string[];
  [key: string]: unknown;
}

export interface CrewDeps {
  getUser: GetUser;
  hit: RateLimitHit;
  send: SendMail;
  /** The mails of a relation or an agreement (crew_mail_rows). */
  mailRows?: (ids: string[]) => Promise<CrewMailRow[]>;
  /** The mails of a request (crew_request_mail_rows). */
  requestRows?: (ids: string[]) => Promise<CrewRequestMailRow[]>;
  /** The mails to a zzp'er about his job under a request (planning_mail_rows, 0085): shift_added, shift_removed. */
  planningRows?: (ids: string[]) => Promise<PlanningMailRow[]>;
  /** The mails of the inquiry of a project and of a crew request in one (ask_mail_rows, 0103). */
  askRows?: (ids: string[]) => Promise<AskMailRow[]>;
  markMailed?: (notificationId: string) => Promise<void>;
  origins: string[];
  now: () => Date;
}

/** The codes that the page says in its own words: a conflict with the code as the reason. */
const conflicts = new Set([
  "no_supplier",
  "exists",
  "self",
  "not_active",
  "open_proposal",
  "wrong_state",
  "not_your_turn",
  "overlap",
  "not_open",
  "not_empty",
  "started",
  "last_shift",
  "booking_mismatch",
  "supplier_closed",
  "not_crew",
  "not_member",
  // Choosing a name of a supplier (choose-crew-name, U.9).
  "decided",
  "full",
  "no_name",
  "removed",
  // A name of the supplier stands on a place (withdraw-crew-request, 0120).
  "placed",
]);

/** The codes of the database, in the words of the browser (functionError). */
export function crewError(code: string, bookingIds?: unknown): FunctionError {
  if (code === "last_shift" && Array.isArray(bookingIds)) {
    return { code: "conflict", reason: code, bookingIds: bookingIds.filter((id): id is string => typeof id === "string") };
  }
  if (conflicts.has(code)) return { code: "conflict", reason: code };
  switch (code) {
    case "not_allowed":
    case "not_found":
      return { code: "not_found" };
    case "closed":
      return { code: "locked" };
    case "invalid":
      return { code: "invalid_input" };
    case "rate_limited":
      // Herinner once a day: the page says so in its own words (status.step.remindLimit).
      return { code: "rate_limited", reason: "today" };
    default:
      return { code: "unavailable" };
  }
}

/** Sends each mail and marks its notification as mailed; returns how many went. */
async function sendAll<R extends { notification_id: string; bundled_ids?: string[] }>(
  rows: R[],
  toMail: (row: R) => Mail | null,
  deps: Pick<CrewDeps, "send" | "markMailed">,
): Promise<number> {
  let sent = 0;
  for (const row of rows) {
    const mail = toMail(row);
    if (!mail) continue;
    const result = await deps.send(mail).catch(() => ({ sent: false }));
    if (result.sent) {
      sent += 1;
      for (const id of [row.notification_id, ...(row.bundled_ids ?? [])]) await deps.markMailed?.(id).catch(() => undefined);
    }
  }
  return sent;
}

/** Mails the notifications of a request (crew_request_mail_rows); returns how many went. */
export async function mailCrewRequests(
  ids: string[],
  deps: Pick<CrewDeps, "send" | "requestRows" | "markMailed">,
  origin: string,
): Promise<number> {
  if (ids.length === 0 || !deps.requestRows) return 0;
  const rows = bundleSignedOff(await deps.requestRows(ids).catch(() => [] as CrewRequestMailRow[]));
  return sendAll(rows, (row) => crewRequestMail(origin, row), deps);
}

/** Mails the notifications; returns how many went. Each source has its own kinds: nothing goes twice. */
export async function mailCrew(
  ids: string[],
  deps: Pick<CrewDeps, "send" | "mailRows" | "requestRows" | "planningRows" | "askRows" | "markMailed">,
  origin: string,
): Promise<number> {
  if (ids.length === 0) return 0;
  let sent = 0;
  if (deps.mailRows) {
    const rows = await deps.mailRows(ids).catch(() => [] as CrewMailRow[]);
    sent += await sendAll(rows, (row) => crewMail(origin, row), deps);
  }
  if (deps.planningRows) {
    const rows = await deps.planningRows(ids).catch(() => [] as PlanningMailRow[]);
    sent += await sendAll(rows, (row) => planningMail(origin, row), deps);
  }
  if (deps.askRows) {
    const rows = await deps.askRows(ids).catch(() => [] as AskMailRow[]);
    sent += await mailAsks(rows, deps, origin);
  }
  return sent + (await mailCrewRequests(ids, deps, origin));
}

/**
 * One handler for a write of J2 or J10 to J14: a session, a limit per hour, the input, the call, the mails. `answer` picks
 * what the browser gets back from the result of the database, without the notification ids.
 */
export function crewHandler<S extends z.ZodType>(options: {
  name: string;
  perHour: number;
  schema: S;
  call: (actor: string, input: z.infer<S>) => Promise<CrewResult>;
  answer: (result: CrewResult) => unknown;
}) {
  return async function handle(request: Request, deps: CrewDeps): Promise<Response> {
    const origin = request.headers.get("origin");
    const headers = corsHeaders(origin, deps.origins);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return fail({ code: "not_found" }, headers);

    let user;
    try {
      user = await deps.getUser(request.headers.get("authorization"));
    } catch {
      return fail({ code: "unavailable" }, headers);
    }
    if (!user) return fail({ code: "not_found" }, headers);

    try {
      const minutes = await limit(deps.hit, [`user:${user.id}`], options.name, options.perHour, 3600, deps.now());
      if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
    } catch {
      return fail({ code: "unavailable" }, headers);
    }

    const parsed = options.schema.safeParse((await readObject(request)) ?? {});
    if (!parsed.success) {
      const field = parsed.error.issues[0]?.path[0];
      return fail({ code: "invalid_input", ...(typeof field === "string" ? { field } : {}) }, headers);
    }

    let result: CrewResult;
    try {
      result = await options.call(user.id, parsed.data);
    } catch {
      return fail({ code: "unavailable" }, headers);
    }
    if (!result || result.code !== "ok") return fail(crewError(result?.code ?? "unavailable", result?.bookingIds), headers);

    const mailed = await mailCrew(result.notificationIds ?? [], deps, siteOrigin(origin, deps.origins)).catch(() => 0);
    return ok({ ...(options.answer(result) as object), mailed }, headers);
  };
}

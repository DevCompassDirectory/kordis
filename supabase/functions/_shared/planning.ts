// The edge functions of Planning (DATABASE 15, ARCHITECTUUR 3.91 and 3.94). Each calls one write function with
// a p_actor, with the service role. That function decides who may, writes the notifications and gives their ids
// back. Then the answer, and after it the mails, from planning_mail_rows (0073), following the preferences (loggedSender). What a crew
// request gets from it (the supplier, the company about the request, and a crewlid in service with the supplier as
// the business) comes from crew_request_mail_rows (0084), which planning_mail_rows leaves out: nothing goes twice. A
// mail that fails never stops the answer.
import type { z } from "zod";
import { mailCrewRequests } from "./crew.ts";
import { type AskMailRow, mailAsks } from "./mail/askMails.ts";
import { corsHeaders, type ErrorCode, type FunctionError, fail, ok, readObject, siteOrigin } from "./http.ts";
import type { CrewRequestMailRow } from "./mail/crewMails.ts";
import { type PlanningMailRow, planningMail, shiftsRemovedMail } from "./mail/planningMails.ts";
import type { Mail, SendMail } from "./mail/send.ts";
import { type RateLimitHit, limit } from "./rateLimit.ts";
import type { GetUser } from "./session.ts";

/** What every write function of Planning answers. */
export interface PlanningResult {
  code: string;
  notificationIds?: string[];
  [key: string]: unknown;
}

export interface PlanningDeps {
  getUser: GetUser;
  hit: RateLimitHit;
  send: SendMail;
  mailRows: (ids: string[]) => Promise<PlanningMailRow[]>;
  /** The mails of a crew request among the notifications (crew_request_mail_rows). */
  crewRows?: (ids: string[]) => Promise<CrewRequestMailRow[]>;
  /** The mails of the inquiry of a project among the notifications (ask_mail_rows, 0103): a changed shift. */
  askRows?: (ids: string[]) => Promise<AskMailRow[]>;
  markMailed?: (notificationId: string) => Promise<void>;
  /**
   * Keeps the function alive for the mails after the answer: EdgeRuntime.waitUntil in Deno. With it the planner
   * gets the answer as soon as the change stands, and the answer has no mailed; without it (the tests) the mails
   * go first and mailed counts them.
   */
  waitUntil?: (promise: Promise<unknown>) => void;
  origins: string[];
  now: () => Date;
}

/** The reasons of a conflict the browser gets as they are: a proposal that was decided or lapsed (0109). */
const passedReasons = new Set(["decided", "lapsed"]);

/**
 * The codes of the database, in the words of the browser (functionError). With the result, invalid keeps its field
 * and reason (a proposal for himself, 0109), and a conflict about a proposal its reason.
 */
export function planningError(code: string, result?: PlanningResult): FunctionError {
  if (code === "invalid" && result) {
    return {
      code: "invalid_input",
      ...(typeof result.field === "string" ? { field: result.field } : {}),
      ...(typeof result.reason === "string" ? { reason: result.reason } : {}),
    };
  }
  if (code === "conflict" && typeof result?.reason === "string" && passedReasons.has(result.reason)) {
    return { code: "conflict", reason: result.reason };
  }
  switch (code) {
    case "not_allowed":
    case "not_found":
      return { code: "not_found" };
    case "closed":
      return { code: "locked" };
    case "invalid":
      return { code: "invalid_input" };
    case "outside_period":
    case "last_shift":
    case "crew_slot":
    case "not_member":
    case "open_proposal":
    case "role_not_in_job":
    case "wrong_state":
    case "started":
    case "conflict":
    case "not_on_shift":
    case "option":
    case "no_yes":
    case "exists":
    case "firm":
      return { code: "conflict", reason: code };
    case "cannot_hire":
      return { code: "cannot_hire" };
    default:
      return { code: "unavailable" as ErrorCode };
  }
}

/** Mails the notifications; returns how many went. */
export async function mailPlanning(ids: string[], deps: Pick<PlanningDeps, "send" | "mailRows" | "crewRows" | "askRows" | "markMailed">, origin: string): Promise<number> {
  if (ids.length === 0) return 0;
  let sent = 0;
  const rows = await deps.mailRows(ids).catch(() => [] as PlanningMailRow[]);
  // More shifts removed for one person at once (Afmelden, 3.197): one mail with all of them.
  const removed = new Map<string, PlanningMailRow[]>();
  const single: PlanningMailRow[] = [];
  for (const row of rows) {
    if (row.kind !== "shift_removed" || !row.shift_day) {
      single.push(row);
      continue;
    }
    const key = `${row.to_email}|${row.audience}|${row.booking_id ?? row.project_id}`;
    removed.set(key, [...(removed.get(key) ?? []), row]);
  }
  const batches: Array<{ mail: Mail | null; rows: PlanningMailRow[] }> = [
    ...single.map((row) => ({ mail: planningMail(origin, row), rows: [row] })),
    ...[...removed.values()].map((group) => ({ mail: group.length === 1 ? planningMail(origin, group[0]!) : shiftsRemovedMail(origin, group), rows: group })),
  ];
  for (const { mail, rows: done } of batches) {
    if (!mail) continue;
    const result = await deps.send(mail).catch(() => ({ sent: false }));
    if (result.sent) {
      sent += 1;
      for (const row of done) await deps.markMailed?.(row.notification_id).catch(() => undefined);
    }
  }
  if (deps.askRows) {
    const asks = await deps.askRows(ids).catch(() => [] as AskMailRow[]);
    sent += await mailAsks(asks, deps, origin).catch(() => 0);
  }
  if (deps.crewRows) {
    sent += await mailCrewRequests(ids, { send: deps.send, requestRows: deps.crewRows, markMailed: deps.markMailed }, origin).catch(() => 0);
  }
  return sent;
}

/**
 * One handler for a write of Planning: a session, a limit per hour, the input, the call, the mails. `answer`
 * picks what the browser gets back from the result of the database, without the notification ids.
 */
export function planningHandler<S extends z.ZodType>(options: {
  name: string;
  perHour: number;
  schema: S;
  call: (actor: string, input: z.infer<S>) => Promise<PlanningResult>;
  answer: (result: PlanningResult) => unknown;
  /** The mails that do not come from a notification: change-schedule sends one per person (O.47b). */
  mails?: (origin: string, result: PlanningResult, input: z.infer<S>) => Mail[];
  /** What goes after the mails and needs the database again: the documents to sign (confirm-planning). */
  after?: (origin: string, result: PlanningResult, deps: PlanningDeps) => Promise<number>;
}) {
  return async function handle(request: Request, deps: PlanningDeps): Promise<Response> {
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

    let result: PlanningResult;
    try {
      result = await options.call(user.id, parsed.data);
    } catch {
      return fail({ code: "unavailable" }, headers);
    }
    if (result.code !== "ok") return fail(planningError(result.code, result), headers);

    const site = siteOrigin(origin, deps.origins);
    const own = options.mails?.(site, result, parsed.data) ?? [];
    const mails = async () => {
      let mailed = await mailPlanning(result.notificationIds ?? [], deps, site).catch(() => 0);
      // Twenty at a time: a festival has hundreds of people.
      for (let i = 0; i < own.length; i += 20) {
        const sent = await Promise.all(own.slice(i, i + 20).map((mail) => deps.send(mail).catch(() => ({ sent: false }))));
        mailed += sent.filter((s) => s.sent).length;
      }
      if (options.after) mailed += await options.after(site, result, deps).catch(() => 0);
      return mailed;
    };
    const answer = options.answer(result) as object;
    if (deps.waitUntil) {
      deps.waitUntil(mails().catch(() => 0));
      return ok(answer, headers);
    }
    return ok({ ...answer, mailed: await mails() }, headers);
  };
}

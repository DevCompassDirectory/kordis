// The edge functions of a crew supplier and its agreement (J10, DATABASE 12, ARCHITECTUUR 3.107). Each calls one
// write function of 0071 or 0083 with a p_actor, with the service role. That function decides who may, writes the
// notifications and gives their ids back. Then the mails, from crew_mail_rows (0083), each in the group of the side
// that gets it (loggedSender). A mail that fails never stops the answer. "Not there" and "not allowed" are the
// same answer (DATABASE 12.1).
import type { z } from "zod";
import { corsHeaders, type FunctionError, fail, ok, readObject, siteOrigin } from "./http.ts";
import { type CrewMailRow, crewMail } from "./mail/crewMails.ts";
import type { SendMail } from "./mail/send.ts";
import { type RateLimitHit, limit } from "./rateLimit.ts";
import type { GetUser } from "./session.ts";

/** As the functions of a standing agreement (_shared/agreement.ts). */
export const MAX_CREW_CALLS_PER_HOUR = 60;
/** As Iemand uitnodigen (invite-connection). */
export const MAX_CREW_INVITES_PER_HOUR = 30;

/** What every write function of a relation or an agreement answers. */
export interface CrewResult {
  code: string;
  notificationIds?: string[];
  [key: string]: unknown;
}

export interface CrewDeps {
  getUser: GetUser;
  hit: RateLimitHit;
  send: SendMail;
  mailRows: (ids: string[]) => Promise<CrewMailRow[]>;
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
]);

/** The codes of the database, in the words of the browser (functionError). */
export function crewError(code: string): FunctionError {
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

/** Mails the notifications; returns how many went. */
export async function mailCrew(ids: string[], deps: Pick<CrewDeps, "send" | "mailRows" | "markMailed">, origin: string): Promise<number> {
  if (ids.length === 0) return 0;
  let sent = 0;
  const rows = await deps.mailRows(ids).catch(() => [] as CrewMailRow[]);
  for (const row of rows) {
    const mail = crewMail(origin, row);
    if (!mail) continue;
    const result = await deps.send(mail).catch(() => ({ sent: false }));
    if (result.sent) {
      sent += 1;
      await deps.markMailed?.(row.notification_id).catch(() => undefined);
    }
  }
  return sent;
}

/**
 * One handler for a write of J10: a session, a limit per hour, the input, the call, the mails. `answer` picks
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
    if (!result || result.code !== "ok") return fail(crewError(result?.code ?? "unavailable"), headers);

    const mailed = await mailCrew(result.notificationIds ?? [], deps, siteOrigin(origin, deps.origins)).catch(() => 0);
    return ok({ ...(options.answer(result) as object), mailed }, headers);
  };
}

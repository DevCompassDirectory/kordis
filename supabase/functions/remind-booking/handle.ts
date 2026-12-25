// remind-booking: Herinner (E4.1 4, DATABASE 12, ARCHITECTUUR 3.69). With a session only; for whoever manages
// the job. At most once a day per job, which the database counts. Invited: the mail with a new link to D2.
// Accepted with something missing: the mail what is needed, to F4. Accepted with shifts on new times that he
// has not answered (J2 4): the mail with was and becomes per shift, to F4. Never a price or an outcome in a mail.
import { z } from "zod";
import { corsHeaders, type ErrorCode, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { jobReminderMail, jobRemindTodoMail } from "../_shared/mail/jobMails.ts";
import { type ShiftLineChange, shiftChangedReminderMail } from "../_shared/mail/planningMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export const MAX_REMINDERS_PER_HOUR = 60;

export interface Reminded {
  code: string;
  kind: "reminder" | "todo" | "times" | null;
  email: string | null;
  booking_id: string | null;
  org_name: string | null;
  project_name: string | null;
  response_deadline: string | null;
  /** For times: the shifts on new times, with was and becomes (0076). */
  shifts?: ShiftLineChange[] | null;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  remind: (actor: string, bookingId: string, tokenHash: string) => Promise<Reminded>;
  send: SendMail;
  origins: string[];
  now: () => Date;
  newToken?: () => string;
}

const schema = z.object({ bookingId: z.string().uuid() });
const known: ErrorCode[] = ["not_found", "conflict", "rate_limited"];

export async function handle(request: Request, deps: Deps): Promise<Response> {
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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "remind-booking", MAX_REMINDERS_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input", field: "bookingId" }, headers);

  try {
    const token = (deps.newToken ?? newToken)();
    const result = await deps.remind(user.id, parsed.data.bookingId, await tokenHash(token));
    if (result.code !== "ok") {
      const code = (known as string[]).includes(result.code) ? (result.code as ErrorCode) : "unavailable";
      // Once a day: the page says so in its own words (status.step.remindLimit).
      return fail(code === "rate_limited" ? { code, reason: "today" } : { code }, headers);
    }
    const site = siteOrigin(origin, deps.origins);
    let mailed = false;
    if (result.email) {
      const org = result.org_name ?? "";
      const project = result.project_name ?? "";
      const mail =
        result.kind === "times"
          ? shiftChangedReminderMail(site, result.email, parsed.data.bookingId, org, project, result.shifts ?? [])
          : result.kind === "todo"
            ? jobRemindTodoMail(site, result.email, parsed.data.bookingId, org, project)
            : jobReminderMail(site, result.email, token, org, project, result.response_deadline ?? "");
      if (mail) mailed = await deps.send(mail).then((r) => r.sent, () => false);
    }
    return ok({ bookingId: parsed.data.bookingId, kind: result.kind, mailed }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

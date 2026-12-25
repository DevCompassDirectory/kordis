// Sending an invitation for a job, shared by send-booking-invite and create-sub-booking (E6 4, DATABASE 5.2,
// 5.9 and 12, ARCHITECTUUR 3.67 and 3.77). With a session only. The database checks the rules and the right:
// "not there" and "not allowed" are the same answer (DATABASE 12.1). The job goes on sent with a new link;
// then the mail with the link to D2. When the mail fails the job stays sent: the link can be sent again.
import { z } from "zod";
import { corsHeaders, type ErrorCode, fail, ok, readObject, siteOrigin } from "./http.ts";
import { jobInviteMail } from "./mail/jobMails.ts";
import { type ShiftLine, shiftRows } from "./mail/planningMails.ts";
import { type PlanningResult, planningError } from "./planning.ts";
import type { SendMail } from "./mail/send.ts";
import { type RateLimitHit, limit } from "./rateLimit.ts";
import type { GetUser } from "./session.ts";
import { newToken, tokenHash } from "./token.ts";

export const MAX_SENDS_PER_HOUR = 60;

export interface Sent {
  code: string;
  field: string | null;
  email: string | null;
  recipient_name: string | null;
  org_name: string | null;
  inviter_name: string | null;
  project_name: string | null;
  starts_on: string | null;
  ends_on: string | null;
  response_deadline: string | null;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  sendInvite: (actor: string, bookingId: string, tokenHash: string) => Promise<Sent>;
  send: SendMail;
  origins: string[];
  now: () => Date;
  newToken?: () => string;
  /** From Inhuur (J2): the shifts go on the concept before it is sent (set_booking_shifts, 0068). */
  setShifts?: (actor: string, bookingId: string, slots: Slot[]) => Promise<PlanningResult>;
  /** The shifts of the job, for the lines under the mail (booking_shift_lines, 0076). */
  shiftLines?: (bookingId: string) => Promise<ShiftLine[]>;
}

export interface Slot {
  shiftId: string;
  roleId: string;
}

const slot = z.object({ shiftId: z.string().uuid(), roleId: z.string().uuid() });
export const schema = z.object({ bookingId: z.string().uuid(), slots: z.array(slot).min(1).max(500).optional() });

const known: ErrorCode[] = ["not_found", "invalid_input", "cannot_hire"];

/** action names the function, for the limit per person per hour. */
export async function handleInvite(request: Request, deps: Deps, action: string): Promise<Response> {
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
    const minutes = await limit(deps.hit, [`user:${user.id}`], action, MAX_SENDS_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    return fail({ code: "invalid_input", field: typeof field === "string" ? field : "bookingId" }, headers);
  }

  try {
    const slots = parsed.data.slots ?? [];
    if (slots.length > 0) {
      if (!deps.setShifts) return fail({ code: "invalid_input", field: "slots" }, headers);
      const set = await deps.setShifts(user.id, parsed.data.bookingId, slots);
      if (set.code !== "ok") return fail(planningError(set.code), headers);
    }
    const token = (deps.newToken ?? newToken)();
    const sent = await deps.sendInvite(user.id, parsed.data.bookingId, await tokenHash(token));
    if (sent.code !== "ok") {
      const code = (known as string[]).includes(sent.code) ? (sent.code as ErrorCode) : "unavailable";
      return fail({ code, ...(code === "invalid_input" && sent.field ? { field: sent.field } : {}) }, headers);
    }
    let mailed = false;
    if (sent.email) {
      const mail = jobInviteMail(siteOrigin(origin, deps.origins), sent.email, token, {
        name: sent.inviter_name ?? "",
        orgName: sent.org_name ?? "",
        projectName: sent.project_name ?? "",
        from: sent.starts_on ?? "",
        to: sent.ends_on ?? "",
        deadline: sent.response_deadline ?? "",
      }, shiftRows(slots.length > 0 && deps.shiftLines ? await deps.shiftLines(parsed.data.bookingId).catch(() => []) : []));
      mailed = await deps.send(mail).then((r) => r.sent, () => false);
    }
    return ok({ bookingId: parsed.data.bookingId, mailed }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

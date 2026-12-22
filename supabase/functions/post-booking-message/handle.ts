// post-booking-message: Bericht sturen on E4.1 and Berichten on F4 (FLOWS KE-20, ARCHITECTUUR 3.69). With a
// session only, for either side of the job. The database keeps the message and the notification, and says
// whom to mail: at most once an hour per job. The mail never carries the text.
import { z } from "zod";
import { corsHeaders, type ErrorCode, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { jobMessageMail, myJobUrl, projectPeopleUrl } from "../_shared/mail/jobMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

export const MAX_MESSAGES_PER_HOUR = 120;

export interface Posted {
  code: string;
  to_worker: boolean | null;
  mail_to: string[] | null;
  booking_id: string | null;
  project_id: string | null;
  project_name: string | null;
  sender_name: string | null;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  post: (actor: string, bookingId: string, body: string) => Promise<Posted>;
  send: SendMail;
  origins: string[];
  now: () => Date;
}

const schema = z.object({ bookingId: z.string().uuid(), body: z.string().trim().min(1).max(4000) });
const known: ErrorCode[] = ["not_found", "invalid_input"];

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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "post-booking-message", MAX_MESSAGES_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input", field: "body" }, headers);

  try {
    const result = await deps.post(user.id, parsed.data.bookingId, parsed.data.body);
    if (result.code !== "ok" || !result.booking_id) {
      const code = (known as string[]).includes(result.code) ? (result.code as ErrorCode) : "unavailable";
      return fail(code === "invalid_input" ? { code, field: "body" } : { code }, headers);
    }
    const site = siteOrigin(origin, deps.origins);
    const url = result.to_worker ? myJobUrl(site, result.booking_id) : projectPeopleUrl(site, result.project_id ?? "");
    for (const to of result.mail_to ?? []) {
      await deps.send(jobMessageMail(to, url, result.sender_name ?? "", result.project_name ?? "")).catch(() => undefined);
    }
    return ok({ bookingId: result.booking_id }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

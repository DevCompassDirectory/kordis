// cancel-booking: Annuleren on E4.1 and Ik kan toch niet on F4 (E4.1 4, F4 4, DATABASE 12, ARCHITECTUUR 3.69).
// With a session only. The company gives a reason, the zzp'er a message; both are required. The database
// decides the side, withdraws what is open and tells the other side; then the mail, without the reason. Ik kan toch
// niet on a job under a crew request goes to the supplier with the button to the request (mail.crew.jobWithdrew, J12):
// the supplier does not manage the project of the company.
import { z } from "zod";
import { corsHeaders, type ErrorCode, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { crewJobWithdrewMail } from "../_shared/mail/crewMails.ts";
import { jobCancelledMail, jobPaths, jobWithdrewMail, myJobUrl } from "../_shared/mail/jobMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export const MAX_CANCELS_PER_HOUR = 60;

export interface Cancelled {
  code: string;
  side: "hiring_org" | "worker" | null;
  booking_id: string | null;
  project_id: string | null;
  project_name: string | null;
  org_name: string | null;
  worker_name: string | null;
  worker_has_account: boolean | null;
  link_made: boolean | null;
  recipients: string[] | null;
  /** The request of a crew job (0085), with the company it is for; null for any other job. */
  crew_request_id?: string | null;
  client_name?: string | null;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  cancel: (actor: string, bookingId: string, reason: string, tokenHash: string) => Promise<Cancelled>;
  send: SendMail;
  origins: string[];
  now: () => Date;
  newToken?: () => string;
}

const schema = z.object({ bookingId: z.string().uuid(), reason: z.string().trim().min(1).max(2000) });
const known: ErrorCode[] = ["not_found", "conflict", "invalid_input"];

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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "cancel-booking", MAX_CANCELS_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0] === "reason" ? "reason" : "bookingId";
    return fail({ code: "invalid_input", field }, headers);
  }

  try {
    const token = (deps.newToken ?? newToken)();
    const result = await deps.cancel(user.id, parsed.data.bookingId, parsed.data.reason, await tokenHash(token));
    if (result.code !== "ok" || !result.booking_id) {
      const code = (known as string[]).includes(result.code) ? (result.code as ErrorCode) : "unavailable";
      return fail(code === "invalid_input" ? { code, field: "reason" } : { code }, headers);
    }
    const site = siteOrigin(origin, deps.origins);
    for (const to of result.recipients ?? []) {
      const mail =
        result.side === "worker" && result.crew_request_id
          ? crewJobWithdrewMail(site, to, result.crew_request_id, result.worker_name ?? "", result.project_name ?? "", result.client_name ?? "")
          : result.side === "worker"
          ? jobWithdrewMail(site, to, result.project_id ?? "", result.worker_name ?? "", result.project_name ?? "")
          : jobCancelledMail(
              site,
              to,
              result.worker_has_account ? myJobUrl(site, result.booking_id) : result.link_made ? `${site}${jobPaths.job}${token}` : site,
              result.org_name ?? "",
              result.project_name ?? "",
            );
      await deps.send(mail).catch(() => undefined);
    }
    return ok({ bookingId: result.booking_id, side: result.side }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

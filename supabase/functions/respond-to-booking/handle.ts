// respond-to-booking: Accepteren and Afwijzen (D2 4, F4 4, DATABASE 12, ARCHITECTUUR 3.68). Accepting needs
// a session, with the account the job went to: by the token from D2, or in the app on F4. Declining works
// with only the token, or in the app with a session. The company gets a mail either way, never the terms.
// A job of a zzp'er under a crew request (0085) goes to the supplier: Afwijzen is mail.crew.jobDeclined from
// crew_request_mail_rows, Accepteren mail.job.accepted with the button to the request (J12), both in Crew leveren; the
// company that asked gets the names (mail.crew.names), from the notifications respond_to_booking made.
import { z } from "zod";
import { clientIp, corsHeaders, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { asErrorCode, limitLink, linkTokenPattern } from "../_shared/linkToken.ts";
import { mailCrewRequests } from "../_shared/crew.ts";
import { type CrewRequestMailRow, crewJobAcceptedMail } from "../_shared/mail/crewMails.ts";
import { jobAcceptedMail, jobDeclinedMail } from "../_shared/mail/jobMails.ts";
import { signRequestMail } from "../_shared/mail/signMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import type { RateLimitHit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export interface Responded {
  code: string;
  booking_id: string | null;
  project_id: string | null;
  project_name: string | null;
  worker_name: string | null;
  recipients: string[] | null;
  /** A job under a crew request (0085): the request, the company it is for, and the notifications it made. */
  crew_request_id?: string | null;
  client_name?: string | null;
  notification_ids?: string[] | null;
}

export interface Deps {
  hit: RateLimitHit;
  getUser: GetUser;
  respond: (args: { userId: string | null; hash: string | null; bookingId: string | null; action: "accept" | "decline"; reason: string | null }) => Promise<Responded>;
  send: SendMail;
  origins: string[];
  now: () => Date;
  /** The documents everyone on the project signs (E4.2, KE-6 5): the requests the database made on accepting. */
  pendingSignatures?: (bookingId: string) => Promise<string[]>;
  issueSignature?: (requestId: string, tokenHash: string) => Promise<{ code: string; email?: string; title?: string; orgName?: string }>;
  newToken?: () => string;
  /** The mails of a crew request (crew_request_mail_rows): the supplier on a no, the company with the names. */
  requestRows?: (ids: string[]) => Promise<CrewRequestMailRow[]>;
  markMailed?: (notificationId: string) => Promise<void>;
}

const token = z.string().regex(linkTokenPattern);
const schema = z.object({
  action: z.enum(["accept", "decline"]),
  token: token.optional(),
  bookingId: z.string().uuid().optional(),
  reason: z.string().trim().max(2000).optional(),
});

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  const body = (await readObject(request)) ?? {};
  try {
    const minutes = await limitLink(deps.hit, clientIp(request), `respond-to-booking:${String(body.action)}`, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success || (!parsed.data.token && !parsed.data.bookingId)) {
    if (body.token !== undefined && !token.safeParse(body.token).success) return fail({ code: "token_invalid" }, headers);
    return fail({ code: "invalid_input" }, headers);
  }
  const input = parsed.data;
  const site = siteOrigin(origin, deps.origins);

  try {
    const hash = input.token ? await tokenHash(input.token) : null;
    const user = await deps.getUser(request.headers.get("authorization")).catch(() => null);
    // Accepting always with a session (D00 4, DATABASE 12, 19-12); declining in the app too.
    if (!user && (input.action === "accept" || !hash)) return fail({ code: "not_found" }, headers);

    const result = await deps.respond({
      userId: user?.id ?? null,
      hash,
      bookingId: hash ? null : (input.bookingId ?? null),
      action: input.action,
      reason: input.action === "decline" ? (input.reason || null) : null,
    });
    if (result.code === "no_worker_account") return fail({ code: "conflict", reason: "no_worker_account" }, headers);
    if (result.code === "conflict") return fail({ code: "conflict", reason: "turn" }, headers);
    if (result.code !== "ok" || !result.booking_id) return fail({ code: asErrorCode(result.code) }, headers);

    const crewRequestId = result.crew_request_id ?? null;
    if (crewRequestId) {
      if (input.action === "accept") {
        for (const to of result.recipients ?? []) {
          await deps.send(crewJobAcceptedMail(site, to, crewRequestId, result.worker_name ?? "", result.project_name ?? "", result.client_name ?? "")).catch(() => undefined);
        }
      }
      await mailCrewRequests(result.notification_ids ?? [], deps, site).catch(() => 0);
    } else {
      const mail = input.action === "accept" ? jobAcceptedMail : jobDeclinedMail;
      for (const to of result.recipients ?? []) {
        await deps.send(mail(site, to, result.project_id ?? "", result.worker_name ?? "", result.project_name ?? "")).catch(() => undefined);
      }
    }
    if (input.action === "accept" && deps.pendingSignatures && deps.issueSignature) {
      const pending = await deps.pendingSignatures(result.booking_id).catch(() => [] as string[]);
      for (const requestId of pending) {
        const link = (deps.newToken ?? newToken)();
        const issued = await deps.issueSignature(requestId, await tokenHash(link)).catch(() => null);
        if (issued?.code !== "ok" || !issued.email) continue;
        await deps.send(signRequestMail(site, issued.email, link, issued.orgName ?? "", issued.title ?? "")).catch(() => undefined);
      }
    }
    return ok({ bookingId: result.booking_id, ...(crewRequestId ? { crewRequestId } : {}) }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

// What propose-terms, respond-to-terms and end-standing-agreement share (ARCHITECTUUR 3.66): a session,
// a limit per person, the answer of the database turned into the codes of DATABASE 12.1, and a mail to
// everyone on the other side. "Not there" and "not allowed" are the same answer.
import type { z } from "zod";
import { corsHeaders, type FunctionError, fail, ok, readObject, siteOrigin } from "./http.ts";
import type { Mail, SendMail } from "./mail/send.ts";
import type { Side } from "./mail/termsMails.ts";
import { type RateLimitHit, limit } from "./rateLimit.ts";
import type { GetUser } from "./session.ts";

export const MAX_AGREEMENT_CALLS_PER_HOUR = 60;

/** What every one of the three database functions gives back. */
export interface AgreementResult {
  code: string;
  agreement_id?: string | null;
  proposal_id?: string | null;
  connection_id: string | null;
  recipient_side: Side | null;
  recipients: string[] | null;
  /** Set when the proposal is at a job (ARCHITECTUUR 3.68). */
  booking_id?: string | null;
}

export interface AgreementDeps<R extends AgreementResult> {
  getUser: GetUser;
  hit: RateLimitHit;
  call: (actor: string, input: unknown) => Promise<R>;
  send: SendMail;
  origins: string[];
  now: () => Date;
}

export function agreementCode(code: string): FunctionError {
  switch (code) {
    case "conflict":
      return { code: "conflict", reason: "turn" };
    case "invalid":
    case "invalid_input":
      return { code: "invalid_input" };
    case "no_worker_account":
      return { code: "conflict", reason: "no_worker_account" };
    case "not_allowed":
    case "not_found":
      return { code: "not_found" };
    default:
      return { code: "unavailable" };
  }
}

export async function handleAgreement<S extends z.ZodTypeAny, R extends AgreementResult>(
  request: Request,
  deps: AgreementDeps<R>,
  name: string,
  schema: S,
  /** The mail to one recipient, or null when this answer sends none. */
  mail: ((site: string, to: string, result: R) => Mail | null) | null,
): Promise<Response> {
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
    const minutes = await limit(deps.hit, [`user:${user.id}`], name, MAX_AGREEMENT_CALLS_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const field = String(parsed.error.issues[0]?.path[0] ?? "");
    return fail({ code: "invalid_input", ...(field ? { field } : {}) }, headers);
  }

  try {
    const result = await deps.call(user.id, parsed.data);
    if (result.code !== "ok") return fail(agreementCode(result.code), headers);
    if (mail) {
      const site = siteOrigin(origin, deps.origins);
      for (const to of result.recipients ?? []) {
        const message = mail(site, to, result);
        if (message) await deps.send(message).catch(() => undefined);
      }
    }
    return ok(
      {
        agreementId: result.agreement_id ?? null,
        ...(result.proposal_id ? { proposalId: result.proposal_id } : {}),
        ...(result.booking_id ? { bookingId: result.booking_id } : {}),
      },
      headers,
    );
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

// remind-signature: Herinner (G2 4, ARCHITECTUUR 3.73). With a session; whoever asked for the signature. At
// most once a day per request, with a fresh link; the old one keeps working until it expires.
// With a bookingId instead: Herinner {naam} on the Via card of Dossiers (E4.1, ARCHITECTUUR 3.202), for owner or
// planner. The party gets a notification, and a mail when he wants mail about Dossier en documenten, with the names
// of the people he brought along who still have to sign. Once a day per party.
import { z } from "zod";
import { corsHeaders, fail, type FunctionError, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { partyDocumentsReminderMail, signReminderMail } from "../_shared/mail/signMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export interface Reminded {
  code: string;
  reason?: string;
  email?: string;
  orgName?: string;
  title?: string;
}

export interface PartyReminded {
  code: string;
  reason?: string;
  email?: string | null;
  name?: string;
  orgName?: string;
  projectName?: string;
  bookingId?: string;
  names?: string[];
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  remind: (actor: string, requestId: string, tokenHash: string) => Promise<Reminded>;
  remindParty: (actor: string, bookingId: string) => Promise<PartyReminded>;
  send: SendMail;
  origins: string[];
  now: () => Date;
  newToken?: () => string;
}

const schema = z.object({ requestId: z.string().uuid() });
const partySchema = z.object({ bookingId: z.string().uuid() });

const conflictOr = (r: { code: string; reason?: string }): FunctionError =>
  r.code === "conflict" ? (r.reason ? { code: "conflict", reason: r.reason } : { code: "conflict" }) : { code: "not_found" };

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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "remind-signature", 30, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  const body = (await readObject(request)) ?? {};
  if ("bookingId" in body) return remindParty(body, user.id, origin, headers, deps);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return fail({ code: "invalid_input", field: "requestId" }, headers);

  const token = (deps.newToken ?? newToken)();
  let result: Reminded;
  try {
    result = await deps.remind(user.id, parsed.data.requestId, await tokenHash(token));
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (result.code !== "ok") return fail(conflictOr(result), headers);
  const sent = await deps
    .send(signReminderMail(siteOrigin(origin, deps.origins), result.email ?? "", token, result.orgName ?? "", result.title ?? ""))
    .then((r) => r.sent, () => false);
  return ok({ mailed: sent }, headers);
}

async function remindParty(body: Record<string, unknown>, actor: string, origin: string | null, headers: Record<string, string>, deps: Deps): Promise<Response> {
  const parsed = partySchema.safeParse(body);
  if (!parsed.success) return fail({ code: "invalid_input", field: "bookingId" }, headers);
  let result: PartyReminded;
  try {
    result = await deps.remindParty(actor, parsed.data.bookingId);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (result.code !== "ok") return fail(conflictOr(result), headers);
  const names = result.names ?? [];
  if (!result.email) return ok({ mailed: false, names }, headers);
  const mail = partyDocumentsReminderMail(siteOrigin(origin, deps.origins), result.email, result.name ?? null, {
    orgName: result.orgName ?? "",
    projectName: result.projectName ?? "",
    names,
    bookingId: result.bookingId ?? parsed.data.bookingId,
  });
  const sent = await deps.send(mail).then((r) => r.sent, () => false);
  return ok({ mailed: sent, names }, headers);
}

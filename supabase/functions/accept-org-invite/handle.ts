// accept-org-invite: the link page of an invitation (D1, D00, DATABASE 12.2, ARCHITECTUUR 3.41). Open,
// with the token; four actions:
// - view: what the page shows, only of this one invitation, and per state only what D00 allows.
// - accept: with a session, the account must be the one invited; without one, a name and a password
//   make a confirmed user first, since the link is the proof (D00 4). Fails the rest, the user goes again.
// - decline: Dit is niet voor mij. The owner gets a notification and a mail.
// - request: Vraag een nieuwe link, for an expired invitation. The owner gets a notification and a mail.
// Limited per sender; a token for another purpose counts on that token in the database.
import { z } from "zod";
import type { CreateConfirmedUser, DeleteUser } from "../_shared/admin.ts";
import { clientIp, corsHeaders, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { asErrorCode, limitLink, linkTokenPattern } from "../_shared/linkToken.ts";
import { linkRequestedMail, memberDeclinedMail } from "../_shared/mail/inviteMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import type { RateLimitHit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { tokenHash } from "../_shared/token.ts";

/** At least as long as Supabase asks (ACTIES-PASCAL 10), as in register-account. */
export const MIN_PASSWORD = 12;

export interface InviteView {
  code: string;
  purpose?: "org_invite" | "pilot_invite";
  email?: string;
  role?: string | null;
  orgName?: string | null;
  inviterName?: string | null;
  expiresAt?: string | null;
  usedAt?: string | null;
  hasAccount?: boolean;
  /** The names of the roles on the work, for a medewerker and a crewlid (0118, O.32). */
  workRoles?: string[];
}

export interface MailFacts {
  code: string;
  sent?: boolean;
  email?: string;
  ownerEmail?: string | null;
}

export interface Deps {
  hit: RateLimitHit;
  getUser: GetUser;
  view: (hash: string) => Promise<InviteView>;
  accept: (hash: string, userId: string, firstName: string | null, lastName: string | null) => Promise<{ code: string; member_org: string | null }>;
  decline: (hash: string) => Promise<MailFacts>;
  request: (hash: string) => Promise<MailFacts>;
  createUser: CreateConfirmedUser;
  deleteUser: DeleteUser;
  send: SendMail;
  origins: string[];
  now: () => Date;
}

const token = z.string().regex(linkTokenPattern);
const name = z.string().trim().min(1).max(80);
const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("view"), token }),
  z.object({ action: z.literal("decline"), token }),
  z.object({ action: z.literal("request"), token }),
  z.object({
    action: z.literal("accept"),
    token,
    firstName: name.optional(),
    lastName: name.optional(),
    password: z.string().min(MIN_PASSWORD).max(200).optional(),
  }),
]);

const stateOf: Record<string, string> = {
  ok: "open",
  token_expired: "expired",
  token_used: "used",
  token_revoked: "revoked",
  token_blocked: "blocked",
};

/** Per state only what the page may show (D00 3): no sender for a link that does not exist. */
function shown(view: InviteView) {
  const state = stateOf[view.code] ?? "invalid";
  const pilot = view.purpose === "pilot_invite";
  if (state === "open") {
    return {
      state,
      purpose: view.purpose,
      email: view.email,
      expiresAt: view.expiresAt,
      ...(pilot ? {} : { role: view.role, orgName: view.orgName, inviterName: view.inviterName, hasAccount: view.hasAccount === true }),
      ...(!pilot && Array.isArray(view.workRoles) ? { workRoles: view.workRoles } : {}),
    };
  }
  if (state === "used") return { state, purpose: view.purpose, usedAt: view.usedAt };
  if ((state === "expired" || state === "revoked") && !pilot) return { state, purpose: view.purpose, inviterName: view.inviterName };
  if (state === "blocked") return { state };
  return { state: state === "expired" || state === "revoked" ? state : "invalid", purpose: view.purpose };
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  const body = (await readObject(request)) ?? {};
  const action = typeof body.action === "string" ? body.action : "view";
  try {
    const minutes = await limitLink(deps.hit, clientIp(request), `accept-org-invite:${action}`, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    if (!token.safeParse(body.token).success) return fail({ code: "token_invalid" }, headers);
    const field = String(parsed.error.issues[0]?.path[0] ?? "");
    return fail({ code: "invalid_input", ...(field ? { field } : {}) }, headers);
  }
  const input = parsed.data;
  const site = siteOrigin(origin, deps.origins);

  try {
    const hash = await tokenHash(input.token);

    if (input.action === "view") return ok(shown(await deps.view(hash)), headers);

    if (input.action === "decline") {
      const facts = await deps.decline(hash);
      if (facts.code !== "ok") return fail({ code: asErrorCode(facts.code) }, headers);
      if (facts.ownerEmail && facts.email) await deps.send(memberDeclinedMail(site, facts.ownerEmail, facts.email)).catch(() => undefined);
      return ok({}, headers);
    }

    if (input.action === "request") {
      const facts = await deps.request(hash);
      if (facts.code !== "ok") return fail({ code: asErrorCode(facts.code) }, headers);
      if (facts.sent && facts.ownerEmail && facts.email) await deps.send(linkRequestedMail(site, facts.ownerEmail, facts.email)).catch(() => undefined);
      return ok({}, headers);
    }

    // accept
    const user = await deps.getUser(request.headers.get("authorization"));
    if (user) {
      const result = await deps.accept(hash, user.id, null, null);
      if (result.code !== "ok") return fail({ code: asErrorCode(result.code) }, headers);
      return ok({ orgId: result.member_org, signIn: false }, headers);
    }

    const view = await deps.view(hash);
    if (view.code !== "ok" || view.purpose !== "org_invite" || !view.email)
      return fail({ code: asErrorCode(view.code === "ok" ? "token_invalid" : view.code) }, headers);
    // An address with an account logs in first and comes back to the same link (D00 4).
    if (view.hasAccount) return fail({ code: "conflict", reason: "has_account" }, headers);
    if (!input.firstName) return fail({ code: "invalid_input", field: "firstName" }, headers);
    if (!input.lastName) return fail({ code: "invalid_input", field: "lastName" }, headers);
    if (!input.password) return fail({ code: "invalid_input", field: "password" }, headers);

    const created = await deps.createUser(view.email, input.password);
    if (!created.ok) {
      if (created.reason === "exists") return fail({ code: "conflict", reason: "has_account" }, headers);
      if (created.reason === "weak") return fail({ code: "invalid_input", field: "password", reason: "weak" }, headers);
      return fail({ code: "unavailable" }, headers);
    }
    let result: { code: string; member_org: string | null } | null = null;
    try {
      result = await deps.accept(hash, created.id, input.firstName, input.lastName);
    } catch {
      result = null;
    }
    if (!result || result.code !== "ok") {
      // All or nothing: the user we just made goes again.
      await deps.deleteUser(created.id).catch(() => undefined);
      return fail({ code: result ? asErrorCode(result.code) : "unavailable" }, headers);
    }
    return ok({ orgId: result.member_org, signIn: true, email: view.email }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

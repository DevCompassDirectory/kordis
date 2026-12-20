// register-account: C3 (DATABASE 3.3 and 12, ARCHITECTUUR 3.39). Open without a session. Two actions:
// `check` looks whether an invitation is good and gives its address; `register` makes the account.
// Signing up at Supabase itself is off, so this function creates the user, then calls register_account
// for everything else in one transaction. Fails that, then the user is removed again: all or nothing.
// An address that already has an account gets the answer every address gets, and a mail that says so.
import { z } from "zod";
import { clientIp, corsHeaders, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { legalDocuments } from "../_shared/legal.ts";
import { confirmMail, existsMail } from "../_shared/mail/authMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import { checkRegistration, countries } from "../_shared/registration.ts";
import { tokenHash } from "../_shared/token.ts";

export const MAX_REGISTER_PER_HOUR = 10;
export const MAX_CHECK_PER_HOUR = 30;
const WINDOW_SECONDS = 3600;
/** At least as long as Supabase asks (ACTIES-PASCAL 0). */
export const MIN_PASSWORD = 12;

/** During the pilot an account needs an invitation (DATABASE 3.3). Equal to src/core/auth/registration.ts. */
export type RegistrationMode = "invite_only" | "open";
export const defaultMode: RegistrationMode = "invite_only";

export type CreatedUser = { ok: true; id: string; tokenHash: string } | { ok: false; reason: "exists" | "weak" | "failed" };

export interface RegisterArgs {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  kind: "company" | "sole_trader";
  orgName: string;
  countryCode: string;
  registrationKind: string;
  registrationNumber: string;
  tradeRegisterNumber: string | null;
  vatNumber: string | null;
  sector: string;
  inviteHash: string | null;
  versions: Record<string, string>;
  ip: string | null;
}

export interface Deps {
  hit: RateLimitHit;
  checkInvite: (hash: string) => Promise<{ code: string; email: string | null }>;
  emailTaken: (email: string) => Promise<boolean>;
  createUser: (email: string, password: string) => Promise<CreatedUser>;
  register: (args: RegisterArgs) => Promise<{ code: string; org_id: string | null }>;
  deleteUser: (id: string) => Promise<void>;
  send: SendMail;
  /** The check of a Dutch number at the KvK, right after registering (DATABASE 12). Failing changes nothing. */
  checkNumber?: (actor: string, orgId: string) => Promise<unknown>;
  origins: string[];
  mode: RegistrationMode;
  now: () => Date;
}

const text = (max: number) => z.string().trim().min(1).max(max);
const accepted = z.literal(true);

const registerSchema = z.object({
  action: z.literal("register"),
  kind: z.enum(["company", "sole_trader"]),
  invite: z.string().min(8).max(200).optional(),
  firstName: text(80),
  lastName: text(80),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(MIN_PASSWORD).max(200),
  orgName: text(160),
  country: z.enum(countries),
  registrationNumber: z.string().max(60).optional(),
  tradeRegisterNumber: z.string().max(60).optional(),
  vatNumber: z.string().max(60).optional(),
  sector: z.string().regex(/^[a-z_]{2,40}$/).default("events"),
  acceptTerms: accepted,
  acceptDpa: z.boolean().optional(),
  acceptPilot: z.boolean().optional(),
});

const checkSchema = z.object({ action: z.literal("check"), invite: z.string().min(8).max(200) });

type TokenCode = "token_expired" | "token_used" | "token_revoked" | "token_invalid";
const tokenCodes = new Set<string>(["token_expired", "token_used", "token_revoked", "token_invalid"]);
const asTokenCode = (code: string): TokenCode => (tokenCodes.has(code) ? (code as TokenCode) : "token_invalid");

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  const body = await readObject(request);
  if (!body) return fail({ code: "invalid_input" }, headers);
  const action = body.action === "check" ? "check" : "register";

  const ip = clientIp(request);
  const keys = ip ? [`ip:${ip}`] : [];
  if (action === "register" && typeof body.email === "string" && body.email.trim()) keys.push(`email:${body.email.trim().toLowerCase()}`);
  let minutes: number | null;
  try {
    minutes = await limit(
      deps.hit,
      keys,
      `register-account:${action}`,
      action === "check" ? MAX_CHECK_PER_HOUR : MAX_REGISTER_PER_HOUR,
      WINDOW_SECONDS,
      deps.now(),
    );
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);

  if (action === "check") {
    const parsed = checkSchema.safeParse(body);
    if (!parsed.success) return fail({ code: "token_invalid" }, headers);
    try {
      const invite = await deps.checkInvite(await tokenHash(parsed.data.invite));
      if (invite.code !== "ok") return fail({ code: asTokenCode(invite.code) }, headers);
      return ok({ email: invite.email }, headers);
    } catch {
      return fail({ code: "unavailable" }, headers);
    }
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    const field = String(parsed.error.issues[0]?.path[0] ?? "");
    return fail({ code: "invalid_input", ...(field ? { field } : {}) }, headers);
  }
  const form = parsed.data;
  const company = form.kind === "company";
  // During the pilot only a company we invited gets an account here (C3 5).
  if (deps.mode === "invite_only" && (!form.invite || !company)) return fail({ code: "token_invalid" }, headers);
  if (company && form.acceptDpa !== true) return fail({ code: "invalid_input", field: "acceptDpa" }, headers);
  if (form.invite && form.acceptPilot !== true) return fail({ code: "invalid_input", field: "acceptPilot" }, headers);

  const numbers = checkRegistration(form.country, form);
  if (!numbers.ok) return fail({ code: "invalid_input", field: numbers.field, reason: numbers.problem }, headers);

  const site = siteOrigin(origin, deps.origins);
  try {
    const inviteHash = form.invite ? await tokenHash(form.invite) : null;
    if (inviteHash) {
      const invite = await deps.checkInvite(inviteHash);
      if (invite.code !== "ok") return fail({ code: asTokenCode(invite.code) }, headers);
      // The address of an invitation cannot change (C3 3).
      if ((invite.email ?? "").toLowerCase() !== form.email) return fail({ code: "token_invalid" }, headers);
    }

    if (await deps.emailTaken(form.email)) {
      await deps.send(existsMail(site, form.email));
      return ok({}, headers);
    }

    const user = await deps.createUser(form.email, form.password);
    if (!user.ok) {
      if (user.reason === "exists") {
        await deps.send(existsMail(site, form.email));
        return ok({}, headers);
      }
      if (user.reason === "weak") return fail({ code: "invalid_input", field: "password", reason: "weak" }, headers);
      return fail({ code: "unavailable" }, headers);
    }

    const versions: Record<string, string> = { terms: legalDocuments.terms.version, privacy: legalDocuments.privacy.version };
    if (company) versions.dpa = legalDocuments.dpa.version;
    if (inviteHash) versions.pilot = legalDocuments.pilot.version;

    let result: { code: string; org_id: string | null } | null = null;
    try {
      result = await deps.register({
        userId: user.id,
        email: form.email,
        firstName: form.firstName,
        lastName: form.lastName,
        kind: form.kind,
        orgName: form.orgName,
        countryCode: numbers.countryCode,
        registrationKind: numbers.kind,
        registrationNumber: numbers.number,
        tradeRegisterNumber: numbers.tradeRegisterNumber,
        vatNumber: numbers.vatNumber,
        sector: form.sector,
        inviteHash,
        versions,
        ip,
      });
    } catch {
      result = null;
    }
    if (!result || result.code !== "ok") {
      // All or nothing: the user we just made goes again, so the address can try once more.
      await deps.deleteUser(user.id).catch(() => undefined);
      if (result && tokenCodes.has(result.code)) return fail({ code: asTokenCode(result.code) }, headers);
      return fail({ code: "unavailable" }, headers);
    }

    await deps.send(confirmMail(site, form.email, user.tokenHash, user.id));
    if (numbers.kind === "kvk" && result.org_id && deps.checkNumber) await deps.checkNumber(user.id, result.org_id).catch(() => undefined);
    return ok({}, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

// invite-member: the owner invites a colleague with a role (D1, DATABASE 12, ARCHITECTUUR 3.41). With a
// session only. The function checks the right itself, in create_org_invite: only an active owner of that
// company. "Not there" and "not allowed" are the same answer (DATABASE 12.1).
import { z } from "zod";
import { corsHeaders, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { asErrorCode } from "../_shared/linkToken.ts";
import { type InviteRole, memberInviteMail } from "../_shared/mail/inviteMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export const MAX_INVITES_PER_HOUR = 30;

export interface CreateInviteArgs {
  actor: string;
  orgId: string;
  email: string;
  role: InviteRole;
  tokenHash: string;
}

export interface CreatedInvite {
  code: string;
  org_name: string | null;
  inviter_name: string | null;
  expires_at: string | null;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  createInvite: (args: CreateInviteArgs) => Promise<CreatedInvite>;
  send: SendMail;
  origins: string[];
  now: () => Date;
  newToken?: () => string;
}

const schema = z.object({
  orgId: z.string().uuid(),
  email: z.string().trim().toLowerCase().email().max(254),
  role: z.enum(["planner", "project_lead", "employee"]),
});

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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "invite-member", MAX_INVITES_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const field = String(parsed.error.issues[0]?.path[0] ?? "");
    return fail({ code: "invalid_input", ...(field ? { field } : {}) }, headers);
  }
  const { orgId, email, role } = parsed.data;

  const token = (deps.newToken ?? newToken)();
  let created: CreatedInvite;
  try {
    created = await deps.createInvite({ actor: user.id, orgId, email, role, tokenHash: await tokenHash(token) });
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (created.code !== "ok") return fail({ code: asErrorCode(created.code) }, headers);

  const mail = memberInviteMail(siteOrigin(origin, deps.origins), email, token, created.inviter_name ?? "", created.org_name ?? "", role);
  await deps.send(mail).catch(() => undefined);
  return ok({ expiresAt: created.expires_at }, headers);
}

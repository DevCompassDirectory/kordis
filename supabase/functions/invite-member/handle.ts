// invite-member: the owner invites a colleague with a role (D1, DATABASE 12, ARCHITECTUUR 3.41). With a
// session only. The function checks the right itself, in create_org_invite: only an active owner of that
// company, or a planner for the role crew (J13). "Not there" and "not allowed" are the same answer (DATABASE 12.1).
// A medewerker and a crewlid can get their roles on the work along (J6, P.8, J13): they go in the token and hold
// after accepting; for another role they are refused. A crewlid gets mail.invite.crew (TEKSTEN-MAILS 8). A name may
// go along (Iemand nieuw, J13 4). Sent again without roles or name, the open invitation keeps its own (0084); a
// planner does not replace an open invitation with another role (conflict).
import { z } from "zod";
import { corsHeaders, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { asErrorCode } from "../_shared/linkToken.ts";
import { type InviteRole, crewInviteMail, memberInviteMail } from "../_shared/mail/inviteMails.ts";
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
  workRoles: string[] | null;
  /** The name of Iemand nieuw (J13 4), shown at the open invitation. */
  name: string | null;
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
  role: z.enum(["planner", "project_lead", "employee", "crew"]),
  workRoles: z.array(z.string().uuid()).max(50).optional(),
  name: z.string().trim().max(200).optional(),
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
  const workRoles = parsed.data.workRoles?.length ? [...new Set(parsed.data.workRoles)] : null;
  if (workRoles && role !== "employee" && role !== "crew") return fail({ code: "invalid_input", field: "workRoles" }, headers);
  const name = parsed.data.name ? parsed.data.name : null;

  const token = (deps.newToken ?? newToken)();
  let created: CreatedInvite;
  try {
    created = await deps.createInvite({ actor: user.id, orgId, email, role, tokenHash: await tokenHash(token), workRoles, name });
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (created.code !== "ok") return fail({ code: asErrorCode(created.code) }, headers);

  const site = siteOrigin(origin, deps.origins);
  const mail = role === "crew"
    ? crewInviteMail(site, email, token, created.inviter_name ?? "", created.org_name ?? "", created.expires_at)
    : memberInviteMail(site, email, token, created.inviter_name ?? "", created.org_name ?? "", role);
  await deps.send(mail).catch(() => undefined);
  return ok({ expiresAt: created.expires_at }, headers);
}

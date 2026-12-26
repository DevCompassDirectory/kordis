// The entry of invite-connection in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { type Created, handle, type InviteTerms, type Target } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    create: async (args) =>
      first(await db.rpc<Created | Created[]>("create_connection_invite", {
        p_actor: args.actor,
        p_org: args.orgId,
        p_side: args.side,
        p_email: args.email,
        p_name: args.name,
        p_token_hash: args.tokenHash,
      })) ?? { code: "unavailable", connection_id: null, org_name: null, inviter_name: null, expires_at: null },
    propose: async (actor, connectionId, terms: InviteTerms) =>
      first(await db.rpc<{ code: string } | Array<{ code: string }>>("propose_standing_terms", {
        p_actor: actor,
        p_connection: connectionId,
        p_agreement: null,
        p_name: "name" in terms ? terms.name : null,
        p_effective_from: "effectiveFrom" in terms ? terms.effectiveFrom : null,
        p_terms: "terms" in terms ? terms.terms : null,
        p_own_terms: "ownTermsId" in terms ? terms.ownTermsId : null,
        p_supersedes: null,
        p_note: null,
      })) ?? { code: "unavailable" },
    addCrewMember: async (actor, orgId, connectionId, roleIds) =>
      (await db.rpc<{ code: string; crewMemberId?: string }>("add_crew_member", {
        p_actor: actor,
        p_org: orgId,
        p_member: null,
        p_connection: connectionId,
        p_roles: roleIds,
      })) ?? { code: "unavailable" },
    target: async (actor, connectionId) =>
      first(await db.rpc<Target | Target[]>("connection_invite_target", { p_actor: actor, p_connection: connectionId })),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);

// invite-connection: Iemand uitnodigen (E10 4) and Opdrachtgever uitnodigen (F9 4), and Herinner (E12 5)
// (DATABASE 5.8 and 12, ARCHITECTUUR 3.64). With a session only. The right is checked in the database,
// in create_connection_invite: "not there" and "not allowed" are the same answer (DATABASE 12.1).
// During the pilot a zzp'er only invites an address of a company that works with Kordis: conflict with
// reason no_company. Who is already in the network: conflict with reason connected.
// A crew supplier invites a zzp'er into its crew (J13 4, 0085): crewRoles, only with side hiring_org and not with
// Herinner. After the invitation add_crew_member puts the invited relation in the crew with those roles; when the
// database refuses that, no mail goes out, as with the terms.
import { z } from "zod";
import { crewError } from "../_shared/crew.ts";
import {
  corsHeaders,
  fail,
  ok,
  readObject,
  siteOrigin,
} from "../_shared/http.ts";
import {
  introFromWorkerMail,
  introToWorkerMail,
} from "../_shared/mail/introMails.ts";
import { introToCompanyMail } from "../_shared/mail/termsMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export const MAX_INVITES_PER_HOUR = 30;

export type Side = "hiring_org" | "worker";

export interface CreateArgs {
  actor: string;
  orgId: string;
  side: Side;
  email: string;
  name: string | null;
  tokenHash: string;
}

export interface Created {
  code: string;
  connection_id: string | null;
  org_name: string | null;
  inviter_name: string | null;
  expires_at: string | null;
}

export interface Target {
  org_id: string;
  side: Side;
  email: string;
  name: string | null;
}

/** The terms that go with an invitation (E10 4, F9 4, ARCHITECTUUR 3.66): the company the agreement as
 * discussed, the zzp'er one of his own sets. They become the first proposal of a standing agreement. */
export type InviteTerms =
  | {
      name: string;
      effectiveFrom: string;
      terms: Record<string, string | number | boolean | null>;
    }
  | { ownTermsId: string };

export interface Deps {
  /** add_crew_member (0071, 0085) on the invited relation. */
  addCrewMember?: (
    actor: string,
    orgId: string,
    connectionId: string,
    roleIds: string[],
  ) => Promise<{ code: string; crewMemberId?: string }>;
  propose?: (
    actor: string,
    connectionId: string,
    terms: InviteTerms,
  ) => Promise<{ code: string }>;
  getUser: GetUser;
  hit: RateLimitHit;
  create: (args: CreateArgs) => Promise<Created>;
  target: (actor: string, connectionId: string) => Promise<Target | null>;
  send: SendMail;
  origins: string[];
  now: () => Date;
  newToken?: () => string;
}

const schema = z.union([
  z.object({
    orgId: z.string().uuid(),
    side: z.enum(["hiring_org", "worker"]),
    email: z.string().trim().toLowerCase().email().max(254),
    name: z.string().trim().max(120).optional(),
    terms: z
      .union([
        z.object({
          name: z.string().trim().min(1).max(80),
          effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          terms: z.record(
            z.string(),
            z.union([z.string(), z.number(), z.boolean(), z.null()]),
          ),
        }),
        z.object({ ownTermsId: z.string().uuid() }),
      ])
      .optional(),
    crewRoles: z.array(z.string().uuid()).max(50).optional(),
  }),
  z.object({ connectionId: z.string().uuid() }),
]);

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  let user;
  try {
    user = await deps.getUser(request.headers.get("authorization"));
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (!user) return fail({ code: "not_found" }, headers);

  try {
    const minutes = await limit(
      deps.hit,
      [`user:${user.id}`],
      "invite-connection",
      MAX_INVITES_PER_HOUR,
      3600,
      deps.now(),
    );
    if (minutes !== null)
      return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const field = String(parsed.error.issues[0]?.path[0] ?? "");
    return fail(
      { code: "invalid_input", ...(field ? { field } : {}) },
      headers,
    );
  }

  try {
    let input: Omit<CreateArgs, "actor" | "tokenHash">;
    const terms = "connectionId" in parsed.data ? undefined : parsed.data.terms;
    const crewRoles =
      "connectionId" in parsed.data ? undefined : parsed.data.crewRoles;
    if (crewRoles && (parsed.data as { side: Side }).side !== "hiring_org") {
      return fail({ code: "invalid_input", field: "crewRoles" }, headers);
    }
    // A set of his own is for the zzp'er only; values he fills in himself both sides may send (P.19).
    if (
      terms &&
      "ownTermsId" in terms &&
      (parsed.data as { side: Side }).side !== "worker"
    ) {
      return fail({ code: "invalid_input", field: "terms" }, headers);
    }
    if ("connectionId" in parsed.data) {
      const target = await deps.target(user.id, parsed.data.connectionId);
      if (!target) return fail({ code: "not_found" }, headers);
      input = {
        orgId: target.org_id,
        side: target.side,
        email: target.email,
        name: target.name,
      };
    } else {
      input = {
        orgId: parsed.data.orgId,
        side: parsed.data.side,
        email: parsed.data.email,
        name: parsed.data.name || null,
      };
    }

    const token = (deps.newToken ?? newToken)();
    const created = await deps.create({
      actor: user.id,
      ...input,
      tokenHash: await tokenHash(token),
    });
    switch (created.code) {
      case "ok":
        break;
      case "conflict":
        return fail({ code: "conflict", reason: "connected" }, headers);
      case "no_company":
        return fail({ code: "conflict", reason: "no_company" }, headers);
      case "invalid_input":
        return fail(
          { code: "invalid_input", field: "email", reason: "self" },
          headers,
        );
      case "not_found":
        return fail({ code: "not_found" }, headers);
      default:
        return fail({ code: "unavailable" }, headers);
    }

    // The terms first: when the database refuses them, no mail goes out. Sending again renews the link.
    if (terms && created.connection_id) {
      if (!deps.propose) return fail({ code: "unavailable" }, headers);
      const proposed = await deps.propose(
        user.id,
        created.connection_id,
        terms,
      );
      if (proposed.code === "invalid")
        return fail({ code: "invalid_input", field: "terms" }, headers);
      if (proposed.code !== "ok")
        return fail(
          { code: proposed.code === "not_found" ? "not_found" : "unavailable" },
          headers,
        );
    }

    let crewMemberId: string | null = null;
    if (crewRoles && created.connection_id) {
      if (!deps.addCrewMember) return fail({ code: "unavailable" }, headers);
      const added = await deps.addCrewMember(
        user.id,
        input.orgId,
        created.connection_id,
        [...new Set(crewRoles)],
      );
      if (added.code !== "ok") {
        const error = crewError(added.code);
        return fail(
          error.code === "invalid_input"
            ? { ...error, field: "crewRoles" }
            : error,
          headers,
        );
      }
      crewMemberId = added.crewMemberId ?? null;
    }

    const site = siteOrigin(origin, deps.origins);
    const mail =
      input.side === "hiring_org"
        ? introToWorkerMail(
            site,
            input.email,
            token,
            created.inviter_name ?? "",
            created.org_name ?? "",
          )
        : terms
          ? introToCompanyMail(
              site,
              input.email,
              token,
              created.inviter_name ?? "",
              created.org_name ?? "",
            )
          : introFromWorkerMail(
              site,
              input.email,
              token,
              created.inviter_name ?? "",
              created.org_name ?? "",
            );
    await deps.send(mail).catch(() => undefined);
    return ok(
      {
        connectionId: created.connection_id,
        email: input.email,
        expiresAt: created.expires_at,
        ...(crewMemberId ? { crewMemberId } : {}),
      },
      headers,
    );
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

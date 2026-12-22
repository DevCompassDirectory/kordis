// accept-connection: Accepteren and Dit is niet voor mij (D5 4, E10 4, F9 3, DATABASE 12, ARCHITECTUUR
// 3.64). Accepting needs a session, with the account the invitation was sent to: by the token from D5, or
// in the app by a received invitation. Declining works with only the token (DATABASE 12, 19-12), or in the
// app with a session. The sender gets a mail either way.
import { z } from "zod";
import { clientIp, corsHeaders, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { asErrorCode, limitLink, linkTokenPattern } from "../_shared/linkToken.ts";
import { introAcceptedMail, introDeclinedMail } from "../_shared/mail/introMails.ts";
import { termsAgreedMail } from "../_shared/mail/termsMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import type { RateLimitHit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { tokenHash } from "../_shared/token.ts";

export interface Accepted {
  code: string;
  connection_id: string | null;
  side: "hiring_org" | "worker" | null;
  sender_email: string | null;
  accepter_name: string | null;
}

export interface Declined {
  code: string;
  senderEmail?: string | null;
  name?: string | null;
}

/** Akkoord on the first proposal, right after accepting (D5, Accepteren en akkoord met deze afspraak). */
export interface Agreed {
  code: string;
  responder_name: string | null;
  recipients: string[] | null;
}

export interface Deps {
  agree?: (userId: string, proposalId: string) => Promise<Agreed>;
  hit: RateLimitHit;
  getUser: GetUser;
  accept: (args: { userId: string; hash: string | null; connectionId: string | null; orgId: string | null }) => Promise<Accepted>;
  decline: (args: { hash: string | null; connectionId: string | null; userId: string | null }) => Promise<Declined>;
  send: SendMail;
  origins: string[];
  now: () => Date;
}

const token = z.string().regex(linkTokenPattern);
const schema = z.object({
  action: z.enum(["accept", "decline"]),
  token: token.optional(),
  connectionId: z.string().uuid().optional(),
  orgId: z.string().uuid().optional(),
  agreeProposalId: z.string().uuid().optional(),
});

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  const body = (await readObject(request)) ?? {};
  try {
    const minutes = await limitLink(deps.hit, clientIp(request), `accept-connection:${String(body.action)}`, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success || (!parsed.data.token && !parsed.data.connectionId)) {
    if (body.token !== undefined && !token.safeParse(body.token).success) return fail({ code: "token_invalid" }, headers);
    return fail({ code: "invalid_input" }, headers);
  }
  const input = parsed.data;
  const site = siteOrigin(origin, deps.origins);

  try {
    const hash = input.token ? await tokenHash(input.token) : null;
    const user = await deps.getUser(request.headers.get("authorization")).catch(() => null);

    if (input.action === "decline") {
      if (!hash && !user) return fail({ code: "not_found" }, headers);
      const facts = await deps.decline({ hash, connectionId: hash ? null : (input.connectionId ?? null), userId: user?.id ?? null });
      if (facts.code !== "ok") return fail({ code: asErrorCode(facts.code) }, headers);
      if (facts.senderEmail) await deps.send(introDeclinedMail(site, facts.senderEmail, facts.name ?? "")).catch(() => undefined);
      return ok({}, headers);
    }

    // accept: always with a session (D00 4, DATABASE 12, 19-12).
    if (!user) return fail({ code: "not_found" }, headers);
    const result = await deps.accept({
      userId: user.id,
      hash,
      connectionId: hash ? null : (input.connectionId ?? null),
      orgId: input.orgId ?? null,
    });
    if (result.code === "conflict") return fail({ code: "conflict", reason: "connected" }, headers);
    if (result.code === "no_worker_account") return fail({ code: "conflict", reason: "no_worker_account" }, headers);
    if (result.code !== "ok" || !result.connection_id || !result.side) return fail({ code: asErrorCode(result.code) }, headers);
    if (result.sender_email) {
      await deps.send(introAcceptedMail(site, result.sender_email, result.accepter_name ?? "", result.side, result.connection_id)).catch(() => undefined);
    }
    // The relation stands; akkoord on the terms is a second step that may fail on its own (the sender
    // changed them meanwhile). Then the page of the relation shows what lies open.
    let agreed = false;
    if (input.agreeProposalId && deps.agree) {
      const answer = await deps.agree(user.id, input.agreeProposalId).catch(() => null);
      agreed = answer?.code === "ok";
      if (agreed) {
        for (const to of answer?.recipients ?? []) {
          await deps.send(termsAgreedMail(site, to, answer?.responder_name ?? "", result.side, result.connection_id)).catch(() => undefined);
        }
      }
    }
    return ok({ connectionId: result.connection_id, side: result.side, ...(input.agreeProposalId ? { agreed } : {}) }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

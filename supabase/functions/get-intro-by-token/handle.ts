// get-intro-by-token: what D5 shows (D5 3, D00, DATABASE 12, ARCHITECTUUR 3.64). Open, with the token.
// Only this one invitation, and per state only what D00 allows. With a session the answer also says what
// this account can do: accept, choose a company, or why not. Never a phone number.
import { z } from "zod";
import { clientIp, corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { limitLink, linkTokenPattern } from "../_shared/linkToken.ts";
import type { RateLimitHit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { tokenHash } from "../_shared/token.ts";

export interface IntroView {
  code: string;
  side?: "hiring_org" | "worker";
  email?: string;
  orgName?: string | null;
  inviterName?: string | null;
  expiresAt?: string | null;
  usedAt?: string | null;
  hasAccount?: boolean;
  status?: string;
  orgs?: Array<{ id: string; name: string }>;
  connectionId?: string | null;
}

/** The first proposal of a standing agreement that came with the invitation (ARCHITECTUUR 3.66). */
export interface IntroTerms {
  agreementId: string;
  proposalId: string;
  name: string;
  effectiveFrom: string | null;
  terms: Record<string, unknown>;
}

export interface Deps {
  terms?: (hash: string) => Promise<IntroTerms | null>;
  hit: RateLimitHit;
  getUser: GetUser;
  view: (hash: string, userId: string | null) => Promise<IntroView>;
  origins: string[];
  now: () => Date;
}

const schema = z.object({ token: z.string().regex(linkTokenPattern) });

const stateOf: Record<string, string> = {
  ok: "open",
  token_expired: "expired",
  token_used: "used",
  token_revoked: "revoked",
  token_blocked: "blocked",
};

export function shown(view: IntroView, terms: IntroTerms | null = null) {
  const state = stateOf[view.code] ?? "invalid";
  if (state === "open") {
    return {
      state,
      side: view.side,
      email: view.email,
      orgName: view.orgName,
      inviterName: view.inviterName,
      expiresAt: view.expiresAt,
      hasAccount: view.hasAccount === true,
      status: view.status ?? "ok",
      orgs: view.orgs ?? [],
      connectionId: view.connectionId ?? null,
      terms,
    };
  }
  if (state === "used") return { state, side: view.side, usedAt: view.usedAt };
  if (state === "expired" || state === "revoked") return { state, side: view.side, inviterName: view.inviterName };
  return { state: state === "blocked" ? "blocked" : "invalid" };
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  try {
    const minutes = await limitLink(deps.hit, clientIp(request), "get-intro-by-token", deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "token_invalid" }, headers);

  try {
    const user = await deps.getUser(request.headers.get("authorization")).catch(() => null);
    const hash = await tokenHash(parsed.data.token);
    const view = await deps.view(hash, user?.id ?? null);
    // The terms only while the link is good: an old link shows nothing of the offer.
    const terms = view.code === "ok" && deps.terms ? await deps.terms(hash) : null;
    return ok(shown(view, terms), headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

// get-job-by-token: what D2 shows (D2 3, D00, DATABASE 12, ARCHITECTUUR 3.68). Open, with the token. Only
// this one job: the project, the roles, the terms and what is asked. With a session the answer also says
// whether this account may act on it, and what he already has. A used link opens the job in the app.
import { z } from "zod";
import { clientIp, corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { limitLink, linkTokenPattern } from "../_shared/linkToken.ts";
import type { RateLimitHit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { tokenHash } from "../_shared/token.ts";

export interface JobByToken {
  code: string;
  status?: string;
  email?: string;
  expiresAt?: string | null;
  hasAccount?: boolean;
  bookingId?: string | null;
  usedAt?: string | null;
  inviterName?: string | null;
  job?: Record<string, unknown>;
}

export interface Deps {
  hit: RateLimitHit;
  getUser: GetUser;
  view: (hash: string, userId: string | null) => Promise<JobByToken>;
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

/** Per state only what D00 allows: a link that no longer works shows nothing of the job. */
export function shown(view: JobByToken) {
  const state = stateOf[view.code] ?? "invalid";
  if (state === "open") {
    return {
      state,
      status: view.status ?? "ok",
      email: view.email,
      expiresAt: view.expiresAt ?? null,
      hasAccount: view.hasAccount === true,
      job: view.job ?? null,
    };
  }
  if (state === "used") return { state, bookingId: view.bookingId ?? null, usedAt: view.usedAt ?? null, inviterName: view.inviterName ?? null };
  if (state === "revoked") return { state, bookingId: view.bookingId ?? null, inviterName: view.inviterName ?? null };
  if (state === "expired") return { state, inviterName: view.inviterName ?? null };
  return { state: state === "blocked" ? "blocked" : "invalid" };
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  try {
    const minutes = await limitLink(deps.hit, clientIp(request), "get-job-by-token", deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "token_invalid" }, headers);

  try {
    const user = await deps.getUser(request.headers.get("authorization")).catch(() => null);
    const view = await deps.view(await tokenHash(parsed.data.token), user?.id ?? null);
    return ok(shown(view), headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

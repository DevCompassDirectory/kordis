// get-inquiry-by-token: what D4 shows (D4 3, D00, DATABASE 12, ARCHITECTUUR 3.76). Open, with the token.
// Only this one inquiry, and only the lines meant for this person: never who else got it. With a session
// the answer says whether it is his account; then the page goes on to F8 in the app.
import { z } from "zod";
import { clientIp, corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { limitLink, linkTokenPattern } from "../_shared/linkToken.ts";
import type { RateLimitHit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { tokenHash } from "../_shared/token.ts";

export interface InquiryByToken {
  code: string;
  status?: string;
  email?: string;
  inquiryId?: string | null;
  orgName?: string | null;
  inquiry?: Record<string, unknown>;
}

export interface Deps {
  hit: RateLimitHit;
  getUser: GetUser;
  view: (hash: string, userId: string | null) => Promise<InquiryByToken>;
  origins: string[];
  now: () => Date;
}

const schema = z.object({ token: z.string().regex(linkTokenPattern) });

const stateOf: Record<string, string> = {
  ok: "open",
  token_expired: "expired",
  token_revoked: "revoked",
  token_blocked: "blocked",
};

/** Per state only what D00 allows: a link that no longer works shows nothing of the inquiry. */
export function shown(view: InquiryByToken) {
  const state = stateOf[view.code] ?? "invalid";
  if (state === "open") {
    return { state, status: view.status ?? "ok", email: view.email, inquiryId: view.inquiryId ?? null, inquiry: view.inquiry ?? null };
  }
  if (state === "expired" || state === "revoked") return { state, inquiryId: view.inquiryId ?? null, orgName: view.orgName ?? null };
  return { state: state === "blocked" ? "blocked" : "invalid" };
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  try {
    const minutes = await limitLink(deps.hit, clientIp(request), "get-inquiry-by-token", deps.now());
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

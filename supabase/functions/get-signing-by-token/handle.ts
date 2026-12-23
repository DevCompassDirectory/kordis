// get-signing-by-token: what D3 shows (D3 3, D00, DATABASE 7.2, ARCHITECTUUR 3.73). Open, with the token.
// Only this one document: who asks, the text, who signs, and a link to the file that holds a few minutes.
// After signing the link still shows that he signed, with the signed copy. A link that does not work
// shows nothing of the document.
import { z } from "zod";
import { clientIp, corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { limitLink, linkTokenPattern } from "../_shared/linkToken.ts";
import type { RateLimitHit } from "../_shared/rateLimit.ts";
import { tokenHash } from "../_shared/token.ts";

export interface SigningByToken {
  code: string;
  signing?: Record<string, unknown>;
  filePath?: string;
  orgName?: string;
}

export interface Deps {
  hit: RateLimitHit;
  view: (hash: string) => Promise<SigningByToken>;
  signUrl: (path: string) => Promise<string>;
  origins: string[];
  now: () => Date;
}

const schema = z.object({ token: z.string().regex(linkTokenPattern) });

const stateOf: Record<string, string> = { ok: "open", token_expired: "expired", token_blocked: "blocked" };

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  try {
    const minutes = await limitLink(deps.hit, clientIp(request), "get-signing-by-token", deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return ok({ state: "invalid" }, headers);

  try {
    const view = await deps.view(await tokenHash(parsed.data.token));
    const state = stateOf[view.code] ?? "invalid";
    // Expired says only who asked, so he knows whom to ask for a new one (D00 3).
    if (state === "expired") return ok({ state, sender: view.orgName ?? null }, headers);
    if (state !== "open" || !view.signing) return ok({ state }, headers);
    const fileUrl = view.filePath ? await deps.signUrl(view.filePath).catch(() => null) : null;
    return ok({ state, signing: view.signing, fileUrl }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

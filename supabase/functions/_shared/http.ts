// The answer of every function, and the error codes the app turns into a text (ARCHITECTUUR 3.5).
// A function never answers with a text: only a code, with the field or the minutes where they help.

export type ErrorCode =
  | "not_found"
  | "invalid_input"
  | "conflict"
  | "locked"
  | "rate_limited"
  | "cannot_hire"
  | "token_expired"
  | "token_used"
  | "token_revoked"
  | "token_invalid"
  | "token_blocked"
  | "wrong_account"
  | "unavailable";

export interface FunctionError {
  code: ErrorCode;
  field?: string;
  minutes?: number;
  reason?: string;
  /** With the reason last_shift of a crew request: the jobs of a zzp'er the supplier cancels first (cancel-booking). */
  bookingIds?: string[];
}

const statusOf: Record<ErrorCode, number> = {
  not_found: 404,
  invalid_input: 400,
  conflict: 409,
  locked: 409,
  rate_limited: 429,
  cannot_hire: 403,
  token_expired: 410,
  token_used: 410,
  token_revoked: 410,
  token_invalid: 404,
  token_blocked: 403,
  wrong_account: 403,
  unavailable: 503,
};

/** The addresses that may call a function from a browser: SITE_ORIGINS, separated by commas. */
export function allowedOrigins(value: string | undefined): string[] {
  const fallback = ["https://kordis-iota.vercel.app", "http://localhost:5173", "http://localhost:4173"];
  const list = (value ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  return list.length > 0 ? list : fallback;
}

export function corsHeaders(origin: string | null, allowed: string[]): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (origin && allowed.includes(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

export function ok(data: unknown, headers: Record<string, string>): Response {
  return Response.json({ ok: true, data }, { status: 200, headers });
}

export function fail(error: FunctionError, headers: Record<string, string>): Response {
  return Response.json({ ok: false, error }, { status: statusOf[error.code], headers });
}

/**
 * The first address in x-forwarded-for: the visitor, as the gateway of Supabase passes it on. Null
 * when there is none, so all visitors never share one count.
 */
export function clientIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  return forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim() || null;
}

/** The body of a request as an object, or null when it is too long or not an object. */
export async function readObject(request: Request, maxLength = 20_000): Promise<Record<string, unknown> | null> {
  const raw = await request.text();
  if (raw.length > maxLength) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * The site a link in a mail points to: the page that asked, when it is one of the allowed addresses,
 * and otherwise the first allowed address, the site itself.
 */
export function siteOrigin(origin: string | null, allowed: string[]): string {
  return origin && allowed.includes(origin) ? origin : (allowed[0] ?? "");
}

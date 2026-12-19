// Calling a function of Kordis from the browser (ARCHITECTUUR 3.5 and 3.23). A function answers with
// data or with a code; this turns a network error or a missing setting into `unavailable`, so a page
// always gets one of the codes and never a text.
import type { ErrorCode, FunctionError } from "~shared/http.ts";
import { type SupabaseAccess, supabaseAccess } from "./publicModules";

export type { ErrorCode, FunctionError };

export type FunctionResult<T> = { ok: true; data: T } | { ok: false; error: FunctionError };

const unavailable: FunctionResult<never> = { ok: false, error: { code: "unavailable" } };

export async function callFunction<T = unknown>(
  name: string,
  body: unknown,
  access: SupabaseAccess = supabaseAccess(),
  doFetch: typeof fetch = fetch,
): Promise<FunctionResult<T>> {
  if (!access.url || !access.publishableKey) return unavailable;
  try {
    const response = await doFetch(`${access.url}/functions/v1/${name}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: access.publishableKey },
      body: JSON.stringify(body),
    });
    const result = (await response.json().catch(() => null)) as FunctionResult<T> | null;
    if (result && typeof result === "object" && "ok" in result) return result;
    return unavailable;
  } catch {
    return unavailable;
  }
}

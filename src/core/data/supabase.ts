// The one client of Supabase in the browser (ARCHITECTUUR 3.36). Only with the public key: the key with
// all rights never reaches code that runs in the browser. The site never imports this file (eslint).
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { type SupabaseAccess, supabaseAccess } from "./publicModules";

export type KordisClient = SupabaseClient<Database>;

let client: KordisClient | null | undefined;

/**
 * The client, made the first time it is asked for. While pages are built in advance (no window) or
 * without the settings there is none, and a caller shows that something is unavailable.
 */
export function getSupabase(access: SupabaseAccess = supabaseAccess()): KordisClient | null {
  if (client !== undefined) return client;
  if (typeof window === "undefined" || !access.url || !access.publishableKey) return null;
  client = createClient<Database>(access.url, access.publishableKey, {
    auth: {
      // PKCE: the link to reset a password carries a code, never the session itself (step 0.4).
      flowType: "pkce",
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
  return client;
}

/** For a test: use this client instead, or forget the one there is. */
export function setSupabaseForTest(next: KordisClient | null | undefined): void {
  client = next;
}

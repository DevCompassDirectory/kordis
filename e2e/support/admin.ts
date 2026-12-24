// The connection of the test with the secret key of Supabase (step 2.19, ARCHITECTUUR 3.81). Only in Node,
// never in the browser: the key comes from .env.local as SUPABASE_SECRET_KEY, without VITE_ in front, so
// Vite never puts it in the app. Everything here refuses an address outside the test domain.
import { existsSync } from "node:fs";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const TEST_DOMAIN = "@kordis-proef.invalid";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

/** Stops when an address is not on the test domain: the test never touches a real account. */
export function assertTestAddress(address: string): string {
  const clean = address.trim().toLowerCase();
  if (!clean.endsWith(TEST_DOMAIN)) throw new Error(`Not a test address: ${clean}`);
  return clean;
}

let client: SupabaseClient | null = null;

/** The client with all rights. Throws with what to do when the key or the project is missing. */
export function admin(): SupabaseClient {
  if (client) return client;
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Put VITE_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local (ACTIES-PASCAL 10)");
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

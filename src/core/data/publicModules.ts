// The public rows of modules, read without a session (DATABASE 3.4 and 10.7, ARCHITECTUUR 3.22).
// The site reads them while the pages are built in advance, never in the browser of a visitor.

export interface PublicModule {
  key: string;
  name: string;
  monthlyPriceCents: number;
  isAvailable: boolean;
}

export interface SupabaseAccess {
  url: string | undefined;
  publishableKey: string | undefined;
}

/** The names from .env, as Vite gives them while building. */
export function supabaseAccess(): SupabaseAccess {
  return {
    url: import.meta.env.VITE_SUPABASE_URL as string | undefined,
    publishableKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined,
  };
}

interface Row {
  key: string;
  name: { nl?: string } | null;
  monthly_price_cents: number;
  is_available: boolean;
}

/**
 * The public modules in their order, or null when they cannot be read: no names set, no answer,
 * or an answer that is not a list of rows. A caller then falls back on what it knows.
 */
export async function fetchPublicModules(access: SupabaseAccess = supabaseAccess(), doFetch: typeof fetch = fetch): Promise<PublicModule[] | null> {
  if (!access.url || !access.publishableKey) return null;
  try {
    const response = await doFetch(`${access.url.replace(/\/$/, "")}/rest/v1/modules?select=key,name,monthly_price_cents,is_available&order=sort_order`, {
      headers: { apikey: access.publishableKey },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      // Close the answer that is not read, or the timeout aborts it later and Node prints the abort.
      await response.body?.cancel();
      return null;
    }
    const rows: unknown = await response.json();
    if (!Array.isArray(rows)) return null;
    return (rows as Row[])
      .filter((row) => typeof row.key === "string" && Number.isInteger(row.monthly_price_cents))
      .map((row) => ({
        key: row.key,
        name: row.name?.nl ?? row.key,
        monthlyPriceCents: row.monthly_price_cents,
        isAvailable: row.is_available === true,
      }));
  } catch {
    return null;
  }
}

/** A tier of the core (DATABASE 3.4, migration 0116): up to maxPeople on a shift in a month, null for the top. */
export interface PublicTier {
  key: string;
  maxPeople: number | null;
  monthlyPriceCents: number;
}

interface TierRow {
  key: string;
  max_people: number | null;
  monthly_price_cents: number;
}

/** The tiers of the core in their order, or null when they cannot be read, as fetchPublicModules. */
export async function fetchPublicTiers(access: SupabaseAccess = supabaseAccess(), doFetch: typeof fetch = fetch): Promise<PublicTier[] | null> {
  if (!access.url || !access.publishableKey) return null;
  try {
    const response = await doFetch(`${access.url.replace(/\/$/, "")}/rest/v1/core_tiers?select=key,max_people,monthly_price_cents&order=sort_order`, {
      headers: { apikey: access.publishableKey },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      // Close the answer that is not read, or the timeout aborts it later and Node prints the abort.
      await response.body?.cancel();
      return null;
    }
    const rows: unknown = await response.json();
    if (!Array.isArray(rows)) return null;
    const tiers = (rows as TierRow[])
      .filter(
        (row) => typeof row.key === "string" && Number.isInteger(row.monthly_price_cents) && (row.max_people === null || Number.isInteger(row.max_people)),
      )
      .map((row) => ({ key: row.key, maxPeople: row.max_people, monthlyPriceCents: row.monthly_price_cents }));
    return tiers.length ? tiers : null;
  } catch {
    return null;
  }
}

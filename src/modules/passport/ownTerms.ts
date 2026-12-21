// The data of Mijn voorwaarden (F6, ARCHITECTUUR 3.60). Reading through the row security; saving and
// removing go through save_own_terms and remove_own_terms (0034_own_terms.sql), because a set of terms
// is never changed: saving makes a new version and the old one stays.
import { getSupabase } from "~/core/data/supabase";
import { fromRow, toRow, type TermsRow } from "~/core/patterns/terms/termsSchema";
import type { PresumptionInput, TermsValues } from "~/core/patterns/types";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export interface OwnTermsSet {
  id: string;
  name: string;
  updatedAt: string;
  terms: TermsValues;
}

const columns =
  "rate_cents, rate_unit, hours_per_day, surcharge_night_pct, surcharge_night_cents, surcharge_night_unit, surcharge_weekend_pct, surcharge_weekend_cents, surcharge_weekend_unit, surcharge_holiday_pct, surcharge_holiday_cents, surcharge_holiday_unit, travel_time_own_minutes, travel_time_paid_pct, travel_cost_kind, travel_cost_cents_per_km, lodging, meal_breakfast, meal_lunch, meal_dinner, cancellation, payment_term_days, note";

/** The sets of this sole trader that are not archived, oldest first, each with its newest version. */
export async function fetchOwnTerms(orgId: string): Promise<OwnTermsSet[]> {
  const { data, error } = await client()
    .from("own_terms")
    .select(`id, name, updated_at, created_at, terms_sets!own_terms_terms_set_id_fkey(${columns})`)
    .eq("org_id", orgId)
    .is("archived_at", null)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    updatedAt: row.updated_at,
    terms: fromRow(row.terms_sets as unknown as TermsRow),
  }));
}

export type SaveOutcome = { outcome: "ok"; id: string } | { outcome: "invalid" | "not_allowed" };

export async function saveOwnTerms(orgId: string, id: string | null, name: string, terms: TermsValues): Promise<SaveOutcome> {
  const { data, error } = await client().rpc("save_own_terms", {
    p_org: orgId,
    p_own_terms: id as string,
    p_name: name,
    p_terms: toRow(terms),
  });
  if (error) throw error;
  const row = data?.[0];
  if (row?.outcome === "ok" && row.own_terms_id) return { outcome: "ok", id: row.own_terms_id };
  return { outcome: row?.outcome === "not_allowed" ? "not_allowed" : "invalid" };
}

/** Whether a set was offered or agreed somewhere: then removing sends it to the archive. */
export async function fetchOffered(id: string): Promise<boolean> {
  const { data, error } = await client().rpc("own_terms_offered", { p_own_terms: id });
  if (error) throw error;
  return data === true;
}

export async function removeOwnTerms(id: string): Promise<"deleted" | "archived" | "not_allowed"> {
  const { data, error } = await client().rpc("remove_own_terms", { p_own_terms: id });
  if (error) throw error;
  return data === "deleted" || data === "archived" ? data : "not_allowed";
}

/** The legal limit on a day, with its source. Null until the amount is in the database (COMPONENTS 4.7). */
export async function fetchPresumption(day: string): Promise<PresumptionInput> {
  const { data, error } = await client()
    .from("legal_thresholds")
    .select("amount_cents, version, source_url, source_note, last_checked_at")
    .eq("key", "employment_presumption")
    .lte("valid_from", day)
    .or(`valid_until.is.null,valid_until.gte.${day}`)
    .order("valid_from", { ascending: false })
    .limit(1);
  if (error) throw error;
  const row = data?.[0];
  return {
    startsOn: day,
    threshold: row
      ? { cents: row.amount_cents, source: { note: row.source_note, version: row.version, lastCheckedAt: row.last_checked_at, url: row.source_url } }
      : null,
  };
}

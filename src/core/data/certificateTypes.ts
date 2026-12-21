// The kinds of certificates (DATABASE 4.1, ARCHITECTUUR 3.63): one list for the passport, the roles and
// Onze rollen. The note on what the law says is empty until we read the rule at its source.
import { getSupabase } from "~/core/data/supabase";

export type CertificateGroup = "safety" | "height" | "equipment" | "transport" | "power" | "show" | "public" | "hospitality" | "other";
export const certificateGroups: CertificateGroup[] = ["safety", "height", "equipment", "transport", "power", "show", "public", "hospitality", "other"];

export interface CertificateType {
  key: string;
  name: string;
  group: CertificateGroup;
  typicalValidityMonths: number | null;
  legalNote: string | null;
  legalSourceUrl: string | null;
}

export async function fetchCertificateTypes(): Promise<CertificateType[]> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client
    .from("certificate_types")
    .select("key, name, group_key, typical_validity_months, legal_note, legal_source_url, sort_order")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw error;
  return (data ?? []).map((row) => ({
    key: row.key,
    name: ((row.name as Record<string, string> | null)?.nl ?? row.key) as string,
    group: row.group_key as CertificateGroup,
    typicalValidityMonths: row.typical_validity_months,
    legalNote: ((row.legal_note as Record<string, string> | null)?.nl ?? null) as string | null,
    legalSourceUrl: row.legal_source_url,
  }));
}

// Klopt dit niet meer? (DOSSIER 11.3, ARCHITECTUUR 3.75): a report about a country rule or a source, through
// report_content. A report changes nothing by itself; we answer by mail from T2.
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import type { ReportSubject } from "~/core/patterns/evidence/report";

/** The page the report came from, as a pattern: an id becomes :id, so no row is named. */
export function reportPage(pathname: string): string {
  return pathname.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, ":id").slice(0, 200);
}

export async function reportContent(subject: ReportSubject, page: string, message: string): Promise<FunctionResult<null>> {
  const client = getSupabase();
  if (!client) return { ok: false, error: { code: "unavailable" } };
  const args =
    subject.kind === "country_rule"
      ? { p_kind: "country_rule", p_rule: subject.ruleId, p_page: page, p_message: message }
      : { p_kind: "source", p_subject: subject.note, p_version: subject.version, p_url: subject.url ?? null, p_page: page, p_message: message };
  const { data, error } = await client.rpc("report_content" as never, args as never);
  if (error) return { ok: false, error: { code: "unavailable" } };
  if (data === "ok") return { ok: true, data: null };
  if (data === "rate_limited") return { ok: false, error: { code: "rate_limited" } };
  if (data === "invalid_input") return { ok: false, error: { code: "invalid_input", field: "message" } };
  return { ok: false, error: { code: data === "not_found" ? "not_found" : "unavailable" } };
}

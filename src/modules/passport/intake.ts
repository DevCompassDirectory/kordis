// The data of the entrepreneur intake (F2, ARCHITECTUUR 3.59). Reading through the row security; an
// intake goes in through submit_intake only (0033_submit_intake.sql), which checks every answer and
// sets the date it holds until.
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export interface IntakeOption {
  value: string;
  label: string;
}

export interface IntakeQuestion {
  key: string;
  question: string;
  help: string;
  type: "year" | "single" | "multiple";
  options: IntakeOption[];
}

export interface IntakeVersion {
  id: string;
  version: string;
  questions: IntakeQuestion[];
}

export type IntakeAnswer = number | string | string[];
export type IntakeAnswers = Record<string, IntakeAnswer>;

export interface IntakeRecord {
  id: string;
  version: IntakeVersion;
  answers: IntakeAnswers;
  filledAt: string;
  validUntil: string;
}

type Localized = Record<string, string> | null | undefined;
const nl = (value: Localized) => value?.nl ?? "";

function questionsOf(raw: unknown): IntakeQuestion[] {
  return ((raw as Array<Record<string, unknown>> | null) ?? []).map((q) => ({
    key: String(q.key),
    question: nl(q.question as Localized),
    help: nl(q.help as Localized),
    type: q.type as IntakeQuestion["type"],
    options: ((q.options as Array<{ value: string; label: Localized }> | undefined) ?? []).map((o) => ({ value: o.value, label: nl(o.label) })),
  }));
}

export async function fetchCurrentVersion(): Promise<IntakeVersion> {
  const { data, error } = await client().from("intake_versions").select("id, version, questions").eq("is_current", true).single();
  if (error || !data) throw error ?? new Error("no current version");
  return { id: data.id, version: data.version, questions: questionsOf(data.questions) };
}

/** Every intake of this person, the newest first, each with the questions of its own version. */
export async function fetchIntakes(profileId: string): Promise<IntakeRecord[]> {
  const { data, error } = await client()
    .from("profile_intakes")
    .select("id, answers, filled_at, valid_until, intake_version_id, intake_versions(id, version, questions)")
    .eq("profile_id", profileId)
    .order("filled_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => {
    const v = row.intake_versions as unknown as { id: string; version: string; questions: unknown };
    return {
      id: row.id,
      version: { id: v.id, version: v.version, questions: questionsOf(v.questions) },
      answers: (row.answers ?? {}) as IntakeAnswers,
      filledAt: row.filled_at,
      validUntil: row.valid_until,
    };
  });
}

export type SubmitOutcome = { outcome: "ok"; validUntil: string } | { outcome: "missing" | "invalid" | "not_allowed" | "no_version" };

export async function submitIntake(answers: IntakeAnswers): Promise<SubmitOutcome> {
  const { data, error } = await client().rpc("submit_intake", { p_answers: answers });
  if (error) throw error;
  const row = (data as Array<{ outcome: string; valid_until: string | null }> | null)?.[0];
  if (row?.outcome === "ok" && row.valid_until) return { outcome: "ok", validUntil: row.valid_until };
  return { outcome: (row?.outcome ?? "invalid") as "missing" };
}

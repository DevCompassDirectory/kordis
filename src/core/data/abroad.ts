// Buitenland (E4.3, D2 5, F4, DOSSIER 9, ARCHITECTUUR 3.74): the rules of a country and the items of a job,
// as the database gives them. The company reads them on the tab Buitenland, the zzp'er on D2 and F4, so
// the reading stands in core. Answering, submitting and the proof go through database functions; the
// browser writes no item itself.
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import type { CountryItem, CountryOverview, CountryRule, JobAbroad } from "~/core/status/abroad";
import type { ForeignItemState } from "~/core/status/enums";

export type { CountryItem, CountryOverview, CountryQuestion, CountryRule, JobAbroad, Responsible } from "~/core/status/abroad";
export { authorityOf, rulesFor } from "~/core/status/abroad";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : null);
const list = (v: unknown) => (Array.isArray(v) ? (v as Raw[]) : []);
const states: ForeignItemState[] = ["not_required", "to_submit", "submitted", "overdue", "self_check"];

export function ruleFrom(r: Raw): CountryRule {
  return {
    id: String(r.id),
    key: String(r.key ?? ""),
    name: String(r.name ?? ""),
    description: String(r.description ?? ""),
    certainty: r.certainty === "confirmed" ? "confirmed" : "self_check",
    responsible: r.responsible === "hiring_org" || r.responsible === "client" ? r.responsible : "worker",
    daysBefore: typeof r.daysBefore === "number" ? r.daysBefore : null,
    portalUrl: str(r.portalUrl),
    sourceUrl: String(r.sourceUrl ?? ""),
    sourceNote: String(r.sourceNote ?? ""),
    lastCheckedAt: String(r.lastCheckedAt ?? ""),
    version: String(r.version ?? ""),
    questionKey: str(r.questionKey),
    createsItem: r.createsItem !== false,
  };
}

export function itemFrom(r: Raw): CountryItem {
  const state = states.includes(r.state as ForeignItemState) ? (r.state as ForeignItemState) : "self_check";
  return {
    ...ruleFrom(r),
    itemId: String(r.itemId),
    state,
    dueOn: str(r.dueOn),
    submittedAt: str(r.submittedAt),
    filePath: str(r.filePath),
    reference: str(r.reference),
    remindedToday: r.remindedToday === true,
  };
}

export function overviewFrom(raw: unknown): CountryOverview | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  return {
    code: String(r.code ?? ""),
    known: r.known === true,
    checkedAt: str(r.checkedAt),
    rules: list(r.rules).map(ruleFrom),
    questions: list(r.questions).map((q) => ({ key: String(q.key), question: String(q.question ?? ""), help: String(q.help ?? "") })),
    changed: Array.isArray(r.changed) ? (r.changed as string[]) : [],
  };
}

export function jobAbroadFrom(raw: unknown): JobAbroad | null {
  const overview = overviewFrom(raw);
  if (!overview) return null;
  const r = raw as Raw;
  const answers = r.answers && typeof r.answers === "object" ? (r.answers as Record<string, boolean>) : {};
  return { ...overview, items: list(r.items).map(itemFrom), answers };
}

/** The F4 block: what is asked for this job, for the zzp'er himself. Null in the Netherlands. */
export async function fetchJobAbroad(bookingId: string): Promise<JobAbroad | null> {
  const { data, error } = await client().rpc("job_abroad" as never, { p_booking: bookingId } as never);
  if (error) throw error;
  return jobAbroadFrom(data);
}

type Outcome = FunctionResult<null>;

function outcome(data: unknown, error: unknown): Outcome {
  if (error) return { ok: false, error: { code: "unavailable" } };
  const r = (data ?? {}) as Raw;
  if (r.code === "ok") return { ok: true, data: null };
  const code = r.code === "not_found" || r.code === "conflict" || r.code === "invalid_input" ? r.code : "unavailable";
  return { ok: false, error: typeof r.field === "string" ? { code, field: r.field } : { code } } as Outcome;
}

export async function answerCountryQuestion(bookingId: string, questionKey: string, value: boolean): Promise<Outcome> {
  const { data, error } = await client().rpc("answer_country_question" as never, { p_booking: bookingId, p_question: questionKey, p_value: value } as never);
  return outcome(data, error);
}

/** Proof goes into the bucket foreign under the job; the item is marked through submit_country_item. */
export async function submitCountryItem(item: { itemId: string; bookingId: string }, file: File | null, reference: string): Promise<Outcome> {
  let path: string | null = null;
  if (file) {
    path = `${item.bookingId}/${item.itemId}-${crypto.randomUUID()}.${extension(file.type)}`;
    const { error } = await client().storage.from("foreign").upload(path, file, { contentType: file.type, upsert: false });
    if (error) return { ok: false, error: { code: "unavailable" } };
  }
  const { data, error } = await client().rpc("submit_country_item" as never, {
    p_item: item.itemId, p_file_path: path, p_reference: reference.trim() || null,
  } as never);
  const result = outcome(data, error);
  if (!result.ok && path) await client().storage.from("foreign").remove([path]).catch(() => undefined);
  return result;
}

const extension = (type: string) => (type === "application/pdf" ? "pdf" : type === "image/png" ? "png" : "jpg");

/** Opens the proof in a new tab with a link that holds a minute. */
export async function openProof(path: string): Promise<void> {
  const opened = window.open("", "_blank");
  const { data, error } = await client().storage.from("foreign").createSignedUrl(path, 60);
  if (error || !data) {
    opened?.close();
    throw error ?? new Error("no link");
  }
  if (opened) opened.location.href = data.signedUrl;
  else window.location.assign(data.signedUrl);
}

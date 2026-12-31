// Kan in Inplannen (J2 3 and 5, BOUWPLAN U.9e, DATABASE 16.9): who can on a place of the project and waits for the
// planner. project_provisional gives per shift and role the yes answers (kind yes) and the names of a supplier that
// are not chosen yet (kind crew). Nobody stands on a place by himself, and Kordis proposes nobody: the planner ticks
// who comes and gives the akkoord. A yes goes through assign-inquiry per zzp'er and project, a name of a supplier
// through choose-crew-name. Who was not chosen hears it with Dit keer niet or Laten weten: a zzp'er through
// assign-inquiry (not_this_time), a name of a supplier through withdraw-crew-slot, so the supplier hears it.
import { callWithSession } from "~/core/auth/session";
import type { FunctionError, FunctionResult } from "~/core/data/callFunction";
import { errorText } from "~/core/data/functionError";
import { getSupabase } from "~/core/data/supabase";
import type { TextKey, TextValues } from "~/core/i18n/resources";
import { fromRow, type TermsRow } from "~/core/patterns/terms/termsSchema";
import type { TermsValues } from "~/core/patterns/types";
import { today } from "~/core/i18n/format";

export type TermsSource = "agreement" | "own";

/** A yes on a place that waits for the akkoord, or lapsed less than a week ago. */
export interface CanYes {
  kind: "yes";
  responseId: string;
  recipientId: string;
  inquiryId: string;
  connectionId: string;
  shiftId: string;
  roleId: string;
  name: string;
  businessName: string | null;
  answeredAt: string;
  /** Akkoord can up to and including this day. */
  validUntil: string;
  /** A yes on other times: his times, only for his place. */
  startsAt: string | null;
  endsAt: string | null;
  lapsed: boolean;
  lapsedOn: string | null;
  /** He asks other terms than the standing agreement: nobody can plan him before the answer in Uitvragen (0120). */
  asksTerms?: boolean;
  /** Only for owner and planner. */
  terms: { source: TermsSource; values: TermsValues; note: string | null; differs: boolean } | null;
}

/** A name a supplier gave for a place, not chosen yet: without the akkoord he stands on no place. */
export interface CanCrew {
  kind: "crew";
  assignmentId: string;
  slotId: string;
  requestId: string;
  shiftId: string;
  roleId: string;
  name: string;
  supplierName: string;
  answeredAt: string;
  lapsed: false;
  /** A required certificate is missing; null when Kordis cannot tell. */
  missing: boolean | null;
}

export type CanEntry = CanYes | CanCrew;

export interface CanData {
  /** Owner or planner: may choose and sees the terms. */
  manager: boolean;
  entries: CanEntry[];
}

interface RawYes extends Omit<CanYes, "terms" | "kind"> {
  kind?: "yes";
  terms: { source: TermsSource; values: TermsRow; note?: string | null; differs?: boolean } | null;
}
type Raw = RawYes | CanCrew;

export const provisionalKey = (projectId: string) => ["projectProvisional", projectId] as const;

export async function fetchCan(projectId: string): Promise<CanData | null> {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  const { data, error } = await c.rpc("project_provisional" as never, { p_project: projectId } as never);
  if (error) throw error;
  const raw = data as { manager: boolean; answers: Raw[] } | null;
  if (!raw) return null;
  return {
    manager: raw.manager,
    entries: raw.answers.map((a): CanEntry =>
      a.kind === "crew"
        ? { ...a, lapsed: false, missing: a.missing ?? null }
        : {
            ...a,
            kind: "yes",
            terms: a.terms
              ? { source: a.terms.source, values: fromRow(a.terms.values), note: a.terms.note ?? null, differs: a.terms.differs === true }
              : null,
          },
    ),
  };
}

/** One entry on this screen: a yes by its answer, a name by its place. */
export const canKey = (e: CanEntry) => (e.kind === "yes" ? e.responseId : e.assignmentId);

/** One person, for counting: a zzp'er by his connection, a name by its supplier and name. */
export const personKey = (e: CanEntry) => (e.kind === "yes" ? `c:${e.connectionId}` : `n:${e.supplierName}|${e.name}`);

/** Kan on one shift and role: who can (in the order they came in), and the yes answers that lapsed. */
export function canOf(entries: CanEntry[], shiftId: string, roleId: string): { live: CanEntry[]; lapsed: CanYes[] } {
  const here = entries.filter((e) => e.shiftId === shiftId && e.roleId === roleId);
  return {
    live: here.filter((e) => !e.lapsed),
    lapsed: here.filter((e): e is CanYes => e.kind === "yes" && e.lapsed),
  };
}

/** Who asks other terms on this shift and role: shown under Kan, not to choose. */
export function askingOf(entries: CanEntry[], shiftId: string, roleId: string): CanYes[] {
  return entries.filter((e): e is CanYes => e.kind === "yes" && !e.lapsed && e.asksTerms === true && e.shiftId === shiftId && e.roleId === roleId);
}

/** How many different people can on the project: the line at the top. */
export function canCount(entries: CanEntry[]): number {
  return new Set(entries.filter((e) => !e.lapsed).map(personKey)).size;
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** Nog {count} dagen om akkoord te geven, or the last day. */
export function daysLeftText(validUntil: string, now: Date = new Date()): { key: TextKey; values?: TextValues } {
  const left = daysBetween(today(now), validUntil);
  if (left <= 0) return { key: "ask.approve.today" };
  return { key: "ask.approve.daysLeft", values: { count: left } };
}

/**
 * A yes that lapses within seven days, for Wat op je wacht: one line per zzp'er, with his first day. A name of a
 * supplier does not lapse.
 */
export function lapsingSoon(entries: CanEntry[], now: Date = new Date()): Array<{ recipientId: string; name: string; days: number }> {
  const per = new Map<string, { recipientId: string; name: string; days: number }>();
  for (const e of entries) {
    if (e.kind !== "yes" || e.lapsed) continue;
    const days = daysBetween(today(now), e.validUntil);
    if (days > 7) continue;
    const seen = per.get(e.recipientId);
    if (!seen || days < seen.days) per.set(e.recipientId, { recipientId: e.recipientId, name: e.name, days: Math.max(0, days) });
  }
  return [...per.values()];
}

/** Why an akkoord or a message did not go through, as a text. A full place reads as taken; a changed shift as changed. */
export function approveErrorText(error: FunctionError | null, name: string): { key: TextKey; values?: TextValues } {
  if (error?.code === "conflict" || error?.code === "locked") {
    if (error.reason === "lapsed") return { key: "ask.approve.error.lapsed" };
    if (error.reason === "full" || error.reason === "decided") return { key: "ask.approve.error.taken" };
    if (error.reason === "removed" || error.reason === "no_name") return { key: "ask.approve.error.changed", values: { name } };
  }
  return errorText(error);
}

export interface RunOutcome {
  /** Places that went through. */
  done: number;
  total: number;
  /** Per zzp'er or name that did not go through: why. */
  failed: Array<{ key: string; name: string; error: FunctionError }>;
  /** A lapsed yes: his shifts are free again, Vraag opnieuw bij Uitvragen. */
  lapsed: string[];
}
export type ApproveOutcome = RunOutcome;

type AssignResult = { result: string; assigned?: number; count?: number; notThisTime?: number };

function assign(recipientId: string, projectId: string, responseIds: string[], action: "assign" | "not_this_time"): Promise<FunctionResult<AssignResult>> {
  return callWithSession("assign-inquiry", { recipientId, projectId, responseIds, action });
}

function chooseName(assignmentId: string): Promise<FunctionResult<{ assignmentId: string }>> {
  return callWithSession("choose-crew-name", { assignmentId });
}

function withdrawName(assignmentId: string): Promise<FunctionResult<unknown>> {
  return callWithSession("withdraw-crew-slot", { assignmentId });
}

/**
 * Runs one call per zzp'er (his answers together) and one per name of a supplier. One that fails does not stop the
 * others; the outcome says on how many places it went through.
 */
async function run(
  entries: CanEntry[],
  yes: (recipientId: string, answers: CanYes[]) => Promise<FunctionResult<unknown>>,
  crew: (name: CanCrew) => Promise<FunctionResult<unknown>>,
): Promise<RunOutcome> {
  const outcome: RunOutcome = { done: 0, total: entries.length, failed: [], lapsed: [] };
  const per = new Map<string, CanYes[]>();
  for (const e of entries) if (e.kind === "yes") per.set(e.recipientId, [...(per.get(e.recipientId) ?? []), e]);
  for (const [recipientId, answers] of per) {
    const name = answers[0]?.name ?? "";
    const res = await yes(recipientId, answers).catch(() => ({ ok: false as const, error: { code: "unavailable" } as FunctionError }));
    if (res.ok) outcome.done += answers.length;
    else {
      outcome.failed.push({ key: recipientId, name, error: res.error });
      if (res.error.code === "conflict" && res.error.reason === "lapsed") outcome.lapsed.push(name);
    }
  }
  for (const e of entries) {
    if (e.kind !== "crew") continue;
    const res = await crew(e).catch(() => ({ ok: false as const, error: { code: "unavailable" } as FunctionError }));
    if (res.ok) outcome.done += 1;
    else outcome.failed.push({ key: e.assignmentId, name: e.name, error: res.error });
  }
  return outcome;
}

/** Akkoord on a choice: a yes becomes an accepted job, a name of a supplier comes on the place as his crew. */
export function approve(projectId: string, chosen: CanEntry[]): Promise<RunOutcome> {
  return run(
    chosen,
    (recipientId, answers) => assign(recipientId, projectId, answers.map((a) => a.responseId), "assign"),
    (name) => chooseName(name.assignmentId),
  );
}

/**
 * Dit keer niet, and Laten weten: a zzp'er gets a melding and a mail and his shifts are free again; for a name of a
 * supplier the place lapses in his request, and the supplier hears it.
 */
export function letKnow(projectId: string, entries: CanEntry[]): Promise<RunOutcome> {
  return run(
    entries,
    (recipientId, answers) => assign(recipientId, projectId, answers.map((a) => a.responseId), "not_this_time"),
    (name) => withdrawName(name.assignmentId),
  );
}

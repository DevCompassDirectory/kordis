// Akkoord in Inplannen (J2 3 and 5, BOUWPLAN U.7, DATABASE 16.8): who said yes on a place of the project and waits for
// the planner. project_provisional gives per shift and role the yes answers in the order they came in; the earliest
// stands voorlopig on the place, the others under Zei ook ja. Kordis proposes nobody: the order is the order of the
// answers, and Deze kiezen only changes who stands on this screen until Akkoord. Akkoord and Dit keer niet go through
// assign-inquiry per zzp'er and project, Terugsturen of a name of a supplier through return-crew-name.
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
export interface Provisional {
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
  /** Only for owner and planner. */
  terms: { source: TermsSource; values: TermsValues; note: string | null } | null;
}

export interface ProvisionalList {
  /** Owner or planner: may give the akkoord and sees the terms. */
  manager: boolean;
  answers: Provisional[];
}

interface Raw extends Omit<Provisional, "terms"> {
  terms: { source: TermsSource; values: TermsRow; note?: string | null } | null;
}

export const provisionalKey = (projectId: string) => ["projectProvisional", projectId] as const;

export async function fetchProvisional(projectId: string): Promise<ProvisionalList | null> {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  const { data, error } = await c.rpc("project_provisional" as never, { p_project: projectId } as never);
  if (error) throw error;
  const raw = data as { manager: boolean; answers: Raw[] } | null;
  if (!raw) return null;
  return {
    manager: raw.manager,
    answers: raw.answers.map((a) => ({
      ...a,
      terms: a.terms ? { source: a.terms.source, values: fromRow(a.terms.values), note: a.terms.note ?? null } : null,
    })),
  };
}

/** What a place shows: who stands voorlopig, who else said yes, and the yes answers that lapsed. */
export interface PlaceAnswers {
  provisional: Provisional[];
  others: Provisional[];
  lapsed: Provisional[];
}

/**
 * The yes answers on one shift and role. The first {open} in the order of the answers stand voorlopig; a pick of the
 * planner (Deze kiezen) goes first. Someone stands only once on a shift.
 */
export function placeAnswers(
  list: Provisional[],
  shiftId: string,
  roleId: string,
  open: number,
  picked: string[] = [],
): PlaceAnswers {
  const here = list.filter((a) => a.shiftId === shiftId && a.roleId === roleId);
  const live = here.filter((a) => !a.lapsed);
  const order = [
    ...picked.map((id) => live.find((a) => a.responseId === id)).filter((a): a is Provisional => !!a),
    ...live.filter((a) => !picked.includes(a.responseId)),
  ];
  const provisional = order.slice(0, Math.max(0, open));
  return {
    provisional,
    others: order.slice(provisional.length),
    lapsed: here.filter((a) => a.lapsed),
  };
}

/** How many open places of this shift and role have a voorlopige ja: they count as gevraagd, not as bezet. */
export function provisionalCount(list: Provisional[], shiftId: string, roleId: string, open: number): number {
  return placeAnswers(list, shiftId, roleId, open).provisional.length;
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

/** Why an akkoord did not go through, as a text. A full place reads as taken; a changed shift as changed. */
export function approveErrorText(error: FunctionError | null, name: string): { key: TextKey; values?: TextValues } {
  if (error?.code === "conflict") {
    if (error.reason === "lapsed") return { key: "ask.approve.error.lapsed" };
    if (error.reason === "full" || error.reason === "decided") return { key: "ask.approve.error.taken" };
    if (error.reason === "removed") return { key: "ask.approve.error.changed", values: { name } };
  }
  return errorText(error);
}

export interface ApproveOutcome {
  /** Places with an akkoord. */
  done: number;
  total: number;
  /** Per zzp'er that did not go through: why. */
  failed: Array<{ recipientId: string; name: string; error: FunctionError }>;
  /** A lapsed yes: his shifts are free again, Vraag opnieuw bij Uitvragen. */
  lapsed: string[];
}

type AssignResult = { result: string; assigned?: number; count?: number; notThisTime?: number };

function assign(recipientId: string, projectId: string, responseIds: string[], action: "assign" | "not_this_time"): Promise<FunctionResult<AssignResult>> {
  return callWithSession("assign-inquiry", { recipientId, projectId, responseIds, action });
}

/**
 * Akkoord on a choice: one call per zzp'er, his chosen yes answers together. One that fails does not stop the
 * others; the outcome says on how many places it went through.
 */
export async function approve(projectId: string, chosen: Provisional[]): Promise<ApproveOutcome> {
  const per = new Map<string, Provisional[]>();
  for (const a of chosen) per.set(a.recipientId, [...(per.get(a.recipientId) ?? []), a]);
  const outcome: ApproveOutcome = { done: 0, total: chosen.length, failed: [], lapsed: [] };
  for (const [recipientId, answers] of per) {
    const res = await assign(recipientId, projectId, answers.map((a) => a.responseId), "assign");
    const name = answers[0]?.name ?? "";
    if (res.ok) {
      outcome.done += answers.length;
    } else {
      outcome.failed.push({ recipientId, name, error: res.error });
      if (res.error.code === "conflict" && res.error.reason === "lapsed") outcome.lapsed.push(name);
    }
  }
  return outcome;
}

/** Dit keer niet for who was not chosen: he gets a melding and a mail, his shifts are free again. */
export function notThisTime(projectId: string, answers: Provisional[]): Promise<FunctionResult<AssignResult>> {
  const first = answers[0];
  if (!first) return Promise.resolve({ ok: false, error: { code: "invalid_input" } });
  return assign(first.recipientId, projectId, answers.map((a) => a.responseId), "not_this_time");
}

/** A name of a supplier back: the supplier chooses someone else for this place. */
export function returnCrewName(slotId: string): Promise<FunctionResult<{ slotId: string }>> {
  return callWithSession("return-crew-name", { slotId });
}

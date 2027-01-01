// Answering an inquiry of a project (U.5, D4 4, F8, J16): per shift Ja, Nee or Ja op andere tijden, with his terms
// going along with a yes. What a line is, what he may still change, and what goes to respond-to-inquiry.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { addDays } from "~/core/i18n/format";
import { shiftMoment, shiftTimeOf } from "~/core/patterns/planning/ShiftLine";
import { completeTerms, toRow } from "~/core/patterns/terms/termsSchema";
import type { TermsValues } from "~/core/patterns/types";
import type { Agreement, MyInquiry, MyInquiryRow, MyItem } from "./inquiries";

export type Choice = "yes" | "no" | "times";

/** What he picked on a shift. Start and end are times of day, as 14:00; they matter only with times. */
export interface ShiftChoice {
  choice: Choice | null;
  start: string;
  end: string;
}

/** How a shift stands for him (D4 4.5). */
export type LineState = "open" | "yes" | "no" | "placed" | "approved" | "notThisTime" | "lapsed" | "changed";

/** The terms that go along with his yes (D4 4.3). */
export type TermsPick =
  | { kind: "agreement"; agreementId: string }
  | { kind: "own"; setId: string; name: string; terms: TermsValues; edited: boolean }
  | { kind: "none" };

export type LineError = "times" | "end" | "same";

/** An inquiry of a project, answered per shift (J16). The older inquiries keep their own list until U.8. */
export function isProjectAsk(inquiry: Pick<MyInquiry, "projectId">): boolean {
  return Boolean(inquiry.projectId);
}

export function lineState(item: Pick<MyItem, "response">): LineState {
  const r = item.response;
  if (!r) return "open";
  if (r.outcome === "assigned") return r.placed ? "placed" : "approved";
  if (r.outcome === "not_this_time") return "notThisTime";
  if ((r.outcome as string | null) === "lapsed") return r.shiftChanged || r.askedAgain ? "changed" : "lapsed";
  return r.answer === "no" ? "no" : "yes";
}

/** He can still pick on this shift: the inquiry is open and the company did not decide (D4 4.4). */
export function canChange(inquiry: Pick<MyInquiry, "state">, item: Pick<MyItem, "response">): boolean {
  if (inquiry.state !== "sent") return false;
  const state = lineState(item);
  return state === "open" || state === "changed" || state === "yes" || state === "no";
}

/** Shows the choices without Antwoord aanpassen: no answer yet, or a changed shift. */
export function startsOpen(item: Pick<MyItem, "response">): boolean {
  const state = lineState(item);
  return state === "open" || state === "changed";
}

/** The shifts per day, in the order of the day and the start. */
export function shiftDays<T extends Pick<MyItem, "startsOn" | "startsAt">>(items: T[]): Array<{ day: string; items: T[] }> {
  const sorted = [...items].sort((a, b) => a.startsOn.localeCompare(b.startsOn) || (a.startsAt ?? "").localeCompare(b.startsAt ?? ""));
  const days: Array<{ day: string; items: T[] }> = [];
  for (const item of sorted) {
    const last = days[days.length - 1];
    if (last && last.day === item.startsOn) last.items.push(item);
    else days.push({ day: item.startsOn, items: [item] });
  }
  return days;
}

/** A moment after the day of the shift: it ends the next day. */
function nextDay(day: string, moment: string): boolean {
  return Date.parse(moment) >= Date.parse(shiftMoment(addDays(day, 1), "00:00"));
}

/** The asked times of a shift as times of day, and whether it ends the next day. */
export function askedTimes(item: Pick<MyItem, "startsAt" | "endsAt" | "startsOn">): { start: string; end: string; nextDay: boolean } | null {
  if (!item.startsAt || !item.endsAt) return null;
  return { start: shiftTimeOf(item.startsAt), end: shiftTimeOf(item.endsAt), nextDay: nextDay(item.startsOn, item.endsAt) };
}

/** His own times on a yes on other times, as times of day. */
export function ownTimes(item: Pick<MyItem, "response" | "startsOn">): { start: string; end: string; nextDay: boolean } | null {
  const r = item.response;
  if (!r?.startsAt || !r.endsAt) return null;
  return { start: shiftTimeOf(r.startsAt), end: shiftTimeOf(r.endsAt), nextDay: nextDay(item.startsOn, r.endsAt) };
}

/** What a shift starts with: his answer when it stands, else nothing picked, with the asked times to start from. */
export function choiceFrom(item: MyItem): ShiftChoice {
  const asked = askedTimes(item);
  const blank = { start: asked?.start ?? "", end: asked?.end ?? "" };
  const state = lineState(item);
  if (state === "no") return { choice: "no", ...blank };
  if (state !== "yes") return { choice: null, ...blank };
  const own = ownTimes(item);
  return own ? { choice: "times", start: own.start, end: own.end } : { choice: "yes", ...blank };
}

/** An end before or at the start ends the next day, as with a shift (P.7). */
export function endsNextDay(start: string, end: string): boolean {
  return Boolean(start && end && end <= start);
}

const CLOCK = /^\d{2}:\d{2}$/;

/** What is wrong with the other times of a line (D4 4.1). */
export function lineError(item: Pick<MyItem, "startsAt" | "endsAt" | "startsOn">, choice: ShiftChoice): LineError | null {
  if (choice.choice !== "times") return null;
  if (!CLOCK.test(choice.start) || !CLOCK.test(choice.end)) return "times";
  if (choice.start === choice.end) return "end";
  const asked = askedTimes(item);
  if (asked && asked.start === choice.start && asked.end === choice.end) return "same";
  return null;
}

/** He changes something: a picked line differs from what he sent. */
export function changed(item: MyItem, choice: ShiftChoice): boolean {
  const was = choiceFrom(item);
  if (choice.choice === null) return false;
  if (startsOpen(item)) return true;
  return was.choice !== choice.choice || (choice.choice === "times" && (was.start !== choice.start || was.end !== choice.end));
}

/** Somewhere a yes is picked, or stands. */
export function hasYes(choices: Map<string, ShiftChoice>): boolean {
  return [...choices.values()].some((c) => c.choice === "yes" || c.choice === "times");
}

/** On a shift the company placed him or gave its akkoord: his terms hold for the job and no longer change (D4 4.4). */
export function termsLocked(inquiry: Pick<MyInquiry, "items">): boolean {
  return inquiry.items.some((it) => lineState(it) === "approved" || lineState(it) === "placed");
}

/** The agreements that hold on every day of the inquiry; he picks one when there are more (D4 4.3). */
export function inquiryAgreements(inquiry: Pick<MyInquiry, "items">): Agreement[] {
  const first = inquiry.items[0]?.agreements ?? [];
  return first.filter((a) => inquiry.items.every((it) => it.agreements.some((b) => b.id === a.id)));
}

/** The moments of other times: the start on the day of the shift, an end before the start the next day. */
export function timesMoments(day: string, start: string, end: string): { startsAt: string; endsAt: string } {
  const startsAt = shiftMoment(day, start);
  return { startsAt, endsAt: shiftMoment(day, end, startsAt) };
}

export interface AnswerPayload {
  itemId: string;
  answer: "yes" | "no" | "times";
  agreementId?: string;
  terms?: Record<string, unknown>;
  startsAt?: string;
  endsAt?: string;
}

/** The lines that go: what he picked and changed, with the terms of the inquiry on each yes. */
export function answersToSend(inquiry: MyInquiry, choices: Map<string, ShiftChoice>, terms: TermsPick): AnswerPayload[] {
  return inquiry.items.flatMap((item): AnswerPayload[] => {
    const c = choices.get(item.id);
    if (!c || c.choice === null || !canChange(inquiry, item) || !changed(item, c)) return [];
    if (c.choice === "no") return [{ itemId: item.id, answer: "no" as const }];
    const with_terms =
      terms.kind === "agreement" ? { agreementId: terms.agreementId } : terms.kind === "own" ? { terms: toRow(completeTerms(terms.terms)) as Record<string, unknown> } : {};
    if (c.choice === "yes") return [{ itemId: item.id, answer: "yes" as const, ...with_terms }];
    if (lineError(item, c)) return [];
    return [{ itemId: item.id, answer: "times" as const, ...with_terms, ...timesMoments(item.startsOn, c.start, c.end) }];
  });
}

/** Antwoord versturen: respond-to-inquiry, with his terms on every yes. */
export function sendAnswers(inquiryId: string, answers: AnswerPayload[]): Promise<FunctionResult<{ validUntil: string | null }>> {
  return callWithSession("respond-to-inquiry", { inquiryId, answers });
}

/** How many shifts have an answer: one that stands, or one he picked now. */
export function answeredCount(inquiry: MyInquiry, choices: Map<string, ShiftChoice>): number {
  return inquiry.items.filter((it) => (choices.get(it.id)?.choice ?? null) !== null || !startsOpen(it)).length;
}

// What he picked stays while he signs in (D4 4.2): kept in this browser tab for the inquiry.
const keyOf = (inquiryId: string) => `kordis.askAnswer.${inquiryId}`;

export function keepChoices(inquiryId: string, choices: Map<string, ShiftChoice>): void {
  try {
    sessionStorage.setItem(keyOf(inquiryId), JSON.stringify([...choices.entries()]));
  } catch {
    // Without storage the choices are not kept; he picks them again.
  }
}

export function takeChoices(inquiryId: string): Map<string, ShiftChoice> | null {
  try {
    const raw = sessionStorage.getItem(keyOf(inquiryId));
    if (!raw) return null;
    sessionStorage.removeItem(keyOf(inquiryId));
    return new Map(JSON.parse(raw) as Array<[string, ShiftChoice]>);
  } catch {
    return null;
  }
}

// ------------------------------------------------------------------ F7: his list (U.5)
export type AskStand = "waiting" | "partly" | "again" | "waitingOrg" | "placed" | "approved" | "notThisTime" | "lapsed" | "no" | "closed";
export type AskTab = "open" | "answered" | "done";

/** How an inquiry of a project stands for him in his list (F7, 0105). */
export function askStand(row: MyInquiryRow): AskStand {
  if (row.state !== "sent") return "closed";
  if ((row.changed ?? 0) > 0) return "again";
  if (row.answered === 0) return "waiting";
  if (row.answered < row.lines) return "partly";
  if ((row.yes ?? 0) > 0) return row.assigned > 0 ? "approved" : "waitingOrg";
  if (row.assigned > 0) return "approved";
  if ((row.placed ?? 0) > 0) return "placed";
  if (row.notThisTime > 0) return "notThisTime";
  if ((row.lapsed ?? 0) > 0) return "lapsed";
  return "no";
}

export function askTab(row: MyInquiryRow): AskTab {
  const stand = askStand(row);
  if (stand === "waiting" || stand === "partly" || stand === "again") return "open";
  if (stand === "waitingOrg" || stand === "placed" || (stand === "approved" && (row.yes ?? 0) > 0)) return "answered";
  return "done";
}

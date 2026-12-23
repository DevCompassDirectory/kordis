import { today } from "~/core/i18n/format";
import type { InquiryAnswerState } from "./enums";

export interface AnswerFacts {
  answer: "yes" | "partly" | "no" | null;
  outcome: "assigned" | "not_this_time" | null;
  validUntil: string | null;
}

/**
 * The stand of one answer (KORDIS-COMPONENTS 3.3 and 3.4, ARCHITECTUUR 3.76). It is no enum in the database:
 * it follows from outcome and valid_until. A yes holds up to and including valid_until, as
 * assign_inquiry_as checks with valid_until >= current_date; after that day it has lapsed. A no and no
 * answer wait, until the company closes the inquiry.
 */
export function inquiryAnswerState(response: AnswerFacts | null, now: Date = new Date()): InquiryAnswerState {
  if (response?.outcome === "assigned") return "assigned";
  if (response?.outcome === "not_this_time") return "not_this_time";
  if ((response?.answer === "yes" || response?.answer === "partly") && response.validUntil !== null && response.validUntil < today(now)) {
    return "lapsed";
  }
  return "waiting";
}

/** The days from the first to the last, both included: the days of a line a zzp'er can choose from. */
export function daysBetween(from: string, to: string): string[] {
  const days: string[] = [];
  const end = new Date(`${to}T12:00:00Z`);
  for (let d = new Date(`${from}T12:00:00Z`); d <= end && days.length < 366; d.setUTCDate(d.getUTCDate() + 1)) {
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

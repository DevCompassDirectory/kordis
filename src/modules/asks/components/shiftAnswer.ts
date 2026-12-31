// The word for whether someone can on a shift (J16): Vrij, Bezet, Vastgehouden voor een ander, Geen agenda. In a
// closed row, and at a name of a crew, it is one line over his shifts.
import type { TextKey } from "~/core/i18n/resources";
import type { ShiftAnswer } from "~/modules/asks/asks";

export const answerKey: Record<ShiftAnswer, TextKey> = {
  can: "ask.worker.free",
  busy: "ask.worker.busy",
  held: "ask.worker.shift.held",
  unknown: "ask.worker.unknown",
};

export const answerDot: Record<ShiftAnswer, string> = {
  can: "bg-interactive",
  busy: "bg-text-secondary",
  held: "bg-border-strong",
  unknown: "border border-border-strong",
};

/** Vrij op 2 van 3, Bezet op 3 van 3 or Geen agenda, as the arguments of text(). */
export function freeWord(shifts: Array<{ answer: ShiftAnswer }>): [TextKey, { count: number; total: number }?] {
  const total = shifts.length;
  const free = shifts.filter((s) => s.answer === "can").length;
  const taken = shifts.filter((s) => s.answer === "busy" || s.answer === "held").length;
  if (free > 0) return ["ask.who.free", { count: free, total }];
  return taken > 0 ? ["ask.who.busy", { count: taken, total }] : ["ask.who.noCalendar"];
}

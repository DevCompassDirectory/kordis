// The word for whether someone can on a shift (J16 4.2): Kan, Bezet, Vastgehouden voor een ander, Onbekend.
import type { TextKey } from "~/core/i18n/resources";
import type { ShiftAnswer } from "~/modules/asks/asks";

export const answerKey: Record<ShiftAnswer, TextKey> = {
  can: "shift.availability.free",
  busy: "shift.availability.busy",
  held: "ask.worker.shift.held",
  unknown: "shift.availability.unknown",
};

export const answerTone: Record<ShiftAnswer, string> = {
  can: "text-text-primary",
  busy: "text-text-secondary",
  held: "text-text-secondary",
  unknown: "text-text-muted",
};

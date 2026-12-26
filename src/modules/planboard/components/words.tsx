// The words of the board that more parts share: the count in words (J5 3.2), the word of a place, where a line is,
// and the sign of an open place. A sign is always a mark with a word, never a colour (J5 8).
import { CircleDashed } from "lucide-react";
import { formatShortDay, formatTime } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import type { TextFunction } from "~/core/i18n/useText";
import { useText } from "~/core/i18n/useText";
import { shiftTimeZone, useShiftText } from "~/core/patterns";
import {
  type BoardCount,
  type BoardPerson,
  type BoardShift,
  personState,
} from "~/modules/planboard/board";

/** 6 projecten, 214 plekken, 197 bezet, 5 gevraagd, 12 open, 3 botsingen. */
export function countText(text: TextFunction, c: BoardCount): string {
  return text("planBoard.count", {
    projects: text("planBoard.count.projects", { count: c.projects }),
    slots:
      c.slots > 0
        ? text("planBoard.count.slots", { count: c.slots })
        : text("planBoard.count.noSlots"),
    status: text("status.slot.count", {
      filled: c.count.filled,
      asked: c.count.asked,
      open: c.count.open,
    }),
    clashes:
      c.clashes > 0
        ? text("planBoard.count.clashes", { count: c.clashes })
        : text("planBoard.count.noClashes"),
  });
}

/** The word of a place: Medewerker, Geaccepteerd, Crew van een leverancier. */
export function stateWord(text: TextFunction, person: BoardPerson): string {
  const state = personState(person);
  return state ? text(`status.slot.${state}` as TextKey) : "";
}

/** {project}, {date}, {shift}: where a line of Wat open is stands. */
export function useWhere() {
  const text = useText();
  const shiftText = useShiftText();
  return (shift: BoardShift, project: string) =>
    text("planBoard.open.where", {
      project,
      date: formatShortDay(shift.day),
      shift: shiftText(shift),
    });
}

/**
 * The times alone, 18:45 tot 04:00, for a block in a cell of the grid: a day column is narrow, and an end before
 * the start already says it is the next day. The whole line, with de volgende dag, is the title of the block.
 */
export function useCellTime() {
  const text = useText();
  return (shift: Pick<BoardShift, "startsAt" | "endsAt">) =>
    text("shift.line", {
      name: "",
      start: formatTime(shift.startsAt, shiftTimeZone),
      end: formatTime(shift.endsAt, shiftTimeZone),
    }).replace(/^, /, "");
}

/** The sign of an open place, with its word for a screen reader when the text beside it does not say it. */
export function OpenMark({ label }: { label?: string }) {
  return (
    <span
      data-open-mark=""
      className="inline-flex flex-none items-center text-text-secondary"
    >
      <CircleDashed aria-hidden="true" className="size-3.5" />
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}

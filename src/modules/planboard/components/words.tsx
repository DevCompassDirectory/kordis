// The words of the board that more parts share (J5 3.2, 3.5): the count in one line, the times of a shift, the state
// of a place and the title of a cell. The state is a shape with a word, never a colour (J5 8).
import { Fragment, type ReactNode } from "react";
import { formatList, formatShortDay, formatTime } from "~/core/i18n/format";
import type { TextFunction } from "~/core/i18n/useText";
import { shiftTimeZone } from "~/core/patterns";
import { awaitsAnswer, type BoardCount, type BoardPerson, type BoardShift, placeForm } from "~/modules/planboard/board";

/**
 * 3 projecten in deze week · 62 plekken · 46 bezet · 16 open, waarvan 10 gevraagd · 1 botsing. The numbers that say
 * how the week stands are bold, as in the proef; the clash only when there is one.
 */
export function countLine(text: TextFunction, c: BoardCount): ReactNode {
  const bold = (value: string) => <b className="font-semibold whitespace-nowrap text-text-primary">{value}</b>;
  const parts: Record<string, ReactNode> = {
    projects: bold(text("planBoard.count.projects", { count: c.projects })),
    slots: text("planBoard.count.slots", { count: c.slots }),
    filled: bold(text("planBoard.count.filled", { count: c.filled })),
    open: (
      <>
        {bold(text("planBoard.count.open", { count: c.open }))}
        {c.asked > 0 && text("planBoard.count.asked", { count: c.asked })}
      </>
    ),
    clashes: bold(text("planBoard.count.clashes", { count: c.clashes })),
  };
  // The sentence is one text key: its places are filled with marks, and the marks with the parts.
  const mark = (key: string) => `\u0001${key}\u0001`;
  const sentence = text(c.clashes > 0 ? "planBoard.count.withClashes" : "planBoard.count", {
    projects: mark("projects"),
    slots: mark("slots"),
    filled: mark("filled"),
    open: mark("open"),
    clashes: mark("clashes"),
  });
  return sentence.split("\u0001").map((piece, n) => (
    <Fragment key={n}>{n % 2 === 1 ? parts[piece] : piece}</Fragment>
  ));
}

/** 07:30 tot 17:00: a day column is narrow, and an end before the start already says it is the next day. */
export function timeText(text: TextFunction, shift: Pick<BoardShift, "startsAt" | "endsAt">): string {
  return text("planBoard.time", {
    start: formatTime(shift.startsAt, shiftTimeZone),
    end: formatTime(shift.endsAt, shiftTimeZone),
  });
}

/** Opbouw 07:30 tot 17:00. */
export function shiftText(text: TextFunction, shift: Pick<BoardShift, "name" | "startsAt" | "endsAt">): string {
  return text("planBoard.shift", {
    name: shift.name,
    start: formatTime(shift.startsAt, shiftTimeZone),
    end: formatTime(shift.endsAt, shiftTimeZone),
  });
}

/** Vast or Voorlopig, with gewijzigd when a change waits for an answer. */
export function stateText(text: TextFunction, person: BoardPerson): string {
  const state = text(placeForm(person) === "firm" ? "planBoard.state.firm" : "planBoard.state.provisional");
  return awaitsAnswer(person) ? text("planBoard.state.changed", { state }) : state;
}

/** Festival Zuid · Opbouw 07:30 tot 17:00 · Podiumbouwer · Vast: the title of a cell, and what a screen reader hears. */
export function cellTitle(
  text: TextFunction,
  shift: BoardShift,
  person: BoardPerson,
  project: string,
  role: string,
): string {
  return text("planBoard.cell.title", {
    project,
    shift: shiftText(text, shift),
    role,
    state: stateText(text, person),
  });
}

/** vr 15, za 16 en zo 17 jan: the days of a bundle, the month once at the end. */
export function daysText(days: string[]): string {
  const short = days.map((d) => formatShortDay(d));
  if (short.length === 0) return "";
  const sameMonth = days.every((d) => d.slice(0, 7) === days[0]!.slice(0, 7));
  const words = sameMonth ? short.map((s, i) => (i < short.length - 1 ? s.split(" ").slice(0, 2).join(" ") : s)) : short;
  return formatList(words);
}

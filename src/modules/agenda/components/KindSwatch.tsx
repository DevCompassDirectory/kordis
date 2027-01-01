// The little square in the colour of a bar, as in the legend of the calendar: in the window of a day and in the
// list per month, so a project has the colour of its stand in every view (Pascal, 01-01).
import { type CalendarKind, kindClass } from "~/core/patterns";
import { cx } from "~/core/ui";

export function KindSwatch({ kind }: { kind: CalendarKind }) {
  return (
    <i
      aria-hidden="true"
      data-swatch={kind}
      className={cx(
        "inline-block h-2.5 w-3.5 flex-none border-l-[3px]",
        kindClass[kind],
      )}
    />
  );
}

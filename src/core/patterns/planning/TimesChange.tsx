import type { ReactNode } from "react";
import { formatShortDay } from "~/core/i18n/format";
import { shiftDayOf, useShiftText } from "./ShiftLine";

export interface TimesChangeProps {
  before: { startsAt: string; endsAt: string };
  after: { startsAt: string; endsAt: string };
  beforeLabel: string;
  afterLabel: string;
  /** Akkoord, Kan ik niet, Ander voorstel: the page decides. */
  actions?: ReactNode;
}

/** Old and new times side by side, never only the new (COMPONENTS 4.17). */
export function TimesChange({
  before,
  after,
  beforeLabel,
  afterLabel,
  actions,
}: TimesChangeProps) {
  const shiftText = useShiftText();
  // On another day the times alone would say nothing changed (O.47b).
  const moved = shiftDayOf(before.startsAt) !== shiftDayOf(after.startsAt);
  const times = (t: { startsAt: string; endsAt: string }) =>
    (moved ? `${formatShortDay(shiftDayOf(t.startsAt))}, ` : "") +
    shiftText({
      day: shiftDayOf(t.startsAt),
      startsAt: t.startsAt,
      endsAt: t.endsAt,
    });
  return (
    <div data-times-change className="flex flex-col gap-3">
      <dl className="m-0 grid grid-cols-2 gap-3 text-[14px] leading-[21px]">
        <div className="flex flex-col gap-0.5">
          <dt className="text-text-secondary">{beforeLabel}</dt>
          <dd
            className="m-0 tabular-nums line-through decoration-text-muted"
            data-before
          >
            {times(before)}
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-text-secondary">{afterLabel}</dt>
          <dd className="m-0 font-medium tabular-nums" data-after>
            {times(after)}
          </dd>
        </div>
      </dl>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

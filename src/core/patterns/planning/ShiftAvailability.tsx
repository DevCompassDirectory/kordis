// Whether someone can, per shift: Kan, Bezet or Onbekend (COMPONENTS 4.16). Like AvailabilityStrip per day, with
// unknown: an employee without an own agenda, or someone who has not accepted yet. Never why he is busy.
import "~/core/i18n/planning";
import type { ReactNode } from "react";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { ClashMark, type ClashMarkProps } from "./ClashMark";

export type ShiftAvailabilityState = "can" | "busy" | "unknown";

export interface ShiftAvailabilityProps {
  shifts: Array<{
    shiftId: string;
    label?: ReactNode;
    state: ShiftAvailabilityState;
    clash?: ClashMarkProps;
  }>;
}

const word: Record<ShiftAvailabilityState, TextKey> = {
  can: "shift.availability.free",
  busy: "shift.availability.busy",
  unknown: "shift.availability.unknown",
};

export function ShiftAvailability({ shifts }: ShiftAvailabilityProps) {
  const text = useText();
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      {shifts.map((s) => (
        <li
          key={s.shiftId}
          data-availability={s.state}
          className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-[14px] leading-[22px]"
        >
          {s.label}
          <span className="text-text-secondary">{text(word[s.state])}</span>
          {s.clash && <ClashMark {...s.clash} />}
        </li>
      ))}
    </ul>
  );
}

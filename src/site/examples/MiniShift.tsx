import { useText } from "~/core/i18n/useText";
import type { EShift } from "./fixtures";
import { MiniSlot } from "./MiniSlot";

/** A shift in a window (a-shift): the day, the time and role, how many places are filled, and the places. */
export function MiniShift({ shift }: { shift: EShift }) {
  const text = useText();
  const filled = shift.slots.filter((slot) => slot.state !== "open").length;
  return (
    <div data-shift="" className="rounded-xl border border-border-faint p-3">
      <div className="mb-2.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <b>{shift.day}</b>
        <span className="text-[12.5px] text-text-muted">{shift.line}</span>
        <em className="text-[12.5px] whitespace-nowrap text-text-secondary not-italic @min-[480px]:ml-auto">
          {text("site.example.filled", { filled, total: shift.slots.length })}
        </em>
      </div>
      <div className="grid grid-cols-2 gap-2 @min-[480px]:grid-cols-4">
        {shift.slots.map((slot, index) => (
          <MiniSlot key={index} slot={slot} />
        ))}
      </div>
    </div>
  );
}

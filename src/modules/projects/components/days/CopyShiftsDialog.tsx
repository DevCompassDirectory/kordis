// Kopiëren naar andere dagen (J1 4): what comes along, and the other days as ticks. A day that has all of it is off. Nobody
// stands on the new shifts, and a shift that is there already does not come twice (0123).
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { shiftTimeOf } from "~/core/patterns";
import { Button, InlineNotice, Modal } from "~/core/ui";
import { DayPicker } from "~/modules/projects/components/days/DayPicker";
import { longDay, useShiftTimes } from "~/modules/projects/components/days/shiftText";
import { type PlanningShift, shiftLike } from "~/modules/projects/planning";

export interface CopyShiftsDialogProps {
  day: string;
  /** Every shift of the project. */
  shifts: PlanningShift[];
  days: string[];
  roleName: (id: string) => string;
  onClose: () => void;
  /** False when it did not work. */
  onConfirm: (shiftIds: string[], days: string[]) => Promise<boolean>;
}

export function CopyShiftsDialog({ day, shifts, days, roleName, onClose, onConfirm }: CopyShiftsDialogProps) {
  const text = useText();
  const times = useShiftTimes();
  const own = shifts.filter((s) => s.day === day);
  const others = days.filter((d) => d !== day);
  const off = others.filter((d) => own.every((s) => shiftLike(shifts, d, { name: s.name, startsAt: shiftTimeOf(s.startsAt), endsAt: shiftTimeOf(s.endsAt) })));
  const [chosen, setChosen] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function confirm() {
    setBusy(true);
    setFailed(false);
    const ok = await onConfirm(
      own.map((s) => s.id),
      chosen,
    ).catch(() => false);
    setBusy(false);
    if (!ok) setFailed(true);
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="list"
      title={text("days.copy.title", { day: longDay(day) })}
      footer={
        <>
          <Button onClick={onClose}>{text("common.cancel")}</Button>
          <Button variant="primary" loading={busy} disabled={chosen.length === 0} onClick={() => void confirm()}>
            {chosen.length === 0 ? text("days.copy.none") : text("days.copy.confirm", { count: chosen.length })}
          </Button>
        </>
      }
    >
      <div data-copy-shifts="" className="flex flex-col gap-4 pb-4">
        <div className="flex flex-col gap-2">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("days.copy.what")}</p>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {own.map((s) => (
              <li key={s.id} className="border-l-[3px] border-interactive bg-surface-sunken px-3 py-2 text-[13.5px] leading-5">
                <span className="font-semibold">{s.name}</span> <span className="text-text-secondary tabular-nums">{times(s)}</span>
                {s.needs.length > 0 && (
                  <span className="block text-[13px] text-text-secondary">{s.needs.map((n) => `${n.count} × ${roleName(n.roleId)}`).join(", ")}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
        <DayPicker label={text("days.copy.days")} days={others} chosen={chosen} onChange={setChosen} off={off} />
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("days.copy.note")}</p>
        {failed && (
          <div role="alert">
            <InlineNotice variant="alert" title={text("common.error.generic")} />
          </div>
        )}
      </div>
    </Modal>
  );
}

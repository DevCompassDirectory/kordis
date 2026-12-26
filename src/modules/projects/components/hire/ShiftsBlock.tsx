// Blok 2 De shifts (E6, from Inhuur J2): the shifts the planner chose, each with its role, and Weghalen. The days
// of the job follow from them. A shift has no price of its own: the terms are for the whole job (J1 8).
import { useText } from "~/core/i18n/useText";
import { ShiftLine } from "~/core/patterns";
import { Button, Card, InlineNotice } from "~/core/ui";

export interface ChosenShift {
  shiftId: string;
  roleId: string;
  day: string;
  name: string;
  startsAt: string;
  endsAt: string;
  roleName: string;
  /** Under a crew request (J12): the slot of the request this shift fills. */
  slotId?: string;
}

export function ShiftsBlock({ shifts, onRemove, error }: { shifts: ChosenShift[]; onRemove: (shiftId: string, roleId: string) => void; error?: string }) {
  const text = useText();
  return (
    <Card title={text("hire.shifts.title")}>
      <div className="flex flex-col gap-3" data-hire-shifts={shifts.length}>
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("hire.shifts.hint")}</p>
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {shifts.map((s) => (
            <li key={`${s.shiftId}|${s.roleId}`} className="flex flex-wrap items-center justify-between gap-2">
              <ShiftLine day={s.day} startsAt={s.startsAt} endsAt={s.endsAt} name={s.name} roleName={s.roleName} />
              {shifts.length > 1 && (
                <Button size="sm" variant="ghost" onClick={() => onRemove(s.shiftId, s.roleId)}>
                  {text("hire.shifts.remove", { shift: s.name })}
                </Button>
              )}
            </li>
          ))}
        </ul>
        <p className="m-0 text-[13px] leading-5 text-text-muted">{text("hire.terms.perJob")}</p>
        {error && <InlineNotice variant="alert" title={error} />}
      </div>
    </Card>
  );
}

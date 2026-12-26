// Blok 2 De shifts (E6, from Inhuur J2): the shifts the planner chose, each with its role, and Weghalen on its line.
// The days of the job follow from them. A shift has no price of its own: the terms are for the whole job (J1 8),
// which the footer of the card says.
import { useText } from "~/core/i18n/useText";
import { Button, Card, InlineNotice, List } from "~/core/ui";
import {
  ShiftListRow,
  shiftColumns,
} from "~/modules/projects/components/team/ShiftListRow";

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

export function ShiftsBlock({
  shifts,
  onRemove,
  error,
}: {
  shifts: ChosenShift[];
  onRemove: (shiftId: string, roleId: string) => void;
  error?: string;
}) {
  const text = useText();
  return (
    <Card
      title={text("hire.shifts.title")}
      count={shifts.length}
      flush
      footer={
        <p className="m-0 text-[13px] leading-5 text-text-muted">
          {text("hire.terms.perJob")}
        </p>
      }
    >
      <div className="flex flex-col" data-hire-shifts={shifts.length}>
        <div className="flex flex-col gap-3 border-b border-border-subtle px-4 py-3">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("hire.shifts.hint")}
          </p>
          {error && <InlineNotice variant="alert" title={error} />}
        </div>
        <List bare columns={shiftColumns}>
          {shifts.map((s) => (
            <ShiftListRow
              key={`${s.shiftId}|${s.roleId}`}
              day={s.day}
              startsAt={s.startsAt}
              endsAt={s.endsAt}
              name={s.name}
              roleName={s.roleName}
              trailing={
                shifts.length > 1 ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onRemove(s.shiftId, s.roleId)}
                  >
                    {text("hire.shifts.remove", { shift: s.name })}
                  </Button>
                ) : undefined
              }
            />
          ))}
        </List>
      </div>
    </Card>
  );
}

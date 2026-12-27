// Op welke shifts komt hij (E6 in een keten, P.23): the zzp'er who takes someone along sees his own shifts on the
// project, all chosen to start with, and ticks off where the other one does not come. The other one comes in the role
// the zzp'er has on that shift. The days of the job follow from the shifts. A shift has no price of its own.
import { useText } from "~/core/i18n/useText";
import { Card, Checkbox, InlineNotice, List } from "~/core/ui";
import type { ChosenShift } from "~/modules/projects/components/hire/ShiftsBlock";
import {
  ShiftListRow,
  shiftColumns,
} from "~/modules/projects/components/team/ShiftListRow";

export function ChainShiftsBlock({
  shifts,
  chosen,
  onChange,
  name,
  error,
}: {
  /** His own shifts on the project. */
  shifts: ChosenShift[];
  chosen: ChosenShift[];
  onChange: (chosen: ChosenShift[]) => void;
  name: string;
  error?: string;
}) {
  const text = useText();
  const isChosen = (s: ChosenShift) => chosen.some((c) => c.shiftId === s.shiftId);
  return (
    <Card
      title={text("hire.chain.shifts.title", { name })}
      count={chosen.length}
      flush
      footer={
        <p className="m-0 text-[13px] leading-5 text-text-muted">
          {text("hire.terms.perJob")}
        </p>
      }
    >
      <div className="flex flex-col" data-chain-shifts={chosen.length}>
        <div className="flex flex-col gap-3 border-b border-border-subtle px-4 py-3">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("hire.chain.shifts.body", { name })}
          </p>
          {error && <InlineNotice variant="alert" title={error} />}
        </div>
        <List bare columns={shiftColumns}>
          {shifts.map((s) => (
            <ShiftListRow
              key={s.shiftId}
              day={s.day}
              startsAt={s.startsAt}
              endsAt={s.endsAt}
              name={s.name}
              roleName={s.roleName}
              trailing={
                <Checkbox
                  name={`chain-shift-${s.shiftId}`}
                  checked={isChosen(s)}
                  onChange={(on) =>
                    onChange(
                      on
                        ? shifts.filter((x) => isChosen(x) || x.shiftId === s.shiftId)
                        : chosen.filter((x) => x.shiftId !== s.shiftId),
                    )
                  }
                >
                  <span className="sr-only">
                    {s.name} {s.day}
                  </span>
                </Checkbox>
              }
            />
          ))}
        </List>
      </div>
    </Card>
  );
}

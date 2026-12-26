// On a phone the board is a list per day (J5 3.5), a card per day: per shift the project and the times with Naar
// Inhuur on the right, who stands with the role and the word of his place, and the open places with their mark.
import { dayOfWeek, formatDay, weekdayName } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ClashMark, useShiftText } from "~/core/patterns";
import { Button, Card } from "~/core/ui";
import {
  type BoardShift,
  personClash,
  personState,
  shiftCount,
  teamHref,
} from "~/modules/planboard/board";
import { OpenMark, stateWord } from "~/modules/planboard/components/words";

export interface DayListProps {
  days: string[];
  shifts: BoardShift[];
  projectName: (id: string) => string;
  roleName: (id: string) => string;
}

export function DayList({ days, shifts, projectName, roleName }: DayListProps) {
  const text = useText();
  const shiftText = useShiftText();
  return (
    <div className="flex flex-col gap-4" data-board="days">
      {days.map((day) => {
        const own = shifts
          .filter((s) => s.day === day)
          .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
        return (
          <Card
            key={day}
            title={text("planBoard.day.title", {
              weekday: weekdayName(dayOfWeek(day)),
              date: formatDay(day),
            })}
            as="h2"
            className="[&_h2]:first-letter:uppercase"
            flush
          >
            {own.length === 0 ? (
              <p className="m-0 px-4 py-3 text-[14px] leading-[22px] text-text-secondary">
                {text("planBoard.day.empty")}
              </p>
            ) : (
              <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0">
                {own.map((shift) => {
                  const open = shiftCount(shift).open;
                  const people = shift.people.filter(
                    (p) => personState(p) !== null && p.name !== null,
                  );
                  return (
                    <li
                      key={shift.id}
                      data-day-shift={shift.id}
                      className="flex flex-col gap-2 px-4 py-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                        <span className="flex min-w-0 flex-1 basis-[12rem] flex-col">
                          <span className="text-[14px] leading-5 font-medium [overflow-wrap:anywhere]">
                            {projectName(shift.projectId)}
                          </span>
                          <span className="text-[13px] leading-5 text-text-secondary tabular-nums">
                            {shiftText(shift)}
                          </span>
                        </span>
                        <Button
                          variant="secondary"
                          size="sm"
                          href={teamHref(shift.projectId, shift.id)}
                        >
                          {text("planBoard.open.toTeam")}
                        </Button>
                      </div>
                      {(people.length > 0 || open > 0) && (
                        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                          {people.map((person) => {
                            const clash = personClash(person);
                            return (
                              <li
                                key={person.id}
                                className="flex flex-col text-[13px] leading-5"
                              >
                                <span className="[overflow-wrap:anywhere]">
                                  <span className="font-medium text-text-primary">
                                    {person.name}
                                  </span>
                                  <span className="text-text-secondary">
                                    {" · "}
                                    {roleName(person.roleId)}
                                    {" · "}
                                    {stateWord(text, person)}
                                  </span>
                                </span>
                                {clash && (
                                  <ClashMark
                                    audience="planner"
                                    ownProject={
                                      clash.kind === "own_project"
                                        ? {
                                            id: clash.projectId,
                                            name: clash.projectName,
                                          }
                                        : undefined
                                    }
                                  />
                                )}
                              </li>
                            );
                          })}
                          {open > 0 && (
                            <li className="flex items-center gap-1.5 text-[13px] leading-5 text-text-secondary">
                              <OpenMark />
                              {text("planBoard.cell.hasOpen", { count: open })}
                            </li>
                          )}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        );
      })}
    </div>
  );
}

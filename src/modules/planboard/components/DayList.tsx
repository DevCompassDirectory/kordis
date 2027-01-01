// On a phone the board is one card Per dag (J5 3.5, proef planbord.html): a band per day, and under it a row per
// person who stands that day: the name, the project, the shift with its times and Vast or Voorlopig. A clash has a
// mark after the name. A row opens Inplannen with the shift.
import { ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { GridMark } from "~/core/patterns";
import { Card, cx, focusRing } from "~/core/ui";
import { awaitsAnswer, type BoardShift, personClash, personState, placeShift, teamHref } from "~/modules/planboard/board";
import { ChangedMark } from "~/modules/planboard/components/PersonBoard";
import { shiftText, stateText } from "~/modules/planboard/components/words";

export interface DayListProps {
  days: string[];
  shifts: BoardShift[];
  projectName: (id: string) => string;
}

export function DayList({ days, shifts, projectName }: DayListProps) {
  const text = useText();
  return (
    <Card title={text("planBoard.day.label")} as="h2" flush>
      <div data-board="days">
        {days.map((day) => {
          // In the order of each person's own start, as in his cells, then by name.
          const people = shifts
            .filter((s) => s.day === day)
            .flatMap((shift) =>
              shift.people
                .filter((p) => personState(p) !== null && p.state !== "signed_off" && p.name !== null)
                .map((person) => ({ shift, person })),
            )
            .sort(
              (a, b) =>
                a.person.startsAt.localeCompare(b.person.startsAt) ||
                (a.person.name ?? "").localeCompare(b.person.name ?? "", "nl"),
            );
          return (
            <section key={day} aria-label={formatShortDay(day)}>
              <h3 className="m-0 border-t border-border-subtle bg-surface-sunken px-4 py-1.5 text-[12px] leading-[18px] font-semibold text-text-secondary">
                {formatShortDay(day)}
              </h3>
              {people.length === 0 ? (
                <p className="m-0 border-t border-border-subtle px-4 py-2.5 text-[13px] leading-5 text-text-secondary">
                  {text("planBoard.day.empty")}
                </p>
              ) : (
                <ul className="m-0 list-none p-0">
                  {people.map(({ shift, person }) => (
                    <li key={person.id} className="border-t border-border-subtle">
                      <Link
                        to={teamHref(shift.projectId, shift.id)}
                        data-day-person={person.id}
                        className={cx(focusRing, "flex items-center gap-3 px-4 py-2.5 text-text-primary hover:bg-surface-sunken")}
                      >
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="inline-flex items-center gap-1 text-[14px] leading-5 font-medium [overflow-wrap:anywhere]">
                            {person.name}
                            {personClash(person) && <GridMark label={text("planBoard.cell.clash")}>!</GridMark>}
                            {!personClash(person) && awaitsAnswer(person) && <ChangedMark />}
                          </span>
                          <span className="text-[13px] leading-5 text-text-secondary [overflow-wrap:anywhere]">
                            {text("planBoard.day.line", {
                              project: projectName(shift.projectId),
                              shift: shiftText(text, placeShift(shift, person)),
                              state: stateText(text, person),
                            })}
                          </span>
                        </span>
                        <ChevronRight aria-hidden="true" className="size-4 flex-none text-text-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </Card>
  );
}

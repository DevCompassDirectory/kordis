// Per persoon (J5 3.5), the default: the people as rows, the seven days as columns, a card per group (Eigen
// mensen, Zzp'ers, Crew van leveranciers). In a cell the project, the shift with its times, the role and the word
// of the place; at a clash a mark with its word, never at crew of a supplier. A cell opens Inhuur with the shift.
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { ClashMark, DayGrid, DayGridEntry } from "~/core/patterns";
import { cx, focusRing } from "~/core/ui";
import {
  type PersonGroup,
  personClash,
  teamHref,
} from "~/modules/planboard/board";
import {
  stateWord,
  useCellTime,
  useWhere,
} from "~/modules/planboard/components/words";

export interface PersonBoardProps {
  groups: PersonGroup[];
  days: string[];
  projectName: (id: string) => string;
  roleName: (id: string) => string;
}

/** The first column has one width in every card, so the days of the cards stand under each other. */
export const rowLabelClass =
  "flex w-[10.5rem] flex-col whitespace-normal [overflow-wrap:anywhere]";

/** Every day column has one width in every card, whatever stands in it, so the cards line up. */
export const cellClass = "block w-32";

export const entryLink = cx(
  focusRing,
  "block rounded-md hover:[&>[data-day-grid-entry]]:border-border-strong",
);

export function PersonBoard({
  groups,
  days,
  projectName,
  roleName,
}: PersonBoardProps) {
  const text = useText();
  const cellTime = useCellTime();
  const where = useWhere();
  return (
    <div className="flex flex-col gap-4" data-board="person">
      {groups.map((group) => (
        <div key={group.who} data-board-group={group.who}>
          <DayGrid
            title={text(`planBoard.group.${group.who}` as const)}
            corner={text("planBoard.grid.person")}
            days={days}
            rows={group.rows}
            rowKey={(row) => row.key}
            rowLabel={(row) => (
              <span className={rowLabelClass}>
                <span>{row.name}</span>
                {row.cells.size === 0 && (
                  <span className="text-[12px] leading-[18px] font-normal text-text-muted">
                    {text("planBoard.row.free")}
                  </span>
                )}
              </span>
            )}
            cell={(row, day) => {
              const entries = row.cells.get(day) ?? [];
              if (entries.length === 0)
                return (
                  <span
                    className={cx(
                      cellClass,
                      "rounded-md border border-dashed border-border-subtle px-2 py-1.5 text-[12px] leading-[18px] text-text-muted",
                    )}
                    data-cell-empty=""
                  >
                    {text("planBoard.cell.none")}
                  </span>
                );
              const double = entries.length > 1;
              return (
                <span
                  className={cx(cellClass, "flex flex-col gap-1")}
                  data-cell={`${row.key}|${day}`}
                >
                  {entries.map(({ shift, person }) => {
                    const clash = personClash(person);
                    return (
                      <Link
                        key={person.id}
                        to={teamHref(shift.projectId, shift.id)}
                        className={entryLink}
                        data-entry={person.id}
                      >
                        <DayGridEntry
                          time={cellTime(shift)}
                          title={where(shift, projectName(shift.projectId))}
                          strong={double}
                          detail={
                            <span className="flex flex-col">
                              <span className="font-medium text-text-primary">
                                {projectName(shift.projectId)}
                              </span>
                              <span>{roleName(person.roleId)}</span>
                              <span data-state={person.state ?? ""}>
                                {stateWord(text, person)}
                              </span>
                              {clash && (
                                <span className="mt-0.5 [&_[data-clash]]:text-[12px] [&_[data-clash]]:leading-[18px]">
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
                                </span>
                              )}
                            </span>
                          }
                        />
                      </Link>
                    );
                  })}
                </span>
              );
            }}
          />
        </div>
      ))}
    </div>
  );
}

// Per project (J5 3.5): the projects as rows, the days as columns. In a cell the shifts of that day with who stands
// against what is needed, 3 van 4; a cell with an open place has a mark and its word. A project without days
// says Nog geen dagen, with the way to Dagen.
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { DayGrid, DayGridEntry, useShiftText } from "~/core/patterns";
import { cx, focusRing } from "~/core/ui";
import { daysHref, type ProjectRow, teamHref } from "~/modules/planboard/board";
import {
  cellClass,
  entryLink,
  rowLabelClass,
} from "~/modules/planboard/components/PersonBoard";
import { OpenMark, useCellTime } from "~/modules/planboard/components/words";

export interface ProjectBoardProps {
  rows: ProjectRow[];
  days: string[];
}

export function ProjectBoard({ rows, days }: ProjectBoardProps) {
  const text = useText();
  const shiftText = useShiftText();
  const cellTime = useCellTime();
  return (
    <div data-board="project">
      <DayGrid
        label={text("planBoard.view.project")}
        corner={text("planBoard.grid.project")}
        days={days}
        rows={rows}
        rowKey={(row) => row.project.id}
        rowLabel={({ project }) => (
          <span className={rowLabelClass}>
            <span>{project.name}</span>
            {!project.hasShifts ? (
              <span className="text-[12px] leading-[18px] font-normal text-text-muted">
                {text("planBoard.project.noDays")}
                {" · "}
                <Link
                  to={daysHref(project.id)}
                  className={cx(
                    focusRing,
                    "rounded-sm font-medium text-interactive hover:text-interactive-hover",
                  )}
                >
                  {text("planBoard.project.noDays.link")}
                </Link>
              </span>
            ) : (
              project.city && (
                <span className="text-[12px] leading-[18px] font-normal text-text-muted">
                  {project.city}
                </span>
              )
            )}
          </span>
        )}
        cell={(row, day) => {
          const cells = row.cells.get(day) ?? [];
          if (cells.length === 0)
            return (
              <span className={cellClass}>
                <span className="sr-only">{text("planBoard.cell.none")}</span>
              </span>
            );
          return (
            <span
              className={cx(cellClass, "flex flex-col gap-1")}
              data-cell={`${row.project.id}|${day}`}
            >
              {cells.map((cell) => (
                <Link
                  key={cell.shift.id}
                  to={teamHref(cell.shift.projectId, cell.shift.id)}
                  className={entryLink}
                  data-entry={cell.shift.id}
                >
                  <DayGridEntry
                    time={cellTime(cell.shift)}
                    title={shiftText(cell.shift)}
                    detail={
                      <span className="flex flex-col">
                        <span className="tabular-nums">
                          {text("planBoard.cell.filled", {
                            filled: cell.filled,
                            needed: cell.needed,
                          })}
                        </span>
                        {cell.open > 0 && (
                          <span
                            className="inline-flex items-center gap-1"
                            data-open={cell.open}
                          >
                            <OpenMark />
                            {text("planBoard.cell.hasOpen", {
                              count: cell.open,
                            })}
                          </span>
                        )}
                      </span>
                    }
                  />
                </Link>
              ))}
            </span>
          );
        }}
      />
    </div>
  );
}

// Per project (J5 3.5, proef planbord.html): the projects as rows, the days as columns. In a cell per shift its
// name, small, and who stands against what is needed, 3 van 4, bold; a shift with a place still open has a mark. A
// project without days says Nog geen dagen, with the way to Dagen.
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { DayGrid, DayGridEntry, GridMark } from "~/core/patterns";
import { cx, focusRing } from "~/core/ui";
import { daysHref, type ProjectRow, teamHref } from "~/modules/planboard/board";
import { entryLink, Legend } from "~/modules/planboard/components/PersonBoard";
import { shiftText } from "~/modules/planboard/components/words";

export interface ProjectBoardProps {
  rows: ProjectRow[];
  days: string[];
}

export function ProjectBoard({ rows, days }: ProjectBoardProps) {
  const text = useText();
  return (
    <div data-board="project">
      <DayGrid
        label={text("planBoard.view.project")}
        corner={text("planBoard.grid.project")}
        days={days}
        sections={[{ key: "projects", rows }]}
        rowKey={(row) => row.project.id}
        rowLabel={({ project }) => (
          <span className="flex min-w-0 flex-col">
            <span className="text-[13px] leading-[18px] font-medium [overflow-wrap:anywhere]">{project.name}</span>
            {!project.hasShifts ? (
              <span className="flex flex-col items-start text-[12px] leading-4 text-text-secondary">
                {text("planBoard.project.noDays")}
                <Link
                  to={daysHref(project.id)}
                  className={cx(focusRing, "mt-0.5 rounded-sm font-medium text-interactive hover:text-interactive-hover")}
                >
                  {text("planBoard.project.noDays.link")}
                </Link>
              </span>
            ) : (
              project.city && <span className="truncate text-[12px] leading-4 text-text-secondary">{project.city}</span>
            )}
          </span>
        )}
        cell={(row, day) =>
          (row.cells.get(day) ?? []).map((cell) => (
            <Link key={cell.shift.id} to={teamHref(cell.shift.projectId, cell.shift.id)} className={entryLink} data-entry={cell.shift.id}>
              <DayGridEntry
                name={
                  <span className="flex flex-col">
                    <span className="text-[11px] font-normal text-text-secondary">{cell.shift.name}</span>
                    <span className="tabular-nums">{text("planBoard.cell.filled", { filled: cell.filled, needed: cell.needed })}</span>
                  </span>
                }
                title={text(cell.open > 0 ? "planBoard.cell.projectTitleOpen" : "planBoard.cell.projectTitle", {
                  shift: shiftText(text, cell.shift),
                  filled: cell.filled,
                  needed: cell.needed,
                })}
                mark={cell.open > 0 ? <GridMark>!</GridMark> : undefined}
                form={cell.open > 0 ? "open" : "plain"}
              />
            </Link>
          ))
        }
        footer={<Legend kind="project" />}
      />
    </div>
  );
}

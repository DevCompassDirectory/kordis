// The days of Per persoon (J2 3): the people as rows, the days as columns, in each cell the shift and the role, so
// the planner sees at a glance who stands when and where someone stands twice. Below the groups of TeamPeople; on a
// telephone the list without the days, so the grid is not there.
import { useText } from "~/core/i18n/useText";
import { DayGrid, useShiftText } from "~/core/patterns";
import { type Planning, periodDays } from "~/modules/projects/planning";
import { type CrewRequests, gridRows } from "~/modules/projects/team";

export function PersonGrid({
  planning,
  roleNames,
  crew,
}: {
  planning: Planning;
  roleNames: Map<string, string>;
  crew?: CrewRequests;
}) {
  const text = useText();
  const shiftText = useShiftText();
  const rows = gridRows(planning, crew);
  const days = periodDays(planning.startsOn, planning.endsOn).filter((d) =>
    planning.shifts.some((s) => s.day === d),
  );
  if (rows.length === 0) return null;
  return (
    <div className="hidden sm:block" data-person-grid="">
      <DayGrid
        label={text("team.view.person")}
        corner={text("team.grid.person")}
        days={days}
        rows={rows}
        rowKey={(r) => r.key}
        rowLabel={(r) => r.name}
        cell={(row, day) => {
          const cell = row.cells.get(day) ?? [];
          if (cell.length === 0) return null;
          // A block per shift: the name and the times, the role under it. Twice on a day gets a stronger edge.
          const double = cell.length > 1;
          return (
            <span className="flex flex-col gap-1" data-cell={`${row.key}|${day}`}>
              {cell.map(({ shift, person }) => (
                <span
                  key={person.id}
                  className={`flex flex-col rounded-md border bg-surface px-2 py-1 ${double ? "border-border-strong" : "border-border-subtle"}`}
                >
                  <span className="font-medium whitespace-nowrap tabular-nums">{shiftText(shift)}</span>
                  <span className="text-text-secondary">{roleNames.get(person.roleId) ?? ""}</span>
                </span>
              ))}
              {double && <span className="text-[12px] text-text-secondary">{text("team.grid.double")}</span>}
            </span>
          );
        }}
      />
    </div>
  );
}

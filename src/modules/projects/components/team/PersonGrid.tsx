// The days of Per persoon (J2 3): the people as rows, the days as columns, in each cell the shift and the role, so
// the planner sees at a glance who stands when and where someone stands twice. Below the groups of TeamPeople; on a
// telephone the list without the days, so the grid is not there.
import { useText } from "~/core/i18n/useText";
import { DayGrid } from "~/core/patterns";
import { type Planning, periodDays } from "~/modules/projects/planning";
import { gridRows } from "~/modules/projects/team";

export function PersonGrid({
  planning,
  roleNames,
}: {
  planning: Planning;
  roleNames: Map<string, string>;
}) {
  const text = useText();
  const rows = gridRows(planning);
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
          return (
            <span
              className="flex flex-col gap-0.5"
              data-cell={`${row.key}|${day}`}
            >
              {cell.map(({ shift, person }) => (
                <span key={person.id}>
                  {shift.name}{" "}
                  {text("shift.role", {
                    role: roleNames.get(person.roleId) ?? "",
                  })}
                </span>
              ))}
              {cell.length > 1 && (
                <span className="text-text-secondary">
                  {text("team.grid.double")}
                </span>
              )}
            </span>
          );
        }}
      />
    </div>
  );
}

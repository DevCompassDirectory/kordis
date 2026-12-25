// Per persoon (J2 3): the people as rows, the days as columns, in each cell the shift and the role. By name; on a
// telephone a list per day (DayGrid). Someone twice on one day gets the sign Staat op deze dag twee keer.
import { useText } from "~/core/i18n/useText";
import { DayGrid } from "~/core/patterns";
import { type Planning, periodDays } from "~/modules/projects/planning";
import { gridRows } from "~/modules/projects/team";

export function PersonGrid({ planning, roleNames }: { planning: Planning; roleNames: Map<string, string> }) {
  const text = useText();
  const rows = gridRows(planning);
  const days = periodDays(planning.startsOn, planning.endsOn).filter((d) => planning.shifts.some((s) => s.day === d));
  if (rows.length === 0) return <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("team.grid.empty")}</p>;
  return (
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
          <span className="flex flex-col gap-0.5" data-cell={`${row.key}|${day}`}>
            {cell.map(({ shift, person }) => (
              <span key={person.id}>
                {shift.name} {text("shift.role", { role: roleNames.get(person.roleId) ?? "" })}
              </span>
            ))}
            {cell.length > 1 && <span className="text-text-secondary">{text("team.grid.double")}</span>}
          </span>
        );
      }}
    />
  );
}

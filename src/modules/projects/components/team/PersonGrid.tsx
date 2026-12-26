// The days of Per persoon (J2 3): the people as rows, the days as columns, in each cell the times and the role, so
// the planner sees at a glance who stands when and where someone stands twice. The name of the shift is in the title
// of each block. It stands under the groups and the right column, at the full width of the page (ProjectTeamTab), so
// more days fit, as a card with the title De dagen; on a telephone the list without the days, so the grid is not there.
import { useText } from "~/core/i18n/useText";
import { DayGrid, DayGridEntry, useShiftText } from "~/core/patterns";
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
      {/* A card with its title in the header band, as the groups above it (rule 4); the title also names the
          table for a screen reader. */}
      <DayGrid
        title={text("team.grid.title")}
        corner={text("team.grid.person")}
        days={days}
        rows={rows}
        rowKey={(r) => r.key}
        rowLabel={(r) => r.name}
        cell={(row, day) => {
          const cell = row.cells.get(day) ?? [];
          if (cell.length === 0) return null;
          // A block per shift: the times, the role under it. Twice on a day gets a stronger edge.
          const double = cell.length > 1;
          return (
            <span
              className="flex flex-col gap-1"
              data-cell={`${row.key}|${day}`}
            >
              {cell.map(({ shift, person }) => (
                <DayGridEntry
                  key={person.id}
                  time={shiftText({ ...shift, name: undefined })}
                  detail={roleNames.get(person.roleId)}
                  title={shiftText(shift)}
                  strong={double}
                />
              ))}
              {double && (
                <span className="text-[12px] leading-[18px] text-text-secondary">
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

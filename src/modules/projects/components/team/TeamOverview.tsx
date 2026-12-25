// Overzicht en bevestigen (J3, J2 3 punt 5): per day and role what is needed against who stands, too many or too
// few, and the clashes. Under it Planning bevestigen, again after a change. Kordis judges nothing: words, no colour.
import { dayOfWeek, formatDay, weekdayName } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Card } from "~/core/ui";
import type { Planning } from "~/modules/projects/planning";
import { overviewRows } from "~/modules/projects/team";

export interface TeamOverviewProps {
  planning: Planning;
  roleNames: Map<string, string>;
  canEdit: boolean;
  onConfirm: () => void;
}

export function TeamOverview({ planning, roleNames, canEdit, onConfirm }: TeamOverviewProps) {
  const text = useText();
  const rows = overviewRows(planning);
  const days = [...new Set(rows.map((r) => r.day))];
  const again = planning.confirmedAt !== null;
  return (
    <section aria-label={text("team.overview.title")} data-overview="">
      <Card title={text("team.overview.title")}>
        <div className="flex flex-col gap-3">
          {days.map((day) => (
            <div key={day}>
              <h3 className="m-0 text-[14px] leading-5 font-medium">{text("days.day.title", { weekday: weekdayName(dayOfWeek(day)), date: formatDay(day) })}</h3>
              <ul className="m-0 list-none p-0">
                {rows
                  .filter((r) => r.day === day)
                  .map((r) => (
                    <li key={r.roleId} data-overview-row={`${day}|${r.roleId}`} className="flex flex-wrap gap-x-3 text-[14px] leading-[22px]">
                      <span>{text("team.overview.row", { role: roleNames.get(r.roleId) ?? "", needed: r.needed, planned: r.planned })}</span>
                      {r.planned > r.needed && <span className="text-text-secondary">{text("team.overview.over", { count: r.planned - r.needed })}</span>}
                      {r.planned < r.needed && <span className="text-text-secondary">{text("team.overview.short", { count: r.needed - r.planned })}</span>}
                      {r.clashes > 0 && <span className="text-text-secondary">{text("team.overview.clash", { count: r.clashes })}</span>}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
          {canEdit && (!again || planning.changedSinceConfirm) && (
            <div>
              <Button variant={again ? "secondary" : "primary"} onClick={onConfirm}>
                {text(again ? "team.confirm.again" : "team.confirm")}
              </Button>
            </div>
          )}
        </div>
      </Card>
    </section>
  );
}

// The bar above the grid of J15 3: the period (Week or Maand, with Vorige, Volgende and Vandaag) and the filters on
// role and kind. Nothing here goes into the address: it stays while you are on the page (J15 4).
import { formatDay, formatMonth } from "~/core/i18n/format";
import "~/core/i18n/crewSupply";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Select } from "~/core/ui";
import { type Period, type PeriodView, movePeriod, periodDays, periodOf } from "~/modules/crew/availabilityPeriod";
import type { CrewKind } from "~/modules/crew/crewMembers";

export interface AvailabilityPeriodProps {
  period: Period;
  onChange: (next: Period) => void;
  roles: Array<[string, string]>;
  role: string | null;
  onRole: (role: string | null) => void;
  kind: CrewKind | null;
  onKind: (kind: CrewKind | null) => void;
}

export function AvailabilityPeriod({ period, onChange, roles, role, onRole, kind, onKind }: AvailabilityPeriodProps) {
  const text = useText();
  const days = periodDays(period);
  const first = days[0]!;
  const last = days[days.length - 1]!;
  const label = period.view === "month" && first.endsWith("-01") ? formatMonth(first.slice(0, 7)) : text("common.period", { from: formatDay(first), to: formatDay(last) });
  return (
    <div data-block="availability-period" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-[160px]">
          <Field label={text("crew.availability.view.label")}>
            <Select<PeriodView>
              name="availability-view"
              value={period.view}
              onChange={(view) => onChange(periodOf(view, period.start))}
              options={[
                { value: "week", label: text("crew.availability.view.week") },
                { value: "month", label: text("crew.availability.view.month") },
              ]}
            />
          </Field>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => onChange(movePeriod(period, -1))}>
            {text("crew.availability.previous")}
          </Button>
          <Button variant="secondary" onClick={() => onChange(periodOf(period.view, null))}>
            {text("crew.availability.today")}
          </Button>
          <Button variant="secondary" onClick={() => onChange(movePeriod(period, 1))}>
            {text("crew.availability.next")}
          </Button>
        </div>
        <p data-period-label="" aria-live="polite" className="m-0 py-2 text-[15px] font-medium">
          {label}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="w-[220px]">
          <Field label={text("crew.filter.role")}>
            <Select<string | null>
              name="availability-role"
              value={role}
              onChange={onRole}
              options={[{ value: null, label: text("crew.filter.role.all") }, ...roles.map(([value, name]) => ({ value, label: name }))]}
            />
          </Field>
        </div>
        <div className="w-[220px]">
          <Field label={text("crew.filter.kind")}>
            <Select<CrewKind | null>
              name="availability-kind"
              value={kind}
              onChange={onKind}
              options={[
                { value: null, label: text("crew.filter.kind.all") },
                { value: "employee", label: text("crew.kind.employee") },
                { value: "worker", label: text("crew.kind.worker") },
              ]}
            />
          </Field>
        </div>
      </div>
    </div>
  );
}

// Under Per persoon in Kosten (E4.7): Waar het op zit and Per dag, each line with a bar of its share of the total,
// as .part in the proef. Travel is not counted yet, so Reisuren and Kilometers stay out.
import { formatMoney, formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Card } from "~/core/ui";
import { type ProjectCosts, share, sumPeople } from "~/modules/projects/costs";

function Part({ label, cents, whole }: { label: string; cents: number; whole: number }) {
  return (
    <div data-cost-part="" className="grid grid-cols-[90px_minmax(0,1fr)_100px] items-center gap-3 py-1.5 text-[13px] leading-5">
      <span className="text-text-secondary">{label}</span>
      <span className="h-2 overflow-hidden rounded-full bg-surface-sunken" aria-hidden="true">
        <span className="block h-full rounded-full bg-interactive" style={{ width: `${share(cents, whole)}%` }} />
      </span>
      <strong className="text-right tabular-nums whitespace-nowrap">{formatMoney(cents)}</strong>
    </div>
  );
}

export function CostBreakdown({ costs }: { costs: ProjectCosts }) {
  const text = useText();
  const all = sumPeople(costs.people);
  const days = costs.days.map((day) => ({ day, cents: sumPeople(costs.people, day).totalCents }));
  const top = Math.max(0, ...days.map((d) => d.cents));
  return (
    <div className="grid gap-4 min-[56rem]:grid-cols-2">
      <Card title={text("cost.parts.title")} as="h2">
        <Part label={text("cost.parts.hours")} cents={all.hoursCents} whole={all.totalCents} />
        <Part label={text("cost.parts.surcharges")} cents={all.surchargeCents} whole={all.totalCents} />
      </Card>
      <Card title={text("cost.days.title")} as="h2">
        {days.map((d) => (
          <Part key={d.day} label={formatShortDay(d.day)} cents={d.cents} whole={top} />
        ))}
      </Card>
    </div>
  );
}

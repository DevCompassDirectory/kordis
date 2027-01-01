// Raming voorlopig in Inplannen (O.54, proef bedrijf/project-inplannen.html): what the people on the places cost
// now, of the budget, with a bar: solid for now, hatched up to Alles gevuld. It moves along with what you plan.
// Only owner and planner; the card is not there for anyone else.
import { formatMoney } from "~/core/i18n/format";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Card, cx } from "~/core/ui";
import { share, sumPeople, useProjectCosts, wholeEuros } from "~/modules/projects/costs";

export function CostCard({ projectId }: { projectId: string }) {
  const text = useText();
  const costs = useProjectCosts(projectId);
  const c = costs.data;
  if (!c) return null;
  const now = sumPeople(c.people).totalCents;
  const full = c.fullCents !== null ? wholeEuros(c.fullCents) : null;
  const scale = Math.max(c.budgetCents ?? 0, full ?? 0, now);
  const over = c.budgetCents !== null && full !== null && full > c.budgetCents;
  return (
    <Card>
      <div data-cost-card="" className="flex flex-col gap-2.5 text-[13px] leading-5">
        <div className="flex items-baseline justify-between gap-2.5">
          <span className="text-text-muted">{text("cost.card.title")}</span>
          <span className="whitespace-nowrap">
            <strong className="tabular-nums">{formatMoney(wholeEuros(now), { whole: true })}</strong>
            {c.budgetCents !== null && (
              <span className="text-text-muted"> {text("cost.card.of", { amount: formatMoney(c.budgetCents, { whole: true }) })}</span>
            )}
          </span>
        </div>
        <div className="relative h-2 overflow-hidden rounded-full bg-surface-sunken" aria-hidden="true">
          {full !== null && (
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-[repeating-linear-gradient(135deg,var(--color-interactive)_0_3px,transparent_3px_6px)] opacity-40"
              style={{ width: `${share(full, scale)}%` }}
            />
          )}
          <span className="absolute inset-y-0 left-0 rounded-full bg-interactive" style={{ width: `${share(now, scale)}%` }} />
        </div>
        <div className="flex items-center justify-between gap-2.5">
          <span className={cx(over ? "text-alert-fg" : "text-text-muted")}>
            {full !== null ? text("cost.card.full", { amount: formatMoney(full, { whole: true }) }) : text("cost.tile.full.none")}
          </span>
          <Button size="sm" variant="ghost" href={href("projectCosts", { id: projectId })}>
            {text("cost.card.go")}
          </Button>
        </div>
      </div>
    </Card>
  );
}

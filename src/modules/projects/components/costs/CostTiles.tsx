// The four tiles of Kosten (E4.7, proef bedrijf/project-kosten.html): the budget, what the people on the places
// cost now, what it comes to when every place is filled, and the open places. Above the budget in the colour of a
// notice, never in the colours of an outcome.
import { HelpTip } from "~/core/content/HelpTip";
import { formatMoney } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { StatCard, StatRow } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button } from "~/core/ui";
import { type ProjectCosts, share, sumPeople, wholeEuros } from "~/modules/projects/costs";

export function CostTiles({ costs, projectId }: { costs: ProjectCosts; projectId: string }) {
  const text = useText();
  const now = sumPeople(costs.people).totalCents;
  const budget = costs.budgetCents;
  const full = costs.fullCents;
  const gap = full !== null && budget !== null ? wholeEuros(full) - budget : null;
  const places = text("cost.tile.now.places", { filled: costs.places.filled, total: costs.places.total });
  return (
    <StatRow>
      <StatCard
        label={text("cost.tile.budget")}
        value={budget !== null ? formatMoney(budget) : ""}
        note={
          <>
            {budget === null && <span className="block">{text("cost.tile.budget.none")}</span>}
            <Button variant="link" className="py-0!" href={href("projectEdit", { id: projectId })}>
              {text("cost.tile.budget.edit")}
            </Button>
          </>
        }
      />
      <StatCard
        label={text("cost.tile.now")}
        value={formatMoney(now)}
        note={budget ? `${places} · ${text("cost.tile.now.share", { percent: share(now, budget) })}` : places}
      />
      <StatCard
        label={text("cost.tile.full")}
        tip={
          <HelpTip
            article="begroting-raming"
            text={
              costs.averageCents !== null && costs.places.open > 0
                ? text("cost.tile.full.tip", { count: costs.places.open, amount: formatMoney(costs.averageCents) })
                : text("cost.tile.full.tip.none")
            }
          />
        }
        value={full !== null ? text("cost.tile.full.value", { amount: formatMoney(wholeEuros(full), { whole: true }) }) : ""}
        note={
          full === null ? (
            text("cost.tile.full.none")
          ) : gap !== null && gap > 0 ? (
            <span className="text-alert-fg">{text("cost.tile.full.over", { amount: formatMoney(gap, { whole: true }) })}</span>
          ) : gap !== null ? (
            text("cost.tile.full.under", { amount: formatMoney(-gap, { whole: true }) })
          ) : (
            text("cost.tile.budget.none")
          )
        }
      />
      <StatCard
        label={text("cost.tile.open")}
        value={text("cost.tile.open.value", { count: costs.places.open })}
        note={
          costs.places.open > 0 && (
            <Button size="sm" variant="secondary" href={href("projectTeam", { id: projectId })}>
              {text("cost.tile.open.go")}
            </Button>
          )
        }
      />
    </StatRow>
  );
}

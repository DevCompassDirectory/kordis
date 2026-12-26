import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Card } from "~/core/ui";
import type { Dossier } from "~/modules/dossiers/dossier";

/**
 * Besluiten (E8 3.11): what was decided at this dossier, by whom and when, one row each. The zzp'er reads them
 * too. The page shows the card when there is a decision, or when the outcome asks for one.
 */
export function DecisionList({
  decisions,
}: {
  decisions: Dossier["decisions"];
}) {
  const text = useText();
  return (
    <div data-decisions="">
      <Card
        title={text("dossier.decisions.title")}
        count={decisions.length > 0 ? decisions.length : undefined}
        as="h2"
        region
        flush
      >
        {decisions.length === 0 ? (
          <p className="m-0 px-4 py-3.5 text-[14px] leading-[22px] text-text-secondary">
            {text("dossier.decisions.empty")}
          </p>
        ) : (
          <ul className="m-0 list-none divide-y divide-border-subtle p-0">
            {decisions.map((d) => (
              <li
                key={`${d.decision}-${d.at}`}
                className="flex flex-col gap-0.5 px-4 py-3.5"
              >
                <span className="text-[14px] leading-5 font-medium">
                  {text(`dossier.decision.${d.decision}`)}
                </span>
                <span className="text-[14px] leading-[22px]">
                  {d.rationale}
                </span>
                <span className="text-[12px] leading-[18px] text-text-muted">
                  {text("dossier.decision.by", {
                    name: d.by,
                    date: formatMomentDate(d.at),
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

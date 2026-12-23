import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import type { Dossier } from "~/modules/dossiers/dossier";

/** Besluiten (E8 3.11): what was decided at this dossier, by whom and when. The zzp'er reads them too. */
export function DecisionList({ decisions }: { decisions: Dossier["decisions"] }) {
  const text = useText();
  return (
    <section data-decisions className="flex flex-col gap-2">
      <h2 className="m-0 text-[17px] leading-[26px] font-medium">{text("dossier.decisions.title")}</h2>
      {decisions.length === 0 ? (
        <p className="m-0 text-[14px] text-text-secondary">{text("dossier.decisions.empty")}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {decisions.map((d) => (
            <li key={`${d.decision}-${d.at}`} className="flex flex-col gap-0.5">
              <span className="text-[14px] font-medium">{text(`dossier.decision.${d.decision}`)}</span>
              <span className="text-[14px] leading-[22px]">{d.rationale}</span>
              <span className="text-[12px] text-text-muted">{text("dossier.decision.by", { name: d.by, date: formatMomentDate(d.at) })}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { Section } from "~/site/blocks/Section";
import { exampleCard } from "./card";
import { dossier } from "./fixtures";

// The outcomes of a dossier: the one place on the site where green, orange and red belong.
const outcomes = [
  { outcome: "independent", tone: "bg-outcome-independent-bg ring-outcome-independent-br [&_b]:text-outcome-independent-fg" },
  { outcome: "attention", tone: "bg-outcome-attention-bg ring-outcome-attention-br [&_b]:text-outcome-attention-fg" },
  { outcome: "doubt", tone: "bg-outcome-doubt-bg ring-outcome-doubt-br [&_b]:text-outcome-doubt-fg" },
] as const;

/** Per klus vastgelegd hoe jullie werken (#dossier): the thirteen questions, the vow, and the card with the three outcomes. */
export function DossierBlock() {
  const text = useText();
  return (
    <Section
      layout="two"
      id="dossier"
      title={text("site.home.dossier.title")}
      lead={text("site.home.dossier.body")}
      caption={text("site.home.dossier.caption")}
      media={
        <div data-example="dossier" className={cx(exampleCard, "flex flex-col gap-2.5 text-[14.5px] leading-[1.45]")}>
          <div className="mb-1 border-b border-border-faint pb-2.5">
            <b className="block text-[16.5px]">{text("site.home.dossier.card", { name: dossier.name })}</b>
            <small className="text-[13px] text-text-muted">{dossier.project}</small>
          </div>
          {outcomes.map(({ outcome, tone }) => (
            <div key={outcome} data-outcome={outcome} className={cx("rounded-[11px] px-3.5 py-3 ring-1 ring-inset", tone)}>
              <b className="block font-semibold">{text(`site.home.dossier.outcome.${outcome}`)}</b>
              <span className="text-text-secondary">{text(`site.home.dossier.${outcome}`)}</span>
            </div>
          ))}
          <div className="mt-1 flex flex-wrap justify-between gap-2.5 border-t border-dashed border-border-default pt-3 text-[13.5px] text-text-secondary">
            <span className="font-semibold text-text-primary">{text("site.home.dossier.signed", { name: dossier.name })}</span>
            <span>{text("site.home.dossier.proof")}</span>
          </div>
        </div>
      }
    >
      <div data-vow="" className="mt-7 max-w-[52ch] border-t border-border-subtle pt-[22px]">
        <b className="mb-1.5 block text-[19px] font-[620] tracking-[-0.01em]">{text("site.home.vow.title")}</b>
        <p className="m-0 text-[15.5px] leading-[1.6] text-text-secondary">{text("site.home.vow.body")}</p>
      </div>
    </Section>
  );
}

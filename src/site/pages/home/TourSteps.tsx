import { useText } from "~/core/i18n/useText";
import { Section } from "~/site/blocks/Section";

const steps = [1, 2, 3, 4] as const;
const beats = [1, 2, 3] as const;

/**
 * Zo komt een project rond (#hoe): the four steps with their text, as on a phone. O.17 turns this into
 * the tour with a window that follows the scroll; until then the steps stand on their own.
 */
export function TourSteps() {
  const text = useText();
  return (
    <Section layout="head" id="hoe" line title={text("site.home.tour.title")} lead={text("site.home.tour.lead")}>
      <ol data-tour="" className="m-0 grid list-none gap-x-[clamp(1.5rem,4vw,3.5rem)] gap-y-[clamp(2.5rem,5vw,3.5rem)] p-0 min-[861px]:grid-cols-2">
        {steps.map((step) => (
          <li key={step} data-step={step} className="max-w-[44ch]">
            <span className="mb-2 block border-t border-border-subtle pt-3 text-[14px] font-[550] text-text-muted">
              {text("site.home.tour.step", { step, total: steps.length })}
            </span>
            <h3 className="m-0 mb-[0.6rem] text-[clamp(1.6rem,2.4vw,2.1rem)] leading-[1.15] font-semibold tracking-[-0.024em]">
              {text(`site.home.tour.${step}.title`)}
            </h3>
            <p className="m-0 text-[16.5px] leading-[1.6] text-text-secondary">{text(`site.home.tour.${step}.body`)}</p>
            <ul className="m-0 mt-[22px] grid list-none gap-2.5 p-0 text-[15.5px]">
              {beats.map((beat) => (
                <li key={beat} className="flex items-baseline gap-[11px] before:size-[9px] before:flex-none before:-translate-y-px before:rounded-full before:bg-interactive">
                  {text(`site.home.tour.${step}.beat.${beat}`)}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Section>
  );
}

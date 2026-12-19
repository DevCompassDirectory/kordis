import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { body } from "~/site/blocks/heading";
import { Reveal } from "~/site/blocks/Reveal";
import { AppExample } from "~/site/examples/AppExample";
import { CoreSketch } from "~/site/examples/CoreSketch";
import { functionIcons } from "~/site/modules";
import { type CorePart as Part, partBodyKey, partTitleKey } from "./parts";

/**
 * One part of Mensen en dossiers (A03 3): its anchor, a heading with its icon, the explanation and
 * an example from the app or a sketch. Text and picture switch sides from part to part; on a phone
 * the text comes first. The anchor leaves room for the header of the site.
 */
export function CorePart({ part, index }: { part: Part; index: number }) {
  const text = useText();
  const Icon = functionIcons[`core.${part.key}`];
  const flip = index % 2 === 1;
  return (
    <article id={part.anchor} data-part={part.key} className="scroll-mt-24 border-t border-border-subtle py-14 first:border-t-0 first:pt-0 md:py-16">
      <Reveal>
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div className={cx("min-w-0", flip && "md:order-2")}>
            <div className="mb-4 flex items-center gap-3">
              {Icon && (
                <span aria-hidden="true" className="grid size-10 flex-none place-items-center rounded-[10px] bg-interactive-subtle text-interactive">
                  <Icon size={20} strokeWidth={1.75} />
                </span>
              )}
              <span aria-hidden="true" className="text-[13px] font-semibold text-text-muted tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h2 className="m-0 text-[clamp(24px,2.6vw,30px)] leading-[1.18] font-[650] tracking-[-0.02em] text-balance">{text(partTitleKey(part.key))}</h2>
            <p className={cx(body, "mt-4 text-[16px]")}>{text(partBodyKey(part.key))}</p>
          </div>
          <div className="min-w-0">
            {"example" in part.visual ? <AppExample name={part.visual.example} /> : <CoreSketch name={part.visual.sketch} />}
          </div>
        </div>
      </Reveal>
    </article>
  );
}

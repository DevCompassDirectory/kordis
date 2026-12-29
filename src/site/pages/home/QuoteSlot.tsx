import { useText } from "~/core/i18n/useText";
import { Reveal } from "~/site/blocks/Reveal";
import { siteWrap } from "~/site/blocks/Section";
import { Avatar } from "./Avatar";
import { quote } from "./fixtures";

/**
 * What a pilot company says (f-quote). Pascal fills in a real quote in the fixtures once he has one; until
 * then the block shows nothing, because Kordis never invents one.
 */
export function QuoteSlot() {
  const text = useText();
  if (!quote) return null;
  return (
    <section data-quote="" aria-label={text("site.home.quote.title")} className="py-[clamp(3rem,6vw,5rem)]">
      <Reveal className={siteWrap}>
        <figure className="mx-auto m-0 max-w-[52rem] text-center">
          <blockquote className="m-0">
            <p className="m-0 text-[clamp(1.3rem,2.6vw,1.9rem)] leading-[1.3] font-medium tracking-[-0.01em]">{quote.text}</p>
          </blockquote>
          <figcaption className="mt-[22px] inline-flex items-center gap-2.5 text-left">
            <Avatar name={quote.name} />
            <span>
              <b className="block text-[14px] text-text-secondary">{quote.name}</b>
              <small className="text-[13px] text-text-muted">{quote.org}</small>
            </span>
          </figcaption>
        </figure>
      </Reveal>
    </section>
  );
}

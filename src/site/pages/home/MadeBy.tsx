import { useText } from "~/core/i18n/useText";
import { Reveal } from "~/site/blocks/Reveal";
import { siteWrap } from "~/site/blocks/Section";

/** Gebouwd vanuit de praktijk (f-made): early on the page, because it is the first proof we have. */
export function MadeBy() {
  const text = useText();
  return (
    <section data-made-by="" aria-label={text("site.home.who.title")} className="border-b border-border-subtle">
      <Reveal className={`${siteWrap} flex justify-center py-[clamp(2rem,4vw,3rem)]`}>
        <p className="m-0 max-w-[44rem] text-center text-[clamp(1.02rem,1.3vw,1.18rem)] leading-[1.6] text-text-secondary">
          <b className="font-semibold text-text-primary">{text("site.home.who.title")}.</b> {text("site.home.who.body")}
        </p>
      </Reveal>
    </section>
  );
}

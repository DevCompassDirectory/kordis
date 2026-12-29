import { useText } from "~/core/i18n/useText";
import { siteWrap } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { PrimaryCta } from "~/site/frame/PrimaryCta";

/** The pilot button after the tour (f-mid), for who has seen enough before the end of the page. */
export function MidCta() {
  const text = useText();
  return (
    <div data-mid="" className={`${siteWrap} flex flex-wrap items-center gap-x-[18px] gap-y-3 pb-[clamp(2rem,5vw,4.5rem)]`}>
      <PrimaryCta size="lg" placement="home-mid" />
      {siteMode === "pilot" && <span className="text-[15px] text-text-muted">{text("site.home.mid.note")}</span>}
    </div>
  );
}

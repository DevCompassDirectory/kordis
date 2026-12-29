import { useEffect } from "react";
import { useText } from "~/core/i18n/useText";
import { PilotEnd } from "~/site/blocks/PilotEnd";
import { siteMode } from "~/site/config";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { sitePageMeta } from "~/site/seo";
import { BoardDepth } from "./home/BoardDepth";
import { DossierStory } from "./home/DossierStory";
import { HoldBlock } from "./home/HoldBlock";
import { HomeIntro } from "./home/HomeIntro";
import { MadeBy } from "./home/MadeBy";
import { MidCta } from "./home/MidCta";
import { PainPoints } from "./home/PainPoints";
import { QuoteSlot } from "./home/QuoteSlot";
import { RolesStory } from "./home/RolesStory";
import { SickDemo } from "./home/SickDemo";
import { Tour } from "./home/Tour";
import { VowBand } from "~/site/blocks/VowBand";

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("home");
}

/**
 * After loading, go once more to the anchor in the address (#dossier, #pilot): the heights of the tour and
 * the board stand in CSS, so this only catches a font or a picture that came in late.
 */
function useScrollToHash() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, []);
}

// A1 Home in the order of homepage F (OMBOUWPLAN O.17b).
export default function HomePage() {
  const text = useText();
  const pilot = siteMode === "pilot";
  useScrollToHash();
  return (
    <SiteFrame page="home">
      <HomeIntro />
      <MadeBy />
      <PainPoints />
      <SickDemo />
      <Tour />
      <MidCta />
      <HoldBlock />
      <VowBand title={text("site.home.vow.title")} body={text("site.home.vow.body")} />
      <DossierStory />
      <BoardDepth />
      <QuoteSlot />
      <RolesStory />
      <PilotEnd placement="home-end" id="pilot" body={pilot ? text("site.home.pilot.body") : undefined} />
    </SiteFrame>
  );
}

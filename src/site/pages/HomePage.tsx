import { useEffect } from "react";
import { useText } from "~/core/i18n/useText";
import { eH3 } from "~/site/blocks/heading";
import { PilotEnd } from "~/site/blocks/PilotEnd";
import { siteMode } from "~/site/config";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { sitePageMeta } from "~/site/seo";
import { BeforeAfter } from "./home/BeforeAfter";
import { BoardDepth } from "./home/BoardDepth";
import { DossierBlock } from "./home/DossierBlock";
import { HoldBlock } from "./home/HoldBlock";
import { HomeIntro } from "./home/HomeIntro";
import { LeaveBlock } from "./home/LeaveBlock";
import { RolesGrid } from "./home/RolesGrid";
import { Tour } from "./home/Tour";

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

// A1 Home in the order of homepage E (OMBOUWPLAN B.9).
export default function HomePage() {
  const text = useText();
  const pilot = siteMode === "pilot";
  useScrollToHash();
  return (
    <SiteFrame page="home">
      <HomeIntro />
      <BeforeAfter />
      <Tour />
      <HoldBlock />
      <LeaveBlock />
      <BoardDepth />
      <RolesGrid />
      <DossierBlock />
      <PilotEnd
        placement="home-end"
        id="pilot"
        body={pilot ? text("site.home.pilot.body") : undefined}
        below={
          <>
            <h3 className={eH3}>{text("site.home.who.title")}</h3>
            <p className="m-0">{text("site.home.who.body")}</p>
          </>
        }
      />
    </SiteFrame>
  );
}

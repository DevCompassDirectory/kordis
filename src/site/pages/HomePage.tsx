import { useText } from "~/core/i18n/useText";
import { eH3 } from "~/site/blocks/heading";
import { PilotEnd } from "~/site/blocks/PilotEnd";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { MiniBoard } from "~/site/examples/MiniBoard";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { sitePageMeta } from "~/site/seo";
import { BeforeAfter } from "./home/BeforeAfter";
import { DossierBlock } from "./home/DossierBlock";
import { HoldBlock } from "./home/HoldBlock";
import { HomeIntro } from "./home/HomeIntro";
import { LeaveBlock } from "./home/LeaveBlock";
import { RolesGrid } from "./home/RolesGrid";
import { TourSteps } from "./home/TourSteps";

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("home");
}

// A1 Home in the order of homepage E (OMBOUWPLAN B.9). The tour and the board in depth follow in O.17;
// until then #hoe has the four steps and #planbord the board that slides sideways.
export default function HomePage() {
  const text = useText();
  const pilot = siteMode === "pilot";
  return (
    <SiteFrame page="home">
      <HomeIntro />
      <BeforeAfter />
      <TourSteps />
      <HoldBlock />
      <LeaveBlock />
      <Section layout="board" id="planbord" line title={text("site.home.board.title")} lead={text("site.home.board.lead")} media={<MiniBoard />} />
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

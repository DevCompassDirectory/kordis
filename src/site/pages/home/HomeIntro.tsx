import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { PlanStage } from "./PlanStage";

/** The opening of Home (e-intro): the title in two lines, the lead, the two actions, the note and the window. */
export function HomeIntro() {
  const text = useText();
  const pilot = siteMode === "pilot";
  return (
    <Section
      layout="intro-split"
      title={`${text("site.home.intro.title.1")} ${text("site.home.intro.title.2")}`}
      titleLines={[text("site.home.intro.title.1"), text("site.home.intro.title.2")]}
      lead={text("site.home.intro.lead")}
      actions={
        <>
          <PrimaryCta size="lg" placement="home-hero" />
          <Button size="lg" variant="secondary" href="#hoe">
            {text("site.cta.how")}
          </Button>
        </>
      }
      note={text(pilot ? "site.home.intro.note" : "site.home.intro.note.open")}
      media={<PlanStage />}
    />
  );
}

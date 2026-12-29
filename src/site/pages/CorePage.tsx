import { useText } from "~/core/i18n/useText";
import { PilotEnd } from "~/site/blocks/PilotEnd";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { Section } from "~/site/blocks/Section";
import { VowBand } from "~/site/blocks/VowBand";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { siteModules } from "~/site/modules";
import { sitePageMeta } from "~/site/seo";
import { CoreChapters } from "./core/CoreChapters";
import { CoreHero } from "./core/CoreHero";
import { OnceScene } from "./core/OnceScene";
import { ProblemFacts } from "./core/ProblemFacts";

const core = siteModules.find((module) => module.key === "core")!;

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("featuresPeople");
}

// A3 Mensen en dossiers in E (O.19), told from the planner: what do I show when someone asks how I work with
// my zzp'ers? The opening with the dossiers of Festival Zuid filling, why it counts now, the questions of a
// role once for twelve people, the twelve parts in four chapters with contents beside them, the promise, the
// limit and the closing. Nothing that is not built yet (ARCHITECTUUR 3.148).
export default function CorePage() {
  const text = useText();
  return (
    <SiteFrame page="core">
      <Section
        layout="intro-split"
        title={text("site.core.title")}
        badge={<RoadmapStageBadge stage={core.stage} size="hero" />}
        lead={text("site.core.lead")}
        actions={<PrimaryCta size="lg" placement="core-hero" />}
        media={<CoreHero />}
      />

      <Section layout="head" line title={text("site.core.facts.title")}>
        <ProblemFacts />
      </Section>

      <OnceScene />

      <CoreChapters />

      <VowBand title={text("site.home.vow.title")} body={text("site.home.vow.body")} />

      <Section layout="head" title={text("site.features.limit.title")} lead={text("site.features.limit.body")} />

      <PilotEnd placement="core-end" />
    </SiteFrame>
  );
}

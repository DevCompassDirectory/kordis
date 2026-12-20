import { useText } from "~/core/i18n/useText";
import { statusLabelKey } from "~/core/status/labels";
import { Button } from "~/core/ui";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { AppExample } from "~/site/examples/AppExample";
import { PlanningSketch } from "~/site/examples/PlanningSketch";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { moduleBodyKey, moduleTitleKey, siteModules } from "~/site/modules";
import { ExampleTabs } from "./features/ExampleTabs";
import { FunctionTiles } from "./features/FunctionTiles";
import { LaterModules } from "./features/LaterModules";
import { NewsletterLink } from "~/site/blocks/NewsletterBlock";
import { ModuleBar } from "./features/ModuleBar";
import { sitePageMeta } from "~/site/seo";

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("features");
}

// A2 Functies: the product as a timeline (A02 3). A bar with the eight modules stays in view; under
// it a block per stage, each in its own build: what is there with examples from the app, the next
// step with a sketch, and what comes later as quiet cards. No date and no price for what is not there.
export default function FeaturesPage() {
  const text = useText();
  const pilot = siteMode === "pilot";
  const core = siteModules.find((module) => module.key === "core")!;
  const planning = siteModules.find((module) => module.key === "planning")!;
  return (
    <SiteFrame page="features">
      <Section
        layout="hero"
        title={text("site.features.title")}
        lead={text("site.features.lead")}
        actions={<PrimaryCta size="lg" placement="features-hero" />}
        media={<AppExample name="person-steps" animate />}
      />

      <ModuleBar />

      <div id={core.anchor} data-module={core.key} data-stage={core.stage} className="scroll-mt-32">
        <Section
          layout="split"
          eyebrow={text(statusLabelKey.roadmap_stage[core.stage])}
          title={text(moduleTitleKey(core.key))}
          lead={text(moduleBodyKey(core.key))}
          actions={core.page && <Button href={core.page}>{text("site.features.more")}</Button>}
          below={<FunctionTiles module={core} />}
        >
          {/* No example with a rate here: an amount in an example reads as a suggested price (CLAUDE.md). */}
          <ExampleTabs
            module={core.key}
            tabs={[
              { name: "passport", fn: "passport" },
              { name: "question", fn: "dossier" },
              { name: "outcomes", fn: "outcome" },
              { name: "foreign", fn: "abroad" },
            ]}
          />
        </Section>
      </div>

      <div id={planning.anchor} data-module={planning.key} data-stage={planning.stage} className="scroll-mt-32">
        <Section
          layout="spotlight"
          eyebrow={text(statusLabelKey.roadmap_stage[planning.stage])}
          title={text(moduleTitleKey(planning.key))}
          lead={text(moduleBodyKey(planning.key))}
          actions={planning.page && <Button href={planning.page}>{text("site.features.more")}</Button>}
          media={<PlanningSketch animate />}
          below={<FunctionTiles module={planning} compact />}
        />
      </div>

      <Section layout="cards" title={text("site.stage.later")}>
        <LaterModules />
        <NewsletterLink className="mt-8" />
      </Section>

      <Section layout="quiet" title={text("site.features.limit.title")} lead={text("site.features.limit.body")} />

      <Section
        layout="band"
        title={text("site.end.title")}
        lead={pilot ? text("site.end.body") : undefined}
        actions={<PrimaryCta size="lg" placement="features-end" />}
      />
    </SiteFrame>
  );
}

import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button } from "~/core/ui";
import type { TextKey } from "~/core/i18n/resources";
import { FeatureParts } from "~/site/blocks/FeatureParts";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { PlanningSketch } from "~/site/examples/PlanningSketch";
import { Section } from "~/site/blocks/Section";
import { FitSketch, PlanningPartSketch } from "~/site/examples/PlanningSketches";
import { NewsletterLink } from "~/site/blocks/NewsletterBlock";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { functionIcons, siteModules } from "~/site/modules";
import { type PlanningAnchor, planningAnchors } from "~/site/planningAnchors";
import { sitePageMeta } from "~/site/seo";

const planning = siteModules.find((module) => module.key === "planning")!;
const parts = Object.keys(planningAnchors) as PlanningAnchor[];

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("featuresPlanning");
}

// A4 Planning: what Planning is going to do and how it builds on Mensen en dossiers, for a module that
// is not there yet (A04). The stage comes from site/modules.ts, so only that word changes when the
// build is done. Every picture is a sketch, there is no price, no date and no button to try it.
// Planning is part of the core since 24-12: the lead says so and a button goes to Prijzen.
export default function PlanningPage() {
  const text = useText();
  return (
    <SiteFrame page="planning">
      <Section
        layout="hero"
        title={text("site.planning.title")}
        badge={<RoadmapStageBadge stage={planning.stage} size="hero" />}
        lead={text("site.planning.lead")}
        actions={<Button href={href("pricing")}>{text("site.planning.price")}</Button>}
        media={<PlanningSketch animate />}
      />

      <Section layout="spotlight" title={text("site.planning.fit.title")} lead={text("site.planning.fit.body")} media={<FitSketch />} />

      <FeatureParts
        parts={parts.map((part) => ({
          anchor: planningAnchors[part],
          name: part,
          icon: functionIcons[`planning.${part}`],
          title: text(`site.planning.part.${part}.title` as TextKey),
          text: text(`site.planning.part.${part}.body` as TextKey),
          visual: <PlanningPartSketch name={part} />,
        }))}
      />

      <Section layout="quiet" title={text("site.planning.same.title")} lead={text("site.planning.same.body")} />

      <Section
        layout="band"
        title={text("site.planning.join.title")}
        lead={text("site.planning.join.body")}
        actions={
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <PrimaryCta size="lg" placement="planning-join" />
            <NewsletterLink />
          </div>
        }
      />
    </SiteFrame>
  );
}

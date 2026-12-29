import { useText } from "~/core/i18n/useText";
import type { RoadmapStage } from "~/core/status/enums";
import { featureHref, type FeatureAnchor } from "~/site/anchors";
import { NewsletterLink } from "~/site/blocks/NewsletterBlock";
import { PilotEnd } from "~/site/blocks/PilotEnd";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { Section } from "~/site/blocks/Section";
import { Timeline, type TimelineItem } from "~/site/blocks/Timeline";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { type SiteModule, functionBodyKey, functionTitleKey, moduleBodyKey, moduleTitleKey, siteModules } from "~/site/modules";
import { type PlanningAnchor, planningHref } from "~/site/planningAnchors";
import { sitePageMeta } from "~/site/seo";

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("features");
}

const stages: RoadmapStage[] = ["available", "building", "next", "later"];

/** The anchor of a function on the page of its module, for the two modules with a page. */
function functionHref(module: SiteModule, name: string): string | undefined {
  if (module.key === "core") return featureHref(name as FeatureAnchor);
  if (module.key === "planning") return planningHref(name as PlanningAnchor);
  return undefined;
}

// A2 Functies in E (O.18, OMBOUWPLAN B.14): the opening with the four stages, then the product as one
// timeline with lines. What is there has its functions as links to their anchors; what comes later has only
// the names, quieter, folded in on a phone. No date and no price for what is not there, and no example.
export default function FeaturesPage() {
  const text = useText();
  const items: TimelineItem[] = siteModules.map((module) => ({
    key: module.key,
    id: module.anchor,
    title: text(moduleTitleKey(module.key)),
    body: text(moduleBodyKey(module.key)),
    stage: module.stage,
    href: module.page,
    children: module.functions.map((name) => ({
      title: text(functionTitleKey(module.key, name)),
      body: module.describedFunctions ? text(functionBodyKey(module.key, name)) : undefined,
      href: module.stage === "later" ? undefined : functionHref(module, name),
    })),
  }));
  return (
    <SiteFrame page="features">
      <Section
        layout="intro-split"
        title={text("site.features.title")}
        lead={text("site.features.lead")}
        actions={<PrimaryCta size="lg" placement="features-hero" />}
      >
        <div data-legend="" className="mt-[clamp(2.5rem,5vw,4rem)] flex flex-wrap items-center gap-x-3 gap-y-2.5">
          <p className="m-0 mr-2 text-[14.5px] text-text-secondary">{text("site.features.legend")}</p>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {stages.map((stage) => (
              <li key={stage}>
                <RoadmapStageBadge stage={stage} />
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section layout="head" line title={text("site.features.timeline.title")}>
        <Timeline variant="roadmap" items={items} moreLabel={text("site.features.more")} foldLabel={text("site.features.show")} />
        <NewsletterLink className="mt-12" />
      </Section>

      <Section layout="head" line title={text("site.features.limit.title")} lead={text("site.features.limit.body")} />

      <PilotEnd placement="features-end" />
    </SiteFrame>
  );
}

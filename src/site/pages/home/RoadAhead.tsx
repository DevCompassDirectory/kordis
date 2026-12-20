import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import type { TextKey } from "~/core/i18n/resources";
import { href } from "~/core/routing/paths";
import { roadmapStages } from "~/core/status/enums";
import { cx, focusRing } from "~/core/ui";
import { body as bodyText, h3 } from "~/site/blocks/heading";
import { NewsletterLink } from "~/site/blocks/NewsletterBlock";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { strongLead } from "~/site/blocks/strongLead";
import { Timeline } from "~/site/blocks/Timeline";
import { PlanningSketch } from "~/site/examples/PlanningSketch";
import { moduleBodyKey, moduleTitleKey, siteModules } from "~/site/modules";

// Where Kordis is going (A01 3, since 19-12): the stages, Planning with four functions and a sketch,
// and the six modules that come later as quiet cards. No date and no price anywhere in here.
const planningLines: TextKey[] = ["site.home.road.planning.1", "site.home.road.planning.2", "site.home.road.planning.3", "site.home.road.planning.4"];

export function RoadAhead() {
  const text = useText();
  const planning = siteModules.find((module) => module.key === "planning")!;
  const later = siteModules.filter((module) => module.stage === "later");
  return (
    <>
      <ul aria-label={text("site.features.legend")} className="m-0 mb-7 flex list-none flex-wrap gap-3 p-0">
        {roadmapStages.map((stage) => (
          <li key={stage}>
            <RoadmapStageBadge stage={stage} />
          </li>
        ))}
      </ul>
      <Timeline
        variant="roadmap"
        moreLabel={text("site.home.road.planning.more")}
        items={[
          {
            key: "planning",
            stage: planning.stage,
            title: text(moduleTitleKey(planning.key)),
            body: text("site.home.road.planning.body"),
            children: planningLines.map((key) => strongLead(text(key))),
            href: planning.page,
            media: <PlanningSketch />,
          },
        ]}
      />
      <ul className="m-0 mt-4 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {later.map((module) => (
          <li key={module.key} data-stage="later" className="rounded-[14px] border border-dashed border-border-default p-[22px]">
            <RoadmapStageBadge stage="later" />
            <h3 className={cx(h3, "mt-3 text-text-secondary")}>{text(moduleTitleKey(module.key))}</h3>
            <p className={cx(bodyText, "mt-2")}>{text(moduleBodyKey(module.key))}</p>
          </li>
        ))}
      </ul>
      <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3">
        <Link to={href("features")} className={cx("inline-block rounded-sm text-[15px] font-semibold no-underline", focusRing)}>
          {text("site.home.road.timeline")}
        </Link>
        <NewsletterLink />
      </div>
    </>
  );
}

import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import type { TextKey } from "~/core/i18n/resources";
import { href } from "~/core/routing/paths";
import { roadmapStages } from "~/core/status/enums";
import { cx, focusRing } from "~/core/ui";
import { body as bodyText, h3 } from "~/site/blocks/heading";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { strongLead } from "~/site/blocks/strongLead";
import { Timeline } from "~/site/blocks/Timeline";
import { PlanningSketch } from "~/site/examples/PlanningSketch";

// Where Kordis is going (A01 3, since 19-12): the stages, Planning with four functions and a sketch,
// and the six modules that come later as quiet cards. No date and no price anywhere in here.
const planningLines: TextKey[] = ["site.home.road.planning.1", "site.home.road.planning.2", "site.home.road.planning.3", "site.home.road.planning.4"];

const laterModules = ["hours", "materials", "event", "accreditation", "ticketing", "rental"] as const;

export function RoadAhead() {
  const text = useText();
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
            stage: "next",
            title: text("site.modules.planning.title"),
            body: text("site.home.road.planning.body"),
            children: planningLines.map((key) => strongLead(text(key))),
            href: href("featuresPlanning"),
            media: <PlanningSketch />,
          },
        ]}
      />
      <ul className="m-0 mt-4 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {laterModules.map((name) => (
          <li key={name} data-stage="later" className="rounded-[14px] border border-dashed border-border-default p-[22px]">
            <RoadmapStageBadge stage="later" />
            <h3 className={cx(h3, "mt-3 text-text-secondary")}>{text(`site.modules.${name}.title`)}</h3>
            <p className={cx(bodyText, "mt-2")}>{text(`site.modules.${name}.body`)}</p>
          </li>
        ))}
      </ul>
      <Link to={href("features")} className={cx("mt-7 inline-block rounded-sm text-[15px] font-semibold no-underline", focusRing)}>
        {text("site.home.road.timeline")}
      </Link>
    </>
  );
}

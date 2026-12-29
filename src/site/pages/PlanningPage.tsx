import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import type { TextKey } from "~/core/i18n/resources";
import { Chapters } from "~/site/blocks/Chapters";
import { PilotEnd } from "~/site/blocks/PilotEnd";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { Section } from "~/site/blocks/Section";
import { VowBand } from "~/site/blocks/VowBand";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { eProject } from "~/site/examples/fixtures";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { functionIcons, siteModules } from "~/site/modules";
import { AskPane, SetupPane } from "~/site/pages/home/panes";
import { SickDemoWindow } from "~/site/pages/home/SickDemo";
import { type Fact, ProblemFacts } from "~/site/pages/core/ProblemFacts";
import { AskScene } from "~/site/pages/planning/AskScene";
import { PlanHero } from "~/site/pages/planning/PlanHero";
import { BoardWindow, CalendarWindow, ChatWindow, CrewWindow, ReuseWindow, ReviewWindow, StaffWindow } from "~/site/pages/planning/windows";
import { type PlanningAnchor, planningAnchors } from "~/site/planningAnchors";
import { sitePageMeta } from "~/site/seo";

const planning = siteModules.find((module) => module.key === "planning")!;

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("featuresPlanning");
}

/** The three moments planning costs time now, from the practice of the sector (the pains of Home). */
const planningFacts: Fact[] = ([1, 2, 3] as const).map((n) => ({
  title: `site.planning.facts.${n}.title`,
  body: `site.planning.facts.${n}.body`,
  source: `site.planning.facts.${n}.source`,
}));

/** The ten functions in four chapters, in the order the work runs. The anchors never change (3.90). */
export const planningChapters: {
  key: "setup" | "people" | "during" | "after";
  parts: PlanningAnchor[];
}[] = [
  { key: "setup", parts: ["shifts", "reuse"] },
  { key: "people", parts: ["team", "staff", "crew"] },
  { key: "during", parts: ["replacement", "board", "chat", "calendar"] },
  { key: "after", parts: ["review"] },
];

/** The picture of every function: a window from the app in Festival Zuid, or the working example of Iemand ziek. */
function visualOf(part: PlanningAnchor): ReactNode {
  switch (part) {
    case "shifts":
      return (
        <SiteWindow title={eProject.name} side="projects">
          <SetupPane p={1} live={false} />
        </SiteWindow>
      );
    case "reuse":
      return <ReuseWindow />;
    case "team":
      return (
        <SiteWindow title={eProject.name} side="projects">
          <AskPane p={1} live={false} />
        </SiteWindow>
      );
    case "staff":
      return <StaffWindow />;
    case "crew":
      return <CrewWindow />;
    case "replacement":
      return <SickDemoWindow />;
    case "board":
      return <BoardWindow />;
    case "chat":
      return <ChatWindow />;
    case "calendar":
      return <CalendarWindow />;
    case "review":
      return <ReviewWindow />;
  }
}

// A4 Planning in E (O.20), built like Mensen en dossiers: the opening with Inplannen filling, the three moments
// planning costs time now, the scene of one question with the answers per shift, the ten functions in four
// chapters with contents beside them, the band, the limit and the closing. Nothing that is not built yet (3.148).
export default function PlanningPage() {
  const text = useText();
  return (
    <SiteFrame page="planning">
      <Section
        layout="intro-split"
        title={text("site.planning.title")}
        badge={<RoadmapStageBadge stage={planning.stage} size="hero" />}
        lead={text("site.planning.lead")}
        actions={<PrimaryCta size="lg" placement="planning-hero" />}
        media={<PlanHero />}
      />

      <Section layout="head" line title={text("site.planning.facts.title")}>
        <ProblemFacts facts={planningFacts} />
      </Section>

      <AskScene />

      <Chapters
        tocLabel={text("site.planning.toc")}
        chapters={planningChapters.map((chapter) => ({
          key: chapter.key,
          title: text(`site.planning.chapter.${chapter.key}.title` as TextKey),
          lead: text(`site.planning.chapter.${chapter.key}.lead` as TextKey),
          parts: chapter.parts.map((part) => ({
            anchor: planningAnchors[part],
            name: part,
            icon: functionIcons[`planning.${part}`],
            title: text(`site.planning.part.${part}.title` as TextKey),
            text: text(`site.planning.part.${part}.body` as TextKey),
            visual: visualOf(part),
          })),
        }))}
      />

      <VowBand title={text("site.planning.vow.title")} body={text("site.planning.vow.body")} />

      <Section layout="head" title={text("site.features.limit.title")} lead={text("site.features.limit.body")} />

      <PilotEnd placement="planning-end" />
    </SiteFrame>
  );
}

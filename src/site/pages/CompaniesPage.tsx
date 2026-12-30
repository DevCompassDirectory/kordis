import { FolderKanban, HardHat, KeyRound, UserCog } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { PilotEnd } from "~/site/blocks/PilotEnd";
import { Reveal } from "~/site/blocks/Reveal";
import { Section, type SectionBlock } from "~/site/blocks/Section";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { eProject } from "~/site/examples/fixtures";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { BundleStack } from "~/site/pages/core/BundleStack";
import { AskPane } from "~/site/pages/home/panes";
import { sitePageMeta } from "~/site/seo";
import { AnswersBeforeAfter } from "./companies/Answers";
import { PlannerWeek } from "./companies/PlannerWeek";

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("forCompanies");
}

/** The blocks of the page in their order, so the test can check them against the rules of E. */
export const companiesBlocks: SectionBlock[] = [
  "intro-split",
  { layout: "head", line: true },
  // Een week met Festival Zuid is a scroll story (PlannerWeek), a section of its own with a line above it.
  { layout: "roles", line: true },
  "two",
  { layout: "head", line: true },
  "end",
];

const access = [
  { key: "owner", icon: KeyRound },
  { key: "planner", icon: UserCog },
  { key: "lead", icon: FolderKanban },
  { key: "staff", icon: HardHat },
] as const;

// A11 Voor bedrijven in E (O.24): the story of planning and agreements from the day of a planner, built like
// the module pages. The opening with Uitvragen, Herken je dit? as a switch between Zoals nu and Met Kordis
// (c-ba in home E), a week with Festival Zuid that follows the scroll (PlannerWeek), what colleagues see with the
// four kinds of access (toegang: what someone may do; a rol is a task on a project), the bundle with its limit
// and no threat, that zzp'ers pay nothing, and the closing. Nothing that is not built (ARCHITECTUUR 3.148).
export default function CompaniesPage() {
  const text = useText();
  return (
    <SiteFrame page="companies">
      <Section
        layout="intro-split"
        title={text("site.companies.title")}
        lead={text("site.companies.lead")}
        actions={<PrimaryCta size="lg" placement="companies-hero" />}
        media={
          <SiteWindow title={eProject.name} side="projects">
            <AskPane p={1} live={false} />
          </SiteWindow>
        }
      />

      <Section layout="head" line title={text("site.companies.know.title")} lead={text("site.companies.know.lead")}>
        <AnswersBeforeAfter />
      </Section>

      <PlannerWeek />

      <Section layout="roles" line title={text("site.companies.access.title")} lead={text("site.companies.access.lead")}>
        {access.map(({ key, icon: Icon }, index) => (
          <article
            key={key}
            data-access={key}
            className="border-b border-border-subtle py-6 sm:pr-6 lg:border-b-0 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0"
          >
            <Reveal delay={index * 90}>
              <Icon aria-hidden="true" size={22} strokeWidth={1.6} className="mb-2 text-interactive" />
              <h3 className="m-0 mb-1.5 text-[18px] font-semibold">{text(`site.companies.access.${key}.title`)}</h3>
              <p className="m-0 max-w-[40ch] text-[15px] leading-[1.55] text-text-secondary">{text(`site.companies.access.${key}.body`)}</p>
            </Reveal>
          </article>
        ))}
      </Section>

      <Section layout="two" title={text("site.companies.proof.title")} lead={text("site.companies.proof.body")} media={<BundleStack />} />

      <Section layout="head" line title={text("site.companies.free.title")} lead={text("site.companies.free.body")} />

      <PilotEnd placement="companies-end" />
    </SiteFrame>
  );
}

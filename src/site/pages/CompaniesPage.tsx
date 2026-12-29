import { CalendarX, Copy, FolderSearch, PhoneOff, ListChecks, Send, FileSignature, MousePointerClick } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button } from "~/core/ui";
import { FeatureParts } from "~/site/blocks/FeatureParts";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { AppExample } from "~/site/examples/AppExample";
import { RolesDiagram, SavingsDiagram } from "~/site/examples/AudienceSketches";
import { CoreSketch } from "~/site/examples/CoreSketch";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { IconCards } from "./audience/IconCards";
import { sitePageMeta } from "~/site/seo";

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("forCompanies");
}

// A11 Voor bedrijven: the story of Functies from the day of a planner. Built as the other pages per
// audience: the opening with an example, then the blocks of A11 3 in their order, the steps as parts
// with text and picture switching sides, and the closing. Every picture shows a stand and a button,
// not a form (A11 8). The check is named once, in Wat je hebt als iemand ernaar vraagt.
export default function CompaniesPage() {
  const text = useText();
  const pilot = siteMode === "pilot";
  return (
    <SiteFrame page="companies">
      <Section
        layout="hero"
        title={text("site.companies.title")}
        lead={text("site.companies.lead")}
        actions={<PrimaryCta size="lg" placement="companies-hero" />}
        media={<AppExample name="project-people" animate />}
      />

      <Section
        layout="split"
        title={text("site.companies.know.title")}
        below={
          <IconCards
            name="know"
            cards={[
              { icon: PhoneOff, text: text("site.companies.know.1") },
              { icon: Copy, text: text("site.companies.know.2") },
              { icon: CalendarX, text: text("site.companies.know.3") },
              { icon: FolderSearch, text: text("site.companies.know.4") },
            ]}
          />
        }
      />

      <div className="mx-auto max-w-[1120px] px-6 pt-[60px] md:pt-[88px]">
        <h2 className="m-0 text-[clamp(28px,3.6vw,40px)] leading-[1.1] font-[650] tracking-[-0.03em]">{text("site.companies.do.title")}</h2>
      </div>
      <FeatureParts
        toc={false}
        parts={[
          {
            anchor: "afspraak",
            name: "terms",
            icon: FileSignature,
            title: text("site.companies.do.1.title"),
            text: text("site.companies.do.1.body"),
            visual: <AppExample name="terms-headline" />,
          },
          {
            anchor: "uitvraag",
            name: "inquiry",
            icon: Send,
            title: text("site.companies.do.2.title"),
            text: text("site.companies.do.2.body"),
            visual: <CoreSketch name="inquiry" />,
          },
          {
            anchor: "vragen",
            name: "questions",
            icon: ListChecks,
            title: text("site.companies.do.3.title"),
            text: text("site.companies.do.3.body"),
            visual: <AppExample name="outcomes" />,
          },
          {
            anchor: "stand",
            name: "steps",
            icon: MousePointerClick,
            title: text("site.companies.do.4.title"),
            text: text("site.companies.do.4.body"),
            visual: <AppExample name="person-steps" />,
          },
        ]}
      />

      <Section layout="spotlight" title={text("site.companies.save.title")} lead={text("site.companies.save.body")} media={<SavingsDiagram />} />

      <Section layout="split" title={text("site.companies.team.title")} lead={text("site.companies.team.body")} media={<RolesDiagram />} />

      <Section
        layout="split-reverse"
        title={text("site.companies.proof.title")}
        lead={text("site.companies.proof.body")}
        media={<CoreSketch name="bundle" />}
      />

      <Section layout="quiet" title={text("site.companies.free.title")} lead={text("site.companies.free.body")} />

      <Section
        layout="band"
        title={text("site.end.title")}
        lead={pilot ? text("site.end.body") : undefined}
        actions={
          <>
            <PrimaryCta size="lg" placement="companies-end" />
            <Button size="lg" variant="secondary" href={href("pricing")}>
              {text("site.cta.pricing")}
            </Button>
          </>
        }
      />
    </SiteFrame>
  );
}

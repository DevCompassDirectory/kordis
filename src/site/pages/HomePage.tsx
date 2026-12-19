import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";
import { href } from "~/core/routing/paths";
import { Section } from "~/site/blocks/Section";
import { Timeline } from "~/site/blocks/Timeline";
import { siteMode } from "~/site/config";
import { AppExample } from "~/site/examples/AppExample";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { DossierHalves } from "./home/DossierHalves";
import { Doors } from "./home/Doors";
import { MoreCards } from "./home/MoreCards";
import { ProblemFacts } from "./home/ProblemFacts";
import { RoadAhead } from "./home/RoadAhead";
import {
  type SitePrices,
  fallbackPrices,
  loadSitePrices,
  priceValues,
} from "~/site/pricing";

const steps = [1, 2, 3, 4] as const;

// A1 Home: eleven blocks in the order of A01 3, each with a different build than the one before.
/** Read while the page is built in advance: the price in the sentence about the price comes from modules. */
export async function loader(): Promise<SitePrices> {
  return loadSitePrices();
}

export default function HomePage({ loaderData }: { loaderData?: SitePrices }) {
  const text = useText();
  const pilot = siteMode === "pilot";
  return (
    <SiteFrame page="home">
      <Section
        layout="hero"
        eyebrow={text("site.home.hero.kicker")}
        title={text("site.home.hero.title")}
        lead={text("site.home.hero.lead")}
        actions={
          <>
            <PrimaryCta size="lg" placement="home-hero" />
            <Button size="lg" href={href("featuresPeople")}>
              {text("site.cta.how")}
            </Button>
          </>
        }
        media={<AppExample name="project-people" animate />}
      >
        {pilot && (
          <p className="m-0 mt-[18px] text-[14px] leading-[1.5] text-text-muted">
            {text("site.home.hero.note")}
          </p>
        )}
      </Section>

      <Section
        layout="band"
        eyebrow={text("site.home.problem.kicker")}
        title={text("site.home.problem.title")}
      >
        <ProblemFacts />
      </Section>

      <Section
        layout="timeline"
        eyebrow={text("site.home.how.kicker")}
        title={text("site.home.how.title")}
        lead={text("site.home.how.lead")}
      >
        <Timeline
          variant="steps"
          items={steps.map((step) => ({
            key: String(step),
            title: text(`site.home.how.${step}.title`),
            body: text(`site.home.how.${step}.body`),
          }))}
        />
      </Section>

      <Section
        layout="halves"
        eyebrow={text("site.home.dossier.kicker")}
        title={text("site.home.dossier.title")}
        lead={text("site.home.dossier.lead")}
      >
        <DossierHalves />
      </Section>

      <Section
        layout="quiet"
        title={text("site.home.vow.title")}
        lead={text("site.home.vow.body")}
      />

      <Section
        layout="cards"
        eyebrow={text("site.home.more.kicker")}
        title={text("site.home.more.title")}
        actions={
          <Button href={href("features")}>{text("site.home.more.all")}</Button>
        }
      >
        <MoreCards />
      </Section>

      <Section
        layout="roadmap"
        eyebrow={text("site.home.road.kicker")}
        title={text("site.home.road.title")}
        lead={text("site.home.road.lead")}
      >
        <RoadAhead />
      </Section>

      <Section layout="doors" title={text("site.nav.audience")}>
        <Doors />
      </Section>

      <Section
        layout="person"
        eyebrow={text("site.home.who.kicker")}
        title={text("site.home.who.title")}
        lead={text("site.home.who.body")}
      />

      <Section
        layout="statement"
        title={text(
          "site.home.price.title",
          priceValues(loaderData ?? fallbackPrices),
        )}
        lead={text("site.home.price.body")}
        actions={
          <Button href={href("pricing")}>{text("site.cta.pricing")}</Button>
        }
      />

      <Section
        layout="band"
        title={text("site.end.title")}
        lead={pilot ? text("site.end.body") : undefined}
        actions={<PrimaryCta size="lg" placement="home-end" />}
      />
    </SiteFrame>
  );
}

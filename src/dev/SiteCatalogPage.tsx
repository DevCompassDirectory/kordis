// The building blocks of the site on /_dev/site, in a frame, with the examples from the app.
// Only in development; the texts here are placeholders.
import { Button } from "~/core/ui";
import { FeatureCard } from "~/site/blocks/FeatureCard";
import { PriceLine } from "~/site/blocks/PriceLine";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { Section } from "~/site/blocks/Section";
import { Timeline } from "~/site/blocks/Timeline";
import { AppExample } from "~/site/examples/AppExample";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { ArticleCatalog } from "./ArticleCatalog";

const tag = "rounded-sm bg-interactive-subtle px-2 py-[3px] text-[12px] font-semibold text-interactive";
const bar = "h-2 flex-1 rounded-full bg-border-default";

export default function SiteCatalogPage() {
  return (
    <SiteFrame>
      <Section
        layout="hero"
        eyebrow="Opening"
        title="Een kop over twee regels in balans"
        lead="Een inleiding onder de kop, op 19 pixels, met een maximale breedte."
        actions={
          <>
            <PrimaryCta size="lg" placement="dev-hero" />
            <Button size="lg" href="/functies">
              Tweede actie
            </Button>
          </>
        }
        media={<AppExample name="project-people" animate />}
      >
        <p className="mt-[18px] text-[14px] text-text-muted">Een regel klein onder de knoppen.</p>
      </Section>

      <Section layout="band" eyebrow="Donkere band" title="De donkere achtergrond, ook in licht">
        <div className="mt-11 grid border-t border-ink-border md:grid-cols-3">
          {["Eerste feit", "Tweede feit", "Derde feit"].map((fact, index) => (
            <div key={fact} className={index > 0 ? "border-ink-border pt-[26px] md:border-l md:pl-7" : "pt-[26px] pr-7"}>
              <b className="mb-2 block text-[19px] leading-[1.3] font-semibold">{fact}</b>
              <p className="m-0 text-[15px] text-ink-muted">Een alinea over het feit.</p>
              <small className="mt-3 block text-[12px] text-ink-faint">Bron, met de controledatum</small>
            </div>
          ))}
        </div>
      </Section>

      <Section layout="timeline" eyebrow="Tijdlijn" title="Vier stappen op een lijn" lead="De stappen lichten een voor een op.">
        <Timeline
          variant="steps"
          items={["Het project", "De mensen", "Afronden", "Tekenen"].map((title) => ({ key: title, title, body: "Een alinea bij de stap." }))}
        />
      </Section>

      <Section layout="halves" eyebrow="Twee helften" title="Twee kaarten naast elkaar">
        <AppExample name="question" />
        <AppExample name="outcomes" caption="Een onderschrift onder een voorbeeld." />
      </Section>

      <Section layout="quiet" title="Jij beoordeelt. Kordis legt vast." lead="Veel ruimte, alles in het midden." />

      <Section layout="cards" eyebrow="Raster" title="Drie kaarten per rij" actions={<Button href="/functies">Alle functies</Button>}>
        <FeatureCard title="Werk-paspoort" body="Een alinea bij de kaart." href="/functies" media={<><span className={tag}>VCA</span><span className={bar} /></>} />
        <FeatureCard title="Vaste afspraken" body="Een alinea bij de kaart." href="/functies" media={<span className={tag}>Getekend</span>} />
        <FeatureCard title="Buitenland" body="Een alinea bij de kaart." media={<><span className={tag}>DE</span><span className={tag}>BE</span></>} />
      </Section>

      <Section layout="roadmap" eyebrow="Richting" title="Wat er is en wat er komt">
        <div className="mb-7 flex flex-wrap gap-3">
          <RoadmapStageBadge stage="available" />
          <RoadmapStageBadge stage="building" />
          <RoadmapStageBadge stage="next" />
          <RoadmapStageBadge stage="later" />
        </div>
        <Timeline
          variant="roadmap"
          moreLabel="Lees meer"
          items={[
            { key: "core", title: "Mensen en dossiers", body: "Een alinea.", stage: "available", href: "/functies", children: [{ title: "Werk-paspoort.", body: "Een functie." }], media: <AppExample name="passport" /> },
            { key: "planning", title: "Planning", body: "Een alinea.", stage: "next", children: [{ title: "Het planbord.", body: "Een functie." }] },
            { key: "later", title: "Materiaal", body: "Een alinea.", stage: "later", media: <span /> },
          ]}
        />
      </Section>

      <Section layout="split" eyebrow="Twee kolommen" title="Tekst met een voorbeeld" lead="De opbouw voor een pagina van een functie.">
        <div className="mt-6">
          <PriceLine labelKey="site.nav.pricing" amountCents={3950} per="month" note="Een opmerking bij de prijs." />
        </div>
      </Section>

      <Section layout="split-reverse" title="Afspraken en buitenland" media={<AppExample name="terms" />}>
        <div className="mt-6">
          <AppExample name="foreign" />
        </div>
      </Section>

      <Section layout="statement" title="Een zin met een bedrag" lead="Een alinea in het midden." actions={<PrimaryCta placement="dev-statement" />} />
      <ArticleCatalog />
    </SiteFrame>
  );
}

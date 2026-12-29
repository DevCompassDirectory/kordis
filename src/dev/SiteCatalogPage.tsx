// The building blocks of the site on /_dev/site, in a frame, with the examples from the app.
// Only in development; the texts here are placeholders.
import { Button } from "~/core/ui";
import { FeatureCard } from "~/site/blocks/FeatureCard";
import { PriceLine } from "~/site/blocks/PriceLine";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { Section, SectionColumn } from "~/site/blocks/Section";
import { Timeline } from "~/site/blocks/Timeline";
import { AppExample } from "~/site/examples/AppExample";
import { MiniBoard } from "~/site/examples/MiniBoard";
import { TeamWindow } from "~/site/examples/TeamWindow";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { ArticleCatalog } from "./ArticleCatalog";

const tag = "rounded-sm bg-interactive-subtle px-2 py-[3px] text-[12px] font-semibold text-interactive";
const bar = "h-2 flex-1 rounded-full bg-border-default";

export default function SiteCatalogPage() {
  return (
    <SiteFrame>
      {/* The builds of E (OMBOUWPLAN B.6, O.12). The old builds below stay until O.28. */}
      <Section
        layout="intro"
        title="Van een vraag aan je ploeg tot een rond project."
        titleLines={["Van een vraag aan je ploeg", "tot een rond project."]}
        lead="Kordis is planning en afspraken voor de evenementensector. Je vraagt je netwerk in een keer wie er kan en legt per klus vast hoe jullie werken."
        actions={
          <>
            <Button variant="primary" href="/pilot">Meld je aan als pilot</Button>
            <Button href="#hoe">Bekijk hoe het werkt</Button>
          </>
        }
        note="Gratis voor zzp'ers. Tot oktober 2027 werken we met een klein aantal uitgenodigde bedrijven."
      />
      {/* The windows of E (OMBOUWPLAN B.8, O.15): Inplannen of Festival Zuid and the board of a week. */}
      <Section layout="two" line title="E: het venster van Inplannen" lead="SiteWindow met de zijbalk, de kop van het project, de tabs, drie shifts en Wie kan. Onder 860 zonder zijbalk, onder 1020 zonder Wie kan." media={<TeamWindow />} />
      <Section layout="board" line title="E: Inplannen over de hele breedte" lead="Zoals in de opening van Home: met de zijbalk en Wie kan." media={<TeamWindow decorative />} />
      <Section layout="board" line title="E: het Planbord van een week" lead="MiniBoard schuift opzij op een smal scherm. Twee keer ingepland met een donkere lijn, niet rood." media={<MiniBoard />} />
      <Section layout="two" title="Een vraag, een antwoord per shift" lead="Opbouw: twee tekst naast een vlak met een voorbeeld, het vlak rechts." media={<AppExample name="project-dossiers" />} />
      <Section layout="head" title="Zo werkt het" lead="Een kop met een lead tot 52 tekens, daarna wat de pagina toont.">
        <Timeline variant="steps" items={["a", "b", "c", "d"].map((key) => ({ key, title: `Stap ${key}`, body: "Dunne lijnen." }))} />
      </Section>
      <Section layout="two" flip line tint="warm" title="Het vlak links, warm" lead="Met flip staat het vlak links; warm is het tweede vlak." media={<AppExample name="terms" />} />
      <Section layout="board" line title="Het planbord" lead="Een breed vlak voor een groot voorbeeld." media={<AppExample name="project-dossiers" />} />
      <Section layout="roles" line title="Voor wie" lead="Drie of vier kolommen met lijnen ertussen.">
        {["Bedrijven", "Zzp'ers", "Met een eigen ploeg", "Personeel"].map((name) => (
          <SectionColumn key={name}>
            <h3 className="m-0 mb-2 text-[18px] font-[620]">{name}</h3>
            <p>Wat Kordis voor hen doet, in een korte alinea.</p>
          </SectionColumn>
        ))}
      </Section>
      <Section
        layout="intro-split"
        title="Prijzen"
        lead="De opening van een tekstpagina: titel over de hele breedte, lead links, knoppen rechts."
        actions={<Button variant="primary" href="/pilot">Meld je aan als pilot</Button>}
        note="Tijdens de pilot betaal je niets."
      />
      <Section
        layout="end"
        line
        title="Doe mee aan de pilot"
        lead="Tot oktober 2027 werken we met een klein aantal uitgenodigde bedrijven."
        actions={
          <>
            <Button variant="primary" href="/pilot">Meld je aan als pilot</Button>
            <Button href="/inloggen">Inloggen</Button>
          </>
        }
        below={
          <>
            <h3 className="m-0 mb-2 text-[18px] font-[620]">Gebouwd vanuit de praktijk</h3>
            <p>Kordis is gemaakt door iemand die zelf in de evenementensector werkt.</p>
          </>
        }
      />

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
        media={<AppExample name="project-dossiers" animate />}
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

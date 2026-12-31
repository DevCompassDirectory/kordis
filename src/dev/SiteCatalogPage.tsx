// The building blocks of the site on /_dev/site, in a frame, with the examples from the app.
// Only in development; the texts here are placeholders.
import { Button } from "~/core/ui";
import { RoadmapStageBadge } from "~/site/blocks/RoadmapStageBadge";
import { Section } from "~/site/blocks/Section";
import { Timeline } from "~/site/blocks/Timeline";
import { AppExample } from "~/site/examples/AppExample";
import { MiniBoard } from "~/site/examples/MiniBoard";
import { TeamWindow } from "~/site/examples/TeamWindow";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { ArticleCatalog } from "./ArticleCatalog";

export default function SiteCatalogPage() {
  return (
    <SiteFrame>
      {/* The builds of E (OMBOUWPLAN B.6, O.12); the old builds went in O.28. */}
      <Section
        layout="intro"
        title="Van een vraag aan je ploeg tot een rond project."
        titleLines={["Van een vraag aan je ploeg", "tot een rond project."]}
        lead="Kordis is planning en afspraken voor de evenementensector. Je vraagt je netwerk in een keer wie er kan en legt per klus vast hoe jullie werken."
        actions={
          <>
            <Button variant="primary" href="/pilot">
              Meld je aan als pilot
            </Button>
            <Button href="#hoe">Bekijk hoe het werkt</Button>
          </>
        }
        note="Gratis voor zzp'ers. Tot oktober 2027 werken we met een klein aantal uitgenodigde bedrijven."
      />
      {/* The windows of E (OMBOUWPLAN B.8, O.15): Inplannen of Festival Zuid and the board of a week. */}
      <Section
        layout="two"
        line
        title="E: het venster van Inplannen"
        lead="SiteWindow met de zijbalk, de kop van het project, de tabs, drie shifts en Wie kan. Onder 860 zonder zijbalk, onder 1020 zonder Wie kan."
        media={<TeamWindow />}
      />
      <Section
        layout="board"
        line
        title="E: Inplannen over de hele breedte"
        lead="Zoals in de opening van Home: met de zijbalk en Wie kan."
        media={<TeamWindow decorative />}
      />
      <Section
        layout="board"
        line
        title="E: het Planbord van een week"
        lead="MiniBoard schuift opzij op een smal scherm. Twee keer ingepland met een donkere lijn, niet rood."
        media={<MiniBoard />}
      />
      <Section
        layout="two"
        title="Een vraag, een antwoord per shift"
        lead="Opbouw: twee tekst naast een vlak met een voorbeeld, het vlak rechts."
        media={<AppExample name="project-dossiers" />}
      />
      <Section layout="head" title="Zo werkt het" lead="Een kop met een lead tot 52 tekens, daarna wat de pagina toont.">
        <Timeline variant="steps" items={["a", "b", "c", "d"].map((key) => ({ key, title: `Stap ${key}`, body: "Dunne lijnen." }))} />
      </Section>
      <Section
        layout="two"
        flip
        line
        tint="warm"
        title="Het vlak links, warm"
        lead="Met flip staat het vlak links; warm is het tweede vlak."
        media={<AppExample name="terms" />}
      />
      <Section layout="board" line title="Het planbord" lead="Een breed vlak voor een groot voorbeeld." media={<AppExample name="project-dossiers" />} />
      <Section
        layout="intro-split"
        title="Prijzen"
        lead="De opening van een tekstpagina: titel over de hele breedte, lead links, knoppen rechts."
        actions={
          <Button variant="primary" href="/pilot">
            Meld je aan als pilot
          </Button>
        }
        note="Tijdens de pilot betaal je niets."
      />
      <Section
        layout="end"
        line
        title="Doe mee aan de pilot"
        lead="Tot oktober 2027 werken we met een klein aantal uitgenodigde bedrijven."
        actions={
          <>
            <Button variant="primary" href="/pilot">
              Meld je aan als pilot
            </Button>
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

      {/* The separate blocks that pages put inside a section. */}
      <Section layout="head" line title="Losse onderdelen" lead="De stand van een module, een kaart en een prijsregel.">
        <div className="flex flex-wrap gap-3">
          <RoadmapStageBadge stage="available" />
          <RoadmapStageBadge stage="building" />
          <RoadmapStageBadge stage="next" />
          <RoadmapStageBadge stage="later" />
        </div>
      </Section>
      <ArticleCatalog />
    </SiteFrame>
  );
}

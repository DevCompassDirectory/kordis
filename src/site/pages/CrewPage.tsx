import { Eye, LayoutGrid, Link2 } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button } from "~/core/ui";
import { FeatureParts } from "~/site/blocks/FeatureParts";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { LayersDiagram, OneAccountDiagram, VisibleSketch } from "~/site/examples/AudienceSketches";
import { CoreSketch } from "~/site/examples/CoreSketch";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { type SitePrices, fallbackPrices, loadSitePrices, priceValues } from "~/site/pricing";
import { sitePageMeta } from "~/site/seo";

/** The price of the core is read while the page is built, as on Prijzen (ARCHITECTUUR 3.22). */
export async function loader(): Promise<SitePrices> {
  return loadSitePrices();
}

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("ownCrew");
}

// A13 Met een eigen ploeg: a worker who brings his own people is their client at that moment, and
// needs no second account for it. Built as the other pages per audience. What the company above sees
// is said exactly as the database shows it: the roles, the days, the price and a missing required
// certificate (A13 8, DATABASE 10.4). The word hoofdopdrachtnemer is not on the page.
export default function CrewPage({ loaderData }: { loaderData?: SitePrices }) {
  const text = useText();
  const pilot = siteMode === "pilot";
  const cost = text("site.crew.cost.body", priceValues(loaderData ?? fallbackPrices));
  return (
    <SiteFrame page="crew">
      <Section
        layout="hero"
        title={text("site.crew.title")}
        lead={text("site.crew.lead")}
        actions={<PrimaryCta size="lg" placement="crew-hero" />}
        media={<LayersDiagram />}
      />

      <FeatureParts
        toc={false}
        parts={[
          {
            anchor: "keten",
            name: "chain",
            icon: Link2,
            title: text("site.crew.chain.title"),
            text: text("site.crew.chain.body"),
            visual: <CoreSketch name="chain" />,
          },
          {
            anchor: "erbij",
            name: "get",
            icon: LayoutGrid,
            title: text("site.crew.get.title"),
            text: text("site.crew.get.body"),
            visual: <OneAccountDiagram />,
          },
          { anchor: "zien", name: "see", icon: Eye, title: text("site.crew.see.title"), text: text("site.crew.see.body"), visual: <VisibleSketch /> },
        ]}
      />

      <Section layout="quiet" title={text("site.crew.price.title")} lead={text("site.crew.price.body")} />

      <Section
        layout="statement"
        title={text("site.crew.cost.title")}
        lead={
          <>
            <span data-crew-cost="">{cost}</span>
            {pilot && <> {text("site.crew.cost.pilot")}</>}
          </>
        }
        actions={<Button href={href("pricing")}>{text("site.cta.pricing")}</Button>}
      />

      <Section
        layout="band"
        title={text("site.end.title")}
        lead={pilot ? text("site.end.body") : undefined}
        actions={<PrimaryCta size="lg" placement="crew-end" />}
      />
    </SiteFrame>
  );
}

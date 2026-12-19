import { Link } from "react-router";
import { useState } from "react";
import { href } from "~/core/routing/paths";
import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import {
  type SitePrices,
  fallbackPrices,
  loadSitePrices,
  priceValues,
} from "~/site/pricing";
import { ModuleCards } from "./pricing/ModuleCards";
import { type Period, PeriodSwitch } from "./pricing/PeriodSwitch";
import { PriceCard, lines } from "./pricing/PriceCard";
import { PricingFaq } from "./pricing/PricingFaq";

/** Read while the page is built in advance: the public rows of modules (ARCHITECTUUR 3.22). */
export async function loader(): Promise<SitePrices> {
  return loadSitePrices();
}

// A8 Prijzen: the price in one sentence, and per kind of user what is in it (A08). The price comes from
// modules, read while building, and falls back on site/pricing.ts. The company pays per month or per
// year; every module has its price.
export default function PricingPage({
  loaderData,
}: {
  loaderData?: SitePrices;
}) {
  const text = useText();
  const prices = loaderData ?? fallbackPrices;
  const values = priceValues(prices);
  const pilot = siteMode === "pilot";
  const [period, setPeriod] = useState<Period>("month");
  const yearly = period === "year";
  const action = (type: "bedrijf" | "zzp", placement: string) =>
    pilot ? (
      <PrimaryCta placement={placement} />
    ) : (
      <span data-cta={placement} className="contents">
        <Button href={href("registerForm", { type })}>
          {text("site.cta.open")}
        </Button>
      </span>
    );

  return (
    <SiteFrame page="pricing">
      <Section
        layout="hero"
        title={text("site.pricing.title")}
        lead={text("site.pricing.lead", values)}
      />

      <Section
        layout="cards"
        title={text("site.pricing.title")}
        titleHidden
        actions={
          <PeriodSwitch
            period={period}
            onChange={setPeriod}
            percent={values.percent}
          />
        }
      >
        <PriceCard
          name="company"
          marked
          title={text("site.pricing.company.title")}
          price={text(
            yearly
              ? "site.pricing.company.priceYear"
              : "site.pricing.company.price",
            values,
          )}
          notes={[
            text("site.pricing.vat"),
            text(
              yearly
                ? "site.pricing.company.month"
                : "site.pricing.company.year",
              values,
            ),
          ]}
          items={lines(text("site.pricing.company.list"))}
          action={action("bedrijf", "pricing-company")}
        />
        <PriceCard
          name="worker"
          title={text("site.pricing.worker.title")}
          price={text("site.pricing.worker.price")}
          notes={[]}
          items={lines(text("site.pricing.worker.list"))}
          action={action("zzp", "pricing-worker")}
        />
        <PriceCard
          name="crew"
          title={text("site.pricing.crew.title")}
          price={text("site.pricing.crew.price")}
          notes={[
            text(
              yearly ? "site.pricing.crew.thenYear" : "site.pricing.crew.then",
              values,
            ),
            text("site.pricing.vat"),
          ]}
          items={lines(text("site.pricing.crew.list"))}
          more={<Link to={href("ownCrew")}>{text("site.nav.audience.crew")}</Link>}
          action={action("zzp", "pricing-crew")}
        />
      </Section>

      {pilot && (
        <Section
          layout="spotlight"
          title={text("site.pricing.pilot.title")}
          lead={text("site.pricing.pilot.body")}
        />
      )}

      {/* The modules and the questions swap their build when the pilot block goes, so two blocks in a
          row never share a build or a background (DESIGN-SITE 4). */}
      <Section
        layout={pilot ? "split" : "spotlight"}
        id="modules"
        title={text("site.pricing.modules.title")}
        lead={text("site.pricing.modules.line", { price: values.modulePrice })}
        below={<ModuleCards modulePrice={values.modulePrice} />}
      />

      <Section
        layout={pilot ? "spotlight" : "split"}
        title={text("site.pricing.faq.title")}
        below={<PricingFaq values={values} />}
      />

      <Section
        layout="band"
        title={text("site.end.title")}
        lead={text("site.end.body")}
        actions={
          <PrimaryCta size="lg" tone="on-brand" placement="pricing-end" />
        }
      />
    </SiteFrame>
  );
}

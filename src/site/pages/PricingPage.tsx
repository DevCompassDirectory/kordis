import { Link } from "react-router";
import { useState } from "react";
import { href } from "~/core/routing/paths";
import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { PilotEnd } from "~/site/blocks/PilotEnd";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { type SitePrices, type Tier, type TierKey, fallbackPrices, loadSitePrices, priceValues, tierFor } from "~/site/pricing";
import { formatMoney } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { ModuleCards } from "./pricing/ModuleCards";
import { type Period, PeriodSwitch } from "./pricing/PeriodSwitch";
import { CheckList, PriceCard, lines } from "./pricing/PriceCard";
import { TierPicker } from "./pricing/TierPicker";
import { PricingFaq } from "./pricing/PricingFaq";
import { sitePageMeta } from "~/site/seo";

/** Read while the page is built in advance: the public rows of modules (ARCHITECTUUR 3.22). */
export async function loader(): Promise<SitePrices> {
  return loadSitePrices();
}

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("pricing");
}

// A8 Prijzen in E (O.21, model B of 30-12): the price in one sentence, the switch per maand or per jaar, a
// slider for how many people stand on a shift in a busy month, and the three tiers as white cards; the one
// that fits lights up. Under them what is in every tier, and the cards for the zzp'er and the zzp'er with his
// own people. Then the pilot, the modules, the questions and the closing. The tiers come from core_tiers,
// read while building, and fall back on site/pricing.ts.
export default function PricingPage({ loaderData }: { loaderData?: SitePrices }) {
  const text = useText();
  const prices = loaderData ?? fallbackPrices;
  const values = priceValues(prices);
  const pilot = siteMode === "pilot";
  const [period, setPeriod] = useState<Period>("month");
  const [people, setPeople] = useState(35);
  const yearly = period === "year";
  const fits = tierFor(prices.tiers, people);
  const action = (type: "bedrijf" | "zzp", placement: string) =>
    pilot ? (
      <PrimaryCta placement={placement} />
    ) : (
      <span data-cta={placement} className="contents">
        <Button href={href("registerForm", { type })}>{text("site.cta.open")}</Button>
      </span>
    );

  const vat = { month: text("site.pricing.vat"), year: text("site.pricing.vat") };
  const money = (cents: number) => formatMoney(cents, { whole: true });
  const tierName = (key: TierKey) => text(`site.pricing.tier.${key}.title` as TextKey);
  const reach = (tier: Tier, index: number) =>
    tier.maxPeople === null
      ? text("site.pricing.tier.over", { count: String(prices.tiers[index - 1]?.maxPeople ?? 0) })
      : text("site.pricing.tier.upTo", { count: String(tier.maxPeople) });

  return (
    <SiteFrame page="pricing">
      <Section
        layout="intro"
        title={text("site.pricing.title")}
        lead={text("site.pricing.lead", values)}
        media={
          <div data-plans="">
            <div className="mb-10 flex justify-center">
              <PeriodSwitch period={period} onChange={setPeriod} percent={values.percent} />
            </div>
            <TierPicker people={people} onChange={setPeople} tierName={tierName(fits.key)} />
            <div className="grid gap-4 md:grid-cols-3">
              {prices.tiers.map((tier, index) => (
                <PriceCard
                  key={tier.key}
                  name={tier.key}
                  on={tier.key === fits.key}
                  yearly={yearly}
                  title={tierName(tier.key)}
                  who={reach(tier, index)}
                  price={{
                    month: text("site.pricing.tier.price", { price: money(tier.monthCents) }),
                    year: text("site.pricing.tier.priceYear", { price: money(tier.yearCents) }),
                  }}
                  notes={[
                    vat,
                    {
                      month: text("site.pricing.tier.year", { price: money(tier.yearCents) }),
                      year: text("site.pricing.tier.month", { price: money(tier.monthCents) }),
                    },
                  ]}
                  action={action("bedrijf", `pricing-${tier.key}`)}
                />
              ))}
            </div>
            <div data-included="" className="mt-4 rounded-2xl bg-surface p-[clamp(1.5rem,2.4vw,2rem)] ring-1 ring-border-subtle ring-inset">
              <h2 className="m-0 text-[17px] leading-6 font-semibold">{text("site.pricing.included")}</h2>
              <CheckList items={lines(text("site.pricing.company.list"))} className="mt-4 sm:grid sm:grid-cols-2 sm:gap-x-8" />
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <PriceCard
                name="worker"
                yearly={yearly}
                title={text("site.pricing.worker.title")}
                who={text("site.pricing.worker.for")}
                price={{ month: text("site.pricing.worker.price"), year: text("site.pricing.worker.price") }}
                notes={[]}
                items={lines(text("site.pricing.worker.list"))}
                action={action("zzp", "pricing-worker")}
              />
              <PriceCard
                name="crew"
                yearly={yearly}
                title={text("site.pricing.crew.title")}
                who={text("site.pricing.crew.for")}
                price={{ month: text("site.pricing.crew.price"), year: text("site.pricing.crew.price") }}
                notes={[{ month: text("site.pricing.crew.then"), year: text("site.pricing.crew.then") }, vat]}
                items={lines(text("site.pricing.crew.list"))}
                more={<Link to={href("ownCrew")}>{text("site.nav.audience.crew")}</Link>}
                action={action("zzp", "pricing-crew")}
              />
            </div>
          </div>
        }
      />
      {pilot && <Section layout="head" line title={text("site.pricing.pilot.title")} lead={text("site.pricing.pilot.body")} />}

      <Section
        layout="head"
        line
        id="modules"
        title={text("site.pricing.modules.title")}
        lead={text("site.pricing.modules.line", { price: values.modulePrice })}
      >
        <ModuleCards modulePrice={values.modulePrice} />
      </Section>

      <Section layout="head" line title={text("site.pricing.faq.title")}>
        <PricingFaq values={values} />
      </Section>

      <PilotEnd placement="pricing-end" />
    </SiteFrame>
  );
}

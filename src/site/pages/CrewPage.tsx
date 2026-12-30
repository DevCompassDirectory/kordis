import { formatMoney } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button } from "~/core/ui";
import { PilotEnd } from "~/site/blocks/PilotEnd";
import { Section, type SectionBlock } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { type SitePrices, fallbackPrices, loadSitePrices } from "~/site/pricing";
import { sitePageMeta } from "~/site/seo";
import { RequestStory } from "./crew/RequestStory";
import { CrewSeenBy } from "./crew/SeenBy";
import { ChainWindow, CrewWindow, RequestPane } from "./crew/windows";

/** The price of the core is read while the page is built, as on Prijzen (ARCHITECTUUR 3.22). */
export async function loader(): Promise<SitePrices> {
  return loadSitePrices();
}

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("ownCrew");
}

/** The blocks of the page in their order, so the test can check them against the rules of E. */
export const crewBlocks: SectionBlock[] = [
  "intro-split",
  // Een aanvraag van Dijkman is a scroll story (RequestStory), a section of its own with a line above it.
  { layout: "head", line: true },
  { layout: "two", line: true },
  { layout: "two", line: true, flip: true },
  { layout: "head", line: true },
  "end",
];

// A13 Met een eigen ploeg in E (O.26): crew leveren in the words of the supplier, in the world of Ilse of Verhoef
// Crew and the request of Dijkman Events for Festival Zuid. The example names are not those of the owner or his
// family (ARCHITECTUUR 3.160). The request that follows the scroll, what the company and her people see, her crew,
// Zelf mensen inhuren as a chain, and what it costs as the tiers. Nothing that is not built (ARCHITECTUUR 3.148):
// no beschermtermijn and no asking the crew on (doorvragen) until their steps are built.
export default function CrewPage({ loaderData }: { loaderData?: SitePrices }) {
  const text = useText();
  const pilot = siteMode === "pilot";
  const prices = loaderData ?? fallbackPrices;
  const cost = text("site.crew.cost.body");
  return (
    <SiteFrame page="crew">
      <Section
        layout="intro-split"
        title={text("site.crew.title")}
        lead={text("site.crew.lead")}
        actions={<PrimaryCta size="lg" placement="crew-hero" />}
        media={<RequestPane p={0.58} />}
      />

      <RequestStory />

      <Section layout="head" line title={text("site.crew.seen.title")} lead={text("site.crew.seen.lead")}>
        <CrewSeenBy />
      </Section>

      <Section layout="two" line title={text("site.crew.team.title")} lead={text("site.crew.team.body")} media={<CrewWindow />} />

      <Section layout="two" line flip title={text("site.crew.chain.title")} lead={text("site.crew.chain.body")} media={<ChainWindow />} />

      <Section
        layout="head"
        line
        title={text("site.crew.cost.title")}
        lead={
          <>
            <span data-crew-cost="">{cost}</span>
            {pilot && <> {text("site.crew.cost.pilot")}</>}
          </>
        }
      >
        <div data-crew-tiers="" className="mb-8 max-w-[40rem]">
          <small className="mb-2 block text-[13px] text-text-muted">{text("site.crew.cost.label")}</small>
          <ul className="m-0 list-none border-t border-border-subtle p-0">
            {prices.tiers.map((tier, index) => (
              <li key={tier.key} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-border-subtle py-3">
                <span>
                  <b className="font-semibold">{text(`site.pricing.tier.${tier.key}.title` as TextKey)}</b>
                  <span className="text-text-secondary">
                    {" · "}
                    {tier.maxPeople === null
                      ? text("site.pricing.tier.over", { count: prices.tiers[index - 1]?.maxPeople ?? 0 })
                      : text("site.pricing.tier.upTo", { count: tier.maxPeople })}
                  </span>
                </span>
                <span className="font-semibold">{text("site.pricing.tier.price", { price: formatMoney(tier.monthCents, { whole: true }) })}</span>
              </li>
            ))}
          </ul>
        </div>
        <Button href={href("pricing")}>{text("site.cta.pricing")}</Button>
      </Section>

      <PilotEnd placement="crew-end" />
    </SiteFrame>
  );
}

import { CalendarCheck, Handshake, type LucideIcon, MessageSquare } from "lucide-react";
import { Link } from "react-router";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Section } from "~/site/blocks/Section";
import { faqGroups } from "~/site/faq";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { sitePageMeta } from "~/site/seo";
import { FaqLinks } from "./contact/FaqLinks";
import { PilotForm } from "./contact/PilotForm";
import { CheckList, lines } from "./pricing/PriceCard";

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("pilot");
}

const steps: Array<{ n: 1 | 2 | 3; icon: LucideIcon }> = [
  { n: 1, icon: MessageSquare },
  { n: 2, icon: Handshake },
  { n: 3, icon: CalendarCheck },
];

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] leading-5 text-text-muted">{label}</dt>
      <dd className="m-0 mt-0.5 text-[15px] leading-6 font-medium text-text-primary">{value}</dd>
    </div>
  );
}

// A10a Aanmelden voor de pilot in E (O.23), built as Contact: the opening, then on the left what the pilot
// is and what happens after you sign up, on the right the form. On a phone the form comes right after the card, before
// the steps, so signing up is never far away. The card of the pilot borrows from the startup
// program of Polar on Mobbin: the price and the facts at a glance, then what is in it, the same list as on
// Prijzen, so nothing is promised that is not built (ARCHITECTUUR 3.148). Under it the questions about the
// pilot from Veelgestelde vragen, each opening there. After the pilot the primary action goes to registering,
// and this address leads to Contact (A10a 5).
export default function PilotPage() {
  const text = useText();
  const term = text("site.contact.term");
  const join = faqGroups.find((group) => group.key === "join")?.questions ?? [];

  return (
    <SiteFrame page="pilot">
      <Section layout="intro" title={text("site.pilot.title")} lead={text("site.pilot.lead", { term })}>
        <div
          data-pilot-body=""
          className="mt-[clamp(2.75rem,5vw,4.5rem)] grid items-start gap-10 text-left min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] min-[861px]:gap-[clamp(2.5rem,5vw,4.5rem)]"
        >
          <div data-pilot-offer="" className="rounded-2xl bg-surface p-[clamp(1.5rem,2.4vw,2rem)] ring-1 ring-border-subtle ring-inset">
            <h2 className="m-0 text-[15px] leading-6 font-semibold text-text-secondary">{text("site.pilot.offer.title")}</h2>
            <p className="m-0 mt-1 flex flex-wrap items-baseline gap-x-2">
              <span className="text-[clamp(2rem,3.4vw,2.6rem)] leading-none font-semibold tracking-[-0.03em]">{text("site.pilot.offer.price")}</span>
              <span className="text-[16px] text-text-secondary">{text("site.pilot.offer.until")}</span>
            </p>
            <dl className="m-0 mt-5 grid grid-cols-2 gap-4 border-y border-border-subtle py-4">
              <Fact label={text("site.pilot.offer.who")} value={text("site.pilot.offer.who.value")} />
              <Fact label={text("site.pilot.offer.places")} value={text("site.pilot.offer.places.value")} />
            </dl>
            <h3 className="m-0 mt-5 text-[15px] leading-6 font-semibold">{text("site.pilot.offer.included")}</h3>
            <CheckList items={lines(text("site.pricing.company.list"))} className="mt-3 sm:grid sm:grid-cols-2 sm:gap-x-6" />
          </div>

          <div className="min-[861px]:sticky min-[861px]:top-8 min-[861px]:col-start-2 min-[861px]:row-span-2 min-[861px]:row-start-1">
            <PilotForm />
          </div>

          <div data-pilot-steps="" className="min-[861px]:col-start-1">
            <h2 className="m-0 text-[19px] leading-7 font-semibold tracking-[-0.01em]">{text("site.pilot.expect.title")}</h2>
            <ol data-pilot-expect="" className="m-0 mt-4 list-none p-0">
              {steps.map(({ n, icon: Icon }, index) => (
                <li key={n} className="relative flex gap-4 pb-5 last:pb-0">
                  {index < steps.length - 1 && <span aria-hidden="true" className="absolute top-10 bottom-0 left-[19px] w-px bg-border-subtle" />}
                  <span
                    aria-hidden="true"
                    className="relative grid size-10 flex-none place-items-center rounded-full bg-surface text-interactive ring-1 ring-border-subtle ring-inset"
                  >
                    <Icon size={18} strokeWidth={1.8} />
                  </span>
                  <p className="m-0 pt-2 text-[15.5px] leading-6 text-text-secondary">{text(`site.pilot.expect.${n}` as TextKey)}</p>
                </li>
              ))}
            </ol>
            <p data-pilot-question="" className="m-0 mt-6 text-[15px] leading-6 text-text-secondary">
              {text("site.pilot.question")} <Link to={href("contact")}>{text("site.pilot.question.link")}</Link>
            </p>
          </div>
        </div>
      </Section>

      <Section layout="head" line title={text("site.pilot.faq.title")} lead={text("site.pilot.faq.lead")}>
        <div className="max-w-[820px]">
          <FaqLinks name="pilot" picks={join.map((question) => ({ group: "join", n: question.n }))} all={text("site.pilot.faq.all")} />
        </div>
      </Section>
    </SiteFrame>
  );
}

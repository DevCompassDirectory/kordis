import { Link } from "react-router";
import { i18next } from "~/core/i18n/i18n";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import { FaqList } from "~/site/blocks/FaqList";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { faqQuestions } from "~/site/faq";
import { faqSources } from "~/site/faqSources";
import { PrimaryCta } from "~/site/frame/PrimaryCta";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { type SitePrices, fallbackPrices, loadSitePrices, priceValues } from "~/site/pricing";
import { sitePageMeta } from "~/site/seo";

/** The price of the core is read while the page is built, as on Prijzen (ARCHITECTUUR 3.22). */
export async function loader(): Promise<SitePrices> {
  return loadSitePrices();
}

/**
 * The questions and answers as structured data for search engines (A09 8), in the head of the page
 * while it is built in advance: the same questions and answers as on the page.
 */
export function meta({ loaderData }: { loaderData?: SitePrices }) {
  const values = priceValues(loaderData ?? fallbackPrices);
  const t = (key: string) => i18next.t(key as never, values as never) as unknown as string;
  return sitePageMeta("faq", [
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqQuestions(siteMode === "pilot").flatMap((group) =>
          group.questions.map((question) => ({
            "@type": "Question",
            name: t(question.questionKey),
            acceptedAnswer: { "@type": "Answer", text: t(question.answerKey) },
          })),
        ),
      },
    },
  ]);
}

// A9 Veelgestelde vragen: the honest answers in one place. The first question is whether Kordis gives
// certainty, and its answer starts with no (A09 1). The groups of A09 3, each with its first question
// open; an answer about rules has its source and the date it was checked. No answer names a module,
// an expected date, or the amount of the legal presumption while it is not official.
export default function FaqPage({ loaderData }: { loaderData?: SitePrices }) {
  const text = useText();
  const pilot = siteMode === "pilot";
  const values = priceValues(loaderData ?? fallbackPrices);
  const groups = faqQuestions(pilot);
  return (
    <SiteFrame page="faq">
      <Section layout="hero" title={text("site.faq.title")} lead={text("site.faq.lead")}>
        <nav aria-label={text("site.faq.groups")} className="mt-8">
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {groups.map((group) => (
              <li key={group.key}>
                <a
                  href={`#${group.anchor}`}
                  className={cx(
                    "inline-flex items-center rounded-full border border-border-subtle bg-surface-raised px-3.5 py-1.5 text-[14px] leading-5 font-medium text-text-primary no-underline hover:border-border-strong",
                    focusRing,
                  )}
                >
                  {text(`site.faq.group.${group.key}` as TextKey)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Section>

      <div data-faq-groups="" className="mx-auto flex max-w-[1120px] flex-col gap-14 px-6 py-[60px] md:gap-20 md:py-[88px]">
        {groups.map((group) => (
          <section
            key={group.key}
            id={group.anchor}
            data-faq-group={group.key}
            className="grid scroll-mt-24 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-14"
          >
            <h2 className="m-0 self-start text-[clamp(24px,3vw,32px)] leading-[1.15] font-[650] tracking-[-0.025em] md:sticky md:top-28">
              {text(`site.faq.group.${group.key}` as TextKey)}
            </h2>
            <FaqList
              name={group.key}
              firstOpen
              values={values}
              items={group.questions.map((question) => ({
                key: `${group.key}.${question.n}`,
                question: question.questionKey as TextKey,
                answer: question.answerKey as TextKey,
                source: question.source ? faqSources[question.source] : undefined,
              }))}
            />
          </section>
        ))}
      </div>

      <Section layout="quiet" title={text("site.faq.missing")} lead={<Link to={href("contact")}>{text("site.faq.missing.link")}</Link>} />

      <Section
        layout="band"
        title={text("site.end.title")}
        lead={pilot ? text("site.end.body") : undefined}
        actions={<PrimaryCta size="lg" placement="faq-end" />}
      />
    </SiteFrame>
  );
}

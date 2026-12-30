import { CalendarRange, Compass, FileCheck2, Handshake, LockKeyhole, type LucideIcon, MessageCircleQuestion, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { i18next } from "~/core/i18n/i18n";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import { FaqList } from "~/site/blocks/FaqList";
import { Section } from "~/site/blocks/Section";
import { siteMode } from "~/site/config";
import { type FaqGroup, faqQuestions } from "~/site/faq";
import { useCurrentAnchor } from "~/site/useCurrentAnchor";
import { StructuredData } from "~/site/blocks/StructuredData";
import { FaqSearch } from "./faq/FaqSearch";
import { matches } from "./faq/search";
import { faqSources } from "~/site/faqSources";
import { PilotEnd } from "~/site/blocks/PilotEnd";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { type SitePrices, fallbackPrices, loadSitePrices, priceValues } from "~/site/pricing";
import { sitePageMeta } from "~/site/seo";

/** The price of the core is read while the page is built, as on Prijzen (ARCHITECTUUR 3.22). */
export async function loader(): Promise<SitePrices> {
  return loadSitePrices();
}

/** The title, the description and the fixed address (ARCHITECTUUR 3.33). */
export function meta() {
  return sitePageMeta("faq");
}

/**
 * The questions and answers as structured data for search engines (A09 8): the same questions and answers
 * as on the page, built in advance with the page and placed in its body (StructuredData).
 */
export function faqStructuredData(values: Record<string, string>) {
  const t = (key: string) => i18next.t(key as never, values as never) as unknown as string;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqQuestions(siteMode === "pilot").flatMap((group) =>
      group.questions.map((question) => ({
        "@type": "Question",
        name: t(question.questionKey),
        acceptedAnswer: { "@type": "Answer", text: t(question.answerKey) },
      })),
    ),
  };
}

// A9 Veelgestelde vragen in E (O.22): the honest answers in one place. The first question is whether Kordis
// gives certainty, and its answer starts with no (A09 1). The opening has a search that filters as you type
// (after GetYourGuide on Mobbin). On a wide screen the groups stay beside the questions with their count and
// the group you read lit, and a card for a missing question under them (after Coursera); on a phone the groups
// are links in the opening. An answer about rules has its source and the date it was checked. No answer names
// something that is not built (ARCHITECTUUR 3.148), a module, an expected date, or the amount of the legal
// presumption while it is not official.
const groupIcons: Record<FaqGroup, LucideIcon> = {
  about: Compass,
  dossier: FileCheck2,
  workers: Handshake,
  planning: CalendarRange,
  data: LockKeyhole,
  join: Sparkles,
};

export default function FaqPage({ loaderData }: { loaderData?: SitePrices }) {
  const text = useText();
  const pilot = siteMode === "pilot";
  const values = priceValues(loaderData ?? fallbackPrices);
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;
  const groups = faqQuestions(pilot)
    .map((group) => ({
      ...group,
      questions: group.questions.filter((question) =>
        matches(query, text(question.questionKey as TextKey, values), text(question.answerKey as TextKey, values)),
      ),
    }))
    .filter((group) => group.questions.length > 0);
  const found = groups.reduce((sum, group) => sum + group.questions.length, 0);
  const current = useCurrentAnchor(groups.map((group) => group.anchor));
  const count = (n: number) => (n === 1 ? text("site.faq.count.one") : text("site.faq.count", { count: String(n) }));
  const missing = (
    <div data-faq-missing="" className="rounded-2xl bg-surface p-6 ring-1 ring-border-subtle ring-inset">
      <MessageCircleQuestion aria-hidden="true" size={22} strokeWidth={1.8} className="text-interactive" />
      <p className="m-0 mt-3 text-[16px] leading-6 font-semibold">{text("site.faq.missing")}</p>
      <p className="m-0 mt-1 text-[15px] leading-6">
        <Link to={href("contact")}>{text("site.faq.missing.link")}</Link>
      </p>
    </div>
  );

  return (
    <SiteFrame page="faq">
      <StructuredData data={faqStructuredData(values)} />
      <Section
        layout="intro"
        title={text("site.faq.title")}
        lead={text("site.faq.lead")}
        media={
          <div className="flex flex-col gap-6">
            <FaqSearch query={query} onChange={setQuery} found={found} />
            <nav aria-label={text("site.faq.groups")} className="lg:hidden">
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0 min-[861px]:justify-center">
                {groups.map((group) => (
                  <li key={group.key}>
                    <a
                      href={`#${group.anchor}`}
                      className={cx(
                        "inline-flex min-h-10 items-center rounded-full bg-surface px-4 text-[15px] leading-5 font-medium text-text-primary no-underline ring-1 ring-border-subtle ring-inset transition-colors hover:bg-surface-sunken",
                        focusRing,
                      )}
                    >
                      {text(`site.faq.group.${group.key}` as TextKey)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        }
      />

      <div data-faq-body="" className="border-t border-border-subtle">
        <div className="mx-auto grid max-w-[1240px] gap-14 px-6 py-[clamp(3.5rem,7vw,6rem)] lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-20">
          <aside className="hidden lg:block">
            <div className="sticky top-8 flex flex-col gap-8">
              <nav aria-label={text("site.faq.groups")}>
                <ul className="m-0 flex list-none flex-col gap-1 p-0">
                  {groups.map((group) => {
                    const Icon = groupIcons[group.key];
                    const lit = current === group.anchor;
                    return (
                      <li key={group.key}>
                        <a
                          href={`#${group.anchor}`}
                          aria-current={lit ? "location" : undefined}
                          className={cx(
                            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] leading-5 no-underline transition-colors duration-200",
                            lit
                              ? "bg-surface font-medium text-text-primary ring-1 ring-border-subtle ring-inset"
                              : "text-text-secondary hover:text-text-primary",
                            focusRing,
                          )}
                        >
                          <Icon aria-hidden="true" size={18} strokeWidth={1.8} className={lit ? "text-interactive" : "text-text-muted"} />
                          <span className="flex-1">{text(`site.faq.group.${group.key}` as TextKey)}</span>
                          <span className="text-[13px] text-text-muted tabular-nums">{group.questions.length}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
              {missing}
            </div>
          </aside>

          <div data-faq-groups="" className="flex min-w-0 flex-col gap-[clamp(3rem,6vw,4.5rem)]">
            {groups.map((group) => {
              const Icon = groupIcons[group.key];
              return (
                <section key={group.key} id={group.anchor} data-faq-group={group.key} aria-labelledby={`faq-${group.key}`} className="scroll-mt-8">
                  <div className="mb-5 flex items-center gap-4">
                    <span aria-hidden="true" className="grid size-11 flex-none place-items-center rounded-xl bg-interactive-subtle text-interactive">
                      <Icon size={21} strokeWidth={1.8} />
                    </span>
                    <div>
                      <h2 id={`faq-${group.key}`} className="m-0 text-[clamp(1.5rem,2.4vw,1.9rem)] leading-[1.15] font-semibold tracking-[-0.02em]">
                        {text(`site.faq.group.${group.key}` as TextKey)}
                      </h2>
                      <p className="m-0 mt-0.5 text-[14px] text-text-muted">{count(group.questions.length)}</p>
                    </div>
                  </div>
                  <FaqList
                    key={searching ? `search-${query}` : "all"}
                    name={group.key}
                    firstOpen={!searching}
                    openAll={searching}
                    values={values}
                    items={group.questions.map((question) => ({
                      key: `${group.key}.${question.n}`,
                      question: question.questionKey as TextKey,
                      answer: question.answerKey as TextKey,
                      source: question.source ? faqSources[question.source] : undefined,
                    }))}
                  />
                </section>
              );
            })}
            <div className="lg:hidden">{missing}</div>
          </div>
        </div>
      </div>

      <PilotEnd placement="faq-end" />
    </SiteFrame>
  );
}

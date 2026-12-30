import { ChevronDown, Printer } from "lucide-react";
import { useLocation } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, cx, focusRing } from "~/core/ui";
import { ArticleHeader } from "~/site/blocks/ArticleHeader";
import { ProseParts } from "~/core/content/Prose";
import { pageWrap } from "~/site/blocks/Section";
import { ArticleToc } from "~/site/blocks/reading/ArticleAside";
import { siteMode } from "~/site/config";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { legalPages, legalText } from "~/site/legal";
import { pageMeta, siteTitle } from "~/site/seo";
import { i18next } from "~/core/i18n/i18n";

/** The page of a path, from the register. An unknown path does not reach this page. */
function pageOf(pathname: string) {
  const path = pathname.replace(/\/$/, "") || "/";
  return legalPages.find((page) => href(page.route) === path) ?? legalPages[0];
}

/** The title from the head of the text, the description from TEKSTEN-SITE 15 (ARCHITECTUUR 3.33). */
export function meta({ location }: { location: { pathname: string } }) {
  const page = pageOf(location.pathname);
  const text = legalText(page.document);
  return pageMeta({
    title: siteTitle(text.meta.title),
    description: i18next.t(`site.meta.${page.route}.description` as never) as unknown as string,
    path: href(page.route),
  });
}

// B1 to B5 One legal text (ARCHITECTUUR 3.30): the head with the version and the day it applies from,
// In het kort, the full text with Op deze pagina beside it on a wide screen. During the pilot the
// conditions say so at the top (B1 5). Every text can be saved as a pdf (B4 3).
export default function LegalPage() {
  const ui = useText();
  const page = pageOf(useLocation().pathname);
  const text = legalText(page.document);
  const headings = text.toc.some((entry) => entry.kind === "heading");
  const intro = headings && text.parts[0]?.html.indexOf("<h2") !== 0;

  return (
    <SiteFrame page={`legal-${page.route}`}>
      <article data-legal={page.document} className={cx(pageWrap, "flex flex-col gap-8 pt-11 pb-20 md:pt-16")}>
        <div className="flex flex-col gap-5">
          <ArticleHeader kind="legal" title={text.meta.title} version={text.meta.version} effectiveFrom={text.meta.effectiveFrom} />
          {page.document === "terms" && siteMode === "pilot" && (
            <p data-legal-pilot="" className="m-0 max-w-[68ch] rounded-2xl bg-surface-tint px-5 py-4 text-[16px] leading-[1.6] text-text-primary md:px-7">
              {ui("site.legal.pilot")}
            </p>
          )}
          {/* Every legal text can be saved as a pdf, so the five look the same (B4 3, nalopen na V.18). */}
          <div className="print:hidden">
            <Button variant="secondary" icon={<Printer className="size-4" aria-hidden="true" />} onClick={() => window.print()}>
              {ui("site.legal.print")}
            </Button>
          </div>
        </div>
        {/* On a phone Op deze pagina folds out above the text (O.28, like Product Hunt); on a wide screen it stands beside it. */}
        {headings && (
          <details data-legal-toc-phone="" className="group max-w-[68ch] rounded-2xl border border-border-subtle bg-surface-raised lg:hidden print:hidden">
            <summary
              className={cx(
                "flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-4 text-[15px] leading-6 font-semibold [&::-webkit-details-marker]:hidden",
                focusRing,
              )}
            >
              {ui("site.article.toc")}
              <ChevronDown className="size-4 text-text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
            </summary>
            <div className="px-5 pb-4">
              <ArticleToc toc={text.toc} summary={intro} sources={false} label={false} />
            </div>
          </details>
        )}
        <div className={headings ? "grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-14" : ""}>
          <div className="min-w-0">
            <ProseParts parts={text.parts} summary={intro ? "intro" : false} />
          </div>
          {headings && (
            <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start print:hidden">
              <ArticleToc toc={text.toc} summary={intro} sources={false} />
            </aside>
          )}
        </div>
      </article>
    </SiteFrame>
  );
}

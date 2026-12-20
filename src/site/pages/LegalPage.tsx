import { Printer } from "lucide-react";
import { useLocation } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button } from "~/core/ui";
import { ArticleHeader } from "~/site/blocks/ArticleHeader";
import { ProseParts } from "~/site/blocks/Prose";
import { ArticleToc } from "~/site/blocks/reading/ArticleAside";
import { siteMode } from "~/site/config";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { legalPages, legalText } from "~/site/legal";

/** The page of a path, from the register. An unknown path does not reach this page. */
function pageOf(pathname: string) {
  const path = pathname.replace(/\/$/, "") || "/";
  return legalPages.find((page) => href(page.route) === path) ?? legalPages[0];
}

export function meta({ location }: { location: { pathname: string } }) {
  const text = legalText(pageOf(location.pathname).document);
  return [{ title: text.meta.title }];
}

// B1 to B5 One legal text (ARCHITECTUUR 3.30): the head with the version and the day it applies from,
// In het kort, the full text with Op deze pagina beside it on a wide screen. During the pilot the
// conditions say so at the top (B1 5). The processing agreement can be saved as a pdf (B4 3).
export default function LegalPage() {
  const ui = useText();
  const page = pageOf(useLocation().pathname);
  const text = legalText(page.document);
  const headings = text.toc.some((entry) => entry.kind === "heading");
  const intro = headings && text.parts[0]?.html.indexOf("<h2") !== 0;

  return (
    <SiteFrame page={`legal-${page.route}`}>
      <article
        data-legal={page.document}
        className="mx-auto flex max-w-[1120px] flex-col gap-8 px-5 pt-11 pb-20 md:px-8 md:pt-16"
      >
        <div className="flex flex-col gap-5">
          <ArticleHeader
            kind="legal"
            title={text.meta.title}
            version={text.meta.version}
            effectiveFrom={text.meta.effectiveFrom}
          />
          {page.document === "terms" && siteMode === "pilot" && (
            <p
              data-legal-pilot=""
              className="m-0 max-w-[68ch] rounded-lg bg-surface-sunken px-5 py-4 text-[16px] leading-[1.6] text-text-secondary"
            >
              {ui("site.legal.pilot")}
            </p>
          )}
          {page.document === "dpa" && (
            <div className="print:hidden">
              <Button
                variant="secondary"
                icon={<Printer className="size-4" aria-hidden="true" />}
                onClick={() => window.print()}
              >
                {ui("site.legal.print")}
              </Button>
            </div>
          )}
        </div>
        <div
          className={
            headings
              ? "grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-14"
              : ""
          }
        >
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

import { ArticleHeader } from "~/site/blocks/ArticleHeader";
import { ArticleSources } from "~/site/blocks/ArticleSources";
import { ProseParts } from "~/core/content/Prose";
import { StaleNotice } from "~/site/blocks/StaleNotice";
import { isStale } from "~/core/content/stale";
import example from "./content/uitleg/voorbeeld.md";

/** The reading blocks of V.12 with an example article. Only in development (ARCHITECTUUR 3.26). */
export function ArticleCatalog() {
  if (example.kind !== "learn") return null;
  const { meta } = example;
  return (
    <section data-dev-article="" className="mx-auto flex max-w-[1120px] flex-col gap-8 px-5 py-16 md:px-8">
      <StaleNotice kind="learn" since={meta.lastCheckedAt} staleAtBuild={isStale(meta.lastCheckedAt)} />
      <ArticleHeader
        kind="learn"
        title={meta.title}
        description={meta.description}
        readingMinutes={example.readingMinutes}
        version={meta.version}
        lastCheckedAt={meta.lastCheckedAt}
        category={{ label: "Uitleg", href: "/blog?categorie=uitleg" }}
        blogHref="/blog"
      />
      <ProseParts parts={example.parts} />
      <ArticleSources sources={meta.sources} />
      <div className="flex flex-col gap-6 border-t border-border-subtle pt-8">
        <ArticleHeader kind="post" title="Een voorbeeldbericht" description="De kop van een bericht in het blog." date="2026-12-01" author="Pascal Meers" readingMinutes={4} />
        <StaleNotice kind="post" since="2026-01-05" learnHref="/blog/voorbeeld" staleAtBuild />
        <ArticleHeader kind="legal" title="Een voorbeeld van een juridische tekst" version="2026-12" effectiveFrom="2026-12-31" />
      </div>
    </section>
  );
}

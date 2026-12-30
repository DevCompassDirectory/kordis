import { ArrowRight, BookOpen } from "lucide-react";
import { createElement, type ReactNode } from "react";
import { Link, useParams } from "react-router";
import { KORDIS } from "~/core/content/schema";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import { pageWrap } from "~/site/blocks/Section";
import { ArticleHeader } from "~/site/blocks/ArticleHeader";
import { ArticleSources } from "~/site/blocks/ArticleSources";
import { ProseParts } from "~/core/content/Prose";
import { ArticleToc, FactsBox } from "~/site/blocks/reading/ArticleAside";
import { ArticleCard } from "~/site/blocks/reading/ArticleCard";
import { ArticleCover } from "~/site/blocks/reading/ArticleCover";
import { StaleNotice } from "~/site/blocks/StaleNotice";
import { canonicalUrl, feedLink, noindex, pageMeta, siteTitle } from "~/site/seo";
import { i18next } from "~/core/i18n/i18n";
import { h1 } from "~/site/blocks/heading";
import {
  cardFacts,
  categoryHref,
  categoryKey,
  categoryOf,
  type Entry,
  entryHref,
  entryIcon,
  findEntry,
  type Guide,
  type Post,
  postPointer,
  relatedEntries,
  staleAtBuild,
} from "~/site/blog";
import { AppExample } from "~/site/examples/AppExample";
import { NewsletterBlock } from "~/site/blocks/NewsletterBlock";
import { PilotEnd } from "~/site/blocks/PilotEnd";
import { StructuredData } from "~/site/blocks/StructuredData";
import { SiteFrame } from "~/site/frame/SiteFrame";

/** The own title and description of each entry (A17 8, A22-A23 8). Its structured data is in the page (StructuredData). */
export function meta({ params }: { params: { slug?: string } }) {
  const entry = findEntry(params.slug);
  // An unknown address is no page: search engines leave it out (ARCHITECTUUR 3.33).
  if (!entry) return [noindex];
  return pageMeta({
    title: siteTitle(entry.meta.title),
    description: entry.meta.description,
    path: entryHref(entry.slug),
    type: "article",
    extra: [feedLink],
  });
}

/** An entry as structured data: an Article for an explanation, a BlogPosting for a post. */
export function postStructuredData(entry: NonNullable<ReturnType<typeof findEntry>>) {
  const path = entryHref(entry.slug);
  const author = { "@type": entry.meta.author === KORDIS ? "Organization" : "Person", name: entry.meta.author };
  const data =
    entry.kind === "learn"
      ? { "@type": "Article", dateModified: entry.meta.lastCheckedAt, author }
      : { "@type": "BlogPosting", datePublished: entry.meta.date, author };
  return {
    "@context": "https://schema.org",
    ...data,
    headline: entry.meta.title,
    description: entry.meta.description,
    inLanguage: "nl",
    publisher: { "@type": "Organization", name: i18next.t("site.brand") },
    url: canonicalUrl(path),
    mainEntityOfPage: canonicalUrl(path),
  };
}

// A23 An entry in Backstage (ARCHITECTUUR 3.28). Both kinds: the breadcrumb Backstage › category, the
// opening with the picture, the text, and on the right Op deze pagina and the facts. An explanation
// (A17): In het kort, the two blocks with an example from the app, the sources, the related explanations
// and the line that this is explanation and no advice; after half a year a line at the top. A post: where
// to read more, the sources when it is about rules, three related entries and the primary action.
export default function BlogPostPage() {
  const text = useText();
  const entry = findEntry(useParams().slug);
  if (!entry) {
    return (
      <SiteFrame page="blog-not-found">
        <div className={cx(pageWrap, "py-20")}>
          <h1 className={h1}>{text("site.post.notFound.title")}</h1>
          <p className="m-0 mt-5 text-[17px]">
            <Link to={href("blog")}>{text("site.post.notFound.link")}</Link>
          </p>
        </div>
      </SiteFrame>
    );
  }
  const category = categoryOf(entry);
  const related = relatedEntries(entry);
  const guide = entry.kind === "learn";
  const crumb = { label: text(category.label), href: categoryHref(categoryKey(entry)) };
  const sources = entry.meta.sources;
  const categoryLink = (
    <Link to={crumb.href} className="inline-flex items-center gap-1.5">
      {createElement(category.icon, { className: "size-4", "aria-hidden": true })}
      {crumb.label}
    </Link>
  );
  const sourcesRow =
    sources.length > 0
      ? [
          {
            label: text("site.article.facts.sources"),
            value: <a href="#bronnen">{text("site.article.facts.sourcesCount", { count: sources.length })}</a>,
          },
        ]
      : [];

  return (
    <SiteFrame page={guide ? "blog-explainer" : "blog-post"}>
      <StructuredData data={postStructuredData(entry)} />
      <article data-blog-entry={entry.slug} data-kind={entry.kind} className={cx(pageWrap, "flex flex-col gap-10 pt-11 pb-20 md:pt-16")}>
        {guide ? (
          <StaleNotice kind="learn" since={entry.meta.lastCheckedAt} staleAtBuild={staleAtBuild(entry)} />
        ) : (
          entry.meta.aboutRules && <PostStale post={entry} />
        )}
        <div data-article-hero="" className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
          {guide ? (
            <ArticleHeader
              kind="learn"
              title={entry.meta.title}
              description={entry.meta.description}
              readingMinutes={entry.readingMinutes}
              version={entry.meta.version}
              lastCheckedAt={entry.meta.lastCheckedAt}
              author={entry.meta.author}
              category={crumb}
              blogHref={href("blog")}
            />
          ) : (
            <ArticleHeader
              kind="post"
              title={entry.meta.title}
              description={entry.meta.description}
              date={entry.meta.date}
              author={entry.meta.author}
              readingMinutes={entry.readingMinutes}
              category={crumb}
              blogHref={href("blog")}
            />
          )}
          <div className="max-w-[400px]">
            <ArticleCover icon={entryIcon(entry)} seed={entry.slug} size="large" />
          </div>
        </div>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-14">
          <div className="flex min-w-0 flex-col gap-10">
            {guide ? (
              <ProseParts parts={entry.parts} summary kordisExtra={entry.meta.example && <AppExample name={entry.meta.example} />} />
            ) : (
              <>
                <ProseParts parts={entry.parts} />
                <PostPointer post={entry} />
              </>
            )}
            {sources.length > 0 && <ArticleSources sources={sources} />}
          </div>
          <aside data-article-sidebar="" className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
            {(guide || entry.toc.some((item) => item.kind === "heading")) && (
              <div className="hidden lg:block">
                <ArticleToc toc={entry.toc} summary={guide} sources={sources.length > 0} />
              </div>
            )}
            <FactsBox
              name={guide ? "explainer" : "post"}
              title={text(guide ? "site.article.facts.title" : "site.post.facts.title")}
              rows={guide ? guideFacts(text, entry, categoryLink, sourcesRow) : postFacts(text, entry, categoryLink, sourcesRow)}
            />
          </aside>
        </div>
        {related.length > 0 && (
          <section id={guide ? "verwante-artikelen" : "verwante-berichten"} data-blog-related="" className="border-t border-border-subtle pt-8">
            <h2 className="m-0 text-[22px] leading-[1.25] font-[650]">{text(guide ? "site.article.related" : "site.post.related")}</h2>
            <ul className="m-0 mt-5 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((other: Entry) => (
                <li key={other.slug}>
                  <ArticleCard
                    title={other.meta.title}
                    summary={other.meta.description}
                    facts={cardFacts(text, other)}
                    href={entryHref(other.slug)}
                    topic={text(categoryOf(other).label)}
                    icon={entryIcon(other)}
                    seed={other.slug}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
        <NewsletterBlock source="post" row />
        {guide && (
          <p data-blog-disclaimer="" className="m-0 max-w-[68ch] text-[15px] leading-[1.6] text-text-muted">
            {text("site.article.disclaimer")}
          </p>
        )}
      </article>
      {/* Under a post the closing of the site; under an explanation only the line about advice (B.17). */}
      {!guide && <PilotEnd placement="blog-post" />}
    </SiteFrame>
  );
}

type Text = ReturnType<typeof useText>;
type Row = { label: string; value: ReactNode };

/** Over dit artikel: the category, the reading time, the version, the day it was checked and the sources. */
function guideFacts(text: Text, guide: Guide, category: ReactNode, sources: Row[]): Row[] {
  return [
    { label: text("site.post.facts.category"), value: category },
    { label: text("site.post.facts.author"), value: guide.meta.author },
    { label: text("site.article.facts.reading"), value: text("site.article.readingMinutes", { count: guide.readingMinutes }) },
    { label: text("site.article.facts.version"), value: guide.meta.version },
    { label: text("site.article.facts.checked"), value: formatDay(guide.meta.lastCheckedAt) },
    ...sources,
  ];
}

/** Over dit bericht: the category, the day it was placed, the writer, the reading time and the sources. */
function postFacts(text: Text, post: Post, category: ReactNode, sources: Row[]): Row[] {
  return [
    { label: text("site.post.facts.category"), value: category },
    { label: text("site.post.facts.date"), value: formatDay(post.meta.date) },
    { label: text("site.post.facts.author"), value: post.meta.author },
    { label: text("site.article.facts.reading"), value: text("site.article.readingMinutes", { count: post.readingMinutes }) },
    ...sources,
  ];
}

/** A post about rules that is older than half a year: the line at the top, with the link to the explanation. */
function PostStale({ post }: { post: Post }) {
  const pointer = postPointer(post);
  return <StaleNotice kind="post" since={post.meta.date} staleAtBuild={staleAtBuild(post)} learnHref={pointer?.href} />;
}

/** Where to read more after a post: the explanation in Backstage, or a page of the site. */
function PostPointer({ post }: { post: Post }) {
  const text = useText();
  const pointer = postPointer(post);
  if (!pointer) return null;
  return (
    <Link
      to={pointer.href}
      data-post-pointer={pointer.kind}
      className={cx(
        "group flex max-w-[68ch] items-center gap-4 rounded-xl border border-border-subtle border-l-[3px] border-l-interactive bg-interactive-subtle px-5 py-4 text-inherit no-underline",
        focusRing,
      )}
    >
      <BookOpen className="size-5 shrink-0 text-interactive" aria-hidden="true" />
      <span className="flex flex-1 flex-col">
        <span className="text-[13px] leading-5 font-semibold tracking-[0.04em] text-interactive uppercase">
          {text(pointer.kind === "guide" ? "site.post.guide" : "site.post.more")}
        </span>
        <span className="text-[17px] leading-[1.4] font-[650] text-text-primary group-hover:text-interactive">
          {pointer.kind === "guide" ? pointer.title : text(pointer.title)}
        </span>
      </span>
      <ArrowRight className="size-5 shrink-0 text-interactive" aria-hidden="true" />
    </Link>
  );
}

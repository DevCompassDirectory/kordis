import { RotateCcw, Search } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, Field, focusRing, TextInput } from "~/core/ui";
import { ArticleCard } from "~/site/blocks/reading/ArticleCard";
import { pageWrap, Section } from "~/site/blocks/Section";
import {
  type Category,
  cardFacts,
  categoryByAnchor,
  categoryOf,
  categoryOrder,
  entries,
  entryCategories,
  entryHref,
  entryIcon,
  filterEntries,
  type Entry,
} from "~/site/blog";
import { NewsletterBlock } from "~/site/blocks/NewsletterBlock";
import { AppExample } from "~/site/examples/AppExample";
import { SiteFrame } from "~/site/frame/SiteFrame";
import { useHydrated } from "~/site/useHydrated";
import { feedLink, sitePageMeta } from "~/site/seo";

/** The own title and description of Backstage, with the word blog for search engines (A22-A23 10), and the feed. */
export function meta() {
  return sitePageMeta("blog", [feedLink]);
}

// A22 Backstage, with the explanations and the posts (ARCHITECTUUR 3.28), in E since O.27 (3.162). Above the
// list the categories that have entries as a row of pills, Uitleg first, with the search beside them. Without a
// filter the newest entry stands large at the top, with the window of its example when it has one; the rest are
// rows under a line, without a picture. ?categorie= opens a category (from the breadcrumb of a post). The
// newsletter is a Tint band under the list, with the anchor #nieuwsbrief (ARCHITECTUUR 3.29).
export default function BlogPage() {
  const text = useText();
  const hydrated = useHydrated();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const category = hydrated ? categoryByAnchor(params.get("categorie")) : null;

  const chooseCategory = (key: Category | null) => {
    const anchor = categoryOrder.find((item) => item.key === key)?.anchor;
    setParams(anchor ? { categorie: anchor } : {}, {
      replace: true,
      preventScrollReset: true,
    });
  };
  const reset = () => {
    setQuery("");
    chooseCategory(null);
  };

  const filtered = category !== null || query.trim() !== "";
  const posts = filterEntries({ category, query });
  const latest = filtered ? undefined : posts[0];
  const rest = latest ? posts.slice(1) : posts;

  const exampleOf = (post: Entry) => (post.kind === "learn" && post.meta.example ? <AppExample name={post.meta.example} /> : undefined);
  const card = (post: Entry, isLatest = false) => (
    <ArticleCard
      title={post.meta.title}
      summary={post.meta.description}
      facts={cardFacts(text, post)}
      href={entryHref(post.slug)}
      topic={text(categoryOf(post).label)}
      icon={entryIcon(post)}
      seed={post.slug}
      featured={isLatest}
      media={isLatest ? exampleOf(post) : undefined}
      featuredLabel={text("site.blog.latest")}
      readLabel={text("site.blog.read")}
    />
  );

  // A category is a calm pill that never breaks; on a phone the row scrolls sideways (O.27, like Assembly).
  const categoryButton = (key: Category | null, label: string, count: number) => {
    const active = category === key;
    return (
      <button
        type="button"
        aria-pressed={active}
        data-blog-category={key ?? "all"}
        onClick={() => chooseCategory(key)}
        className={cx(
          "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[14px] leading-5 font-medium whitespace-nowrap transition-colors motion-reduce:transition-none",
          active
            ? "border-interactive bg-interactive-subtle text-interactive"
            : "border-border-subtle bg-surface-raised text-text-secondary hover:border-border-strong hover:text-text-primary",
          focusRing,
        )}
      >
        <span>{label}</span>
        <span className={cx("text-[13px] tabular-nums", active ? "text-interactive" : "text-text-muted")}>{count}</span>
      </button>
    );
  };

  return (
    <SiteFrame page="blog">
      <Section layout="intro-split" title={text("site.blog.title")} lead={text("site.blog.lead")} />
      <div className={cx(pageWrap, "flex flex-col gap-8 pb-20")}>
        <div data-blog-sidebar="" role="group" aria-label={text("site.blog.filters")} className="flex flex-col gap-5">
          <nav aria-label={text("site.blog.categories")} className="min-w-0">
            <ul className="m-0 -mx-5 flex list-none gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              <li>{categoryButton(null, text("site.blog.categories.all"), entries.length)}</li>
              {entryCategories().map((item) => (
                <li key={item.key}>{categoryButton(item.key, text(item.label), item.count)}</li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:pb-2.5">
              <p data-blog-count="" role="status" className="m-0 text-[14px] leading-5 text-text-muted">
                {text("site.blog.count", { count: posts.length })}
              </p>
              {filtered && (
                <button
                  type="button"
                  data-blog-reset=""
                  onClick={reset}
                  className={cx("inline-flex items-center gap-1.5 rounded text-[14px] font-medium text-interactive", focusRing)}
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  {text("site.blog.reset")}
                </button>
              )}
            </div>
            <div data-blog-search="" className="relative w-full shrink-0 sm:w-72">
              <Field label={text("site.blog.search.label")}>
                <TextInput name="q" value={query} onChange={setQuery} autoComplete="off" />
              </Field>
              <Search className="pointer-events-none absolute right-3 bottom-3 size-4 text-text-muted" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          {latest && <div data-blog-latest="">{card(latest, true)}</div>}
          {rest.length > 0 && (
            <ul data-blog-list="" className="m-0 list-none border-b border-border-subtle p-0">
              {rest.map((post) => (
                <li key={post.slug} data-blog-entry={post.kind === "learn" ? "explainer" : "post"}>
                  {card(post)}
                </li>
              ))}
            </ul>
          )}
          {posts.length === 0 && (
            <p
              data-blog-empty=""
              className="m-0 rounded-2xl border border-dashed border-border-default p-8 text-center text-[17px] leading-[1.6] text-text-secondary"
            >
              {text("site.blog.search.empty", { query: query.trim() })}
            </p>
          )}
        </div>

        <NewsletterBlock source="blog" row />
      </div>
    </SiteFrame>
  );
}

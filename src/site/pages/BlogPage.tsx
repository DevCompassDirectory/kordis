import { RotateCcw, Search } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, Field, focusRing, TextInput } from "~/core/ui";
import { ArticleCard } from "~/site/blocks/reading/ArticleCard";
import { Section } from "~/site/blocks/Section";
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
import { SiteFrame } from "~/site/frame/SiteFrame";
import { useHydrated } from "~/site/useHydrated";
import { feedLink, sitePageMeta } from "~/site/seo";

/** The own title and description of Backstage, with the word blog for search engines (A22-A23 10), and the feed. */
export function meta() {
  return sitePageMeta("blog", [feedLink]);
}

// A22 Backstage, with the explanations and the posts (ARCHITECTUUR 3.28). On a wide screen a fixed sidebar
// on the left with the search and the categories that have entries, Uitleg first; on a phone the same
// above the list. Without a filter the newest entry stands large at the top. ?categorie= opens a category (from the
// breadcrumb of a post). The form for the newsletter stands under the filters on a wide screen, and
// under the list on a phone (the sidebar then gives its parts to the grid), with the anchor #nieuwsbrief
// (ARCHITECTUUR 3.29). The sidebar stays in place only on a screen tall enough to show all of it.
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
      featuredLabel={text("site.blog.latest")}
      readLabel={text("site.blog.read")}
    />
  );

  const categoryButton = (key: Category | null, label: string, count: number, Icon?: (typeof categoryOrder)[number]["icon"]) => {
    const active = category === key;
    return (
      <button
        type="button"
        aria-pressed={active}
        data-blog-category={key ?? "all"}
        onClick={() => chooseCategory(key)}
        className={cx(
          "flex w-full shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[15px] leading-5 whitespace-nowrap transition-colors lg:whitespace-normal",
          active ? "bg-interactive-subtle font-medium text-interactive" : "text-text-secondary hover:bg-surface-sunken hover:text-text-primary",
          focusRing,
        )}
      >
        {Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />}
        <span className="flex-1">{label}</span>
        <span className={cx("text-[13px] tabular-nums", active ? "text-interactive" : "text-text-muted")}>{count}</span>
      </button>
    );
  };

  return (
    <SiteFrame page="blog">
      <Section layout="hero" title={text("site.blog.title")} lead={text("site.blog.lead")} />
      <div className="mx-auto grid max-w-[1120px] grid-cols-[minmax(0,1fr)] gap-8 px-5 pb-20 md:px-8 lg:grid-cols-[256px_minmax(0,1fr)] lg:gap-12">
        <aside
          data-blog-sidebar=""
          aria-label={text("site.blog.filters")}
          className="max-lg:contents lg:top-24 lg:self-start lg:[@media(min-height:860px)]:sticky"
        >
          <div className="flex flex-col gap-6 rounded-xl border border-border-subtle bg-surface-raised p-4 lg:p-5">
            <div data-blog-search="" className="relative">
              <Field label={text("site.blog.search.label")}>
                <TextInput name="q" value={query} onChange={setQuery} autoComplete="off" />
              </Field>
              <Search className="pointer-events-none absolute right-3 bottom-3 size-4 text-text-muted" aria-hidden="true" />
            </div>
            <nav aria-label={text("site.blog.categories")}>
              <p className="m-0 mb-2 text-[13px] leading-5 font-semibold tracking-[0.04em] text-text-muted uppercase">
                {text("site.blog.categories")}
              </p>
              <ul className="m-0 -mx-1 flex list-none gap-1 overflow-x-auto p-0 px-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
                <li>{categoryButton(null, text("site.blog.categories.all"), entries.length)}</li>
                {entryCategories().map((item) => (
                  <li key={item.key}>{categoryButton(item.key, text(item.label), item.count, item.icon)}</li>
                ))}
              </ul>
            </nav>
            {filtered && (
              <button
                type="button"
                data-blog-reset=""
                onClick={reset}
                className={cx("inline-flex items-center gap-1.5 self-start rounded text-[14px] font-medium text-interactive", focusRing)}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                {text("site.blog.reset")}
              </button>
            )}
          </div>
          <div className="max-lg:order-last lg:mt-6">
            <NewsletterBlock source="blog" />
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-8">
          <p data-blog-count="" role="status" className="m-0 text-[14px] leading-5 text-text-muted">
            {text("site.blog.count", { count: posts.length })}
          </p>
          {latest && <div data-blog-latest="">{card(latest, true)}</div>}
          {rest.length > 0 && (
            <ul data-blog-list="" className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2">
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
              className="m-0 rounded-xl border border-dashed border-border-default p-8 text-center text-[17px] leading-[1.6] text-text-secondary"
            >
              {text("site.blog.search.empty", { query: query.trim() })}
            </p>
          )}
        </div>
      </div>
    </SiteFrame>
  );
}

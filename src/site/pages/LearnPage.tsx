import { RotateCcw, Search } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import type { LearnGroup } from "~/core/content/types";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, Field, focusRing, Select, TextInput } from "~/core/ui";
import { Section } from "~/site/blocks/Section";
import { learnArticles } from "~/site/content";
import { SiteFrame } from "~/site/frame/SiteFrame";
import {
  type LearnArticle,
  type LearnSort,
  articleHref,
  articleIcon,
  filterArticles,
  groupByAnchor,
  groupOf,
  learnGroups,
  learnGroupOrder,
} from "~/site/learn";
import { useHydrated } from "~/site/useHydrated";
import { ArticleCard } from "./learn/ArticleCard";

// A16 Leren: the explanation of the rules, apart from the product. On a wide screen a fixed sidebar on
// the left with the search, the topics that have articles and the order; on a phone the same above
// the list. Without a filter the featured article stands large at the top. At the bottom the line that
// this is explanation and no advice, with Contact. The page is built with every article; the browser
// filters, and ?onderwerp= opens a topic (from the breadcrumb of an article).
export default function LearnPage() {
  const text = useText();
  const hydrated = useHydrated();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<LearnSort>("checked");
  const group = hydrated ? groupByAnchor(params.get("onderwerp")) : null;
  const topics = learnGroups();

  const chooseGroup = (key: LearnGroup | null) => {
    const anchor = learnGroupOrder.find((item) => item.key === key)?.anchor;
    setParams(anchor ? { onderwerp: anchor } : {}, { replace: true, preventScrollReset: true });
  };
  const reset = () => {
    setQuery("");
    setSort("checked");
    chooseGroup(null);
  };

  const filtered = group !== null || query.trim() !== "";
  const articles = filterArticles({ group, query, sort });
  // A chosen order puts every article in the list, the featured one too.
  const featured = filtered || sort !== "checked" ? undefined : articles.find((article) => article.meta.featured);
  const rest = featured ? articles.filter((article) => article !== featured) : articles;

  const card = (article: LearnArticle, isFeatured = false) => (
    <ArticleCard
      title={article.meta.title}
      summary={article.meta.description}
      checkedAt={article.meta.lastCheckedAt}
      readingMinutes={article.readingMinutes}
      href={articleHref(article.slug)}
      topic={text(groupOf(article).label)}
      icon={articleIcon(article)}
      seed={article.slug}
      featured={isFeatured}
    />
  );

  const topicButton = (key: LearnGroup | null, label: string, count: number, Icon?: (typeof learnGroupOrder)[number]["icon"]) => {
    const active = group === key;
    return (
      <button
        type="button"
        aria-pressed={active}
        data-learn-topic={key ?? "all"}
        onClick={() => chooseGroup(key)}
        className={cx(
          "flex w-full shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[15px] leading-5 whitespace-nowrap transition-colors lg:whitespace-normal",
          active ? "bg-interactive-subtle font-medium text-interactive" : "text-text-secondary hover:bg-surface-sunken hover:text-text-primary",
          focusRing,
        )}
      >
        {Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />}
        <span className="flex-1">{label}</span>
        <span className="text-[13px] text-text-muted tabular-nums">{count}</span>
      </button>
    );
  };

  return (
    <SiteFrame page="learn">
      <Section layout="hero" title={text("site.learn.title")} lead={text("site.learn.lead")} />
      <div className="mx-auto grid max-w-[1120px] grid-cols-[minmax(0,1fr)] gap-8 px-5 pb-20 md:px-8 lg:grid-cols-[256px_minmax(0,1fr)] lg:gap-12">
        <aside data-learn-sidebar="" aria-label={text("site.learn.filters")} className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-col gap-6 rounded-xl border border-border-subtle bg-surface-raised p-4 lg:p-5">
            <div data-learn-search="" className="relative">
              <Field label={text("site.learn.search.label")}>
                <TextInput name="q" value={query} onChange={setQuery} autoComplete="off" />
              </Field>
              <Search className="pointer-events-none absolute right-3 bottom-3 size-4 text-text-muted" aria-hidden="true" />
            </div>
            <nav aria-label={text("site.learn.topics")}>
              <p className="m-0 mb-2 text-[13px] leading-5 font-semibold tracking-[0.04em] text-text-muted uppercase">{text("site.learn.topics")}</p>
              <ul className="m-0 -mx-1 flex list-none gap-1 overflow-x-auto p-0 px-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
                <li>{topicButton(null, text("site.learn.topics.all"), learnArticles.length)}</li>
                {topics.map((topic) => (
                  <li key={topic.key}>{topicButton(topic.key, text(topic.label), topic.articles.length, topic.icon)}</li>
                ))}
              </ul>
            </nav>
            <div data-learn-sort="">
              <Field label={text("site.learn.sort.label")}>
                <Select<LearnSort>
                  name="sort"
                  value={sort}
                  onChange={setSort}
                  options={[
                    { value: "checked", label: text("site.learn.sort.checked") },
                    { value: "title", label: text("site.learn.sort.title") },
                    { value: "short", label: text("site.learn.sort.short") },
                  ]}
                />
              </Field>
            </div>
            {(filtered || sort !== "checked") && (
              <button
                type="button"
                data-learn-reset=""
                onClick={reset}
                className={cx("inline-flex items-center gap-1.5 self-start rounded text-[14px] font-medium text-interactive", focusRing)}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                {text("site.learn.reset")}
              </button>
            )}
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-8">
          <p data-learn-count="" role="status" className="m-0 text-[14px] leading-5 text-text-muted">
            {text("site.learn.count", { count: articles.length })}
          </p>
          {featured && <div data-learn-featured="">{card(featured, true)}</div>}
          {rest.length > 0 && (
            <ul data-learn-list="" className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2">
              {rest.map((article) => (
                <li key={article.slug} data-learn-group={article.meta.group}>
                  {card(article)}
                </li>
              ))}
            </ul>
          )}
          {articles.length === 0 && (
            <p data-learn-empty="" className="m-0 rounded-xl border border-dashed border-border-default p-8 text-center text-[17px] leading-[1.6] text-text-secondary">
              {text("site.learn.search.empty", { query: query.trim() })} <Link to={href("contact")}>{text("site.learn.missing.link")}</Link>
            </p>
          )}
          <p data-learn-disclaimer="" className="m-0 border-t border-border-subtle pt-6 text-[15px] leading-[1.6] text-text-muted">
            {text("site.learn.disclaimer")} {text("site.learn.missing")} <Link to={href("contact")}>{text("site.learn.missing.link")}</Link>
          </p>
        </div>
      </div>
    </SiteFrame>
  );
}

import { BadgeCheck, Euro, FolderCheck, Globe, Handshake, type LucideIcon, Network, Scale, Signpost } from "lucide-react";
import { isStale } from "~/core/content/stale";
import type { CompiledContent, LearnGroup } from "~/core/content/types";
import type { TextKey } from "~/core/i18n/resources";
import { href } from "~/core/routing/paths";
import { learnArticles } from "./content";

// Leren: the groups of A16 3 in their order, the articles per group, related articles and search
// (ARCHITECTUUR 3.27). A group without articles is not shown (A16 5).

export type LearnArticle = Extract<CompiledContent, { kind: "learn" }>;

export const learnGroupOrder: Array<{ key: LearnGroup; anchor: string; label: TextKey; icon: LucideIcon }> = [
  { key: "rules", anchor: "regels", label: "site.learn.group.rules", icon: Scale },
  { key: "dossier", anchor: "dossier", label: "site.learn.group.dossier", icon: FolderCheck },
  { key: "terms", anchor: "afspraken", label: "site.learn.group.terms", icon: Handshake },
  { key: "foreign", anchor: "buitenland", label: "site.learn.group.foreign", icon: Globe },
  { key: "chains", anchor: "ketens", label: "site.learn.group.chains", icon: Network },
  { key: "certificates", anchor: "certificaten", label: "site.learn.group.certificates", icon: BadgeCheck },
];

/** The icon of an article in its drawn picture: its own where it has one, otherwise that of its group. */
const articleIcons: Record<string, LucideIcon> = { rechtsvermoeden: Euro, twijfel: Signpost };

export function articleIcon(article: LearnArticle): LucideIcon {
  return articleIcons[article.slug] ?? groupOf(article).icon;
}

export type LearnSort = "checked" | "title" | "short";

/** The articles of one group or of all, after the search, in the chosen order (A16 3). */
export function filterArticles(
  { group, query, sort }: { group: LearnGroup | null; query: string; sort: LearnSort },
  articles: LearnArticle[] = learnArticles,
): LearnArticle[] {
  const byTitle = (a: LearnArticle, b: LearnArticle) => a.meta.title.localeCompare(b.meta.title, "nl");
  const order: Record<LearnSort, (a: LearnArticle, b: LearnArticle) => number> = {
    checked: (a, b) => b.meta.lastCheckedAt.localeCompare(a.meta.lastCheckedAt) || byTitle(a, b),
    title: byTitle,
    short: (a, b) => a.readingMinutes - b.readingMinutes || byTitle(a, b),
  };
  return articles
    .filter((article) => (group === null || article.meta.group === group) && matchesQuery(article, query))
    .sort(order[sort]);
}

/** The group that belongs to an anchor such as regels, from ?onderwerp= on Leren. */
export function groupByAnchor(anchor: string | null): LearnGroup | null {
  return learnGroupOrder.find((group) => group.anchor === anchor)?.key ?? null;
}

export function groupHref(article: LearnArticle): string {
  return `${href("learn")}?onderwerp=${groupOf(article).anchor}`;
}

/** The groups that have articles, each with its articles in the order of their title. */
export function learnGroups(articles: LearnArticle[] = learnArticles) {
  return learnGroupOrder
    .map((group) => ({
      ...group,
      articles: articles
        .filter((article) => article.meta.group === group.key)
        .sort((a, b) => a.meta.title.localeCompare(b.meta.title, "nl")),
    }))
    .filter((group) => group.articles.length > 0);
}

export function findArticle(slug: string | undefined, articles: LearnArticle[] = learnArticles): LearnArticle | undefined {
  return articles.find((article) => article.slug === slug);
}

export function articleHref(slug: string): string {
  return href("learnArticle", { slug });
}

export function groupOf(article: LearnArticle) {
  return learnGroupOrder.find((group) => group.key === article.meta.group)!;
}

/** At most three related articles, in the order the head gives them. A slug that does not exist stops the build. */
export function relatedArticles(article: LearnArticle, articles: LearnArticle[] = learnArticles): LearnArticle[] {
  return article.meta.related.map((slug) => {
    const found = findArticle(slug, articles);
    if (!found) throw new Error(`content/leren/${article.slug}.md: related ${slug} bestaat niet`);
    return found;
  });
}

/** Search on title and description, without case and accents. */
export function matchesQuery(article: LearnArticle, query: string): boolean {
  const normal = (value: string) => value.toLocaleLowerCase("nl").normalize("NFD").replace(/\p{Diacritic}/gu, "");
  const words = normal(query).split(/\s+/).filter(Boolean);
  const haystack = normal(`${article.meta.title} ${article.meta.description}`);
  return words.every((word) => haystack.includes(word));
}

/** Whether the article was stale on the day of the build, so the prerendered page and its hydration agree. */
export function staleAtBuild(article: LearnArticle): boolean {
  return isStale(article.meta.lastCheckedAt, __BUILD_DAY__);
}

import { BookOpen, Euro, FolderCheck, Globe, HardHat, Landmark, Lightbulb, type LucideIcon, Scale, Signpost, Sparkles } from "lucide-react";
import { isStale } from "~/core/content/stale";
import type { CompiledContent, PostCategory } from "~/core/content/types";
import { formatDay } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import type { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { learnArticles, posts as allPosts } from "./content";

// Backstage (ARCHITECTUUR 3.28): one place for the explanations, kept up to date with a version and a
// day they were checked, and the posts, with a date and a writer. The explanations are the category
// Uitleg, first; the posts have the categories of A22-A23 2. A category without entries is not shown.

export type Guide = Extract<CompiledContent, { kind: "learn" }>;
export type Post = Extract<CompiledContent, { kind: "post" }>;
export type Entry = Guide | Post;
export type Category = "explainer" | PostCategory;

export const categoryOrder: Array<{ key: Category; anchor: string; label: TextKey; icon: LucideIcon }> = [
  { key: "explainer", anchor: "uitleg", label: "site.blog.category.explainer", icon: BookOpen },
  { key: "tips", anchor: "tips", label: "site.blog.category.tips", icon: Lightbulb },
  { key: "government", anchor: "overheid", label: "site.blog.category.government", icon: Landmark },
  { key: "legislation", anchor: "wetgeving", label: "site.blog.category.legislation", icon: Scale },
  { key: "practice", anchor: "praktijk", label: "site.blog.category.practice", icon: HardHat },
  { key: "new", anchor: "nieuw", label: "site.blog.category.new", icon: Sparkles },
];

/** The icon of an explanation on its card and in its opening. */
const guideIcons: Record<string, LucideIcon> = {
  "zelfstandig-of-in-dienst": Scale,
  "wat-een-dossier-is": FolderCheck,
  rechtsvermoeden: Euro,
  twijfel: Signpost,
  "werken-in-duitsland": Globe,
};

export function categoryKey(entry: Entry): Category {
  return entry.kind === "learn" ? "explainer" : entry.meta.category;
}

export function categoryOf(entry: Entry) {
  return categoryOrder.find((category) => category.key === categoryKey(entry))!;
}

export function entryIcon(entry: Entry): LucideIcon {
  return entry.kind === "learn" ? (guideIcons[entry.slug] ?? BookOpen) : categoryOf(entry).icon;
}

/** The day an entry is sorted on: the day an explanation was checked, or the day a post was placed. */
export function entryDay(entry: Entry): string {
  return entry.kind === "learn" ? entry.meta.lastCheckedAt : entry.meta.date;
}

const byTitle = (a: Entry, b: Entry) => a.meta.title.localeCompare(b.meta.title, "nl");
const newestFirst = (a: Entry, b: Entry) => entryDay(b).localeCompare(entryDay(a)) || byTitle(a, b);

/**
 * Every entry, newest first. The build stops when two have the same address, or when an entry points to
 * an explanation that does not exist.
 */
export function sortedEntries(guides: Guide[] = learnArticles, posts: Post[] = allPosts): Entry[] {
  const entries: Entry[] = [...guides, ...posts];
  const seen = new Set<string>();
  for (const entry of entries) {
    if (seen.has(entry.slug)) throw new Error(`content: het adres ${entry.slug} staat twee keer in Backstage`);
    seen.add(entry.slug);
  }
  const exists = (slug: string) => guides.some((guide) => guide.slug === slug);
  for (const post of posts) {
    if (post.meta.learn && !exists(post.meta.learn)) throw new Error(`content/blog/${post.slug}.md: learn ${post.meta.learn} bestaat niet`);
  }
  for (const guide of guides) {
    for (const slug of guide.meta.related) {
      if (!exists(slug)) throw new Error(`content/uitleg/${guide.slug}.md: related ${slug} bestaat niet`);
    }
  }
  return entries.sort(newestFirst);
}

export const entries = sortedEntries();

/** The categories that have entries, in their order, with their number. */
export function entryCategories(list: Entry[] = entries) {
  return categoryOrder
    .map((category) => ({ ...category, count: list.filter((entry) => categoryKey(entry) === category.key).length }))
    .filter((category) => category.count > 0);
}

export function categoryByAnchor(anchor: string | null): Category | null {
  return categoryOrder.find((category) => category.anchor === anchor)?.key ?? null;
}

export function categoryHref(key: Category): string {
  return `${href("blog")}?categorie=${categoryOrder.find((category) => category.key === key)!.anchor}`;
}

export function findEntry(slug: string | undefined, list: Entry[] = entries): Entry | undefined {
  return list.find((entry) => entry.slug === slug);
}

export function entryHref(slug: string): string {
  return href("blogPost", { slug });
}

/** Search on title and description, without case and accents. All words must be in it. */
export function matchesQuery(entry: Entry, query: string): boolean {
  const normal = (value: string) =>
    value
      .toLocaleLowerCase("nl")
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "");
  const words = normal(query).split(/\s+/).filter(Boolean);
  const haystack = normal(`${entry.meta.title} ${entry.meta.description}`);
  return words.every((word) => haystack.includes(word));
}

/** The entries of one category or of all, after the search, newest first. */
export function filterEntries({ category, query }: { category: Category | null; query: string }, list: Entry[] = entries): Entry[] {
  return list.filter((entry) => (category === null || categoryKey(entry) === category) && matchesQuery(entry, query));
}

/**
 * At most three related entries. An explanation: the ones its head names, in that order. A post: first
 * of the same category, then the rest, each newest first (A22-A23 3).
 */
export function relatedEntries(entry: Entry, list: Entry[] = entries): Entry[] {
  if (entry.kind === "learn") return entry.meta.related.map((slug) => findEntry(slug, list)!).filter(Boolean);
  const others = list.filter((other) => other.slug !== entry.slug);
  const same = others.filter((other) => categoryKey(other) === categoryKey(entry));
  const rest = others.filter((other) => categoryKey(other) !== categoryKey(entry));
  return [...same, ...rest].slice(0, 3);
}

/** The pages of the site a post may point to, with their title. Another path stops the build. */
const pointerPages: Record<string, TextKey> = { [href("featuresPeople")]: "site.modules.core.title" };

/** Where a post points to: the explanation in Backstage, or a page of the site (A22-A23 1). */
export function postPointer(post: Post): { kind: "guide"; href: string; title: string } | { kind: "page"; href: string; title: TextKey } | null {
  if (post.meta.learn) {
    const guide = findEntry(post.meta.learn)!;
    return { kind: "guide", href: entryHref(guide.slug), title: guide.meta.title };
  }
  const page = post.meta.learnPage;
  if (page) {
    const title = pointerPages[page];
    if (!title) throw new Error(`content/blog/${post.slug}.md: learnPage ${page} is geen pagina waar een bericht naar verwijst`);
    return { kind: "page", href: page, title };
  }
  return null;
}

/**
 * Whether the entry was stale on the day of the build, so the prerendered page and its hydration agree.
 * An explanation half a year after it was checked; a post about rules half a year after it was placed;
 * another post never.
 */
export function staleAtBuild(entry: Entry): boolean {
  if (entry.kind === "learn") return isStale(entry.meta.lastCheckedAt, __BUILD_DAY__);
  return entry.meta.aboutRules && isStale(entry.meta.date, __BUILD_DAY__);
}

/** The line on the card: the reading time and the day it was checked, or the day it was placed and the reading time. */
export function cardFacts(text: ReturnType<typeof useText>, entry: Entry): string {
  const minutes = text("site.article.readingMinutes", { count: entry.readingMinutes });
  return entry.kind === "learn"
    ? `${minutes} · ${text("site.article.checked", { date: formatDay(entry.meta.lastCheckedAt) })}`
    : `${formatDay(entry.meta.date)} · ${minutes}`;
}

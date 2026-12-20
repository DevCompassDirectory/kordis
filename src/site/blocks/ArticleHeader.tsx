import { Link } from "react-router";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { h1, lead } from "./heading";

export type ArticleHeaderProps =
  | {
      kind: "learn";
      title: string;
      description?: string;
      readingMinutes: number;
      version: string;
      lastCheckedAt: string;
      author?: string;
      /** The category, already a text, with the place it links to, for the breadcrumb Backstage › Uitleg. */
      category?: { label: string; href: string };
      blogHref?: string;
    }
  | {
      kind: "post";
      title: string;
      description?: string;
      date: string;
      author: string;
      readingMinutes: number;
      /** The category, already a text, with the place it links to, for the breadcrumb Backstage › category. */
      category?: { label: string; href: string };
      blogHref?: string;
    }
  | { kind: "legal"; title: string; version: string; effectiveFrom: string };

/**
 * The head of an article (COMPONENTS 7.3). An explanation in Backstage: Backstage › Uitleg as a breadcrumb, the reading time, the
 * version and the day it was checked (A17 3). Blog: the date, the writer and the reading time
 * (A22-A23 3). Legal: the version and from when it applies.
 */
export function ArticleHeader(props: ArticleHeaderProps) {
  const text = useText();
  const facts =
    props.kind === "learn"
      ? [
          ...(props.author ? [text("site.article.by", { author: props.author })] : []),
          text("site.article.readingMinutes", { count: props.readingMinutes }),
          text("site.article.version", { version: props.version }),
          text("site.article.checked", {
            date: formatDay(props.lastCheckedAt),
          }),
        ]
      : props.kind === "post"
        ? [
            formatDay(props.date),
            text("site.article.by", { author: props.author }),
            text("site.article.readingMinutes", {
              count: props.readingMinutes,
            }),
          ]
        : [
            text("site.article.version", { version: props.version }),
            text("site.article.effective", {
              date: formatDay(props.effectiveFrom),
            }),
          ];
  const crumbs =
    props.kind !== "legal" && props.category && props.blogHref
      ? { root: { label: text("site.blog.title"), href: props.blogHref }, leaf: props.category }
      : null;
  return (
    <header data-article-header={props.kind} className="flex max-w-[68ch] flex-col">
      {crumbs && (
        <nav aria-label={text("site.article.breadcrumb")} className="mb-4">
          <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0 text-[14px] leading-5 text-text-muted">
            <li>
              <Link to={crumbs.root.href}>{crumbs.root.label}</Link>
            </li>
            <li aria-hidden="true">›</li>
            <li>
              <Link to={crumbs.leaf.href}>{crumbs.leaf.label}</Link>
            </li>
          </ol>
        </nav>
      )}
      {/* A long Dutch word, like Verwerkersovereenkomst, breaks with a hyphen on a phone (V.18). */}
      <h1 className={cx(h1, "hyphens-auto [overflow-wrap:break-word]")}>{props.title}</h1>
      {props.kind !== "legal" && props.description && <p className={lead}>{props.description}</p>}
      <ul data-article-facts="" className="m-0 mt-5 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-[14px] leading-5 text-text-muted">
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
    </header>
  );
}

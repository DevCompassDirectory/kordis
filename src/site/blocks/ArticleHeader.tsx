import { Link } from "react-router";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { h1, lead } from "./heading";

export type ArticleHeaderProps =
  | {
      kind: "learn";
      title: string;
      description?: string;
      readingMinutes: number;
      version: string;
      lastCheckedAt: string;
      /** The group, already a text, with the place it links to. */
      group: { label: string; href: string };
      learnHref: string;
    }
  | { kind: "post"; title: string; description?: string; date: string; author: string; readingMinutes: number }
  | { kind: "legal"; title: string; version: string; effectiveFrom: string };

/**
 * The head of an article (COMPONENTS 7.3). Leren: the group as a breadcrumb, the reading time, the
 * version and the day it was checked (A17 3). Blog: the date, the writer and the reading time
 * (A22-A23 3). Legal: the version and from when it applies.
 */
export function ArticleHeader(props: ArticleHeaderProps) {
  const text = useText();
  const facts =
    props.kind === "learn"
      ? [
          text("site.article.readingMinutes", { count: props.readingMinutes }),
          text("site.article.version", { version: props.version }),
          text("site.article.checked", { date: formatDay(props.lastCheckedAt) }),
        ]
      : props.kind === "post"
        ? [formatDay(props.date), text("site.article.by", { author: props.author }), text("site.article.readingMinutes", { count: props.readingMinutes })]
        : [text("site.article.version", { version: props.version }), text("site.article.effective", { date: formatDay(props.effectiveFrom) })];
  return (
    <header data-article-header={props.kind} className="flex max-w-[68ch] flex-col">
      {props.kind === "learn" && (
        <nav aria-label={text("site.article.breadcrumb")} className="mb-4">
          <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0 text-[14px] leading-5 text-text-muted">
            <li>
              <Link to={props.learnHref}>{text("site.article.learn")}</Link>
            </li>
            <li aria-hidden="true">›</li>
            <li>
              <Link to={props.group.href}>{props.group.label}</Link>
            </li>
          </ol>
        </nav>
      )}
      <h1 className={h1}>{props.title}</h1>
      {props.kind !== "legal" && props.description && <p className={lead}>{props.description}</p>}
      <ul data-article-facts="" className="m-0 mt-5 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-[14px] leading-5 text-text-muted">
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
    </header>
  );
}

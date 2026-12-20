import { createElement } from "react";
import { Link } from "react-router";
import type { TocEntry } from "~/core/content/types";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { proseAnchors } from "~/site/blocks/Prose";
import type { LearnArticle } from "~/site/learn";
import { articleIcon, groupHref, groupOf } from "~/site/learn";
import { useCurrentAnchor } from "~/site/useCurrentAnchor";

/** Op deze pagina: In het kort, the subheadings, the two blocks and the sources, with where you are. */
export function ArticleToc({ toc }: { toc: TocEntry[] }) {
  const text = useText();
  const entries = [
    { id: proseAnchors.summary, label: text("site.article.summary") },
    ...toc.map((entry) =>
      entry.kind === "heading"
        ? { id: entry.id, label: entry.text }
        : { id: proseAnchors[entry.kind], label: text(entry.kind === "open" ? "site.article.open.title" : "site.article.kordis.title") },
    ),
    { id: "bronnen", label: text("site.article.sources.title") },
  ];
  const current = useCurrentAnchor(entries.map((entry) => entry.id));
  return (
    <nav data-article-toc="" aria-label={text("site.article.toc")}>
      <p className="m-0 mb-2 text-[13px] leading-5 font-semibold tracking-[0.04em] text-text-muted uppercase">{text("site.article.toc")}</p>
      <ol className="m-0 flex list-none flex-col border-l border-border-subtle p-0">
        {entries.map((entry) => (
          <li key={entry.id}>
            <a
              href={`#${entry.id}`}
              aria-current={current === entry.id ? "location" : undefined}
              className={cx(
                "-ml-px block border-l-2 py-1.5 pl-3 text-[14px] leading-5 no-underline transition-colors",
                current === entry.id ? "border-interactive font-medium text-interactive" : "border-transparent text-text-secondary hover:text-text-primary",
                focusRing,
              )}
            >
              {entry.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Over dit artikel: the topic, the reading time, the version, the day it was checked and the sources. */
export function ArticleFacts({ article }: { article: LearnArticle }) {
  const text = useText();
  const rows = [
    {
      label: text("site.article.facts.topic"),
      value: (
        <Link to={groupHref(article)} className="inline-flex items-center gap-1.5">
          {createElement(articleIcon(article), { className: "size-4", "aria-hidden": true })}
          {text(groupOf(article).label)}
        </Link>
      ),
    },
    { label: text("site.article.facts.reading"), value: text("site.article.readingMinutes", { count: article.readingMinutes }) },
    { label: text("site.article.facts.version"), value: article.meta.version },
    { label: text("site.article.facts.checked"), value: formatDay(article.meta.lastCheckedAt) },
    {
      label: text("site.article.facts.sources"),
      value: <a href="#bronnen">{text("site.article.facts.sourcesCount", { count: article.meta.sources.length })}</a>,
    },
  ];
  return (
    <section data-article-about="" className="rounded-xl border border-border-subtle bg-surface-raised p-5">
      <h2 className="m-0 text-[15px] leading-5 font-semibold">{text("site.article.facts.title")}</h2>
      <dl className="m-0 mt-3 flex flex-col divide-y divide-border-subtle">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-3 py-2 text-[14px] leading-5">
            <dt className="text-text-muted">{row.label}</dt>
            <dd className="m-0 text-right text-text-primary">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

import type { ReactNode } from "react";
import type { TocEntry } from "~/core/content/types";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { proseAnchors } from "~/core/content/Prose";
import { useCurrentAnchor } from "~/site/useCurrentAnchor";

/** Op deze pagina: In het kort, the subheadings, the two blocks and the sources, with where you are. */
export function ArticleToc({
  toc,
  summary = true,
  sources = true,
  label = true,
}: {
  toc: TocEntry[];
  summary?: boolean;
  sources?: boolean;
  /** Without its own label, inside a fold-out that already says Op deze pagina. */
  label?: boolean;
}) {
  const text = useText();
  const entries = [
    ...(summary ? [{ id: proseAnchors.summary, label: text("site.article.summary") }] : []),
    ...toc.map((entry) =>
      entry.kind === "heading"
        ? { id: entry.id, label: entry.text }
        : {
            id: proseAnchors[entry.kind],
            label: text(entry.kind === "open" ? "site.article.open.title" : "site.article.kordis.title"),
          },
    ),
    ...(sources ? [{ id: "bronnen", label: text("site.article.sources.title") }] : []),
  ];
  const current = useCurrentAnchor(entries.map((entry) => entry.id));
  return (
    <nav data-article-toc="" aria-label={text("site.article.toc")}>
      {label && <p className="m-0 mb-3 text-[15px] leading-6 font-semibold text-text-primary">{text("site.article.toc")}</p>}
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

/** The facts in the sidebar of an article or a post, as a list with lines (O.27): Over dit artikel, Over dit bericht. */
export function FactsBox({ title, rows, name }: { title: string; rows: Array<{ label: string; value: ReactNode }>; name: string }) {
  return (
    <section data-article-about={name} className="border-t border-border-subtle pt-5">
      <h2 className="m-0 text-[15px] leading-5 font-semibold">{title}</h2>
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

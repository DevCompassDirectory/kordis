import type { LearnSource } from "~/core/content/types";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";

/** The sources of an article: name, link and the day Kordis consulted it (A17 3, point 6). */
export function ArticleSources({ sources }: { sources: LearnSource[] }) {
  const text = useText();
  return (
    <section data-article-sources="" className="max-w-[68ch] border-t border-border-subtle pt-6">
      <h2 className="m-0 text-[19px] leading-[1.3] font-[650]">{text("site.article.sources.title")}</h2>
      <ol className="m-0 mt-3 flex list-decimal flex-col gap-2 pl-5 text-[15px] leading-[1.5] text-text-secondary">
        {sources.map((source) => (
          <li key={source.url} data-article-source="">
            <a href={source.url} rel="noreferrer">
              {source.name}
            </a>
            <span className="text-text-muted"> · {text("site.article.sources.consulted", { date: formatDay(source.consultedAt) })}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

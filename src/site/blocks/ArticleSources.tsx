import { ExternalLink } from "lucide-react";
import type { LearnSource } from "~/core/content/types";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";

/** The sources of an article: name, link and the day Kordis consulted it (A17 3, point 6). */
export function ArticleSources({ sources }: { sources: LearnSource[] }) {
  const text = useText();
  return (
    <section id="bronnen" data-article-sources="" className="max-w-[68ch] scroll-mt-24 border-t border-border-subtle pt-6">
      <h2 className="m-0 text-[19px] leading-[1.3] font-[650]">{text("site.article.sources.title")}</h2>
      <ol className="m-0 mt-3 flex list-decimal flex-col gap-2 pl-5 text-[15px] leading-[1.5] text-text-secondary">
        {sources.map((source) => (
          <li key={source.url} data-article-source="">
            {source.url.startsWith("/") ? (
              <a href={source.url}>{source.name}</a>
            ) : (
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.name}
                <ExternalLink className="ml-1 inline size-3.5 align-[-2px]" aria-hidden="true" />
                <span className="sr-only"> ({text("site.article.sources.newTab")})</span>
              </a>
            )}
            <span className="text-text-muted"> · {text("site.article.sources.consulted", { date: formatDay(source.consultedAt) })}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

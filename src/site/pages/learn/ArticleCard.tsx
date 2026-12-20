import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { ArticleCover } from "./ArticleCover";

export interface ArticleCardProps {
  title: string;
  summary: string;
  /** The day it was last checked, for Leren. */
  checkedAt: string;
  readingMinutes: number;
  href: string;
  /** The group, already a text, with its icon. */
  topic: string;
  icon: LucideIcon;
  seed: string;
  featured?: boolean;
}

/**
 * An article as a card (COMPONENTS 7.3): a drawn picture, the group, the title, a sentence, the reading
 * time and the day it was last checked (A16 3). Featured: large, the picture beside the text.
 */
export function ArticleCard({ title, summary, checkedAt, readingMinutes, href, topic, icon, seed, featured = false }: ArticleCardProps) {
  const text = useText();
  return (
    <Link
      to={href}
      data-article-card=""
      data-featured={featured ? "" : undefined}
      className={cx(
        "group flex h-full flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface-raised text-inherit no-underline transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-border-strong motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        featured && "md:grid md:grid-cols-[1.1fr_1fr]",
        focusRing,
      )}
    >
      <div className={cx("p-3", featured ? "md:p-4" : "pb-0")}>
        <ArticleCover icon={icon} seed={seed} size={featured ? "large" : "card"} />
      </div>
      <div className={cx("flex flex-1 flex-col p-5", featured && "md:justify-center md:p-8")}>
        <p className="m-0 flex flex-wrap items-center gap-2 text-[13px] leading-5 font-medium text-interactive">
          {featured && (
            <span data-featured-label="" className="rounded-full bg-interactive px-2.5 py-0.5 text-[12px] text-on-interactive">
              {text("site.learn.featured")}
            </span>
          )}
          <span>{topic}</span>
        </p>
        <h3 className={cx("m-0 mt-2 font-[650] text-text-primary group-hover:text-interactive", featured ? "text-[clamp(22px,2.4vw,30px)] leading-[1.2]" : "text-[18px] leading-[1.3]")}>
          {title}
        </h3>
        <p className={cx("m-0 mt-2 flex-1 text-text-secondary", featured ? "text-[16px] leading-[1.6]" : "text-[15px] leading-[1.55]")}>{summary}</p>
        <p className="m-0 mt-4 flex items-center justify-between gap-3 text-[13px] leading-5 text-text-muted">
          <span>
            {text("site.article.readingMinutes", { count: readingMinutes })} · {text("site.article.checked", { date: formatDay(checkedAt) })}
          </span>
          {featured && (
            <span className="hidden items-center gap-1 font-medium text-interactive md:inline-flex">
              {text("site.learn.read")} <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          )}
        </p>
      </div>
    </Link>
  );
}

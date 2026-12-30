import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { ArticleCover } from "./ArticleCover";

export interface ArticleCardProps {
  title: string;
  summary: string;
  /** The line under the text: reading time and the day it was checked (an explanation) or posted (a post). */
  facts: string;
  href: string;
  /** The category, already a text. */
  topic: string;
  icon: LucideIcon;
  seed: string;
  /** The newest article at the top of Backstage: large, with a picture beside the text. */
  featured?: boolean;
  /** The picture of a featured article: the window of its example from the app. Without it, the drawn cover. */
  media?: ReactNode;
  /** The label of a featured article: Nieuwste. */
  featuredLabel?: string;
  /** The words of the link on a featured article. */
  readLabel?: string;
}

/**
 * An article or a post (COMPONENTS 7.3, O.27). Featured: a white card with a thin line, the picture beside the
 * text. Otherwise a row under a line, without a picture: the category, the title, a sentence and the facts.
 * Nine of the same pictures read as a template (the Taste check of 30-12), so only the large one has one.
 */
export function ArticleCard({ title, summary, facts, href, topic, icon, seed, featured = false, media, featuredLabel, readLabel }: ArticleCardProps) {
  const text = useText();
  if (!featured) {
    return (
      <Link
        to={href}
        data-article-card=""
        className={cx(
          "group grid gap-x-10 gap-y-1.5 rounded-sm border-t border-border-subtle py-6 text-inherit no-underline md:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]",
          focusRing,
        )}
      >
        <p className="m-0 text-[14px] leading-6 font-medium text-interactive">{topic}</p>
        <div className="min-w-0">
          <h3 className="m-0 text-[19px] leading-[1.35] font-[650] text-text-primary group-hover:text-interactive">{title}</h3>
          <p className="m-0 mt-1.5 max-w-[62ch] text-[15px] leading-[1.6] text-text-secondary">{summary}</p>
          <p className="m-0 mt-2.5 text-[13px] leading-5 text-text-muted tabular-nums">{facts}</p>
        </div>
      </Link>
    );
  }
  return (
    <Link
      to={href}
      data-article-card=""
      data-featured=""
      className={cx(
        "group grid overflow-hidden rounded-2xl border border-border-subtle bg-surface-raised text-inherit no-underline transition-[border-color] duration-200 hover:border-border-strong motion-reduce:transition-none md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]",
        focusRing,
      )}
    >
      {/* On a phone the picture would push the title far down: the text comes first, without a picture. */}
      <div className="hidden min-w-0 bg-surface-tint p-6 md:block">{media ?? <ArticleCover icon={icon} seed={seed} size="large" />}</div>
      <div className="flex flex-col justify-center p-6 md:p-8">
        <p className="m-0 flex flex-wrap items-center gap-2 text-[14px] leading-5 font-medium text-interactive">
          <span data-featured-label="" className="rounded-full bg-interactive px-2.5 py-0.5 text-[12px] whitespace-nowrap text-on-interactive">
            {featuredLabel ?? text("site.blog.latest")}
          </span>
          <span>{topic}</span>
        </p>
        <h3 className="m-0 mt-3 text-[clamp(24px,2.4vw,32px)] leading-[1.2] font-[650] text-text-primary group-hover:text-interactive">{title}</h3>
        <p className="m-0 mt-3 text-[16px] leading-[1.6] text-text-secondary">{summary}</p>
        <p className="m-0 mt-5 flex flex-wrap items-center justify-between gap-3 text-[13px] leading-5 text-text-muted tabular-nums">
          <span>{facts}</span>
          <span className="inline-flex items-center gap-1 font-medium text-interactive">
            {readLabel ?? text("site.blog.read")} <ArrowRight className="size-4" aria-hidden="true" />
          </span>
        </p>
      </div>
    </Link>
  );
}

import { useSyncExternalStore } from "react";
import { Link } from "react-router";
import { isStale } from "~/core/content/stale";
import { useText } from "~/core/i18n/useText";
import { InlineNotice } from "~/core/ui";

export interface StaleNoticeProps {
  /** The day the article was checked, or the day the post was published. */
  since: string;
  kind: "learn" | "post";
  /** For a post: where the current explanation is. */
  learnHref?: string;
  /** Whether it was already stale when the page was built, so the prerendered page shows it too. */
  staleAtBuild?: boolean;
}

/**
 * A line at the top when half a year has passed (A16 8, A17 5, A22-A23 3). The page is built in advance,
 * so the browser looks again at today's date after loading: the line also appears without a new deploy.
 */
const subscribe = () => () => {};

export function StaleNotice({ since, kind, learnHref, staleAtBuild }: StaleNoticeProps) {
  const text = useText();
  // While building and hydrating: the answer at build time. Then today's date in the browser.
  const stale = useSyncExternalStore(subscribe, () => isStale(since), () => staleAtBuild ?? false);
  if (!stale) return null;
  return (
    <div data-stale={kind}>
      <InlineNotice
        title={text(kind === "learn" ? "site.article.stale.learn" : "site.article.stale.post")}
        body={kind === "post" && learnHref ? <Link to={learnHref}>{text("site.article.stale.post.link")}</Link> : undefined}
      />
    </div>
  );
}

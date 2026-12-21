import { learnTitle, type LearnSlug } from "~/core/content/learnIndex";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { focusRing } from "~/core/ui";

export interface HelpLinkProps {
  article: LearnSlug;
}

/**
 * A link to an article in Uitleg (COMPONENTS 4.12, ARCHITECTUUR 3.56). It lives in core/content, not in
 * core/patterns: a pattern may not read the articles or the routes. It opens in a new tab, so what
 * someone typed stays. An article that is not published shows nothing.
 */
export function HelpLink({ article }: HelpLinkProps) {
  const text = useText();
  const title = learnTitle(article);
  if (!title) return null;
  return (
    <a
      href={href("blogPost", { slug: article })}
      target="_blank"
      rel="noopener"
      className={`rounded-sm text-[14px] text-text-secondary underline underline-offset-2 hover:text-text-primary ${focusRing}`}
    >
      {text("common.help.link", { title })}
    </a>
  );
}

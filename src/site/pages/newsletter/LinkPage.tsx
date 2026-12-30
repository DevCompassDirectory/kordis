import type { ReactNode } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import { SiteFrame } from "~/site/frame/SiteFrame";

/**
 * The frame of the two link pages of the newsletter (D6, D7, O.31): in the header and footer of the site, centred
 * like a system page, with the drawing of the back door above the title, and the way to Backstage under it.
 */
export function LinkPage({ page, title, art, children }: { page: string; title: string; art: ReactNode; children: ReactNode }) {
  const text = useText();
  return (
    <SiteFrame page={page}>
      <div data-newsletter-page className="mx-auto flex max-w-[34rem] flex-col items-center px-5 py-12 text-center md:py-20">
        <title>{text("site.meta.title", { page: title })}</title>
        {art}
        <h1 className="m-0 text-[clamp(1.9rem,3.6vw,2.6rem)] leading-[1.12] font-semibold tracking-[-0.022em] text-balance">{title}</h1>
        <div className="mt-4 flex w-full flex-col items-center gap-5">{children}</div>
        <Link
          to={href("blog")}
          className={cx("mt-6 rounded-sm text-[15px] font-semibold text-interactive no-underline hover:text-interactive-hover", focusRing)}
        >
          {text("site.newsletter.link.back")}
        </Link>
      </div>
    </SiteFrame>
  );
}

export type LinkState = "busy" | "done" | "expired" | "invalid" | "failed";

/** The code of a function as the state of a link page. */
export function linkState(code: string): LinkState {
  if (code === "token_expired") return "expired";
  if (code === "token_invalid" || code === "token_used" || code === "token_revoked") return "invalid";
  return "failed";
}

import type { ReactNode } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import { SiteFrame } from "~/site/frame/SiteFrame";

/** The frame of the two link pages of the newsletter: a card in the middle, and the way to Backstage. */
export function LinkPage({ page, title, children }: { page: string; title: string; children: ReactNode }) {
  const text = useText();
  return (
    <SiteFrame page={page}>
      <div className="mx-auto flex max-w-[560px] flex-col gap-6 px-5 py-16 md:py-24">
        <div className="rounded-xl border border-border-subtle bg-surface-raised p-6 shadow-sm md:p-8">
          <h1 className="m-0 text-[28px] leading-[1.2] font-[650]">{title}</h1>
          <div className="mt-4 flex flex-col gap-5">{children}</div>
        </div>
        <Link to={href("blog")} className={cx("self-start rounded-sm text-[15px] font-semibold no-underline", focusRing)}>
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

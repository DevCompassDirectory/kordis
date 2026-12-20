import type { ReactNode } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing, Wordmark } from "~/core/ui";

export interface AuthFrameProps {
  /** On <main>: the code of the page, for the tests. */
  page: string;
  /** Where the word mark and the link back lead: Home of the site. */
  siteHref: string;
  children: ReactNode;
}

/**
 * The frame of group C (COMPONENTS 5.1): the word mark, one narrow column, and the link back to the
 * site. No menu: someone here wants to get in, nothing else. It counts no visit (ARCHITECTUUR 3.31).
 */
export function AuthFrame({ page, siteHref, children }: AuthFrameProps) {
  const text = useText();
  return (
    <div className="flex min-h-dvh flex-col bg-surface-sunken">
      <header className="mx-auto flex w-full max-w-[1120px] items-center justify-between px-6 py-5">
        <Wordmark to={siteHref} />
        <Link to={siteHref} className={cx("rounded-sm text-[14px] font-medium text-text-secondary hover:text-text-primary", focusRing)}>
          {text("auth.frame.back")}
        </Link>
      </header>
      <main id="inhoud" data-page={page} className="flex flex-1 flex-col items-center justify-center px-4 pb-16 sm:px-6">
        <div className="w-full max-w-[420px] rounded-xl border border-border-subtle bg-surface p-6 shadow-sm sm:p-8">{children}</div>
      </main>
    </div>
  );
}

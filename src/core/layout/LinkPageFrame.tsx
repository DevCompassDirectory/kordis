import "~/core/i18n/links";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing, Wordmark } from "~/core/ui";

export interface LinkPageFrameProps {
  /** The code of the page, such as D1, for the tests. */
  page: string;
  /** The name of whoever is logged in, in the header. */
  signedInAs?: string | null;
  /** The one action, at the bottom and on a phone fixed in view (D00 2). */
  action?: ReactNode;
  children: ReactNode;
}

/**
 * The frame of a page opened from a link (D00 2, COMPONENTS 5.3): a narrow header with the word mark
 * and the name of whoever is logged in, no menu of the site or the app, and a footer about Kordis.
 * The browser does not pass the address, with its token, on to other sites (D00 5).
 */
export function LinkPageFrame({ page, signedInAs, action, children }: LinkPageFrameProps) {
  const text = useText();
  const footerLink = cx("rounded-sm text-[14px] font-medium text-text-secondary underline-offset-2 hover:text-text-primary", focusRing);
  return (
    <div data-page={page} data-frame="link" className="flex min-h-dvh flex-col bg-surface-sunken">
      <meta name="referrer" content="no-referrer" />
      <header className="border-b border-border-subtle bg-surface">
        <div className="mx-auto flex h-14 w-full max-w-[640px] items-center justify-between gap-4 px-5">
          <Wordmark to={href("home")} />
          {signedInAs && <span className="truncate text-[14px] text-text-secondary">{signedInAs}</span>}
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col px-5 py-8 sm:py-12">
        <div className="rounded-xl border border-border-subtle bg-surface p-6 shadow-sm sm:p-8">
          {children}
          {action && (
            <div
              data-link-action
              className="sticky bottom-0 -mx-6 mt-8 border-t border-border-subtle bg-surface px-6 py-4 sm:static sm:mx-0 sm:border-0 sm:p-0"
            >
              {action}
            </div>
          )}
        </div>
      </main>
      <footer className="border-t border-border-subtle">
        <div className="mx-auto flex w-full max-w-[640px] flex-col gap-3 px-5 py-6">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("link.footer.what")}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link to={href("forWorkers")} className={footerLink}>
              {text("link.footer.workers")}
            </Link>
            <Link to={href("privacy")} className={footerLink}>
              {text("link.footer.privacy")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

import "~/core/i18n/links";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing, Wordmark } from "~/core/ui";
import { StickyActionBar } from "./StickyActionBar";

export interface LinkPageFrameProps {
  /** The code of the page, such as D1, for the tests. */
  page: string;
  /** The name of whoever is logged in, in the header. */
  signedInAs?: string | null;
  /** The one action, at the bottom and on a phone fixed in view (D00 2), in the bar of the app (O.31). */
  action?: ReactNode;
  /** On the left of the bar: what stands, such as 1 van 3 shifts beantwoord. */
  actionSummary?: { strong: ReactNode; muted?: ReactNode };
  /**
   * 1040 pixels without the card around the content, for a job or a document that opens with the head of an
   * invitation and two columns (D.8, ARCHITECTUUR 3.140). The states of the link (expired, used) keep the card.
   */
  wide?: boolean;
  /**
   * Narrow, but without the card around it: for content that brings its own cards on the paper, such as a document
   * to sign (O.34), so there is never a card in a card. The states of the link keep the card.
   */
  bare?: boolean;
  children: ReactNode;
}

/**
 * The frame of a page opened from a link (D00 2, COMPONENTS 5.3, O.31): a narrow header on paper with the word
 * mark and the name of whoever is logged in, no menu of the site or the app, the content in a white card with a
 * thin line and no shadow, the action in the StickyActionBar, and a footer with the line of the site.
 * The browser does not pass the address, with its token, on to other sites (D00 5).
 */
export function LinkPageFrame({ page, signedInAs, action, actionSummary, wide = false, bare = false, children }: LinkPageFrameProps) {
  const card = !wide && !bare;
  const text = useText();
  const width = wide ? "max-w-[1040px]" : "max-w-[640px]";
  const footerLink = cx("rounded-sm text-[14px] font-medium text-text-secondary underline-offset-2 hover:text-text-primary", focusRing);
  return (
    <div data-page={page} data-frame="link" className="flex min-h-dvh flex-col bg-surface-ground">
      <meta name="referrer" content="no-referrer" />
      <header className="border-b border-border-subtle bg-surface-ground">
        <div className={cx("mx-auto flex h-14 w-full items-center justify-between gap-4 px-5", width)}>
          <Wordmark to={href("home")} />
          {signedInAs && <span className="truncate text-[14px] text-text-secondary">{signedInAs}</span>}
        </div>
      </header>
      <main className={cx("mx-auto flex w-full flex-1 flex-col px-5", width, wide ? "py-5 sm:py-8" : "py-8 sm:py-12")}>
        <div data-link-card={card ? "" : undefined} className={card ? "rounded-[16px] border border-border-subtle bg-surface p-6 sm:p-8" : "min-w-0"}>
          {children}
        </div>
        {action && (
          <StickyActionBar summary={actionSummary} wide="static">
            <div data-link-action className="contents">
              {action}
            </div>
          </StickyActionBar>
        )}
      </main>
      <footer className="border-t border-border-subtle">
        <div className={cx("mx-auto flex w-full flex-col gap-3 px-5 py-6", width)}>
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

import { type ReactNode, useEffect } from "react";
import { useLocation } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { trackPage } from "~/site/analytics";
import { BackToTop } from "./BackToTop";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** The anchor of the content, for the link Naar de inhoud. Reserved in an article (core/content/compile.ts). */
export const MAIN_ID = "inhoud";

export interface SiteFrameProps {
  children: ReactNode;
  /** The name of the page on <main>, for the tests and the check of the build. */
  page?: string;
  /** The page fills the screen between the header and the footer, for the system pages. */
  fill?: boolean;
  /** Count the visit (ARCHITECTUUR 3.31). Not for the pages of logging in. */
  count?: boolean;
}

/** The header, the page, and the footer (COMPONENTS 7.1), and the own count of visits (ARCHITECTUUR 3.31). */
export function SiteFrame({ children, page, fill = false, count = true }: SiteFrameProps) {
  const text = useText();
  const { pathname } = useLocation();
  useEffect(() => {
    if (count) trackPage(pathname);
  }, [pathname, count]);
  return (
    <div className={fill ? "flex min-h-dvh flex-col" : undefined}>
      {/* The first stop of the keyboard: straight to the content, past the menu (ARCHITECTUUR 3.33). */}
      <a
        href={`#${MAIN_ID}`}
        className={cx(
          "sr-only rounded-md bg-surface px-4 py-2 text-[14.5px] font-medium text-text-primary no-underline focus:not-sr-only focus:fixed focus:px-4 focus:py-2 focus:top-3 focus:left-3 focus:z-50",
          focusRing,
        )}
      >
        {text("site.nav.skip")}
      </a>
      <SiteHeader />
      <main id={MAIN_ID} tabIndex={-1} data-page={page} className={cx("outline-none", fill && "flex flex-1 flex-col justify-center")}>
        {children}
      </main>
      <SiteFooter />
      <BackToTop />
    </div>
  );
}

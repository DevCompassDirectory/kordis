import { type ReactNode, useEffect } from "react";
import { useLocation } from "react-router";
import { trackPage } from "~/site/analytics";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export interface SiteFrameProps {
  children: ReactNode;
  /** The name of the page on <main>, for the tests and the check of the build. */
  page?: string;
}

/** The header, the page, and the footer (COMPONENTS 7.1), and the own count of visits (ARCHITECTUUR 3.31). */
export function SiteFrame({ children, page }: SiteFrameProps) {
  const { pathname } = useLocation();
  useEffect(() => trackPage(pathname), [pathname]);
  return (
    <>
      <SiteHeader />
      <main data-page={page}>{children}</main>
      <SiteFooter />
    </>
  );
}

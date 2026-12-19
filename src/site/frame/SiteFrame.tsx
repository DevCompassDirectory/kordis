import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export interface SiteFrameProps {
  children: ReactNode;
  /** The name of the page on <main>, for the tests and the check of the build. */
  page?: string;
}

/** The header, the page, and the footer (COMPONENTS 7.1). The consent notice joins with its own step. */
export function SiteFrame({ children, page }: SiteFrameProps) {
  return (
    <>
      <SiteHeader />
      <main data-page={page}>{children}</main>
      <SiteFooter />
    </>
  );
}

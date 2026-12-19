import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export interface SiteFrameProps {
  children: ReactNode;
}

/** The header, the page, and the footer (COMPONENTS 7.1). The consent notice joins with its own step. */
export function SiteFrame({ children }: SiteFrameProps) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}

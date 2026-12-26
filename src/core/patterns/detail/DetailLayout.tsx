import type { ReactNode } from "react";
import { cx } from "~/core/ui";

export interface DetailLayoutProps {
  /** The work: the tabs and what is in them. */
  children: ReactNode;
  /** The narrow column on the right: a PropertiesPanel. On a phone it stands under the work. */
  aside?: ReactNode;
  /** 300 pixels instead of 260, for a column with people and buttons such as Inhuur (D.7b). */
  wide?: boolean;
  /**
   * Below 1024 pixels the column stands above the work instead of under it, for properties you need first,
   * such as the contact of a person in the network (E12). Only the order on screen changes.
   */
  asideFirstOnPhone?: boolean;
}

/** The two columns of a detail page (KORDIS-DESIGN 11.4): the work, and 260 pixels of properties on the right. */
export function DetailLayout({
  children,
  aside,
  wide = false,
  asideFirstOnPhone = false,
}: DetailLayoutProps) {
  if (!aside) return <div className="min-w-0">{children}</div>;
  return (
    <div
      data-detail-layout=""
      className={
        wide
          ? "grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_300px]"
          : "grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_260px]"
      }
    >
      <div className="min-w-0">{children}</div>
      {/* The work stays first in the page, so the keyboard reaches it first on a laptop. */}
      <aside
        className={cx("min-w-0", asideFirstOnPhone && "max-lg:order-first")}
      >
        {aside}
      </aside>
    </div>
  );
}

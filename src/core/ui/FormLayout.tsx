import type { ReactNode } from "react";
import { cx } from "./focus";

export interface FormLayoutProps {
  /** Two columns from 700 pixels on, one on a phone (O.7, .fgrid in the proef). Default: one. */
  columns?: 1 | 2;
  className?: string;
  children: ReactNode;
}

/**
 * The fields of a form, at most 760 wide (KORDIS-DESIGN 4.5, O.7). In two columns a field that needs the whole
 * width stands in a FormWide.
 */
export function FormLayout({ columns = 1, className, children }: FormLayoutProps) {
  return (
    <div
      data-form-layout={columns}
      className={cx("grid w-full max-w-[760px] gap-4", columns === 2 && "sm:grid-cols-2 sm:items-start", className)}
    >
      {children}
    </div>
  );
}

/** A field over both columns of a FormLayout, such as Omschrijving. */
export function FormWide({ children }: { children: ReactNode }) {
  return <div className="min-w-0 sm:col-span-2">{children}</div>;
}

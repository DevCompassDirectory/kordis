import type { ReactNode } from "react";
import { cx } from "./focus";

export interface CardProps {
  title?: string;
  action?: ReactNode;
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}

// KORDIS-DESIGN 4.4, with --elevation-sm in place of the shadow (COMPONENTS 2).
export function Card({ title, action, footer, className, children }: CardProps) {
  return (
    <section className={cx("rounded-lg border border-border-subtle bg-surface-raised shadow-sm", className)}>
      {(title || action) && (
        <header className="flex items-center gap-3 border-b border-border-subtle px-5 py-4">
          {title && <h3 className="m-0 flex-1 text-[17px] leading-[26px] font-medium">{title}</h3>}
          {action}
        </header>
      )}
      <div className="p-5">{children}</div>
      {footer && <footer className="flex items-center gap-2 border-t border-border-subtle px-5 py-3">{footer}</footer>}
    </section>
  );
}

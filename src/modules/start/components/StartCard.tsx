// The card of a block on the Startpunt (O.43): a heading with its ?, and a choice or a button on the right.
import type { ReactNode } from "react";

export function StartCard({
  name,
  title,
  tip,
  action,
  footer,
  children,
}: {
  name: string;
  title: string;
  tip?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const id = `start-${name}`;
  return (
    // Not clipped: the ? of the heading opens over the edge.
    <section aria-labelledby={id} data-start={name} className="flex min-w-0 flex-col rounded-[14px] border border-border-subtle bg-surface-raised">
      <header className="flex min-h-[54px] flex-wrap items-center gap-x-3 gap-y-2 border-b border-border-subtle px-4 py-2">
        <span className="flex min-w-0 flex-none items-center gap-1.5">
          <h2 id={id} className="m-0 text-[14px] leading-5 font-semibold">
            {title}
          </h2>
          {tip}
        </span>
        {action && <div className="ml-auto flex-none">{action}</div>}
      </header>
      {children}
      {footer && <footer className="mt-auto flex items-center justify-between gap-3 border-t border-border-subtle px-4 py-2.5">{footer}</footer>}
    </section>
  );
}

import type { ReactNode } from "react";

/**
 * The bar at the bottom on a phone, for the one handling of a page (COMPONENTS 5.2). Only PageShell
 * places it; a page never does.
 */
export function StickyActionBar({ children }: { children: ReactNode }) {
  return (
    <div
      data-sticky-action=""
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border-subtle bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden"
    >
      {children}
    </div>
  );
}

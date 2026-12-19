import type { ReactNode } from "react";
import { cx, focusRing } from "./focus";

export interface DisclosureProps {
  summary: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}

/** Something that folds open and shut: a native details element, so Enter and Space work as everywhere. */
export function Disclosure({ summary, defaultOpen = false, children }: DisclosureProps) {
  return (
    <details open={defaultOpen} className="group">
      <summary
        className={cx(
          "flex cursor-pointer list-none items-center gap-2 rounded-sm text-[14px] leading-[22px] font-medium [&::-webkit-details-marker]:hidden",
          focusRing,
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className="size-3 flex-none text-text-muted transition-transform duration-[120ms] ease-out group-open:rotate-90"
        >
          <path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        {summary}
      </summary>
      <div className="pt-2 pl-5 text-[14px] leading-[22px] text-text-secondary">{children}</div>
    </details>
  );
}

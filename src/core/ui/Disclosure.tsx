import type { ReactNode } from "react";
import { cx, focusRing } from "./focus";

export interface DisclosureProps {
  summary: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
  /** The content without the indent under the chevron, so it lines up with the summary's left edge. */
  flush?: boolean;
}

/**
 * An explanation that folds open and shut, such as why a question is asked: a native details element, so
 * Enter and Space work as everywhere. It is for a sentence or two, never for a list: a list folds with
 * Accordion, which is a card that lines up with the cards around it (ARCHITECTUUR 3.102). The content
 * keeps the colour of the text around it; a quieter line gives itself its colour.
 */
export function Disclosure({
  summary,
  defaultOpen = false,
  children,
  flush = false,
}: DisclosureProps) {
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
          <path
            d="M4.5 2.5 8 6l-3.5 3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
        {summary}
      </summary>
      <div
        data-disclosure-content=""
        className={cx("pt-2 text-[14px] leading-[22px]", !flush && "pl-5")}
      >
        {children}
      </div>
    </details>
  );
}

import type { ReactNode } from "react";
import { cx, focusRing } from "./focus";

export interface AccordionProps {
  /** The items, each an AccordionItem. */
  children: ReactNode;
}

export interface AccordionItemProps {
  /** What the item is: a name, bold. */
  title: ReactNode;
  /** One quiet line under the title, such as the period and the place. */
  meta?: ReactNode;
  /** On the right of the closed row: what asks for attention, such as 2 wachten op jou. */
  aside?: ReactNode;
  defaultOpen?: boolean;
  /** What folds open: the details and the way on. */
  children: ReactNode;
}

/**
 * A list where each item folds open (ARCHITECTUUR 3.102): closed it is one tidy row, open it shows the
 * details and the way on. Each item is a native details element, so Enter and Space work as everywhere.
 */
export function Accordion({ children }: AccordionProps) {
  return (
    <ul data-accordion="" className="m-0 list-none overflow-hidden rounded-lg border border-border-subtle bg-surface-raised p-0">
      {children}
    </ul>
  );
}

export function AccordionItem({ title, meta, aside, defaultOpen = false, children }: AccordionItemProps) {
  return (
    <li className="border-b border-border-subtle last:border-b-0">
      <details open={defaultOpen} className="group">
        <summary
          className={cx(
            "grid cursor-pointer list-none grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-3.5 hover:bg-surface-sunken [&::-webkit-details-marker]:hidden",
            focusRing,
            "focus-visible:-outline-offset-2",
          )}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 12 12"
            className="size-3 flex-none text-text-muted transition-transform duration-[120ms] ease-out group-open:rotate-90"
          >
            <path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-[15px] leading-[22px] font-medium">{title}</span>
            {meta && <span className="truncate text-[13px] leading-5 text-text-secondary tabular-nums">{meta}</span>}
          </span>
          {aside ? <span className="justify-self-end">{aside}</span> : <span />}
        </summary>
        <div className="border-t border-border-subtle bg-surface px-4 pt-2 pb-4 sm:pl-10">{children}</div>
      </details>
    </li>
  );
}

/** A small count with a word, for the aside: neutral, never green or orange. */
export function AccordionCount({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-full border border-border-default bg-surface px-2 py-0.5 text-[12px] leading-4 font-medium whitespace-nowrap tabular-nums">
      {children}
    </span>
  );
}

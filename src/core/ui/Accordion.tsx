import { isValidElement, type ReactNode } from "react";
import { cx, focusRing } from "./focus";

export interface AccordionProps {
  /** The items, each an AccordionItem. */
  children: ReactNode;
  /** Each item a card of its own, with room between them, as the days of Inhuur (D.7b). */
  separate?: boolean;
  /** Without its own border, for a list that is the body of a Card, as Wat er binnenkwam (U.9). */
  bare?: boolean;
}

export interface AccordionItemProps {
  /** What the item is: a name, bold. */
  title: ReactNode;
  /** One quiet line under the title, such as the period and the place. */
  meta?: ReactNode;
  /** On the right of the closed row: what asks for attention, such as 2 wachten op jou. */
  aside?: ReactNode;
  /**
   * The aside stays on the title line, at the right, at every width. Without it a phone puts the aside under
   * the title, so words such as 2 wachten op jou never squeeze the title (rule 11). A count of a number alone,
   * `<AccordionCount>{3}</AccordionCount>`, stays on the line by itself; pass this for another short aside.
   */
  asideInline?: boolean;
  defaultOpen?: boolean;
  /** Told when the item opens or closes, such as to fetch only what an open item shows. */
  onToggle?: (open: boolean) => void;
  /** What folds open: the details and the way on. */
  children: ReactNode;
  /**
   * The open part without its padding, for a `List bare` whose rows run from edge to edge, such as a list
   * that is folded away (Afgewezen en geannuleerd). The rows give themselves their padding.
   */
  flush?: boolean;
}

/**
 * A list where each item folds open (ARCHITECTUUR 3.102): closed it is one tidy row, open it shows the
 * details and the way on. Each item is a native details element, so Enter and Space work as everywhere.
 */
export function Accordion({ children, separate = false, bare = false }: AccordionProps) {
  return (
    <ul
      data-accordion=""
      className={
 bare
          ? "m-0 list-none p-0"
          : separate
          ? "m-0 flex list-none flex-col gap-2 p-0 [&>li]:overflow-hidden [&>li]:rounded-lg [&>li]:border [&>li]:border-border-subtle [&>li]:bg-surface-raised [&>li]:shadow-sm"
          : "m-0 list-none overflow-hidden rounded-lg border border-border-subtle bg-surface-raised p-0"
      }
    >
      {children}
    </ul>
  );
}

export function AccordionItem({
  title,
  meta,
  aside,
  asideInline,
  defaultOpen = false,
  onToggle,
  children,
  flush = false,
}: AccordionItemProps) {
  const inline = asideInline ?? isNumberCount(aside);
  return (
    <li className="border-b border-border-subtle last:border-b-0">
      <details
        open={defaultOpen}
        className="group"
        onToggle={
          onToggle
            ? (event) =>
                onToggle((event.currentTarget as HTMLDetailsElement).open)
            : undefined
        }
      >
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
            className="row-span-2 size-3 flex-none self-start mt-[5px] text-text-muted sm:row-span-1 sm:self-center sm:mt-0 transition-transform duration-[120ms] ease-out group-open:rotate-90"
          >
            <path
              d="M4.5 2.5 8 6l-3.5 3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
          <span className="flex min-w-0 flex-col gap-0.5">
            {/* On a phone the title and meta wrap instead of being cut, and the aside goes under them (D.7),
                unless it is a short one that stays on the title line (asideInline). */}
            <span className="text-[14px] leading-[22px] font-semibold [overflow-wrap:anywhere] sm:truncate">
              {title}
            </span>
            {meta && (
              <span className="text-[13px] leading-5 text-text-secondary tabular-nums [overflow-wrap:anywhere] sm:truncate">
                {meta}
              </span>
            )}
          </span>
          {aside ? (
            <span
              data-accordion-aside={inline ? "inline" : ""}
              className={
                inline
                  ? // On the first line of the title on a phone, also when the title wraps; centred from 560.
                    "col-start-3 row-start-1 flex self-start justify-self-end sm:self-center"
                  : "col-start-2 mt-1 justify-self-start sm:col-start-3 sm:row-start-1 sm:mt-0 sm:justify-self-end"
              }
            >
              {aside}
            </span>
          ) : (
            <span className="max-sm:hidden" />
          )}
        </summary>
        <div
          data-accordion-content=""
          className={cx(
            "border-t border-border-subtle bg-surface",
            !flush && "px-4 pt-2 pb-4 sm:pl-10",
          )}
        >
          {children}
        </div>
      </details>
    </li>
  );
}

/** Whether the aside is an AccordionCount of a number alone, such as the 3 next to Eerder. */
function isNumberCount(aside: ReactNode): boolean {
  if (!isValidElement<{ children?: ReactNode }>(aside)) return false;
  if (aside.type !== AccordionCount) return false;
  const count = aside.props.children;
  return (
    typeof count === "number" ||
    (typeof count === "string" && /^\d+$/.test(count.trim()))
  );
}

/**
 * A small count with a word, for the aside: neutral, never green or orange. A number alone stays on the
 * title line at every width; a count with words goes under the title on a phone.
 */
export function AccordionCount({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-full border border-border-default bg-surface px-2 py-0.5 text-[12px] leading-4 font-medium whitespace-nowrap tabular-nums">
      {children}
    </span>
  );
}

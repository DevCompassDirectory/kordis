import { createContext, type CSSProperties, isValidElement, type ReactNode, useContext } from "react";
import { cx, focusRing } from "./focus";

export interface AccordionColumn {
  /** The name of the column in the head, such as Periode. */
  label: ReactNode;
  /** A ? after the name (an InfoTip or HelpTip from the module). */
  tip?: ReactNode;
}

export interface AccordionProps {
  /** The items, each an AccordionItem. */
  children: ReactNode;
  /** Each item a card of its own, with room between them, as the days of Inhuur (D.7b). */
  separate?: boolean;
  /** Without its own border, for a list that is the body of a Card, as Wat er binnenkwam (U.9). */
  bare?: boolean;
  /**
   * list: a head with the names of the columns and each row in fixed columns, as .plist in the proef
   * (Projecten). rows: flat rows in a card where hover only colours the title, as .party in the proef.
   */
  variant?: "list" | "rows";
  /** For list: the columns after the first, the title. */
  columns?: AccordionColumn[];
  /** For list: the grid of the title and the columns from 560 on, such as "minmax(0,1.6fr) 96px 150px". */
  template?: string;
  /** For list: the name of the first column, the title. */
  titleLabel?: ReactNode;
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
  /**
   * Before the title: a tick or an avatar. It stands outside the summary, so a click on it never folds the
   * row open or shut.
   */
  lead?: ReactNode;
  /** How wide the lead is: a tick (18), an avatar (32), or a tick and an avatar (56, O.49b). */
  leadSize?: "check" | "avatar" | "both";
  /** For a list: the cells after the title, one per column. */
  cells?: ReactNode[];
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

type Variant = "card" | "list" | "rows";
const AccordionKind = createContext<Variant>("card");

const leadWidth = { check: "w-[18px]", avatar: "w-8", both: "w-14" } as const;

/**
 * A list where each item folds open (ARCHITECTUUR 3.102): closed it is one tidy row, open it shows the
 * details and the way on. Each item is a native details element, so Enter and Space work as everywhere.
 */
export function Accordion({
  children,
  separate = false,
  bare = false,
  variant,
  columns,
  template,
  titleLabel,
}: AccordionProps) {
  const kind: Variant = variant ?? "card";
  const list = (
    <ul
      data-accordion={variant ?? ""}
      className={
        bare || variant === "list"
          ? "m-0 list-none p-0"
          : separate
            ? "m-0 flex list-none flex-col gap-2 p-0 [&>li]:overflow-hidden [&>li]:rounded-xl [&>li]:border [&>li]:border-border-subtle [&>li]:bg-surface"
            : "m-0 list-none overflow-hidden rounded-xl border border-border-subtle bg-surface p-0"
      }
    >
      {children}
    </ul>
  );
  if (variant !== "list") return <AccordionKind.Provider value={kind}>{list}</AccordionKind.Provider>;
  return (
    <AccordionKind.Provider value="list">
      <div
        data-accordion-list=""
        style={{ "--accordion-cols": template ?? "minmax(0,1fr)" } as CSSProperties}
        className={cx(
          "rounded-xl border border-border-subtle bg-surface",
          bare && "rounded-none border-0",
        )}
      >
        <div
          data-accordion-head=""
          aria-hidden="true"
          className="hidden gap-x-3.5 rounded-t-xl border-b border-border-faint bg-surface-sunken px-4 py-2 text-[12px] leading-4 font-semibold text-text-secondary sm:grid sm:grid-cols-[14px_var(--accordion-cols)]"
        >
          <span />
          <span>{titleLabel}</span>
          {columns?.map((column, index) => (
            <span key={index} className="flex min-w-0 items-center gap-1.5">
              {column.label}
              {column.tip}
            </span>
          ))}
        </div>
        {list}
      </div>
    </AccordionKind.Provider>
  );
}

export function AccordionItem({
  title,
  meta,
  aside,
  asideInline,
  lead,
  leadSize = "check",
  cells,
  defaultOpen = false,
  onToggle,
  children,
  flush = false,
}: AccordionItemProps) {
  const kind = useContext(AccordionKind);
  const inline = asideInline ?? isNumberCount(aside);
  const list = kind === "list";
  const rows = kind === "rows";
  return (
    <li className="relative border-b border-border-faint last:border-b-0">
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
            "grid cursor-pointer list-none items-center px-4 py-3.5 [&::-webkit-details-marker]:hidden",
            list
              ? "grid-cols-[auto_minmax(0,1fr)] gap-x-3.5 gap-y-1 sm:grid-cols-[14px_var(--accordion-cols)] sm:py-3"
              : "grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3",
            rows ? "" : "hover:bg-surface-sunken",
            list && "group-open:bg-surface-sunken",
            focusRing,
            "focus-visible:-outline-offset-2",
          )}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 12 12"
            className={cx(
              "row-span-2 size-3.5 flex-none self-start mt-1 text-text-muted sm:row-span-1 sm:self-center sm:mt-0 transition-transform duration-[120ms] ease-out group-open:rotate-90",
              rows && "group-hover:text-interactive",
            )}
          >
            <path
              d="M4.5 2.5 8 6l-3.5 3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
          <span className="flex min-w-0 items-start gap-3">
            {lead && <span aria-hidden="true" className={cx("flex-none", leadWidth[leadSize])} />}
            <span className="flex min-w-0 flex-col gap-0.5">
              {/* On a phone the title and meta wrap instead of being cut, and the aside goes under them (D.7),
                  unless it is a short one that stays on the title line (asideInline). */}
              <span
                data-accordion-title=""
                className={cx(
                  "text-[14.5px] leading-[22px] font-[550] [overflow-wrap:anywhere] sm:truncate",
                  rows && "group-hover:text-interactive",
                )}
              >
                {title}
              </span>
              {meta && (
                <span className="text-[13px] leading-5 text-text-secondary tabular-nums [overflow-wrap:anywhere] sm:truncate">
                  {meta}
                </span>
              )}
            </span>
          </span>
          {list ? (
            cells?.map((cell, index) => (
              <span
                key={index}
                data-accordion-cell=""
                className="col-start-2 min-w-0 text-[13px] leading-5 text-text-secondary sm:col-start-auto sm:text-text-primary"
              >
                {cell}
              </span>
            ))
          ) : aside ? (
            <span
              data-accordion-aside={inline ? "inline" : ""}
              className={
                inline
                  ? // On the first line of the title on a phone, also when the title wraps; centred from 560.
                    "col-start-3 row-start-1 flex self-start justify-self-end sm:self-center"
                  : cx(
                      "col-start-2 mt-1 justify-self-start sm:col-start-3 sm:row-start-1 sm:mt-0 sm:justify-self-end",
                      // On a phone under the title, not under the avatar.
                      Boolean(lead) && leadSize === "avatar" && "max-sm:pl-11",
                      Boolean(lead) && leadSize === "both" && "max-sm:pl-[68px]",
                    )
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
            // Flat rows, as .party in the proef, have no line between the row and what folds open.
            rows ? "bg-surface" : "border-t border-border-faint bg-surface",
            !flush && (rows ? "px-4 pt-0.5 pb-4" : "px-4 pt-3 pb-4"),
            // Under the title: after the chevron (48), and after a lead when there is one.
            !flush && (!lead ? "sm:pl-12" : leadSize === "avatar" ? "sm:pl-[86px]" : leadSize === "both" ? "sm:pl-[110px]" : "sm:pl-[72px]"),
          )}
        >
          {children}
        </div>
      </details>
      {lead && (
        <span
          data-accordion-lead=""
          className={cx(
            // After the padding (16), the chevron (14) and the gap (12 or 14): over the empty room in the summary.
            "absolute left-[42px] flex items-center",
            list && "sm:left-[44px]",
            leadSize !== "check" ? (meta ? "top-[19px]" : "top-[9px]") : "top-3.5 h-[22px]",
            list && leadSize === "check" && "sm:top-3",
          )}
        >
          {lead}
        </span>
      )}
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

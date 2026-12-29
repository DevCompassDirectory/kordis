import { type ReactNode, useId } from "react";
import { cx } from "./focus";

export interface CardProps {
  title?: string;
  /** A ? with an explanation after the title (O.9), such as a Tooltip around a small button. Outside the heading text. */
  tip?: ReactNode;
  /** A count after the title, muted, such as the number of rows in the card. Part of the heading. */
  count?: number | string;
  /** The level of the title: h2 for a card straight under the page title, h3 (the default) under a section. */
  as?: "h2" | "h3";
  /** The card is a region named by its title, as the cards of the Startpunt. Only when the title is given. */
  region?: boolean;
  /** On the right of the header: the action of this card. It moves under the title when there is no room. */
  action?: ReactNode;
  /**
   * Without the padding around the body: a `List bare`, rows or an Accordion run from edge to edge, as on the
   * Startpunt. What stands in the body then gives its own padding.
   */
  flush?: boolean;
  /** Under a line: Alles bekijken, a count or Meer laden. Its parts stand apart, the last on the right. */
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * The card of E (KORDIS-DESIGN 4.4, OMBOUWPLAN Deel A, O.9): white, round 14, a thin line and no shadow. A header
 * of 16 20 with the title in 15,5 weight 620, a ? and a grey count after it and the action on the right; the body
 * 18 20; a footer of 10 16 in 12. On a phone 14 16.
 */
export function Card({
  title,
  tip,
  count,
  as: Heading = "h3",
  region = false,
  action,
  flush = false,
  footer,
  className,
  children,
}: CardProps) {
  const id = useId();
  const header = Boolean(title || action);
  const named = region && Boolean(title);
  return (
    <section
      data-card=""
      aria-labelledby={named ? `${id}title` : undefined}
      className={cx(
        "flex min-w-0 flex-col rounded-xl border border-border-subtle bg-surface",
        className,
      )}
    >
      {header && (
        <header className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border-faint px-4 py-3.5 sm:px-5 sm:py-4">
          {title && (
            <Heading
              id={named ? `${id}title` : undefined}
              className={cx(
                "m-0 min-w-0 text-[15.5px] leading-[22px] font-head [overflow-wrap:anywhere]",
                !tip && "grow",
              )}
            >
              {title}
              {count !== undefined && (
                <>
                  {" "}
                  <span
                    data-card-count=""
                    className="ml-1 text-[13px] font-normal text-text-muted tabular-nums"
                  >
                    {count}
                  </span>
                </>
              )}
            </Heading>
          )}
          {title && tip && (
            // Right after the title; it takes the room up to the action, so the action stays on the right.
            <span data-card-tip="" className="-ml-1.5 flex grow items-center">
              {tip}
            </span>
          )}
          {action && (
            <div
              data-card-action=""
              className={cx(
                "flex max-w-full flex-none flex-wrap items-center gap-2",
                !title && "ml-auto",
              )}
            >
              {action}
            </div>
          )}
        </header>
      )}
      <div
        data-card-body=""
        className={
          flush
            ? // Rows that run to the edge keep the round corners of the card when they are the first or the last.
              cx(
                "min-w-0 overflow-hidden",
                !header && "rounded-t-[13px]",
                !footer && "rounded-b-[13px]",
              )
            : "min-w-0 px-4 py-3.5 sm:px-5 sm:py-[18px]"
        }
      >
        {children}
      </div>
      {footer && (
        <footer className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-border-faint px-4 py-2.5 text-[12px] leading-[18px] text-text-muted">
          {footer}
        </footer>
      )}
    </section>
  );
}

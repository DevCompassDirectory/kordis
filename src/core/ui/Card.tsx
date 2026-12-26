import { type ReactNode, useId } from "react";
import { cx } from "./focus";

export interface CardProps {
  title?: string;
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
 * The card of the Startpunt (KORDIS-DESIGN 4.4 and 11.2, with --elevation-sm in place of the shadow,
 * COMPONENTS 2): a header band of at least 48 pixels with the title in 14/20 semibold, the body, and a footer.
 * The values are those of StartOverview and StartWaiting, so a card looks the same on every page.
 */
export function Card({
  title,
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
        "flex min-w-0 flex-col rounded-lg border border-border-subtle bg-surface-raised shadow-sm",
        className,
      )}
    >
      {header && (
        <header className="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border-subtle px-4 py-2">
          {title && (
            <Heading
              id={named ? `${id}title` : undefined}
              className="m-0 min-w-0 grow text-[14px] leading-5 font-semibold [overflow-wrap:anywhere]"
            >
              {title}
              {count !== undefined && (
                <>
                  {" "}
                  <span
                    data-card-count=""
                    className="ml-1 font-normal text-text-muted tabular-nums"
                  >
                    {count}
                  </span>
                </>
              )}
            </Heading>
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
                !header && "rounded-t-[7px]",
                !footer && "rounded-b-[7px]",
              )
            : "min-w-0 p-4"
        }
      >
        {children}
      </div>
      {footer && (
        <footer className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-border-subtle px-4 py-2.5">
          {footer}
        </footer>
      )}
    </section>
  );
}

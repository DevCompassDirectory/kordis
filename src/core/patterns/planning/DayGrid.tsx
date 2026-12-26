// A grid of rows and days (COMPONENTS 4.19): the people as rows, the days as columns. It does not rank: the rows
// stay in the order the page gives, by name or by project. On a telephone a list per day.
import { formatShortDay } from "~/core/i18n/format";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { cx } from "~/core/ui";

interface DayGridBase<Row> {
  days: string[];
  rows: Row[];
  rowKey: (row: Row) => string;
  rowLabel: (row: Row) => ReactNode;
  /** What stands in a cell: one DayGridEntry per shift, or nothing. */
  cell: (row: Row, day: string) => ReactNode;
  /** The header of the first column, such as Wie. */
  corner: string;
}

/**
 * The grid is named by its title, the header band inside its box as in a Card, or else by its label for a
 * screen reader only. One of the two is required.
 */
export type DayGridProps<Row> = DayGridBase<Row> &
  ({ title: string; label?: string } | { title?: undefined; label: string });

export interface DayGridEntryProps {
  /** Line 1: the times, such as 08:00 tot 19:00. They never break. */
  time: ReactNode;
  /** Line 2: the role, muted. */
  detail?: ReactNode;
  /** The whole line, such as the name of the shift with its times: on hover, and for a screen reader. */
  title?: string;
  /** A stronger edge, for a second shift on the same day. */
  strong?: boolean;
}

/**
 * A compact block in a cell of the grid: the times on the first line, the role on the second, and the name of
 * the shift in its title. So a day column stays about 7rem wide and more days fit next to each other.
 */
export function DayGridEntry({
  time,
  detail,
  title,
  strong = false,
}: DayGridEntryProps) {
  return (
    <span
      data-day-grid-entry=""
      title={title}
      className={cx(
        "flex flex-col rounded-md border bg-surface px-2 py-1 text-[12px] leading-[18px]",
        strong ? "border-border-strong" : "border-border-subtle",
      )}
    >
      {title && <span className="sr-only">{title}</span>}
      <span
        aria-hidden={title ? true : undefined}
        className="font-medium whitespace-nowrap text-text-primary tabular-nums"
      >
        {time}
      </span>
      {detail && (
        <span className="break-words text-text-secondary">{detail}</span>
      )}
    </span>
  );
}

export function DayGrid<Row>({
  days,
  rows,
  rowKey,
  rowLabel,
  cell,
  corner,
  title,
  label,
}: DayGridProps<Row>) {
  const name = label ?? title;
  // When the days do not fit, the box scrolls sideways and its right edge fades, so you see there is more.
  const box = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () =>
      setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(measure);
    observer?.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  }, [days.length, rows.length]);

  return (
    <div data-day-grid="">
      {/* In a card like a List: the title in its header band, a quiet header row, the names fixed on the left while
          the days scroll. */}
      <div className="hidden overflow-hidden rounded-lg border border-border-subtle bg-surface-raised shadow-sm sm:block">
        {title && (
          <div
            data-day-grid-title=""
            className="flex min-h-12 items-center border-b border-border-subtle px-4 py-2"
          >
            <h2 className="m-0 min-w-0 text-[14px] leading-5 font-semibold [overflow-wrap:anywhere]">
              {title}
            </h2>
          </div>
        )}
        {/* The fade stands over the days only, never over the title band and its line. */}
        <div className="relative">
          <div
            ref={box}
            data-day-grid-scroll=""
            className="overflow-x-auto [scrollbar-width:thin]"
          >
            <table
              aria-label={name}
              className="w-full border-collapse text-[13px] leading-5"
            >
              <thead>
                <tr className="bg-surface-sunken">
                  <th
                    scope="col"
                    className="sticky left-0 z-10 bg-surface-sunken px-4 py-[9px] text-left text-[12px] font-normal tracking-[0.04em] text-text-muted uppercase shadow-[inset_-1px_0_0_var(--color-border-subtle)]"
                  >
                    {corner}
                  </th>
                  {days.map((day) => (
                    <th
                      key={day}
                      scope="col"
                      className="min-w-[7rem] px-2 py-[9px] text-left text-[12px] font-normal tracking-[0.04em] whitespace-nowrap text-text-muted uppercase"
                    >
                      {formatShortDay(day)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={rowKey(row)}
                    className="border-t border-border-subtle"
                  >
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-surface-raised px-4 py-2.5 text-left align-top text-[14px] leading-5 font-medium whitespace-nowrap text-text-primary shadow-[inset_-1px_0_0_var(--color-border-subtle)]"
                    >
                      {rowLabel(row)}
                    </th>
                    {days.map((day) => (
                      <td
                        key={day}
                        className="min-w-[7rem] px-2 py-2 align-top text-text-primary"
                      >
                        {cell(row, day)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <span
            aria-hidden="true"
            data-day-grid-fade={more ? "" : undefined}
            className={cx(
              "pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-surface-raised to-transparent transition-opacity duration-150",
              more ? "opacity-100" : "opacity-0",
            )}
          />
        </div>
      </div>
      {/* On a phone a list per day, under the same title. */}
      <div className="flex flex-col gap-4 sm:hidden">
        {title && (
          <h2 className="m-0 text-[14px] leading-5 font-semibold [overflow-wrap:anywhere]">
            {title}
          </h2>
        )}
        {days.map((day) => (
          <section key={day} aria-label={formatShortDay(day)}>
            <h3 className="m-0 mb-1 text-[14px] leading-5 font-medium text-text-primary">
              {formatShortDay(day)}
            </h3>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {rows.map((row) => (
                <li
                  key={rowKey(row)}
                  className="flex flex-wrap gap-x-2 text-[13px] leading-5"
                >
                  <span className="font-medium">{rowLabel(row)}</span>
                  {cell(row, day)}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

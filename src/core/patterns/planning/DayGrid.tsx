// A grid of rows and days (COMPONENTS 4.19, proef bedrijf/planbord.html): the rows, the seven days as columns, in
// one card. The rows may stand in groups, each with a quiet band over the whole width. It does not rank: the rows
// stay in the order the page gives. The columns have one width (table-layout fixed), the first column stays on the
// left while the days scroll inside the card. A phone gets its own list from the page (J5 3.5).
import { formatShortDay } from "~/core/i18n/format";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { cx } from "~/core/ui";

export interface DayGridSection<Row> {
  key: string;
  /** The band over the group, such as Eigen medewerkers. Without it the rows stand without a band. */
  label?: ReactNode;
  rows: Row[];
}

export interface DayGridProps<Row> {
  days: string[];
  sections: DayGridSection<Row>[];
  rowKey: (row: Row) => string;
  rowLabel: (row: Row) => ReactNode;
  /** What stands in a cell: one DayGridEntry per shift, or nothing. */
  cell: (row: Row, day: string) => ReactNode;
  /** The header of the first column, such as Wie. */
  corner: string;
  /** Names the grid for a screen reader. */
  label: string;
  /** Under the grid, inside the card: the legend. */
  footer?: ReactNode;
}

export interface DayGridEntryProps {
  /** Line 1, bold and cut off when it is too long: the project or the shift. */
  name: ReactNode;
  /** Line 2: the times, such as 08:00 tot 19:00. They never break. */
  time?: ReactNode;
  /** Line 3: the role. */
  detail?: ReactNode;
  /** The whole line with the state, such as Festival Zuid · Opbouw 07:30 tot 17:00 · Podiumbouwer · Vast. */
  title: string;
  /** Vast is filled, voorlopig is dashed: the shape says it, never only a colour. Open has a dark edge. */
  form?: "firm" | "provisional" | "plain" | "open";
  /** A clash: a dark outline and a mark. Never red. */
  clash?: ReactNode;
  /** A mark in the corner, such as a place still open. */
  mark?: ReactNode;
}

/** The mark of a clash or an open place: a small dark circle with its sign. Quiet is a ring, for something that only
 * waits, such as a change nobody answered yet. */
export function GridMark({ children, label, quiet = false }: { children: ReactNode; label?: string; quiet?: boolean }) {
  return (
    <span
      data-grid-mark={quiet ? "quiet" : ""}
      title={label}
      className={cx(
        "inline-grid size-[15px] flex-none place-items-center rounded-full text-[10px] leading-none font-bold",
        quiet ? "border border-text-secondary text-text-secondary" : "bg-text-secondary text-text-inverse",
      )}
    >
      <span aria-hidden="true">{children}</span>
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}

export function DayGridEntry({ name, time, detail, title, form = "plain", clash, mark }: DayGridEntryProps) {
  return (
    <span
      data-day-grid-entry={form}
      title={title}
      className={cx(
        "relative block rounded-[7px] border px-1.5 py-[5px] text-[11px] leading-[15px] text-text-primary",
        form === "firm" && "border-border-tint bg-interactive-subtle",
        form === "provisional" && "border-dashed border-border-tint bg-surface",
        form === "plain" && "border-border-default bg-surface",
        form === "open" && "border-text-secondary bg-surface",
        clash ? "border-solid border-text-secondary shadow-[0_0_0_1px_var(--color-text-secondary)]" : null,
      )}
    >
      <span className="sr-only">{title}</span>
      <span aria-hidden="true" className="flex items-center justify-between gap-1 text-[12px] font-semibold">
        <span className="min-w-0 truncate">{name}</span>
        {clash ?? mark}
      </span>
      {time && (
        <span aria-hidden="true" className="block whitespace-nowrap text-text-secondary tabular-nums">
          {time}
        </span>
      )}
      {detail && (
        <span aria-hidden="true" className="block truncate text-text-secondary">
          {detail}
        </span>
      )}
    </span>
  );
}

const line = "border-t border-l border-border-subtle";

export function DayGrid<Row>({ days, sections, rowKey, rowLabel, cell, corner, label, footer }: DayGridProps<Row>) {
  // When the days do not fit, the box scrolls sideways and its right edge fades, so you see there is more.
  const box = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const count = sections.reduce((n, s) => n + s.rows.length, 0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  }, [days.length, count]);

  return (
    <div data-day-grid="" className="overflow-hidden rounded-lg border border-border-subtle bg-surface-raised shadow-sm">
      <div className="relative">
        <div ref={box} data-day-grid-scroll="" className="overflow-x-auto [scrollbar-width:thin]">
          <table aria-label={label} className="w-full min-w-[760px] table-fixed border-separate border-spacing-0 text-[13px] leading-5">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-10 w-[150px] bg-surface-sunken p-2 pl-3 text-left align-top text-[12px] font-semibold text-text-secondary"
                >
                  {corner}
                </th>
                {days.map((day) => (
                  <th
                    key={day}
                    scope="col"
                    className="border-l border-border-subtle bg-surface-sunken p-2 text-left align-top text-[12px] font-semibold whitespace-nowrap text-text-secondary"
                  >
                    {formatShortDay(day).split(" ").slice(0, 2).join(" ")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sections.map((section) => [
                section.label ? (
                  <tr key={`group:${section.key}`} data-day-grid-group={section.key}>
                    <th
                      scope="colgroup"
                      colSpan={days.length + 1}
                      className="border-t border-border-subtle bg-surface-sunken px-3 py-1.5 text-left text-[11px] font-semibold tracking-[0.04em] text-text-muted uppercase"
                    >
                      <span className="sticky left-3">{section.label}</span>
                    </th>
                  </tr>
                ) : null,
                ...section.rows.map((row) => (
                  <tr key={rowKey(row)}>
                    <th
                      scope="row"
                      className="sticky left-0 z-[1] border-t border-border-subtle bg-surface-raised px-3 py-2 text-left align-top font-normal text-text-primary"
                    >
                      {rowLabel(row)}
                    </th>
                    {days.map((day) => (
                      <td key={day} className={cx(line, "px-1 py-[5px] align-top")}>
                        {cell(row, day)}
                      </td>
                    ))}
                  </tr>
                )),
              ])}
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
      {footer && (
        <div data-day-grid-footer="" className="border-t border-border-subtle px-4 py-2.5">
          {footer}
        </div>
      )}
    </div>
  );
}

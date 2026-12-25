// A grid of rows and days (COMPONENTS 4.19): the people as rows, the days as columns. It does not rank: the rows
// stay in the order the page gives, by name or by project. On a telephone a list per day.
import { formatShortDay } from "~/core/i18n/format";
import type { ReactNode } from "react";

export interface DayGridProps<Row> {
  days: string[];
  rows: Row[];
  rowKey: (row: Row) => string;
  rowLabel: (row: Row) => ReactNode;
  cell: (row: Row, day: string) => ReactNode;
  /** The header of the first column, such as Wie. */
  corner: string;
  label: string;
}

export function DayGrid<Row>({ days, rows, rowKey, rowLabel, cell, corner, label }: DayGridProps<Row>) {
  return (
    <div data-day-grid="">
      {/* In a card like a List: a quiet header row, the names fixed on the left while the days scroll. */}
      <div className="hidden overflow-x-auto rounded-lg border border-border-subtle bg-surface-raised sm:block">
        <table aria-label={label} className="w-full border-collapse text-[13px] leading-5">
          <thead>
            <tr className="bg-surface-sunken">
              <th
                scope="col"
                className="sticky left-0 z-10 shadow-[inset_-1px_0_0_var(--color-border-subtle)] bg-surface-sunken px-4 py-[9px] text-left text-[12px] font-normal tracking-[0.04em] text-text-muted uppercase"
              >
                {corner}
              </th>
              {days.map((day) => (
                <th
                  key={day}
                  scope="col"
                  className="min-w-[9rem] px-3 py-[9px] text-left text-[12px] font-normal tracking-[0.04em] whitespace-nowrap text-text-muted uppercase"
                >
                  {formatShortDay(day)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className="border-t border-border-subtle">
                <th
                  scope="row"
                  className="sticky left-0 z-10 shadow-[inset_-1px_0_0_var(--color-border-subtle)] bg-surface-raised px-4 py-3 text-left align-top text-[14px] font-medium whitespace-nowrap text-text-primary"
                >
                  {rowLabel(row)}
                </th>
                {days.map((day) => (
                  <td key={day} className="px-3 py-3 align-top text-text-primary">{cell(row, day)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-4 sm:hidden">
        {days.map((day) => (
          <section key={day} aria-label={formatShortDay(day)}>
            <h3 className="m-0 mb-1 text-[14px] leading-5 font-medium text-text-primary">{formatShortDay(day)}</h3>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {rows.map((row) => (
                <li key={rowKey(row)} className="flex flex-wrap gap-x-2 text-[13px] leading-5">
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

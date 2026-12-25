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
      <div className="hidden overflow-x-auto sm:block">
        <table aria-label={label} className="w-full border-collapse text-[13px] leading-5">
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 bg-surface px-2 py-2 text-left font-medium text-text-secondary">{corner}</th>
              {days.map((day) => (
                <th key={day} scope="col" className="px-2 py-2 text-left font-medium whitespace-nowrap text-text-secondary">{formatShortDay(day)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className="border-t border-border-subtle">
                <th scope="row" className="sticky left-0 bg-surface px-2 py-2 text-left font-medium whitespace-nowrap text-text-primary">{rowLabel(row)}</th>
                {days.map((day) => (
                  <td key={day} className="px-2 py-2 align-top text-text-primary">{cell(row, day)}</td>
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

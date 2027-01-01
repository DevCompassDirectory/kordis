import type { ReactNode } from "react";
import { cx } from "./focus";

export interface TableColumn {
  /** The name in the head, such as Afspraken. Empty for the column of the action. */
  label?: ReactNode;
  /** A ? after the name (an InfoTip from the module). */
  tip?: ReactNode;
  /** The action on the right: as narrow as it can, aligned right. */
  action?: boolean;
}

export interface TableRow {
  key: string;
  cells: ReactNode[];
}

export interface TableProps {
  /** What the table is, for a screen reader. */
  label: string;
  columns: TableColumn[];
  rows: TableRow[];
  className?: string;
}

/**
 * A table in the body of a Card, from edge to edge (table.file in the proef, O.53a): a head of 12 on the sunken
 * colour, rows with a thin line between them, the first cell not wrapping. For a phone the module gives an
 * Accordion instead; the table itself never scrolls sideways.
 */
export function Table({ label, columns, rows, className }: TableProps) {
  return (
    <table aria-label={label} className={cx("w-full border-collapse text-left", className)}>
      <thead>
        <tr>
          {columns.map((column, index) => (
            <th
              key={index}
              scope="col"
              className={cx(
                "border-t border-border-faint bg-surface-sunken px-4 py-2.5 align-middle text-[12px] leading-4 font-semibold text-text-secondary",
                column.action && "w-[1%]",
              )}
            >
              {(column.label || column.tip) && (
                <span className="inline-flex items-center gap-1.5">
                  {column.label}
                  {column.tip}
                </span>
              )}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key} data-table-row={row.key}>
            {row.cells.map((cell, index) => (
              <td
                key={index}
                className={cx(
                  "border-t border-border-faint px-4 py-2.5 align-middle text-[13px] leading-5",
                  index === 0 && "whitespace-nowrap",
                  columns[index]?.action && "w-[1%] text-right whitespace-nowrap",
                )}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

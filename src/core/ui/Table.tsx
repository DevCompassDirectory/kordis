import type { ReactNode } from "react";
import { cx } from "./focus";

export interface TableColumn {
  /** The name in the head, such as Afspraken. Empty for the column of the action. */
  label?: ReactNode;
  /** A ? after the name (an InfoTip from the module). */
  tip?: ReactNode;
  /** The action on the right: as narrow as it can, aligned right. */
  action?: boolean;
  /** An amount or a count: aligned right and never wrapping, as table.cost in the proef. */
  numeric?: boolean;
  /** The width of the column, such as 23%: the table then lays out fixed, as table.cost. */
  width?: string;
}

export interface TableRow {
  key: string;
  cells: ReactNode[];
  /** How many columns each cell takes; a missing number is one. A note over three columns, as a row in the proef. */
  spans?: number[];
  /** A group on the sunken colour, or a row under it, indented (tr.grouprow and tr.sub in the proef). */
  tone?: "group" | "sub";
}

export interface TableProps {
  /** What the table is, for a screen reader. */
  label: string;
  columns: TableColumn[];
  rows: TableRow[];
  /** A last row under a line, such as Samen. */
  foot?: TableRow;
  className?: string;
}

/**
 * A table in the body of a Card, from edge to edge (table.file in the proef, O.53a): a head of 12 on the sunken
 * colour, rows with a thin line between them, the first cell not wrapping. For a phone the module gives an
 * Accordion instead; the table itself never scrolls sideways.
 */
export function Table({ label, columns, rows, foot, className }: TableProps) {
  const fixed = columns.some((c) => c.width);
  const line = (row: TableRow, inFoot: boolean) => {
    let column = 0;
    return (
      <tr key={row.key} data-table-row={row.key}>
        {row.cells.map((cell, index) => {
          const span = row.spans?.[index] ?? 1;
          const at = column;
          column += span;
          const def = span === 1 ? columns[at] : undefined;
          return (
            <td
              key={index}
              colSpan={span > 1 ? span : undefined}
              className={cx(
                "border-t border-border-faint px-4 py-2.5 align-middle text-[13px] leading-5",
                at === 0 && !fixed && "whitespace-nowrap",
                at === 0 && row.tone === "sub" && "pl-8",
                (row.tone === "group" || inFoot) && "bg-surface-sunken",
                inFoot && "border-border-subtle",
                def?.action && "w-[1%] text-right whitespace-nowrap",
                def?.numeric && "text-right whitespace-nowrap tabular-nums",
              )}
            >
              {cell}
            </td>
          );
        })}
      </tr>
    );
  };
  return (
    <table aria-label={label} className={cx("w-full border-collapse text-left", fixed && "table-fixed", className)}>
      <thead>
        <tr>
          {columns.map((column, index) => (
            <th
              key={index}
              scope="col"
              style={column.width ? { width: column.width } : undefined}
              className={cx(
                "border-t border-border-faint bg-surface-sunken px-4 py-2.5 align-middle text-[12px] leading-4 font-semibold text-text-secondary",
                column.action && "w-[1%]",
                column.numeric && "text-right whitespace-nowrap",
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
      <tbody>{rows.map((row) => line(row, false))}</tbody>
      {foot && <tfoot>{line(foot, true)}</tfoot>}
    </table>
  );
}

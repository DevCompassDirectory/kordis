import type { CSSProperties, ReactNode } from "react";

export interface ListProps {
  /** The fixed columns of the grid, as CSS track sizes: the primary column first, the trailing one last. */
  columns: string[];
  /** The column headings. Shown from 560 pixels; below that a row is a stacked line. */
  header?: string[];
  children: ReactNode;
}

/**
 * A grid with fixed columns, not flexbox (COMPONENTS 2, KORDIS-DESIGN 4.7). From 560 pixels the list
 * is one grid and every row a subgrid of it, so the columns line up in every row and in the header.
 * Below 560 pixels a row becomes a stacked line: primary on top, the secondary values under it.
 */
export const subgridRow = "sm:col-span-full sm:grid sm:grid-cols-subgrid";

export function List({ columns, header, children }: ListProps) {
  const style = { "--list-columns": columns.join(" ") } as CSSProperties;
  return (
    <div
      style={style}
      data-list=""
      className="overflow-hidden rounded-lg border border-border-subtle bg-surface-raised sm:grid sm:grid-cols-(--list-columns) sm:gap-x-3"
    >
      {header && (
        <div
          aria-hidden="true"
          data-list-header=""
          className={`hidden border-b border-border-subtle bg-surface-sunken px-4 py-[9px] text-[12px] tracking-[0.04em] text-text-muted uppercase ${subgridRow}`}
        >
          {header.map((heading, index) => (
            <span key={index}>{heading}</span>
          ))}
        </div>
      )}
      <ul className={`m-0 list-none p-0 ${subgridRow}`}>{children}</ul>
    </div>
  );
}

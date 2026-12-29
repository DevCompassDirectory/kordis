import type { ReactNode } from "react";

export interface ModalListProps {
  items: Array<{ label: ReactNode; value: ReactNode }>;
}

/**
 * A short list in a window (O.10): per line a bold heading and its value, with a line between, such as what goes
 * with a project when it is deleted. In a page, use DefinitionRow.
 */
export function ModalList({ items }: ModalListProps) {
  return (
    <dl
      data-modal-list=""
      className="m-0 rounded-[10px] border border-border-subtle"
    >
      {items.map((item, index) => (
        <div
          key={index}
          className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-t border-border-faint px-3.5 py-2.5 first:border-t-0"
        >
          <dt className="min-w-0 text-[13.5px] leading-5 font-semibold text-text-primary">
            {item.label}
          </dt>
          <dd className="m-0 min-w-0 text-[13.5px] leading-5 text-text-secondary tabular-nums">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

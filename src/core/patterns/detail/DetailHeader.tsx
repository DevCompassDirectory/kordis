import type { ReactNode } from "react";

export interface DetailHeaderProps {
  /** The name, which is the h1 of a detail page outside PageShell. Inside PageShell, PageShell owns the h1. */
  name: string;
  /** Up to two letters on the coloured tile, from the name when empty. */
  mono?: string;
  /** The stand: a Pill or a StatusChip. */
  stand?: ReactNode;
  /** The buttons on the right, such as Chat and the menu ⋯. */
  actions?: ReactNode;
  /** A line under the name: dates, place. */
  meta?: ReactNode;
  as?: "h1" | "h2";
}

function letters(name: string): string {
  const words = name.split(/[\s,]+/).filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase();
}

/** The head of a detail page (KORDIS-DESIGN 11.4): a tile in the gradient, the name, the stand and the actions. */
export function DetailHeader({
  name,
  mono,
  stand,
  actions,
  meta,
  as: Heading = "h2",
}: DetailHeaderProps) {
  return (
    <div data-detail-header="" className="flex min-w-0 flex-col gap-1.5">
      <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-2">
        <span
          aria-hidden="true"
          className="grid size-[30px] flex-none place-items-center rounded-lg bg-[image:var(--gradient-brand)] text-[12px] font-bold text-on-gradient"
        >
          {mono ?? letters(name)}
        </span>
        <Heading className="m-0 min-w-0 truncate text-[20px] leading-7 font-semibold tracking-[-0.01em]">
          {name}
        </Heading>
        {stand && <span className="flex-none">{stand}</span>}
        {actions && (
          <div className="ml-auto flex flex-none items-center gap-2">
            {actions}
          </div>
        )}
      </div>
      {meta && (
        <div className="min-w-0 text-[13px] leading-5 text-text-secondary">
          {meta}
        </div>
      )}
    </div>
  );
}

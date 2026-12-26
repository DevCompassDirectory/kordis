import type { ReactNode } from "react";

export interface ChartCardProps {
  title: string;
  /** A choice on the right, such as the period: a Select from core/ui. */
  control?: ReactNode;
  children: ReactNode;
}

/** A card on an overview with a heading and, on the right, a choice such as the period (KORDIS-DESIGN 11.2). */
export function ChartCard({ title, control, children }: ChartCardProps) {
  return (
    <section
      data-chart-card=""
      className="flex min-w-0 flex-col rounded-lg border border-border-subtle bg-surface-raised shadow-sm"
    >
      <header className="flex min-h-12 items-center gap-3 border-b border-border-subtle px-4 py-2">
        <h2 className="m-0 min-w-0 flex-1 truncate text-[14px] leading-5 font-semibold">
          {title}
        </h2>
        {control && <div className="flex-none">{control}</div>}
      </header>
      <div className="min-w-0 p-4">{children}</div>
    </section>
  );
}

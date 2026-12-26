import type { ReactNode } from "react";

export interface DefinitionRowProps {
  label: string;
  children: ReactNode;
}

/** A label and its value. Rows go inside a <dl>; numbers are tabular (KORDIS-DESIGN 3.1). */
export function DefinitionRow({ label, children }: DefinitionRowProps) {
  return (
    <div className="grid grid-cols-1 gap-1 py-2 sm:grid-cols-[minmax(8rem,1fr)_2fr] sm:gap-4">
      <dt className="text-[13px] leading-5 text-text-muted">{label}</dt>
      <dd className="m-0 min-w-0 text-[14px] leading-[22px] tabular-nums [overflow-wrap:anywhere]">
        {children}
      </dd>
    </div>
  );
}

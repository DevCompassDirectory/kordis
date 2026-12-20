import type { ReactNode } from "react";

export interface AuthFrameProps {
  /** The code of the page, for the tests. */
  page: string;
  /** A wider card, for the form of C3. */
  wide?: boolean;
  children: ReactNode;
}

/**
 * The frame of group C (COMPONENTS 5.1): one narrow card in the middle. The header and the footer of the
 * site stand around it, from the route layout (ARCHITECTUUR 3.38).
 */
export function AuthFrame({ page, wide = false, children }: AuthFrameProps) {
  return (
    <div data-page={page} className="flex flex-1 flex-col items-center justify-center bg-surface-sunken px-4 py-16 sm:px-6">
      <div className={`w-full ${wide ? "max-w-[560px]" : "max-w-[420px]"} rounded-xl border border-border-subtle bg-surface p-6 shadow-sm sm:p-8`}>{children}</div>
    </div>
  );
}

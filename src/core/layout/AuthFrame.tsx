import type { ReactNode } from "react";

export interface AuthFrameProps {
  /** The code of the page, for the tests. */
  page: string;
  /** A wider column, for the form of C3 and the choice of C2. */
  wide?: boolean;
  children: ReactNode;
}

/**
 * The frame of group C (COMPONENTS 5.1, OMBOUWPLAN B.26, ARCHITECTUUR 3.166): the form on the paper of E,
 * without a card and without a shadow, in the middle of its half. The header and the footer of the site
 * stand around it, and on a wide screen the Planbord beside it, from the route layout (ARCHITECTUUR 3.38);
 * the wordmark comes from that header, so this frame draws none.
 */
export function AuthFrame({ page, wide = false, children }: AuthFrameProps) {
  return (
    <div data-page={page} className="flex flex-1 flex-col items-center justify-center bg-surface-ground px-2 py-10 sm:py-16">
      <div data-auth-card className={`@container w-full ${wide ? "max-w-[560px]" : "max-w-[400px]"}`}>
        {children}
      </div>
    </div>
  );
}

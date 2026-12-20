import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";

export interface AppFrameProps {
  /** The rail, built by app/AppLayout from the company you work for. */
  rail: ReactNode;
  /** A line above everything, such as the bar when there is no connection. */
  banner?: ReactNode;
  children: ReactNode;
}

/** The shell of groups E to H (COMPONENTS 5.1). It gets everything as props; app/AppLayout reads the data. */
export function AppFrame({ rail, banner, children }: AppFrameProps) {
  const text = useText();
  return (
    <div data-frame="app" className="flex min-h-dvh bg-surface-sunken text-text-primary">
      <a
        href="#inhoud"
        className={cx(
          "sr-only z-50 rounded-md bg-surface px-3 py-2 text-[14px] focus:not-sr-only focus:fixed focus:top-3 focus:left-3",
          focusRing,
        )}
      >
        {text("common.skipToContent")}
      </a>
      {rail}
      <div className="flex min-w-0 flex-1 flex-col">
        {banner}
        <main id="inhoud" tabIndex={-1} className="flex min-w-0 flex-1 flex-col outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}

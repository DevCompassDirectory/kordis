import { type ReactNode, type RefObject, useEffect } from "react";
import { cx, focusRing } from "~/core/ui";

/**
 * Closes on Escape, on a click outside, and when the focus leaves the menu (ARCHITECTUUR 3.17 and 3.33).
 * After Escape the focus goes back to the button that opened it, so it never falls to the page.
 */
export function useDismiss(open: boolean, close: () => void, ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const root = ref.current;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const button = root?.querySelector<HTMLElement>('[aria-expanded="true"]');
      close();
      if (button && root?.contains(document.activeElement)) button.focus();
    };
    const onClick = (event: MouseEvent) => root && !root.contains(event.target as Node) && close();
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (next && root && !root.contains(next)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    root?.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
      root?.removeEventListener("focusout", onFocusOut);
    };
  }, [open, close, ref]);
}

/** A link in the header of E (B.4): 15,5 in 500, secondary, the primary colour on hover and on its own page. */
export const linkClass = cx(
  "rounded-sm text-[15.5px] font-medium whitespace-nowrap text-text-secondary no-underline hover:text-text-primary aria-[current=page]:text-text-primary",
  focusRing,
);

/** The button that opens a menu in the header, with a small arrow that turns. */
export function MenuButton({
  open,
  controls,
  current = false,
  onClick,
  children,
}: {
  open: boolean;
  controls: string;
  current?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onClick}
      className={cx(
        linkClass,
        "flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 font-[inherit]",
        (open || current) && "text-text-primary",
      )}
    >
      {children}
      <svg aria-hidden="true" viewBox="0 0 10 6" className={cx("h-1.5 w-2.5 transition-transform", open && "rotate-180")}>
        <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </button>
  );
}

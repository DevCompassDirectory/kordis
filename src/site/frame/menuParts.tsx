import type { LucideIcon } from "lucide-react";
import { type ReactNode, type RefObject, useEffect } from "react";
import { NavLink as RouterLink } from "react-router";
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

export const linkClass = cx(
  "rounded-sm text-[14.5px] text-text-secondary no-underline hover:text-text-primary aria-[current=page]:text-text-primary",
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

/** A square with an icon, in the brand colour: the mark of a link in a menu. */
export function MenuIcon({ icon: Icon, size = "md", quiet = false }: { icon: LucideIcon; size?: "sm" | "md"; quiet?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "grid flex-none place-items-center transition-colors duration-150",
        size === "md" ? "size-9 rounded-[9px]" : "size-7 rounded-[7px]",
        quiet
          ? "border border-dashed border-border-strong text-text-muted"
          : "bg-interactive-subtle text-interactive group-hover:bg-interactive group-hover:text-on-interactive",
      )}
    >
      <Icon size={size === "md" ? 18 : 15} strokeWidth={1.75} />
    </span>
  );
}

/** A link in a menu: icon, name and, if there is one, a short line under it. */
export function MenuLink({
  to,
  icon,
  title,
  body,
  onClick,
  size = "md",
  fixedHeight = false,
}: {
  to: string;
  icon?: LucideIcon;
  title: string;
  body?: string;
  onClick: () => void;
  size?: "sm" | "md";
  /** Every row the height of a name on two lines, so the rows of a menu stay even. */
  fixedHeight?: boolean;
}) {
  return (
    <RouterLink
      to={to}
      end
      onClick={onClick}
      className={cx(
        "group flex items-center gap-3 rounded-lg p-2 text-text-primary no-underline hover:bg-surface-sunken",
        fixedHeight && "h-[56px]",
        focusRing,
      )}
    >
      {icon && <MenuIcon icon={icon} size={size} />}
      <span className="min-w-0">
        <span className={cx("block leading-5 font-medium", fixedHeight && "line-clamp-2", size === "md" ? "text-[14.5px]" : "text-[13.5px]")}>
          {title}
        </span>
        {body && <span className="mt-0.5 block text-[13px] leading-[18px] text-text-secondary">{body}</span>}
      </span>
    </RouterLink>
  );
}

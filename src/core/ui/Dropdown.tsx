import { type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { cx, focusRing } from "./focus";

export interface DropdownProps {
  /** What the button shows, such as Meer or an icon with a label for a screen reader. */
  trigger: ReactNode;
  items: Array<{ label: string; onSelect: () => void; danger?: boolean }>;
  /** Which edge of the button the menu lines up with. End is for a menu at the end of a row. */
  align?: "start" | "end";
  /** Stretch over the width it is in, such as the switcher at the top of the rail. */
  block?: boolean;
  /** Instead of the look of a secondary button: for a trigger that brings its own frame. */
  buttonClassName?: string;
}

/**
 * A button with a menu (the menu button pattern). Enter, Space or the down arrow opens it on the first
 * item; the arrows, Home and End move; Escape closes it. After a choice, or Escape, the focus goes back
 * to the button. The menu closes when the focus leaves it.
 */
export function Dropdown({ trigger, items, align = "start", block = false, buttonClassName }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();

  useEffect(() => {
    if (open) itemRefs.current[active]?.focus();
  }, [open, active]);

  const show = (index: number) => {
    setActive(index);
    setOpen(true);
  };
  const hide = (focusButton: boolean) => {
    setOpen(false);
    if (focusButton) button.current?.focus();
  };

  const onButtonKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      show(0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      show(items.length - 1);
    }
  };

  const onMenuKey = (event: KeyboardEvent) => {
    const last = items.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]!);
    } else if (event.key === "Escape") {
      event.preventDefault();
      hide(true);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div
      ref={root}
      className={block ? "relative block w-full" : "relative inline-block"}
      onBlur={(event) => {
        if (open && !root.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? hide(false) : show(0))}
        onKeyDown={onButtonKey}
        className={cx(
          buttonClassName ??
            "inline-flex h-9 items-center gap-1.5 rounded-md border border-border-default bg-surface px-3 text-[14px] font-medium hover:bg-surface-sunken",
          block && "w-full",
          focusRing,
        )}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          onKeyDown={onMenuKey}
          className={cx(
            "absolute top-full z-30 mt-1.5 min-w-[200px] rounded-lg border border-border-subtle bg-surface-overlay p-1 shadow-md",
            align === "end" ? "right-0" : "left-0",
          )}
        >
          {items.map((item, index) => (
            <button
              key={item.label}
              ref={(element) => {
                itemRefs.current[index] = element;
              }}
              type="button"
              role="menuitem"
              tabIndex={index === active ? 0 : -1}
              onClick={() => {
                hide(true);
                item.onSelect();
              }}
              onMouseEnter={() => setActive(index)}
              className={cx(
                "flex w-full items-center rounded-md px-3 py-2 text-left text-[14px] leading-5",
                item.danger ? "text-danger-fg hover:bg-danger-bg" : "text-text-primary hover:bg-surface-sunken",
                focusRing,
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

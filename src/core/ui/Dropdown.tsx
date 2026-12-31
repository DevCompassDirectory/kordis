import {
  type CSSProperties,
  Fragment,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cx, focusRing } from "./focus";

export interface DropdownItem {
  label: string;
  onSelect: () => void;
  danger?: boolean;
  /** A line above this item, before a handling that ends something, such as Archiveren or Uitloggen. */
  divider?: boolean;
}

export interface DropdownProps {
  /** What the button shows, such as Meer or an icon with a label for a screen reader. */
  trigger: ReactNode;
  items: DropdownItem[];
  /** Which edge of the button the menu lines up with. End is for a menu at the end of a row. */
  align?: "start" | "end";
  /** The height of the button: 36, or 30 beside a pill in the head of a project. */
  size?: "md" | "sm";
  /** Stretch over the width it is in, such as the switcher at the top of the rail. */
  block?: boolean;
  /** Instead of the look of a secondary button: for a trigger that brings its own frame. */
  buttonClassName?: string;
  /** A part at the top of the menu that you cannot choose, such as who is signed in. It names the menu. */
  header?: ReactNode;
}

/**
 * A button with a menu (the menu button pattern). Enter, Space or the down arrow opens it on the first
 * item; the arrows, Home and End move; Escape closes it, also while the focus is still on the button.
 * After a choice, or Escape, the focus goes back to the button. The menu closes when the focus leaves it.
 */
export function Dropdown({
  trigger,
  items,
  align = "start",
  size = "md",
  block = false,
  buttonClassName,
  header,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();
  const buttonId = useId();
  const headerId = useId();
  const [place, setPlace] = useState<CSSProperties | null>(null);

  // The menu stands fixed on the screen, under the button or above it when there is no room below. So a card
  // that clips what sticks out never cuts it off, and nothing in the card moves when it opens (D.7).
  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      const box = button.current?.getBoundingClientRect();
      if (!box) return;
      // The menu is already there, hidden, so its own size counts: with a header and lines it is taller.
      const height = popup.current?.offsetHeight || 8 + items.length * 36;
      const width = popup.current?.offsetWidth ?? 0;
      const room = window.innerHeight - box.bottom;
      const vertical =
        room < height + 12 && box.top > room
          ? { bottom: window.innerHeight - box.top + 6 }
          : { top: box.bottom + 6 };
      const horizontal =
        align === "end"
          ? { right: Math.max(8, window.innerWidth - box.right) }
          : {
              left: Math.max(
                8,
                Math.min(box.left, window.innerWidth - width - 8),
              ),
            };
      setPlace({ position: "fixed", ...vertical, ...horizontal });
    };
    measure();
    const close = () => {
      setOpen(false);
      setPlace(null);
    };
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open, align, items.length]);

  useEffect(() => {
    // Only once the menu has its place: before that it is hidden and cannot take the focus.
    // preventScroll: inside a card that clips what sticks out, focus() would scroll the card and the rows jump (D.7).
    if (open && place) itemRefs.current[active]?.focus({ preventScroll: true });
  }, [open, place, active]);

  const show = (index: number) => {
    setActive(index);
    setOpen(true);
  };
  const hide = (focusButton: boolean) => {
    setOpen(false);
    setPlace(null);
    if (focusButton) button.current?.focus();
  };

  const onButtonKey = (event: KeyboardEvent) => {
    if (
      event.key === "ArrowDown" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      show(0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      show(items.length - 1);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      hide(true);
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
      setPlace(null);
    }
  };

  return (
    <div
      ref={root}
      className={block ? "relative block w-full" : "relative inline-block"}
      onBlur={(event) => {
        if (
          open &&
          !root.current?.contains(event.relatedTarget as Node | null)
        ) {
          setOpen(false);
          setPlace(null);
        }
      }}
    >
      <button
        ref={button}
        id={buttonId}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? hide(false) : show(0))}
        onKeyDown={onButtonKey}
        className={cx(
          buttonClassName ??
            cx(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border-default bg-surface font-strong hover:border-text-muted hover:bg-surface-sunken",
              size === "sm" ? "h-[30px] px-[11px] text-[12px]" : "h-9 px-3.5 text-[13px]",
            ),
          block && "w-full",
          focusRing,
        )}
      >
        {trigger}
      </button>
      {open && (
        <div
          ref={popup}
          onKeyDown={onMenuKey}
          // A press on the header or a line keeps the focus in the menu, so the menu stays open.
          onMouseDown={(event) => event.preventDefault()}
          style={place ?? { position: "fixed", visibility: "hidden" }}
          className={cx(
            "z-50 max-w-[calc(100vw-16px)] min-w-[200px] rounded-[10px] border border-border-subtle bg-surface-overlay p-1 shadow-md",
            block && "w-auto",
          )}
        >
          {header && (
            // Edge to edge, with the text on the same line as the text of the items.
            <div
              id={headerId}
              className="-mx-1 -mt-1 mb-1 border-b border-border-subtle px-3.5 pt-2.5 pb-2 text-[12px] text-text-muted"
            >
              {header}
            </div>
          )}
          <div
            id={menuId}
            role="menu"
            aria-labelledby={header ? headerId : buttonId}
          >
            {items.map((item, index) => (
              <Fragment key={item.label}>
                {item.divider && index > 0 && (
                  <div
                    role="separator"
                    className="-mx-1 my-1 h-px bg-border-subtle"
                  />
                )}
                <button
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
                    "flex w-full cursor-pointer items-center rounded-sm px-2.5 py-[7px] text-left text-[14px] leading-5",
                    item.danger
                      ? "text-danger-fg hover:bg-danger-bg"
                      : "text-text-primary hover:bg-surface-sunken",
                    focusRing,
                  )}
                >
                  {item.label}
                </button>
              </Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

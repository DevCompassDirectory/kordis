import {
  type CSSProperties,
  type KeyboardEvent,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cx, focusRing } from "./focus";
import { useField } from "./Field";

export interface SelectProps<T> {
  name: string;
  value: T | null;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string; group?: string }>;
  /** Small, for a bar above a list such as Alle rollen (D.7b): the look of a small button. */
  size?: "md" | "sm";
  /** The name for a screen reader when there is no Field with a label around it. */
  label?: string;
}

/**
 * A choice as a button with a menu, as in the proef (O.8, ARCHITECTUUR 3.146): the select-only combobox
 * pattern. The focus stays on the button; the list says which option is active. Enter, Space and arrow down
 * open it; the arrows, Home and End move; a letter jumps to the first option with that letter; Enter or a click
 * chooses; Escape closes. The menu stands fixed on the screen like that of Dropdown, so nothing moves when it
 * opens. A hidden input holds the value, for a form that reads it.
 */
export function Select<T>({
  name,
  value,
  onChange,
  options,
  size = "md",
  label,
}: SelectProps<T>) {
  const field = useField();
  const listId = useId();
  const optionId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState<CSSProperties | null>(null);
  const selected = options.findIndex((option) => Object.is(option.value, value));
  const locked = Boolean(field?.locked);

  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      const box = button.current?.getBoundingClientRect();
      if (!box) return;
      const height = popup.current?.offsetHeight || 8 + options.length * 34;
      const width = Math.max(190, box.width);
      const room = window.innerHeight - box.bottom;
      const vertical =
        room < height + 12 && box.top > room
          ? { bottom: window.innerHeight - box.top + 6 }
          : { top: box.bottom + 6 };
      const left = Math.max(8, Math.min(box.left, window.innerWidth - width - 8));
      setPlace({ position: "fixed", ...vertical, left, minWidth: width });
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
  }, [open, options.length]);

  // The active option stays in view in a long list.
  useEffect(() => {
    if (!open || !place) return;
    popup.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView?.({ block: "nearest" });
  }, [open, place, active]);

  const show = (index: number) => {
    if (locked) return;
    setActive(Math.max(0, index));
    setOpen(true);
  };
  const hide = () => {
    setOpen(false);
    setPlace(null);
  };
  const choose = (index: number) => {
    const option = options[index];
    hide();
    button.current?.focus();
    if (option && index !== selected) onChange(option.value);
  };

  const onKey = (event: KeyboardEvent) => {
    const last = options.length - 1;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        show(event.key === "ArrowUp" ? last : selected === -1 ? 0 : selected);
      }
      return;
    }
    const moves: Record<string, number> = {
      ArrowDown: Math.min(last, active + 1),
      ArrowUp: Math.max(0, active - 1),
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]!);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape") {
      event.preventDefault();
      hide();
    } else if (event.key === "Tab") {
      hide();
    } else if (event.key.length === 1 && /\S/.test(event.key)) {
      // A letter jumps to the next option that starts with it.
      const letter = event.key.toLocaleLowerCase("nl");
      const order = [...options.keys()].map((i) => (active + 1 + i) % options.length);
      const hit = order.find((i) => options[i]!.label.toLocaleLowerCase("nl").startsWith(letter));
      if (hit !== undefined) setActive(hit);
    }
  };

  // Groups in the order of the options, each with a small grey head.
  const groups: Array<{ group?: string; items: number[] }> = [];
  options.forEach((option, index) => {
    const lastGroup = groups.at(-1);
    if (lastGroup && lastGroup.group === option.group) lastGroup.items.push(index);
    else groups.push({ group: option.group, items: [index] });
  });

  const sm = size === "sm";
  return (
    <div
      className={cx("relative min-w-0", sm ? "inline-block" : "block")}
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget as Node | null)) hide();
      }}
    >
      <input type="hidden" name={name} value={value === null || value === undefined ? "" : String(value)} />
      <button
        ref={button}
        type="button"
        role="combobox"
        id={field?.inputId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && place ? `${optionId}-${active}` : undefined}
        aria-labelledby={field?.labelId}
        aria-label={field ? undefined : label}
        aria-invalid={field?.invalid || undefined}
        aria-describedby={field?.describedBy}
        disabled={locked}
        onClick={() => (open ? hide() : show(selected === -1 ? 0 : selected))}
        onKeyDown={onKey}
        className={cx(
          "flex w-full min-w-0 cursor-pointer items-center gap-2 border bg-surface text-left text-text-primary",
          "transition-colors duration-[120ms] ease-out hover:border-border-strong",
          "disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-text-muted disabled:opacity-45",
          field?.invalid ? "border-danger-fg" : "border-border-default",
          sm
            ? "h-[30px] rounded-md px-[11px] text-[12px] font-strong"
            : "h-9 rounded-md px-3 text-[14px]",
          focusRing,
        )}
      >
        <span className="min-w-0 flex-1 truncate">{selected === -1 ? "" : options[selected]!.label}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className={cx("size-3 flex-none text-text-muted transition-transform duration-[120ms]", open && "rotate-180")}
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      {open && (
        <div
          ref={popup}
          // A press in the list keeps the focus on the button, so the menu stays open until a choice.
          onMouseDown={(event) => event.preventDefault()}
          style={place ?? { position: "fixed", visibility: "hidden" }}
          className="z-50 max-h-[min(320px,60vh)] max-w-[calc(100vw-16px)] overflow-y-auto rounded-[10px] border border-border-subtle bg-surface-overlay p-1 shadow-md"
        >
          <div id={listId} role="listbox" aria-labelledby={field?.labelId} aria-label={field ? undefined : label}>
            {groups.map((group, g) => (
              <div key={g} role={group.group ? "group" : undefined} aria-label={group.group}>
                {group.group && (
                  <div aria-hidden="true" className="px-2.5 pt-2 pb-1 text-[12px] leading-4 text-text-muted">
                    {group.group}
                  </div>
                )}
                {group.items.map((index) => {
                  const chosen = index === selected;
                  return (
                    <div
                      key={index}
                      id={`${optionId}-${index}`}
                      data-index={index}
                      role="option"
                      aria-selected={chosen}
                      onClick={() => choose(index)}
                      onMouseEnter={() => setActive(index)}
                      className={cx(
                        "flex cursor-pointer items-center gap-2 rounded-sm px-2.5 py-[7px] text-[14px] leading-5",
                        index === active && "bg-surface-sunken",
                        chosen ? "font-semibold text-interactive" : "text-text-primary",
                      )}
                    >
                      <span className="min-w-0 flex-1">{options[index]!.label}</span>
                      {chosen && (
                        <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 flex-none">
                          <path d="M2.5 6.5 5 9l4.5-6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                        </svg>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

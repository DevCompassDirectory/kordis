// Search and choose several from a list (COMPONENTS 2, O.49b): the chosen ones stand as chips in the field, the list
// floats under it, so nothing moves. The arrows move, Enter chooses, Backspace in an empty field takes the last chip
// away, Escape closes. It keeps nothing itself but what is typed; the list filters on the beginning of a word.
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { useText } from "~/core/i18n/useText";
import { useField } from "./Field";
import { cx } from "./focus";

export interface MultiPickerProps {
  name: string;
  /** The chosen values, in the order they were chosen. */
  value: string[];
  onChange: (value: string[]) => void;
  /** Note is a small grey word at the right, such as vrij op 2 van 3. */
  options: Array<{ value: string; label: string; note?: string }>;
  /** In the empty field, such as Zoek een naam. The label stands in the Field around it. */
  placeholder?: string;
  /** The line when nothing is found, and when everything is chosen. */
  noneText: string;
  allText: string;
  /** No list opens: what to say stands under the field, such as at a crew that shares no names (0133). */
  listless?: boolean;
}

const starts = (label: string, query: string) => {
  const q = query.trim().toLocaleLowerCase("nl");
  const l = label.toLocaleLowerCase("nl");
  return q === "" || l.startsWith(q) || l.split(/\s+/).some((word) => word.startsWith(q));
};

export function MultiPicker({ name, value, onChange, options, placeholder, noneText, allText, listless = false }: MultiPickerProps) {
  const text = useText();
  const field = useField();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const locked = field?.locked ?? false;
  const hits = options.filter((o) => !value.includes(o.value) && starts(o.label, query));
  const active = Math.min(at, Math.max(0, hits.length - 1));

  useEffect(() => {
    if (open) list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [open, active]);

  const choose = (chosen: string) => {
    onChange([...value, chosen]);
    setQuery("");
    setAt(0);
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) setOpen(true);
      else setAt(event.key === "ArrowDown" ? Math.min(hits.length - 1, active + 1) : Math.max(0, active - 1));
    } else if (event.key === "Enter") {
      // Never sends the form around it.
      event.preventDefault();
      if (open && hits[active]) choose(hits[active].value);
    } else if (event.key === "Backspace" && query === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    } else if (event.key === "Escape" && open) {
      // Only the list closes, not a window around it.
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <div className="relative min-w-0">
      <div
        data-multi-picker={name}
        onClick={() => input.current?.focus()}
        className={cx(
          "flex min-h-[38px] flex-wrap items-center gap-1.5 rounded-md border bg-surface px-2 py-1",
          "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-1 has-[input:focus-visible]:outline-solid has-[input:focus-visible]:outline-focus-ring",
          field?.invalid ? "border-danger-fg" : "border-border-default",
        )}
      >
        {value.map((v) => {
          const label = options.find((o) => o.value === v)?.label ?? v;
          return (
            <span
              key={v}
              data-chip={v}
              className="inline-flex max-w-full items-center rounded-full bg-interactive-subtle py-0.5 pr-1 pl-2.5 text-[13px] leading-5 font-medium text-interactive"
            >
              <span className="truncate">{label}</span>
              {!locked && (
                <button
                  type="button"
                  aria-label={text("common.filter.remove", { label })}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onChange(value.filter((x) => x !== v))}
                  className="flex size-5 flex-none cursor-pointer items-center justify-center rounded-full"
                >
                  <svg aria-hidden="true" viewBox="0 0 12 12" className="size-2.5">
                    <path d="m2.5 2.5 7 7m0-7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </button>
              )}
            </span>
          );
        })}
        <input
          ref={input}
          id={field?.inputId}
          name={name}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open && !listless}
          aria-controls={open && !listless ? `${id}list` : undefined}
          aria-activedescendant={open && hits.length > 0 ? `${id}${active}` : undefined}
          aria-invalid={field?.invalid || undefined}
          aria-describedby={field?.describedBy}
          placeholder={placeholder}
          readOnly={locked}
          value={query}
          onFocus={() => !locked && setOpen(true)}
          onBlur={() => setOpen(false)}
          onChange={(event) => {
            setQuery(event.target.value);
            setAt(0);
            setOpen(true);
          }}
          onKeyDown={onKey}
          className="min-w-[120px] flex-1 border-0 bg-transparent px-0.5 py-1 text-[14px] leading-5 text-text-primary outline-none placeholder:text-text-muted"
        />
      </div>
      {open && !listless && (
        <div
          ref={list}
          // A press in the list keeps the focus in the field, so it stays open for the next one.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-[calc(100%+4px)] z-30 max-h-[260px] overflow-y-auto rounded-[10px] border border-border-subtle bg-surface-overlay p-1 shadow-md"
        >
          <div id={`${id}list`} role="listbox" aria-labelledby={field?.labelId}>
            {hits.map((o, index) => (
              <div
                key={o.value}
                id={`${id}${index}`}
                data-index={index}
                role="option"
                aria-selected={false}
                onClick={() => choose(o.value)}
                onMouseEnter={() => setAt(index)}
                className={cx(
                  "flex cursor-pointer items-center gap-2.5 rounded-sm px-2.5 py-[7px] text-[14px] leading-5",
                  index === active && "bg-surface-sunken",
                )}
              >
                <span className="min-w-0 flex-1">{o.label}</span>
                {o.note && <span className="flex-none text-[13px] text-text-secondary">{o.note}</span>}
              </div>
            ))}
          </div>
          {hits.length === 0 && <p className="m-0 px-2.5 py-2 text-[13px] leading-5 text-text-secondary">{query.trim() === "" ? allText : noneText}</p>}
        </div>
      )}
    </div>
  );
}

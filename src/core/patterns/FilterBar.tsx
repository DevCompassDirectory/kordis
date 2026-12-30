import { SlidersHorizontal, X } from "lucide-react";
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, cx, DateInput, Field, focusRing, Pill, Select, TextInput } from "~/core/ui";
import { joinPeriod, splitPeriod, toggleOn } from "./filterValues";

export type FilterDef =
  | {
      key: string;
      kind: "select";
      label: string;
      options: Array<{ value: string; label: string }>;
      /** The first option, for no choice. Default: Alle (common.filter.all). */
      allLabel?: string;
    }
  | { key: string; kind: "period"; label: string }
  | { key: string; kind: "toggle"; label: string };

export interface FilterBarProps {
  /** The label of the search field. Default: Zoeken (common.filter.search). */
  searchLabel?: string;
  search?: string;
  /** Shows the search field. */
  onSearch?: (value: string) => void;
  filters?: FilterDef[];
  /** From useListParams: a select is its value, a period "YYYY-MM-DD|YYYY-MM-DD", a toggle "1". */
  values: Record<string, string | null>;
  onChange: (key: string, value: string | null) => void;
  onReset: () => void;
  /** The main action of the list, on the right, such as Project toevoegen (KORDIS-DESIGN 11.3). */
  action?: ReactNode;
}

/**
 * COMPONENTS 4.12, KORDIS-DESIGN 11.3. The bar keeps nothing itself: the values live in the address through
 * useListParams. Search stands in the bar; the filters sit behind one button Filter that says how many are on,
 * in a panel that opens below it without moving the list (ARCHITECTUUR 3.115). The main action stands right. What is
 * on stands under the bar as a chip with a cross, and Alles wissen after them (O.40).
 */
export function FilterBar({ searchLabel, search = "", onSearch, filters = [], values, onChange, onReset, action }: FilterBarProps) {
  const text = useText();
  // A value counts only when it is a real choice: an option of the select, a day of the period, the toggle on.
  // What counts stands as a chip under the bar.
  const chips = filters.flatMap((filter) => {
    const value = values[filter.key];
    if (!value) return [];
    if (filter.kind === "toggle") return value === toggleOn ? [{ key: filter.key, label: filter.label }] : [];
    if (filter.kind === "select") {
      const option = filter.options.find((o) => o.value === value);
      return option ? [{ key: filter.key, label: `${filter.label}: ${option.label}` }] : [];
    }
    const { from, to } = splitPeriod(value);
    if (!from && !to) return [];
    const days =
      from && to
        ? text("common.period", { from: formatDay(from), to: formatDay(to) })
        : from
          ? text("common.since", { date: formatDay(from) })
          : text("common.until", { date: formatDay(to!) });
    return [{ key: filter.key, label: `${filter.label}: ${days}` }];
  });
  const on = chips.length;
  const active = search.trim() !== "" || on > 0;
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const box = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  // How far the panel moves left from under Filter, so it never sticks out past the right edge of the bar.
  const [shift, setShift] = useState(0);

  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      const from = box.current?.getBoundingClientRect();
      const within = bar.current?.getBoundingClientRect();
      const width = panel.current?.offsetWidth ?? 0;
      if (!from || !within) return;
      setShift(Math.min(0, Math.max(within.left - from.left, within.right - (from.left + width))));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open]);

  // The panel closes on Escape and on a click outside it, and gives the focus back to its button.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      box.current?.querySelector<HTMLElement>("[data-filter-open]")?.focus();
    };
    const onClick = (event: MouseEvent) => {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const fields = filters.map((filter) => {
    const value = values[filter.key] ?? null;
    switch (filter.kind) {
      case "select":
        return (
          <div key={filter.key}>
            <Field label={filter.label}>
              <Select<string | null>
                name={filter.key}
                value={value}
                onChange={(next) => onChange(filter.key, next)}
                options={[
                  {
                    value: null,
                    label: filter.allLabel ?? text("common.filter.all"),
                  },
                  ...filter.options,
                ]}
              />
            </Field>
          </div>
        );
      case "period": {
        const { from, to } = splitPeriod(value);
        return (
          <fieldset key={filter.key} className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
            <legend className="mb-1.5 p-0 text-[13px] leading-5 font-medium">{filter.label}</legend>
            <div className="grid grid-cols-2 gap-2">
              <Field label={text("common.filter.from")}>
                <DateInput name={`${filter.key}.from`} value={from} max={to ?? undefined} onChange={(next) => onChange(filter.key, joinPeriod(next, to))} />
              </Field>
              <Field label={text("common.filter.to")}>
                <DateInput name={`${filter.key}.to`} value={to} min={from ?? undefined} onChange={(next) => onChange(filter.key, joinPeriod(from, next))} />
              </Field>
            </div>
          </fieldset>
        );
      }
      case "toggle":
        return (
          <div key={filter.key}>
            <Checkbox name={filter.key} checked={value === toggleOn} onChange={(checked) => onChange(filter.key, checked ? toggleOn : null)}>
              {filter.label}
            </Checkbox>
          </div>
        );
    }
  });

  return (
    <div ref={bar} data-pattern="filter-bar" className="flex flex-wrap items-end gap-2">
      {onSearch && (
        // 260 pixels wide, but it gives way down to 200 before Filter and Alles wissen leave its line.
        <div className="w-full sm:w-auto sm:max-w-[260px] sm:flex-[1_1_200px]">
          <Field label={searchLabel ?? text("common.filter.search")}>
            <TextInput name="search" value={search} onChange={onSearch} />
          </Field>
        </div>
      )}
      {filters.length > 0 && (
        <div ref={box} className="relative">
          <button
            type="button"
            data-filter-open=""
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen(!open)}
            className={cx(
              "inline-flex h-9 items-center gap-2 rounded-md border border-border-default bg-surface px-3.5 text-[14px] font-medium whitespace-nowrap hover:border-border-strong hover:bg-surface-sunken",
              open && "border-interactive",
              focusRing,
            )}
          >
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            {text("common.filter.open")}
            {on > 0 && (
              <Pill tone="brand" className="h-[18px] px-1.5 text-[11px]">
                <span aria-hidden="true">{on}</span>
                <span className="sr-only">{text("common.filter.count", { count: on })}</span>
              </Pill>
            )}
          </button>
          <div
            ref={panel}
            id={panelId}
            hidden={!open}
            data-filter-panel=""
            style={shift ? { left: shift } : undefined}
            className="absolute top-full left-0 z-30 mt-1.5 flex w-[min(20rem,calc(100vw-2rem))] flex-col gap-4 rounded-lg border border-border-subtle bg-surface-overlay p-4 shadow-md"
          >
            {fields}
          </div>
        </div>
      )}
      {action && <div className="ml-auto flex-none">{action}</div>}
      {active && (
        <div data-filter-chips="" className="flex w-full flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex min-w-0 items-center gap-1 rounded-full bg-surface-tint py-0.5 pr-1 pl-2.5 text-[13px] leading-5 font-medium text-interactive"
            >
              <span className="min-w-0 truncate">{chip.label}</span>
              <button
                type="button"
                aria-label={text("common.filter.remove", { label: chip.label })}
                onClick={() => {
                  onChange(chip.key, null);
                  // The chip goes away with its button, so the focus goes to Filter.
                  box.current?.querySelector<HTMLElement>("[data-filter-open]")?.focus();
                }}
                className={cx(
                  "grid size-6 flex-none cursor-pointer place-items-center rounded-full border-0 bg-transparent text-interactive hover:bg-surface-tint-strong",
                  focusRing,
                )}
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </span>
          ))}
          <Button variant="ghost" size="sm" onClick={onReset}>
            {text("common.state.filtered.reset")}
          </Button>
        </div>
      )}
    </div>
  );
}

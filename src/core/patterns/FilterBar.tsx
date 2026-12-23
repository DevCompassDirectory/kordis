import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, DateInput, Field, Select, TextInput } from "~/core/ui";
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
}

/**
 * COMPONENTS 4.12. The bar keeps nothing itself: the values live in the address through useListParams.
 * Every label comes in through the props. On a phone the fields stand under each other.
 */
export function FilterBar({ searchLabel, search = "", onSearch, filters = [], values, onChange, onReset }: FilterBarProps) {
  const text = useText();
  const active = search.trim() !== "" || filters.some((filter) => Boolean(values[filter.key]));

  return (
    <div data-pattern="filter-bar" className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
      {onSearch && (
        <div className="sm:w-[260px]">
          <Field label={searchLabel ?? text("common.filter.search")}>
            <TextInput name="search" value={search} onChange={onSearch} />
          </Field>
        </div>
      )}
      {filters.map((filter) => {
        const value = values[filter.key] ?? null;
        switch (filter.kind) {
          case "select":
            return (
              <div key={filter.key} className="sm:w-[220px]">
                <Field label={filter.label}>
                  <Select<string | null>
                    name={filter.key}
                    value={value}
                    onChange={(next) => onChange(filter.key, next)}
                    options={[{ value: null, label: filter.allLabel ?? text("common.filter.all") }, ...filter.options]}
                  />
                </Field>
              </div>
            );
          case "period": {
            const { from, to } = splitPeriod(value);
            return (
              <fieldset key={filter.key} className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
                <legend className="mb-1.5 p-0 text-[13px] leading-5 font-medium">{filter.label}</legend>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Field label={text("common.filter.from")}>
                    <DateInput
                      name={`${filter.key}.from`}
                      value={from}
                      max={to ?? undefined}
                      onChange={(next) => onChange(filter.key, joinPeriod(next, to))}
                    />
                  </Field>
                  <Field label={text("common.filter.to")}>
                    <DateInput
                      name={`${filter.key}.to`}
                      value={to}
                      min={from ?? undefined}
                      onChange={(next) => onChange(filter.key, joinPeriod(from, next))}
                    />
                  </Field>
                </div>
              </fieldset>
            );
          }
          case "toggle":
            return (
              <div key={filter.key} className="sm:pb-2">
                <Checkbox
                  name={filter.key}
                  checked={value === toggleOn}
                  onChange={(checked) => onChange(filter.key, checked ? toggleOn : null)}
                >
                  {filter.label}
                </Checkbox>
              </div>
            );
        }
      })}
      {active && (
        <div>
          <Button variant="ghost" onClick={onReset}>
            {text("common.state.filtered.reset")}
          </Button>
        </div>
      )}
    </div>
  );
}

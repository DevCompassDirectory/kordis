// The stand of a FilterBar lives in the address, so a filtered list can be shared, reloaded and gone back to
// (COMPONENTS 4.12). A select and a toggle are one param each; a period is two, `${key}.van` and
// `${key}.tot`, and one value "YYYY-MM-DD|YYYY-MM-DD" in values. Params the list does not own, such as
// ?export=ready, stay where they are.
import { useSearchParams } from "react-router";
import { joinPeriod, splitPeriod, toggleOn } from "~/core/patterns/filterValues";

export { cleanDay, joinPeriod, splitPeriod, toggleOn } from "~/core/patterns/filterValues";

/** What the hook needs of a FilterDef: a FilterDef itself fits. */
export interface ListParamDef {
  key: string;
  kind: "select" | "period" | "toggle";
}

/** The param of the search field. */
export const searchParam = "zoek";

const periodParams = (key: string) => ({ from: `${key}.van`, to: `${key}.tot` });

function read(params: URLSearchParams, def: ListParamDef): string | null {
  switch (def.kind) {
    case "period": {
      const names = periodParams(def.key);
      return joinPeriod(params.get(names.from), params.get(names.to));
    }
    case "toggle":
      return params.get(def.key) === toggleOn ? toggleOn : null;
    case "select":
      return params.get(def.key) || null;
  }
}

function write(params: URLSearchParams, def: ListParamDef, value: string | null) {
  switch (def.kind) {
    case "period": {
      const names = periodParams(def.key);
      const { from, to } = splitPeriod(value);
      if (from) params.set(names.from, from);
      else params.delete(names.from);
      if (to) params.set(names.to, to);
      else params.delete(names.to);
      return;
    }
    case "toggle":
      if (value) params.set(def.key, toggleOn);
      else params.delete(def.key);
      return;
    case "select":
      if (value) params.set(def.key, value);
      else params.delete(def.key);
  }
}

export interface ListParams {
  /** Per key of the defs: a select its value, a period "YYYY-MM-DD|YYYY-MM-DD", a toggle "1", else null. */
  values: Record<string, string | null>;
  search: string;
  /** Replaces the entry in the history, so typing does not fill the back button. */
  setSearch: (value: string) => void;
  set: (key: string, value: string | null) => void;
  /** Clears the search and every filter of the defs. */
  reset: () => void;
  /** A search or a filter is set: an empty list is then FilteredEmpty, not EmptyState (COMPONENTS 6.1). */
  active: boolean;
}

export function useListParams(defs: ReadonlyArray<ListParamDef>): ListParams {
  const [params, setParams] = useSearchParams();
  const values: Record<string, string | null> = {};
  for (const def of defs) values[def.key] = read(params, def);
  const search = params.get(searchParam) ?? "";

  const update = (change: (next: URLSearchParams) => void, replace: boolean) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        change(next);
        return next;
      },
      { replace, preventScrollReset: true },
    );

  return {
    values,
    search,
    setSearch: (value) =>
      update((next) => {
        if (value === "") next.delete(searchParam);
        else next.set(searchParam, value);
      }, true),
    set: (key, value) =>
      update((next) => write(next, defs.find((def) => def.key === key) ?? { key, kind: "select" }, value), false),
    reset: () =>
      update((next) => {
        next.delete(searchParam);
        for (const def of defs) write(next, def, null);
      }, false),
    active: search.trim() !== "" || Object.values(values).some((value) => value !== null),
  };
}

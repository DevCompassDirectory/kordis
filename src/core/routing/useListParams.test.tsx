// The stand of a list in the address (COMPONENTS 4.12): read, write, replace while typing, and reset.
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, useLocation, useNavigationType } from "react-router";
import { describe, expect, it } from "vitest";
import { type ListParamDef, useListParams } from "./useListParams";

const defs: ListParamDef[] = [
  { key: "project", kind: "select" },
  { key: "periode", kind: "period" },
  { key: "ingetrokken", kind: "toggle" },
];

function setup(entry: string) {
  const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[entry]}>{children}</MemoryRouter>;
  return renderHook(
    () => ({ list: useListParams(defs), location: useLocation(), navigation: useNavigationType() }),
    { wrapper },
  );
}

describe("useListParams", () => {
  it("reads the filters from the address, a period as one value", () => {
    const { result } = setup("/dossiers?project=p1&periode.van=2027-03-01&periode.tot=2027-03-31&ingetrokken=1&zoek=Mark");
    expect(result.current.list.values).toEqual({ project: "p1", periode: "2027-03-01|2027-03-31", ingetrokken: "1" });
    expect(result.current.list.search).toBe("Mark");
    expect(result.current.list.active).toBe(true);
  });

  it("gives null for what is not set or not a day, and is not active then", () => {
    const { result } = setup("/dossiers?periode.van=morgen&ingetrokken=ja&project=");
    expect(result.current.list.values).toEqual({ project: null, periode: null, ingetrokken: null });
    expect(result.current.list.search).toBe("");
    expect(result.current.list.active).toBe(false);
  });

  it("keeps one side of a period", () => {
    const { result } = setup("/dossiers?periode.tot=2027-03-31");
    expect(result.current.list.values.periode).toBe("|2027-03-31");
  });

  it("writes a filter as a new entry in the history, and a period as two params", () => {
    const { result } = setup("/dossiers?export=ready");
    act(() => result.current.list.set("project", "p1"));
    act(() => result.current.list.set("periode", "2027-03-01|"));
    act(() => result.current.list.set("ingetrokken", "1"));
    const params = new URLSearchParams(result.current.location.search);
    expect(params.get("project")).toBe("p1");
    expect(params.get("periode.van")).toBe("2027-03-01");
    expect(params.has("periode.tot")).toBe(false);
    expect(params.get("ingetrokken")).toBe("1");
    expect(params.get("export")).toBe("ready");
    expect(result.current.navigation).toBe("PUSH");
    act(() => result.current.list.set("project", null));
    expect(new URLSearchParams(result.current.location.search).has("project")).toBe(false);
  });

  it("replaces the entry in the history while typing in the search", () => {
    const { result } = setup("/dossiers");
    act(() => result.current.list.setSearch("Ma"));
    expect(result.current.navigation).toBe("REPLACE");
    expect(new URLSearchParams(result.current.location.search).get("zoek")).toBe("Ma");
    act(() => result.current.list.setSearch(""));
    expect(new URLSearchParams(result.current.location.search).has("zoek")).toBe(false);
  });

  it("clears the search and its own filters, and leaves the other params", () => {
    const { result } = setup("/dossiers?project=p1&periode.van=2027-03-01&ingetrokken=1&zoek=Mark&export=ready");
    act(() => result.current.list.reset());
    expect(result.current.location.search).toBe("?export=ready");
    expect(result.current.list.active).toBe(false);
  });
});

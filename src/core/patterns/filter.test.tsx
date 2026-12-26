// The FilterBar and FilteredEmpty of step 2.17 (COMPONENTS 4.12 and 6.1).
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderUi } from "~/test/render";
import { FilterBar, type FilterDef } from "./FilterBar";
import { FilteredEmpty } from "./FilteredEmpty";
import { joinPeriod, splitPeriod, toggleOn } from "./filterValues";

const filters: FilterDef[] = [
  {
    key: "project",
    kind: "select",
    label: "Project",
    options: [{ value: "p1", label: "Zomerfestival" }],
  },
  {
    key: "person",
    kind: "select",
    label: "Persoon",
    options: [{ value: "u1", label: "Mark de Wit" }],
    allLabel: "Iedereen",
  },
  { key: "periode", kind: "period", label: "Periode" },
  { key: "ingetrokken", kind: "toggle", label: "Ook ingetrokken" },
];

describe("splitPeriod and joinPeriod", () => {
  it("keep a period as one value, with either side empty", () => {
    expect(joinPeriod("2027-03-01", "2027-03-31")).toBe(
      "2027-03-01|2027-03-31",
    );
    expect(joinPeriod("2027-03-01", null)).toBe("2027-03-01|");
    expect(joinPeriod(null, "2027-03-31")).toBe("|2027-03-31");
    expect(joinPeriod(null, "")).toBeNull();
    expect(splitPeriod("|2027-03-31")).toEqual({
      from: null,
      to: "2027-03-31",
    });
    expect(splitPeriod(null)).toEqual({ from: null, to: null });
  });

  it("drop what is not a day", () => {
    expect(splitPeriod("morgen|2027-13")).toEqual({ from: null, to: null });
    expect(joinPeriod("1 maart", null)).toBeNull();
  });
});

describe("FilterBar", () => {
  it("shows the search, the selects with Alle first, the period and the toggle", async () => {
    const { user } = renderUi(
      <FilterBar
        search=""
        onSearch={vi.fn()}
        filters={filters}
        values={{}}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("Zoeken")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Filter" }));
    const project = screen.getByLabelText("Project") as HTMLSelectElement;
    expect(project.options[0]?.textContent).toBe("Alle");
    expect(project.selectedOptions[0]?.textContent).toBe("Alle");
    expect(
      (screen.getByLabelText("Persoon") as HTMLSelectElement).options[0]
        ?.textContent,
    ).toBe("Iedereen");
    expect(screen.getByRole("group", { name: "Periode" })).toBeTruthy();
    expect(screen.getByLabelText("Van")).toBeTruthy();
    expect(screen.getByLabelText("Tot en met")).toBeTruthy();
    expect(
      screen.getByRole("checkbox", { name: "Ook ingetrokken" }),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Wis de filters" })).toBeNull();
  });

  it("has no search field without onSearch, and takes its own label", () => {
    const { unmount } = renderUi(
      <FilterBar
        filters={filters}
        values={{}}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />,
    );
    expect(screen.queryByLabelText("Zoeken")).toBeNull();
    unmount();
    renderUi(
      <FilterBar
        searchLabel="Zoek op naam"
        search=""
        onSearch={vi.fn()}
        values={{}}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("Zoek op naam")).toBeTruthy();
  });

  it("gives every change as a key and a string, and null for Alle", async () => {
    const onChange = vi.fn();
    const onSearch = vi.fn();
    const { user } = renderUi(
      <FilterBar
        search=""
        onSearch={onSearch}
        filters={filters}
        values={{ project: "p1" }}
        onChange={onChange}
        onReset={vi.fn()}
      />,
    );
    await user.type(screen.getByLabelText("Zoeken"), "M");
    expect(onSearch).toHaveBeenCalledWith("M");
    await user.click(screen.getByRole("button", { name: /Filter/ }));
    await user.selectOptions(screen.getByLabelText("Project"), "Alle");
    expect(onChange).toHaveBeenLastCalledWith("project", null);
    await user.selectOptions(screen.getByLabelText("Persoon"), "Mark de Wit");
    expect(onChange).toHaveBeenLastCalledWith("person", "u1");
    fireEvent.change(screen.getByLabelText("Van"), {
      target: { value: "2027-03-01" },
    });
    expect(onChange).toHaveBeenLastCalledWith("periode", "2027-03-01|");
    await user.click(screen.getByRole("checkbox", { name: "Ook ingetrokken" }));
    expect(onChange).toHaveBeenLastCalledWith("ingetrokken", toggleOn);
  });

  it("shows the values it gets, and the reset when something is set", async () => {
    const onChange = vi.fn();
    const onReset = vi.fn();
    const { user } = renderUi(
      <FilterBar
        filters={filters}
        values={{
          project: "p1",
          periode: "2027-03-01|2027-03-31",
          ingetrokken: toggleOn,
        }}
        onChange={onChange}
        onReset={onReset}
      />,
    );
    // Three filters are on: the button says so, also to a screen reader.
    expect(
      screen.getByRole("button", { name: /Filter/ }).textContent,
    ).toContain("3 aan");
    await user.click(screen.getByRole("button", { name: /Filter/ }));
    expect(
      (screen.getByLabelText("Project") as HTMLSelectElement).selectedOptions[0]
        ?.textContent,
    ).toBe("Zomerfestival");
    expect((screen.getByLabelText("Van") as HTMLInputElement).value).toBe(
      "2027-03-01",
    );
    expect(
      (screen.getByLabelText("Tot en met") as HTMLInputElement).value,
    ).toBe("2027-03-31");
    expect(
      (
        screen.getByRole("checkbox", {
          name: "Ook ingetrokken",
        }) as HTMLInputElement
      ).checked,
    ).toBe(true);
    fireEvent.change(screen.getByLabelText("Tot en met"), {
      target: { value: "" },
    });
    expect(onChange).toHaveBeenLastCalledWith("periode", "2027-03-01|");
    await user.click(screen.getByRole("checkbox", { name: "Ook ingetrokken" }));
    expect(onChange).toHaveBeenLastCalledWith("ingetrokken", null);
    await user.click(screen.getByRole("button", { name: "Wis de filters" }));
    expect(onReset).toHaveBeenCalledOnce();
  });

  it("keeps the filters in a panel that Escape and a click outside close, and puts the action on the right", async () => {
    const { user, container } = renderUi(
      <FilterBar
        filters={filters}
        values={{}}
        onChange={vi.fn()}
        onReset={vi.fn()}
        action={<button type="button">Nieuw</button>}
      />,
    );
    const open = screen.getByRole("button", { name: "Filter" });
    const panel = container.querySelector<HTMLElement>("[data-filter-panel]")!;
    expect(panel.hidden).toBe(true);
    await user.click(open);
    expect(open.getAttribute("aria-expanded")).toBe("true");
    expect(panel.hidden).toBe(false);
    await user.keyboard("{Escape}");
    expect(panel.hidden).toBe(true);
    expect(document.activeElement).toBe(open);
    await user.click(open);
    await user.click(screen.getByRole("button", { name: "Nieuw" }));
    expect(panel.hidden).toBe(true);
    // The panel lies over the list, so opening it moves nothing.
    expect(panel.className).toContain("absolute");
  });

  it("has a Filter button as high as the search field, and the period on two columns", async () => {
    const { user } = renderUi(
      <FilterBar
        search=""
        onSearch={vi.fn()}
        filters={filters}
        values={{ project: "p1" }}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />,
    );
    const open = screen.getByRole("button", { name: /Filter/ });
    expect(open.className.split(" ")).toContain("h-10");
    expect(screen.getByLabelText("Zoeken").className.split(" ")).toContain(
      "h-10",
    );
    expect(
      screen.getByRole("button", { name: "Wis de filters" }).className,
    ).toContain("h-10");
    await user.click(open);
    const period = screen.getByRole("group", { name: "Periode" });
    const from = screen.getByLabelText("Van");
    const columns = from.closest(".grid")!;
    expect(period.contains(columns)).toBe(true);
    expect(columns.className).toContain("grid-cols-2");
    expect(columns.contains(screen.getByLabelText("Tot en met"))).toBe(true);
  });

  it("keeps Filter and Wis de filters together, and lets the search give way first", () => {
    const { container } = renderUi(
      <FilterBar
        search=""
        onSearch={vi.fn()}
        filters={filters}
        values={{ project: "p1" }}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />,
    );
    const group = container.querySelector<HTMLElement>("[data-filter-group]")!;
    const classes = group.className.split(" ");
    expect(classes).toContain("flex-none");
    expect(classes).not.toContain("flex-wrap");
    expect(
      group.contains(screen.getByRole("button", { name: /^Filter/ })),
    ).toBe(true);
    const reset = screen.getByRole("button", { name: "Wis de filters" });
    expect(group.contains(reset)).toBe(true);
    expect(reset.className).toContain("whitespace-nowrap");
    // The search is 260 pixels at most, and gives way down to 200 before the group leaves its line.
    const search = container.querySelector<HTMLElement>(
      "[data-pattern='filter-bar'] > div",
    )!;
    expect(search.contains(screen.getByLabelText("Zoeken"))).toBe(true);
    expect(search.className).toContain("sm:max-w-[260px]");
    expect(search.className).toContain("sm:flex-[1_1_200px]");
  });

  it("moves the panel left so it never sticks out past the right edge of the bar", async () => {
    const { user, container } = renderUi(
      <FilterBar
        filters={filters}
        values={{}}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />,
    );
    const bar = container.querySelector<HTMLElement>(
      "[data-pattern='filter-bar']",
    )!;
    const open = screen.getByRole("button", { name: "Filter" });
    const panel = container.querySelector<HTMLElement>("[data-filter-panel]")!;
    const rect = (left: number, width: number) =>
      ({ left, right: left + width, width }) as DOMRect;
    // As on a tablet: a bar of 488 pixels from 256, Filter at 495, a panel of 320.
    vi.spyOn(bar, "getBoundingClientRect").mockReturnValue(rect(256, 488));
    vi.spyOn(open.parentElement!, "getBoundingClientRect").mockReturnValue(
      rect(495, 118),
    );
    Object.defineProperty(panel, "offsetWidth", { value: 320 });
    await user.click(open);
    expect(panel.style.left).toBe("-71px");
  });
});

describe("FilteredEmpty", () => {
  it("says nothing was found and offers to clear the filters", async () => {
    const onReset = vi.fn();
    const { user } = renderUi(<FilteredEmpty onReset={onReset} />);
    expect(screen.getByText("Niets gevonden met deze filters")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Wis de filters" }));
    expect(onReset).toHaveBeenCalledOnce();
  });
});

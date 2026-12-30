import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderUi } from "~/test/render";
import { PairedBarChart } from "./PairedBarChart";

const bar = (root: Element, name: string) => root.querySelector<HTMLElement>(`[data-bar=${name}]`);

describe("PairedBarChart", () => {
  it("stacks tentative on first, and the scale holds them together", () => {
    const { container } = renderUi(
      <PairedBarChart
        label="Bezetting"
        firstLabel="Vast"
        tentativeLabel="Voorlopig"
        secondLabel="Nodig"
        groups={[{ key: "2", label: "wk 2", first: 3, tentative: 5, second: 4, title: "Week 2" }]}
      />,
    );
    // 3 and 5 together are 8, the top of the scale, although nodig is 4.
    expect(bar(container, "first")!.style.height).toBe("37.5%");
    expect(bar(container, "tentative")!.style.height).toBe("62.5%");
    expect(container.textContent).toContain("Voorlopig");
  });

  it("shows the figures of a group on hover and focus, and Escape closes them", async () => {
    const detail = { title: "Week 2", rows: [{ label: "Open", value: 7 }] };
    const { user } = renderUi(
      <PairedBarChart label="Bezetting" firstLabel="Vast" secondLabel="Nodig" groups={[{ key: "2", label: "wk 2", first: 3, second: 10, title: "3 van 10", detail }]} />,
    );
    const group = screen.getByRole("listitem");
    expect(screen.queryByText("Open")).toBeNull();
    await user.hover(group);
    expect(screen.getByText("Open").nextSibling?.textContent).toBe("7");
    await user.unhover(group);
    expect(screen.queryByText("Open")).toBeNull();
    await user.tab();
    expect(screen.getByText("Open")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByText("Open")).toBeNull();
  });

  it("without tentative has no stripe and no third name", () => {
    const { container } = renderUi(
      <PairedBarChart label="Bezetting" firstLabel="Bezet" secondLabel="Nodig" groups={[{ key: "2", label: "wk 2", first: 3, second: 4, title: "Week 2" }]} />,
    );
    expect(bar(container, "tentative")).toBeNull();
    expect(container.querySelectorAll("figcaption > span")).toHaveLength(3);
  });
});

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderUi } from "~/test/render";
import { FillTrack } from "./FillTrack";

const width = (root: Element, part: string) => root.querySelector<HTMLElement>(`[data-fill=${part}]`)?.style.width;

describe("FillTrack", () => {
  it("draws firm over firm and tentative together, and says the count for a screen reader", () => {
    const { container } = renderUi(<FillTrack firm={3} tentative={6} total={15} label="9 van de 15 plekken bezet" />);
    expect(width(container, "firm")).toBe("20%");
    expect(width(container, "tentative")).toBe("60%");
    expect(screen.getByText("9 van de 15 plekken bezet").className).toBe("sr-only");
    expect(container.textContent).toContain("9/15");
  });

  it("stays inside the track with too many people, and empty without places", () => {
    const { container, rerender } = renderUi(<FillTrack firm={20} total={15} />);
    expect(width(container, "firm")).toBe("100%");
    expect(width(container, "tentative")).toBeUndefined();
    rerender(<FillTrack firm={0} total={0} />);
    expect(width(container, "firm")).toBe("0%");
  });
});

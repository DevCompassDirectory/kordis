import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StickyActionBar } from "./StickyActionBar";

describe("StickyActionBar (O.10)", () => {
  it("sticks in the column in the light purple, without a line or a shadow, with the summary on the left", () => {
    render(
      <StickyActionBar summary={{ strong: "0 van 3 beantwoord", muted: "Festival Zuid" }}>
        <button>Antwoord versturen</button>
      </StickyActionBar>,
    );
    const bar = document.querySelector("[data-sticky-action]")!;
    expect(bar).toHaveClass("sticky", "bottom-4", "bg-surface-tint-strong", "flex-wrap");
    expect(bar.className).not.toMatch(/(^| )(fixed|border-t|shadow)/);
    expect(document.querySelector("[data-sticky-summary]")).toHaveTextContent("0 van 3 beantwoord · Festival Zuid");
    expect(screen.getByRole("button", { name: "Antwoord versturen" })).toBeTruthy();
  });

  it("is a phone thing unless a link page asks it to stay on a wide screen (O.31)", () => {
    const { rerender } = render(
      <StickyActionBar>
        <button>Opslaan</button>
      </StickyActionBar>,
    );
    expect(document.querySelector("[data-sticky-action]")).toHaveClass("sm:hidden");
    rerender(
      <StickyActionBar wide="static">
        <button>Opslaan</button>
      </StickyActionBar>,
    );
    const bar = document.querySelector("[data-sticky-action]")!;
    expect(bar.className).not.toMatch(/sm:hidden/);
    expect(bar).toHaveClass("sm:static", "sm:bg-transparent");
  });

  it("sets its height in --sticky-bar-h and takes it away again", () => {
    const { unmount } = render(
      <StickyActionBar>
        <button>Opslaan</button>
      </StickyActionBar>,
    );
    expect(document.documentElement.style.getPropertyValue("--sticky-bar-h")).not.toBe("");
    unmount();
    expect(document.documentElement.style.getPropertyValue("--sticky-bar-h")).toBe("");
  });
});

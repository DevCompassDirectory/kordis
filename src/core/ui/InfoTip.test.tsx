// InfoTip (OMBOUWPLAN Deel A, De ? met uitleg): the ? of 18 that knows no routes.
import { act, fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderUi } from "~/test/render";
import { InfoTip } from "./InfoTip";

describe("InfoTip", () => {
  it("a click keeps it open with aria-expanded, Esc closes it and the focus goes back to the ?", async () => {
    const { user } = renderUi(<InfoTip text="Wat jij of je team nu moet doen." />);
    const button = screen.getByRole("button", { name: "Uitleg" });
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Wat jij of je team nu moet doen.");
    await user.keyboard("{Escape}");
    await act(() => new Promise((r) => setTimeout(r, 0)));
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(button);
  });

  it("a second ? closes the first", async () => {
    const { user } = renderUi(
      <>
        <InfoTip text="Eerste" label="Eerste uitleg" />
        <InfoTip text="Tweede" label="Tweede uitleg" />
      </>,
    );
    const first = screen.getByRole("button", { name: "Eerste uitleg" });
    const second = screen.getByRole("button", { name: "Tweede uitleg" });
    await user.click(first);
    expect(first).toHaveAttribute("aria-expanded", "true");
    await user.click(second);
    expect(second).toHaveAttribute("aria-expanded", "true");
    expect(first).toHaveAttribute("aria-expanded", "false");
  });

  it("without more there is no link; closed the box is hidden, so it takes no room", () => {
    renderUi(<InfoTip text="Uitleg zonder link" />);
    const box = document.querySelector("[data-infotip-box]")!;
    expect(box).toHaveAttribute("hidden");
    expect(box).toHaveClass("absolute");
    expect(document.querySelector("a")).toBeNull();
  });

  it("opens to the left when there is no room on the right", () => {
    renderUi(<InfoTip text="Aan de rand" />);
    const button = screen.getByRole("button", { name: "Uitleg" });
    button.getBoundingClientRect = () => ({ left: window.innerWidth - 30, width: 18, top: 0, right: 0, bottom: 0, height: 18, x: 0, y: 0, toJSON: () => ({}) });
    fireEvent.mouseEnter(button.parentElement!);
    expect(document.querySelector("[data-infotip-box]")).toHaveAttribute("data-infotip-box", "right");
  });
});

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderUi } from "~/test/render";
import { Popover } from "./Popover";

function Example() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <div>
      <button
        type="button"
        onClick={(event) => {
          // Like a bar in the agenda: a second click on the same anchor closes.
          const at = event.currentTarget;
          setAnchor((open) => (open === at ? null : at));
        }}
      >
        Lowlands
      </button>
      <p>Buiten</p>
      <Popover anchor={anchor} onClose={() => setAnchor(null)} label="Wie erop staat">
        <a href="/projecten/p1">Jeroen Kok</a>
        <a href="/projecten/p1/opzet">Naar het project</a>
      </Popover>
      <button type="button">Daarna</button>
    </div>
  );
}

describe("Popover", () => {
  it("puts the focus in it, and Escape closes it with the focus back on the anchor", async () => {
    const { user } = renderUi(<Example />);
    const anchor = screen.getByRole("button", { name: "Lowlands" });
    await user.click(anchor);
    const dialog = await screen.findByRole("dialog", { name: "Wie erop staat" });
    expect(dialog.style.position).toBe("fixed");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("link", { name: "Jeroen Kok" })));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(anchor);
  });

  it("closes on a click outside and gives the focus back to the anchor", async () => {
    const { user } = renderUi(<Example />);
    const anchor = screen.getByRole("button", { name: "Lowlands" });
    await user.click(anchor);
    await screen.findByRole("dialog");
    await user.click(screen.getByText("Buiten"));
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(anchor));
  });

  it("stays open on a click inside it", async () => {
    const { user } = renderUi(<Example />);
    await user.click(screen.getByRole("button", { name: "Lowlands" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(dialog);
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("closes on a second click on the same anchor, and does not open again", async () => {
    const { user } = renderUi(<Example />);
    const anchor = screen.getByRole("button", { name: "Lowlands" });
    await user.click(anchor);
    await screen.findByRole("dialog");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("link", { name: "Jeroen Kok" })));
    await user.click(anchor);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes on Tab past the end and on Shift+Tab before the start, with the focus on the anchor", async () => {
    const { user } = renderUi(<Example />);
    const anchor = screen.getByRole("button", { name: "Lowlands" });
    await user.click(anchor);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("link", { name: "Jeroen Kok" })));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Naar het project" }));
    await user.tab();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(anchor);

    await user.click(anchor);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("link", { name: "Jeroen Kok" })));
    await user.tab({ shift: true });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(anchor);
  });
});

// The place, with the sizes of a screen, an anchor and the window made up: happy-dom lays nothing out.
describe("Popover place", () => {
  const size = { height: 250, width: 300 };
  const measuredAt: string[] = [];
  let screenSize = { width: 1200, client: 1200, height: 800 };

  beforeEach(() => {
    measuredAt.length = 0;
    vi.spyOn(window, "innerWidth", "get").mockImplementation(() => screenSize.width);
    vi.spyOn(window, "innerHeight", "get").mockImplementation(() => screenSize.height);
    vi.spyOn(document.documentElement, "clientWidth", "get").mockImplementation(() => screenSize.client);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (this: HTMLElement) {
      if (!this.hasAttribute("data-popover")) return 0;
      // The width the window had when it was measured.
      measuredAt.push(this.style.width);
      return size.height;
    });
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.hasAttribute("data-popover") ? size.width : 0;
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.querySelectorAll("[data-test-anchor]").forEach((element) => element.remove());
  });

  function place(box: { top: number; bottom: number; left: number }, onClose = () => undefined) {
    const anchor = document.createElement("button");
    anchor.setAttribute("data-test-anchor", "");
    document.body.append(anchor);
    const rect = { ...box, right: box.left + 120, x: box.left, y: box.top, width: 120, height: box.bottom - box.top };
    anchor.getBoundingClientRect = () => ({ ...rect, toJSON: () => rect }) as DOMRect;
    const move = (next: Partial<typeof box>) => {
      Object.assign(rect, next);
      act(() => {
        window.dispatchEvent(new Event("resize"));
      });
    };
    render(
      <Popover anchor={anchor} onClose={onClose} label="Lowlands">
        <a href="/p">Naar het project</a>
      </Popover>,
    );
    return { anchor, dialog: screen.getByRole("dialog"), move };
  }

  it("opens under the anchor, lined up with its left edge", () => {
    screenSize = { width: 1200, client: 1200, height: 800 };
    size.height = 250;
    const { dialog } = place({ top: 100, bottom: 126, left: 200 });
    expect(dialog.style.top).toBe("132px");
    expect(dialog.style.left).toBe("200px");
    expect(dialog.style.maxHeight).toBe("560px");
  });

  it("opens above the anchor when there is no room under it", () => {
    screenSize = { width: 1200, client: 1200, height: 800 };
    size.height = 250;
    const { dialog } = place({ top: 700, bottom: 726, left: 1100 });
    expect(dialog.style.top).toBe("444px");
    // Pushed back inside the screen: 1200 - 300 - 8.
    expect(dialog.style.left).toBe("892px");
  });

  it("keeps the side of the first measuring when it grows", () => {
    screenSize = { width: 1200, client: 1200, height: 800 };
    size.height = 250;
    const { dialog, move } = place({ top: 394, bottom: 420, left: 200 });
    expect(dialog.style.top).toBe("426px");
    size.height = 390;
    move({});
    expect(dialog.style.top).toBe("426px");
    // It scrolls in the room under the anchor: 800 - 420 - 6 - 8.
    expect(dialog.style.maxHeight).toBe("366px");
  });

  it("above the anchor it scrolls instead of covering the anchor", () => {
    screenSize = { width: 1200, client: 1200, height: 667 };
    size.height = 460;
    const { dialog } = place({ top: 330, bottom: 350, left: 200 });
    const top = parseFloat(dialog.style.top);
    const maxHeight = parseFloat(dialog.style.maxHeight);
    expect(top).toBeGreaterThanOrEqual(8);
    expect(top + maxHeight).toBeLessThanOrEqual(330 - 6);
  });

  it("follows the anchor out of the screen instead of sticking to the edge", () => {
    screenSize = { width: 1200, client: 1200, height: 800 };
    size.height = 250;
    const { dialog, move } = place({ top: 100, bottom: 126, left: 200 });
    move({ top: -300, bottom: -274 });
    expect(dialog.style.top).toBe("-268px");
  });

  it("closes when the anchor is no longer on the page", () => {
    const onClose = vi.fn();
    const { anchor, move } = place({ top: 100, bottom: 126, left: 200 }, onClose);
    anchor.remove();
    move({});
    expect(onClose).toHaveBeenCalled();
  });

  it("takes the width of a phone, already when it is measured hidden", () => {
    screenSize = { width: 375, client: 375, height: 667 };
    size.height = 250;
    const { dialog } = place({ top: 100, bottom: 126, left: 200 });
    expect(dialog.style.left).toBe("8px");
    expect(dialog.style.width).toBe("359px");
    expect(measuredAt[0]).toBe("359px");
  });

  it("chooses the phone by the width of the window with its scroll bar, like the media query", () => {
    // 705 wide with a scroll bar of 15: no phone, though the page itself is 690.
    screenSize = { width: 705, client: 690, height: 800 };
    size.height = 250;
    const { dialog } = place({ top: 100, bottom: 126, left: 200 });
    expect(dialog.style.width).toBe("");
    expect(dialog.style.left).toBe("200px");
  });
});

describe("Popover with nothing to focus", () => {
  it("closes on Tab", () => {
    const anchor = document.createElement("button");
    document.body.append(anchor);
    const onClose = vi.fn();
    render(
      <Popover anchor={anchor} onClose={onClose} label="Lowlands">
        <p>Niets</p>
      </Popover>,
    );
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Tab" });
    expect(onClose).toHaveBeenCalled();
    anchor.remove();
  });
});

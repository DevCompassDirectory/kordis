import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { type SectionBlock, type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
import { stubMedia } from "~/test/browser";
import { seeded } from "./home/motion";
import { renderUi } from "~/test/render";
import HomePage from "./HomePage";
import { bannedWords } from "~shared/wording.ts";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock("~/site/config");
  vi.resetModules();
});

// A query of the tour asks for no-preference; one of Reveal for reduce. A width matches, as on a wide screen.
const still = (query: string) => (query.includes("no-preference") ? false : query.includes("reduce") ? true : query.includes("min-width"));
const moving = (query: string) => (query.includes("no-preference") ? true : query.includes("reduce") ? false : query.includes("min-width"));

function renderHome() {
  stubMedia(still);
  return renderUi(<HomePage />);
}

function blocks(container: HTMLElement): SectionBlock[] {
  return [...container.querySelectorAll<HTMLElement>("section[data-layout]")].map((node) => ({
    layout: node.dataset.layout as SectionLayout,
    line: node.hasAttribute("data-line"),
    flip: Boolean(node.querySelector("[data-flip]")),
    tint: Boolean(node.querySelector("[data-tint]")),
  }));
}

describe("Home", () => {
  it("has the blocks of homepage E in their order, with their anchors, and no two alike in a row", () => {
    const { container } = renderHome();
    const sections = [...container.querySelectorAll<HTMLElement>("section[data-layout]")];
    expect(sections.map((node) => node.dataset.layout + (node.id ? `#${node.id}` : ""))).toEqual([
      "intro",
      "head",
      "head#hoe",
      "two",
      "two",
      "board",
      "roles#wie",
      "two#dossier",
      "end#pilot",
    ]);
    expect(sectionOrderErrors(blocks(container))).toEqual([]);
    expect(container.querySelector("section[data-layout=board] #planbord")).not.toBeNull();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Van een vraag aan je ploeg tot een rond project.");
  });

  it("has the window of Inplannen under the opening, and four steps with three points each", () => {
    const { container } = renderHome();
    const intro = container.querySelector("section[data-layout=intro]")!;
    expect(intro.querySelector("[data-stage] [data-window]")).not.toBeNull();
    const steps = container.querySelectorAll("#hoe [data-step]");
    expect([...steps].map((step) => step.querySelector("h3")?.textContent)).toEqual(["Opzet", "Uitvragen", "Inplannen", "Dossiers"]);
    for (const step of steps) expect(step.querySelectorAll("ul li")).toHaveLength(3);
    expect(steps[0]).toHaveTextContent("Stap 1 van 4");
  });

  it("sends the actions to the pilot, Inloggen and the steps, and counts both places", () => {
    const { container } = renderHome();
    expect([...container.querySelectorAll("[data-cta]")].map((node) => node.getAttribute("data-cta"))).toEqual(["home-hero", "home-end"]);
    for (const link of screen.getAllByRole("link", { name: "Meld je aan als pilot" })) expect(link).toHaveAttribute("href", "/pilot");
    expect(screen.getByRole("link", { name: "Bekijk hoe het werkt" })).toHaveAttribute("href", "#hoe");
    const end = container.querySelector("#pilot")!;
    expect(end.querySelector("a[href='/inloggen']")).not.toBeNull();
    expect(end.querySelector("[data-made]")).toHaveTextContent("Gebouwd vanuit de praktijk");
  });

  it("switches Zoals nu and Met Kordis with a click and with the keyboard, the side away inert", () => {
    const { container } = renderHome();
    const now = screen.getByRole("button", { name: "Zoals nu" });
    const kordis = screen.getByRole("button", { name: "Met Kordis" });
    const panel = (name: string) => container.querySelector<HTMLElement>(`[data-panel=${name}]`)!;
    expect(kordis).toHaveAttribute("aria-pressed", "true");
    expect(panel("now").inert).toBe(true);
    expect(panel("now")).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(now);
    expect(now).toHaveAttribute("aria-pressed", "true");
    expect(kordis).toHaveAttribute("aria-pressed", "false");
    expect(panel("now").inert).toBe(false);
    expect(panel("kordis").inert).toBe(true);
    kordis.focus();
    fireEvent.keyDown(kordis, { key: "Enter" });
    fireEvent.click(kordis);
    expect(kordis).toHaveAttribute("aria-pressed", "true");
    expect(panel("kordis").inert).toBe(false);
  });

  it("shows Met Kordis when built in advance, with a switch that waits for the page", () => {
    const html = renderToString(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );
    const page = new DOMParser().parseFromString(html, "text/html");
    expect(page.querySelector("[data-panel=kordis]")).not.toHaveAttribute("inert");
    expect(page.querySelector("[data-panel=now]")).toHaveAttribute("inert");
    for (const button of page.querySelectorAll("[data-compare] button")) expect(button).toHaveAttribute("disabled");
  });

  it("has green, orange and red only in the card of the dossier, and Bezet and Twee keer ingepland without them", () => {
    const { container } = renderHome();
    const coloured = [...container.querySelectorAll("[class*='outcome-']")];
    expect(coloured.length).toBeGreaterThan(0);
    for (const node of coloured) expect(node.closest("[data-example=dossier], [data-pane=dossier]")).not.toBeNull();
    expect(container.querySelectorAll("[data-example=dossier] [data-outcome]")).toHaveLength(3);
    expect(container.querySelector("[data-busy]")!.className).not.toMatch(/outcome|danger|warning|red|orange/);
    const double = container.querySelector("section[data-layout=board] [data-bar=double]");
    expect(double).not.toBeNull();
    expect(double!.className).not.toMatch(/danger|red/);
  });

  it("speaks of the pilot during the pilot only, and has no amount", async () => {
    const { container } = renderHome();
    expect(container.textContent).not.toMatch(/€/);
    expect(screen.getAllByText(/Tot oktober 2027 werken we/)).toHaveLength(2);
    vi.doMock("~/site/config", async (original) => ({ ...(await original<object>()), siteMode: "open" }));
    const { default: OpenHome } = await import("./HomePage");
    const open = renderUi(<OpenHome />);
    expect(open.container.textContent).not.toMatch(/oktober 2027|pilot/i);
    expect(open.container.querySelector("#pilot h2")).toHaveTextContent("Begin met Kordis");
  });

  it("uses none of the words Kordis never uses", () => {
    const { container } = renderHome();
    const text = (container.textContent ?? "").toLowerCase();
    for (const word of bannedWords) expect(text).not.toContain(word);
    expect(container.textContent).not.toMatch(/[!—–]/);
  });

  it("has its own window per step in the end state when it stands still, and no window that follows", () => {
    const { container } = renderHome();
    const tour = container.querySelector<HTMLElement>("[data-tour]")!;
    expect(tour.dataset.tour).toBe("still");
    const steps = [...container.querySelectorAll("#hoe [data-step]")];
    expect(steps[1]).toHaveTextContent("5 van 6 hebben geantwoord");
    expect(steps[2]!.querySelector("[data-pane=plan] [data-count]")).toHaveTextContent("Vast 8Voorlopig 2Open 0");
    expect(steps[3]).toHaveTextContent("Getekend door Sven de Vries");
    for (const step of steps) expect(step.getAttribute("data-state")).toMatch(/current|next/);
    expect(container.querySelector("[data-tour-stage]")).toHaveAttribute("aria-hidden", "true");
  });

  it("follows the scroll on a large screen: the step, the tab and the counts", async () => {
    stubMedia(moving);
    vi.stubGlobal("innerHeight", 1000);
    // p = (620 - top) / 800: Opzet is done, Uitvragen is halfway, the rest has not started.
    const tops: Record<string, number> = { "1": -900, "2": 220, "3": 900, "4": 1900 };
    const rect = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      const top = tops[(this as HTMLElement).dataset?.step ?? ""] ?? 5000;
      return { top, bottom: top + 1000, height: 1000, left: 0, right: 0, width: 0, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
    });
    const { container } = renderUi(<HomePage />);
    const stage = container.querySelector("[data-tour-stage]")!;
    await waitFor(() => expect(container.querySelector<HTMLElement>("[data-tour]")!.dataset.tour).toBe("live"));
    await waitFor(() => expect(container.querySelector("[data-step='2']")).toHaveAttribute("data-state", "current"));
    expect(container.querySelector("[data-step='1']")).toHaveAttribute("data-state", "past");
    expect([...stage.querySelectorAll("[data-current]")].map((node) => node.textContent)).toContain("Uitvragen");
    expect(stage.querySelector("[data-pane=ask] [data-count]")).toHaveTextContent("4 van 6 hebben geantwoord");
    expect(stage.querySelector("[data-pane=plan] [data-count]")).toHaveTextContent("Vast 0Voorlopig 0Open 10");
    expect(container.querySelectorAll("[data-step='2'] li[data-on]")).toHaveLength(2);
    rect.mockRestore();
  });

  it("lands the board in depth on its place with the same chance every time", async () => {
    const first = seeded(150127);
    const again = seeded(150127);
    expect([first(), first(), first()]).toEqual([again(), again(), again()]);
    stubMedia(moving);
    vi.stubGlobal("innerHeight", 1000);
    // The pin has no height in happy-dom, so the run is the whole block: 0.86 of it down is the end.
    const rect = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      const depth = (this as HTMLElement).dataset?.depth !== undefined;
      const top = depth ? -1720 : 5000;
      return { top, bottom: top + 2000, height: depth ? 2000 : 0, left: 0, right: 0, width: 0, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
    });
    const { container } = renderUi(<HomePage />);
    await waitFor(() => expect(container.querySelector<HTMLElement>("[data-depth]")!.dataset.depth).toBe("live"));
    const bars = [...container.querySelectorAll<HTMLElement>("[data-depth] [data-bar]")];
    expect(bars.length).toBeGreaterThan(0);
    for (const bar of bars) {
      expect(bar.style.transform).toBe("");
      expect(bar.style.opacity).toBe("1.000");
    }
    for (const note of container.querySelectorAll<HTMLElement>("[data-fragment]")) expect(note.style.opacity).toBe("0.000");
    rect.mockRestore();
  });

  it("goes once more to the anchor in the address after loading", async () => {
    stubMedia(still);
    window.history.replaceState(null, "", "/#dossier");
    const scroll = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scroll;
    renderUi(<HomePage />);
    await act(() => new Promise((done) => requestAnimationFrame(() => done(undefined))));
    await waitFor(() => expect(scroll).toHaveBeenCalled());
    expect((scroll.mock.contexts[0] as HTMLElement).id).toBe("dossier");
    Element.prototype.scrollIntoView = original;
    window.history.replaceState(null, "", "/");
  });
});

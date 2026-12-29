import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type SectionBlock, type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
import { stubMedia } from "~/test/browser";
import { seeded } from "~/site/blocks/storyMotion";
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
  it("has the blocks of homepage F in their order, with their anchors, and no two alike in a row", () => {
    const { container } = renderHome();
    const all = [...container.querySelectorAll<HTMLElement>("main section")];
    expect(all.map((node) => node.id || node.dataset.layout || (node.hasAttribute("data-made-by") ? "madeBy" : node.hasAttribute("data-vow") ? "vow" : "?"))).toEqual([
      "intro-split",
      "madeBy",
      "herken",
      "ziek",
      "hoe",
      "two",
      "vow",
      "dossier",
      "board",
      "wie",
      "pilot",
    ]);
    const sections = [...container.querySelectorAll<HTMLElement>("section[data-layout]")];
    expect(sections.map((node) => node.dataset.layout + (node.id ? `#${node.id}` : ""))).toEqual([
      "intro-split",
      "head#herken",
      "two#ziek",
      "head#hoe",
      "two",
      "board",
      "end#pilot",
    ]);
    expect(sectionOrderErrors(blocks(container))).toEqual([]);
    expect(container.querySelector("section[data-layout=board] #planbord")).not.toBeNull();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Planning voor evenementen, zonder rondje bellen.");
  });

  it("has the window of Inplannen and the phone under the opening, and four steps, the last one short", () => {
    const { container } = renderHome();
    const intro = container.querySelector("section[data-layout=intro-split]")!;
    expect(intro.querySelector("[data-stage] [data-window]")).not.toBeNull();
    expect(intro.querySelector("[data-stage] [data-phone]")).toHaveTextContent("Verstuurd. Je houdt de klus vast tot di 12 jan.");
    const steps = container.querySelectorAll("#hoe [data-step]");
    expect([...steps].map((step) => step.querySelector("h3")?.textContent)).toEqual(["Opzet", "Uitvragen", "Inplannen", "Dossiers"]);
    expect([...steps].map((step) => step.querySelectorAll("ul li").length)).toEqual([3, 3, 3, 2]);
    expect(steps[0]).toHaveTextContent("Stap 1 van 4");
  });

  it("sends the actions to the pilot, Inloggen and the steps, and counts the three places", () => {
    const { container } = renderHome();
    expect([...container.querySelectorAll("[data-cta]")].map((node) => node.getAttribute("data-cta"))).toEqual(["home-hero", "home-mid", "home-end"]);
    for (const link of screen.getAllByRole("link", { name: "Meld je aan als pilot" })) expect(link).toHaveAttribute("href", "/pilot");
    expect(screen.getByRole("link", { name: "Bekijk hoe het werkt" })).toHaveAttribute("href", "#hoe");
    const end = container.querySelector("#pilot")!;
    expect(end.querySelector("a[href='/inloggen']")).not.toBeNull();
    expect(container.querySelector("[data-made-by]")).toHaveTextContent("Gebouwd vanuit de praktijk.");
    expect(container.querySelector("[data-mid]")).toHaveTextContent("Tijdens de pilot betaal je niets.");
  });

  it("plays Iemand ziek from the sick report to a full shift, through the stand-in or the answers", async () => {
    const { container } = renderHome();
    const demo = within(container.querySelector<HTMLElement>("#ziek")!);
    const count = () => container.querySelector("[data-d-count]")!.textContent;
    expect(count()).toBe("4 van 4");
    fireEvent.click(demo.getByRole("button", { name: "Laat Sven zich ziek melden" }));
    expect(count()).toBe("3 van 4");
    expect(demo.getByText("Ik ben ziek. Tom kan het overnemen.")).toBeInTheDocument();
    expect(container.querySelector("[aria-current=step]")).toHaveTextContent("Oplossen");
    fireEvent.click(demo.getByRole("button", { name: "Tom Smit nemen" }));
    expect(count()).toBe("4 van 4");
    expect(demo.getByText(/Tom Smit staat op de plek van Sven/)).toBeInTheDocument();
    expect(container.querySelector("[aria-current=step]")).toHaveTextContent("Rond");
    fireEvent.click(demo.getByRole("button", { name: "Opnieuw" }));
    fireEvent.click(demo.getByRole("button", { name: "Laat Sven zich ziek melden" }));
    fireEvent.click(demo.getByRole("button", { name: "Plek uitvragen" }));
    // With less motion the answers come in at once; only Lotte said yes.
    await waitFor(() => expect(demo.getAllByText(/kan niet/)).toHaveLength(2));
    expect(demo.getAllByRole("button", { name: "Kiezen" })).toHaveLength(1);
    fireEvent.click(demo.getByRole("button", { name: "Kiezen" }));
    expect(demo.getByText(/Lotte Visser staat op de plek van Sven/)).toBeInTheDocument();
    expect(count()).toBe("4 van 4");
  });

  it("stands still with less motion: the chats, the dossier and the roles in their end state", () => {
    const { container } = renderHome();
    for (const seq of container.querySelectorAll("[data-seq]")) expect(seq).toHaveAttribute("data-seq", "shown");
    expect(container.querySelector("#dossier")).toHaveAttribute("data-story", "still");
    expect(container.querySelector("[data-dos-count]")).toHaveTextContent("13 van 13");
    expect(container.querySelector("#dossier")).toHaveTextContent("Getekend door Sven de Vries");
    expect(container.querySelector("#wie")).toHaveAttribute("data-story", "still");
    // Each role has its own screen under it.
    expect(container.querySelectorAll("#wie [data-role]")).toHaveLength(4);
    for (const role of container.querySelectorAll("#wie [data-role]")) expect(role.querySelector("[aria-hidden=true] > *")).not.toBeNull();
    expect(container.querySelector("[data-turn]")).toHaveAttribute("aria-label", "Met Kordis staat het op een plek.");
    expect(container.querySelector("[data-phone]")).toHaveAttribute("data-phone", "still");
  });

  it("shows no quote while there is none", () => {
    const { container } = renderHome();
    expect(container.querySelector("[data-quote]")).toBeNull();
  });

  it("puts the dossier and the roles in view while scrolling on a large screen, when they fit", async () => {
    stubMedia(moving);
    vi.stubGlobal("innerHeight", 1000);
    const rect = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      // The run of the dossier is halfway: p = 1500 / (3000 - 1000) is past the outcome, before the signature.
      const top = (this as HTMLElement).parentElement?.id === "dossier" ? -1500 : 5000;
      return { top, bottom: top + 3000, height: 3000, left: 0, right: 0, width: 0, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
    });
    const { container } = renderUi(<HomePage />);
    await waitFor(() => expect(container.querySelector("#dossier")).toHaveAttribute("data-story", "live"));
    await waitFor(() => expect(container.querySelector("#dossier [data-outcome=independent]")).toHaveAttribute("data-on"));
    expect(container.querySelector("[data-dos-count]")).toHaveTextContent("13 van 13");
    expect(container.querySelector("#wie")).toHaveAttribute("data-story", "live");
    expect(container.querySelectorAll("#wie [data-role-screen]")).toHaveLength(4);
    expect(container.querySelectorAll("#wie [data-role] [aria-hidden=true]")).toHaveLength(4);
    rect.mockRestore();
  });

  it("has green, orange and red only in the dossier, and Twee keer ingepland without them", () => {
    const { container } = renderHome();
    const coloured = [...container.querySelectorAll("[class*='outcome-']")];
    expect(coloured.length).toBeGreaterThan(0);
    for (const node of coloured) expect(node.closest("#dossier, [data-pane=dossier]")).not.toBeNull();
    expect(container.querySelectorAll("#dossier [data-outcome]")).toHaveLength(3);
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
    expect(steps[3]).toHaveTextContent("Zelfstandig");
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

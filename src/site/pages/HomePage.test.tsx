import { fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { type SectionBlock, type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
import { stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import HomePage from "./HomePage";
import { bannedWords } from "~shared/wording.ts";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock("~/site/config");
  vi.resetModules();
});

function renderHome(reduced = true) {
  stubReducedMotion(reduced);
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
      "board#planbord",
      "roles#wie",
      "two#dossier",
      "end#pilot",
    ]);
    expect(sectionOrderErrors(blocks(container))).toEqual([]);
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
    for (const node of coloured) expect(node.closest("[data-example=dossier]")).not.toBeNull();
    expect(container.querySelectorAll("[data-outcome]")).toHaveLength(3);
    expect(container.querySelector("[data-busy]")!.className).not.toMatch(/outcome|danger|warning|red|orange/);
    const double = container.querySelector("#planbord [data-bar=double]");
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
});

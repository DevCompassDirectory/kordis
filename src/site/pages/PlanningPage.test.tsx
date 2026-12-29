import { screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
import { siteModules } from "~/site/modules";
import { planningAnchors } from "~/site/planningAnchors";
import { stubIntersection, stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import FeaturesPage from "./FeaturesPage";
import PlanningPage from "./PlanningPage";
import { bannedWords } from "~shared/wording.ts";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

function renderPlanning() {
  stubReducedMotion(true);
  stubIntersection();
  return renderUi(<PlanningPage />);
}

/** The anchors of A04 3, in the order of the page. */
const a04 = ["dagen", "team", "personeel", "crew", "ziek", "planbord", "chat", "agenda", "hergebruik", "beoordelen"];

const parts = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>("main article[data-part]")];

describe("Planning", () => {
  it("shows the stage right under the title, and it is Beschikbaar in de pilot, from the list of modules", () => {
    const { container } = renderPlanning();
    const opening = container.querySelector("section[data-layout=hero]")!;
    expect(within(opening as HTMLElement).getByRole("heading", { level: 1 })).toHaveTextContent("Planning");
    expect(opening).toHaveTextContent("Beschikbaar in de pilot");
    expect(siteModules.find((module) => module.key === "planning")!.stage).toBe("available");
  });

  it("says that Planning is part of the core, and sends you to Prijzen for what that costs", () => {
    const { container } = renderPlanning();
    const opening = container.querySelector<HTMLElement>("section[data-layout=hero]")!;
    expect(opening).toHaveTextContent("Planning hoort bij de kern.");
    const links = within(opening).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveTextContent("Wat de kern kost");
    expect(links[0]).toHaveAttribute("href", "/prijzen");
  });

  it("has no price, no date and no button to try it", () => {
    const { container } = renderPlanning();
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/€|euro|per maand|\d+,\d{2}/i);
    expect(text).not.toMatch(/\d{1,2}-\d{1,2}-\d{2,4}|\b20\d{2}\b/);
    expect(text).not.toMatch(/\b(januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)\b/i);
    expect(text).not.toMatch(/\bQ[1-4]\b|kwartaal|binnenkort|probeer/i);
    const hero = [...container.querySelectorAll("section[data-layout=hero] a, section[data-layout=hero] button")];
    expect(hero.map((node) => node.getAttribute("href"))).toEqual(["/prijzen"]);
    const ctas = [...container.querySelectorAll("main [data-cta] a")];
    expect(ctas).toHaveLength(1);
    expect(ctas[0]).toHaveAttribute("href", "/pilot");
  });

  it("shows sketches only, each marked as a sketch, and never an example from the app", () => {
    const { container } = renderPlanning();
    expect(container.querySelector("[data-example]")).toBeNull();
    const sketches = container.querySelectorAll("[data-sketch]");
    // The opening, the fit and the ten functions.
    expect(sketches).toHaveLength(12);
    for (const sketch of sketches) expect(sketch).toHaveTextContent("schets, nog niet in de app");
  });

  it("has the ten functions of A04 once each, in its order, with a heading, a text and a sketch", () => {
    const { container } = renderPlanning();
    expect(parts(container).map((part) => part.id)).toEqual(a04);
    expect(Object.values(planningAnchors)).toEqual(a04);
    for (const part of parts(container)) {
      expect(part.className).toContain("scroll-mt-24");
      expect(within(part).getByRole("heading", { level: 2 })).toBeInTheDocument();
      expect(part.querySelectorAll("[data-sketch]")).toHaveLength(1);
    }
  });

  it("has the same table of contents as Mensen en dossiers, with every function", () => {
    renderPlanning();
    const toc = screen.getByRole("navigation", { name: "Op deze pagina" });
    expect(within(toc).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(a04.map((id) => `#${id}`));
  });

  it("says that a review is about the work and its place is the zzp'er's choice, without a score", () => {
    const { container } = renderPlanning();
    const review = container.querySelector("#beoordelen")!;
    expect(review).toHaveTextContent("kiest zelf of een terugblik op zijn paspoort staat");
    // The number of the part is decoration; the text and the sketch have no score.
    const copy = review.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("[aria-hidden=true] span.tabular-nums, span.tabular-nums[aria-hidden=true]").forEach((node) => node.remove());
    expect(copy.textContent).not.toMatch(/\d|ster/);
  });

  it("uses none of the words Kordis never uses, and no dashes or exclamation marks", () => {
    const { container } = renderPlanning();
    const text = (container.textContent ?? "").toLowerCase();
    for (const word of bannedWords) {
      expect(text).not.toContain(word);
    }
    expect(container.textContent).not.toMatch(/[!—–]/);
    expect(container.querySelector("[class*='outcome-']")).toBeNull();
  });

  it("is an opening, how it fits, the functions, what does not change, and joining in", () => {
    const { container } = renderPlanning();
    const layouts = [...container.querySelectorAll<HTMLElement>("main > section[data-layout]")].map((node) => node.dataset.layout as SectionLayout);
    expect(layouts).toEqual(["hero", "spotlight", "quiet", "end"]);
    expect(sectionOrderErrors(layouts)).toEqual([]);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Wil je meedenken?" })).toBeInTheDocument();
  });

  it("is where Lees meer and the planning functions on Functies land", () => {
    stubReducedMotion(true);
    stubIntersection();
    const { container } = renderUi(<FeaturesPage />);
    const block = container.querySelector("#planning")!;
    const links = [...block.querySelectorAll<HTMLAnchorElement>("a[href^='/functies/planning']")];
    expect(links.map((link) => link.getAttribute("href"))).toContain("/functies/planning");
    const anchored = links.filter((link) => link.getAttribute("href")!.includes("#"));
    expect(anchored).toHaveLength(10);
    for (const link of anchored) expect(a04).toContain(link.getAttribute("href")!.split("#")[1]);
  });

  it("closes with PilotEnd at the place planning-end, with Inloggen (B.12)", async () => {
    const { container } = renderPlanning();
    const closing = [...container.querySelectorAll<HTMLElement>("section[data-layout=end]")].at(-1)!;
    expect(closing.querySelector("[data-cta=planning-end] a")).toHaveAttribute("href", "/pilot");
    expect(closing.querySelector('a[href="/inloggen"]')).not.toBeNull();
  });
});

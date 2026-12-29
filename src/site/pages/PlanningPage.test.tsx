import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
import { siteModules } from "~/site/modules";
import { planningAnchors } from "~/site/planningAnchors";
import { stubIntersection, stubMedia, stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import FeaturesPage from "./FeaturesPage";
import PlanningPage from "./PlanningPage";
import { bannedWords } from "~shared/wording.ts";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

// A query of a story asks for no-preference; one of Reveal for reduce. A width matches, as on a wide screen.
const still = (query: string) => (query.includes("no-preference") ? false : query.includes("reduce") ? true : query.includes("min-width"));

function renderPlanning() {
  stubMedia(still);
  const view = stubIntersection();
  return { ...renderUi(<PlanningPage />), view };
}

/** The anchors of A04 3, in the order of the page: four chapters, in the order the work runs. */
const a04 = ["dagen", "hergebruik", "team", "personeel", "crew", "ziek", "planbord", "chat", "agenda", "beoordelen"];

const moving = (query: string) => (query.includes("no-preference") ? true : query.includes("reduce") ? false : query.includes("min-width"));

const parts = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>("main article[data-part]")];

describe("Planning", () => {
  it("opens with what it does and the stage from the list of modules, Beschikbaar in de pilot", () => {
    const { container } = renderPlanning();
    const opening = container.querySelector<HTMLElement>("section[data-layout=intro-split]")!;
    expect(within(opening).getByRole("heading", { level: 1 })).toHaveTextContent("Weet per shift wie er komt");
    expect(opening).toHaveTextContent("Beschikbaar in de pilot");
    expect(opening).toHaveTextContent("Planning hoort bij de kern.");
    expect(siteModules.find((module) => module.key === "planning")!.stage).toBe("available");
  });

  it("opens with planning-hero only, like Mensen en dossiers", () => {
    const { container } = renderPlanning();
    const opening = container.querySelector<HTMLElement>("section[data-layout=intro-split]")!;
    expect(opening.querySelector("[data-cta=planning-hero] a")).toHaveAttribute("href", "/pilot");
    expect(within(opening).getAllByRole("link")).toHaveLength(1);
  });

  it("shows the three moments planning costs time now, each with its source", () => {
    const { container } = renderPlanning();
    const facts = [...container.querySelectorAll("[data-facts] li")];
    expect(facts).toHaveLength(3);
    for (const fact of facts) expect(fact.querySelector("[data-source]")).toHaveTextContent("Uit de praktijk van de sector.");
  });

  it("stands still with less motion: the scene of the question shows every answer", () => {
    const { container } = renderPlanning();
    expect(container.querySelector("#een-vraag")).toHaveAttribute("data-story", "still");
    // Five of the six answered; the sixth never answers in the example.
    expect(container.querySelectorAll("#een-vraag [data-answer][data-on]")).toHaveLength(5);
  });

  it("follows the scroll on a large screen: some answers in, some still out", async () => {
    stubMedia(moving);
    stubIntersection();
    vi.stubGlobal("innerHeight", 1000);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      // The run is 3000 high and 1000 is the screen: p = 600 / 2000 = 0.3.
      const top = (this as HTMLElement).parentElement?.id === "een-vraag" ? -600 : 5000;
      return { top, bottom: top + 3000, height: 3000, left: 0, right: 0, width: 0, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
    });
    const { container } = renderUi(<PlanningPage />);
    await waitFor(() => expect(container.querySelector("#een-vraag")).toHaveAttribute("data-story", "live"));
    // At p = 0.3 the first two answers are in, the rest still out.
    await waitFor(() => expect(container.querySelectorAll("#een-vraag [data-answer][data-on]")).toHaveLength(2));
    expect(container.querySelectorAll("#een-vraag [data-answer]:not([data-on])").length).toBeGreaterThan(0);
  });

  it("fills Inplannen in the opening once it is seen, and stands filled with less motion", () => {
    const { container } = renderPlanning();
    expect(container.querySelector("[data-plan-hero]")).toHaveAttribute("data-p", "done");
    expect(container.querySelector("[data-plan-hero] [data-count]")).toHaveTextContent("Vast 8Voorlopig 2Open 0");
  });

  it("starts empty on a screen with motion, before the window is seen", () => {
    stubReducedMotion(false);
    stubIntersection();
    const { container } = renderUi(<PlanningPage />);
    expect(container.querySelector("[data-plan-hero]")).toHaveAttribute("data-p", "filling");
    expect(container.querySelector("[data-plan-hero] [data-count]")).toHaveTextContent("Vast 0Voorlopig 0Open 10");
  });

  it("has no sketch any more: every function has a window from the app", () => {
    const { container } = renderPlanning();
    expect(container.querySelector("[data-sketch]")).toBeNull();
    expect(container.textContent).not.toContain("schets");
    for (const part of parts(container)) expect(part.querySelectorAll("[data-window], [data-demo]").length).toBeGreaterThanOrEqual(1);
  });

  it("has the ten functions once each, in four chapters, with their anchors that never change", () => {
    const { container } = renderPlanning();
    expect(parts(container).map((part) => part.id)).toEqual(a04);
    expect(Object.values(planningAnchors).sort()).toEqual([...a04].sort());
    const chapters = [...container.querySelectorAll<HTMLElement>("[data-chapter]")];
    expect(chapters.map((chapter) => [chapter.dataset.chapter, chapter.querySelectorAll("article[data-part]").length])).toEqual([
      ["setup", 2],
      ["people", 3],
      ["during", 4],
      ["after", 1],
    ]);
    for (const part of parts(container)) expect(within(part).getByRole("heading", { level: 3 })).toBeInTheDocument();
  });

  it("has contents with every function, that mark the one you read", () => {
    const { view } = renderPlanning();
    const toc = screen.getByRole("navigation", { name: "Op deze pagina" });
    expect(
      within(toc)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(a04.map((id) => `#${id}`));
    act(() => view.enterAll());
    expect(within(toc).getByRole("link", { current: "location" })).toHaveAttribute("href", "#dagen");
  });

  it("lets you try Vervanging: Sven reports sick and his place opens, without sending anything", () => {
    const { container } = renderPlanning();
    const part = container.querySelector<HTMLElement>("#ziek")!;
    fireEvent.click(within(part).getByRole("button", { name: "Laat Sven zich ziek melden" }));
    expect(part).toHaveTextContent("Ik ben ziek. Tom kan het overnemen.");
  });

  it("names nothing that is not built yet: no Kosten, Google or Outlook, Wisselen or Ik kom erop terug (B.13)", () => {
    const { container } = renderPlanning();
    expect(container.querySelector("main")!.textContent).not.toMatch(/kostenraming|\braming\b|google|outlook|wisselen|erop terug/i);
  });

  it("has no price and no date ahead outside an example", () => {
    const { container } = renderPlanning();
    const copy = container.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("[data-window], [data-demo], [data-facts]").forEach((node) => node.remove());
    [...copy.querySelectorAll("section[data-layout=end]")].at(-1)!.remove();
    const text = copy.textContent ?? "";
    expect(text).not.toMatch(/€|\beuro\b|per maand|\d+,\d{2}/i);
    expect(text).not.toMatch(/\d{1,2}-\d{1,2}-\d{2,4}|\b20\d{2}\b/);
    expect(text).not.toMatch(/\bQ[1-4]\b|kwartaal|binnenkort/i);
    expect(container.textContent).not.toMatch(/€/);
  });

  it("says that a review is about the work and its place is the zzp'er's choice, without a score", () => {
    const { container } = renderPlanning();
    const review = container.querySelector("#beoordelen")!;
    expect(review).toHaveTextContent("kiest zelf of een terugblik op zijn paspoort staat");
    expect(review.textContent).not.toMatch(/\d|ster/);
  });

  it("uses none of the words Kordis never uses, and no dashes or exclamation marks, and no green or orange", () => {
    const { container } = renderPlanning();
    const text = (container.textContent ?? "").toLowerCase();
    for (const word of bannedWords) expect(text).not.toContain(word);
    expect(container.textContent).not.toMatch(/[!—–]/);
    expect(container.querySelector("[class*='outcome-']")).toBeNull();
  });

  it("is built like Mensen en dossiers: opening, facts, scene, chapters, band, limit and closing, with one h1", () => {
    const { container } = renderPlanning();
    const blocks = [...container.querySelectorAll<HTMLElement>("main section[data-layout]")].map((node) => ({
      layout: node.dataset.layout as SectionLayout,
      line: node.hasAttribute("data-line"),
    }));
    expect(blocks.map((block) => block.layout)).toEqual(["intro-split", "head", "head", "end"]);
    expect(sectionOrderErrors(blocks)).toEqual([]);
    expect(container.querySelector("[data-vow]")).toHaveTextContent("Jij kiest wie er komt.");
    expect(container.querySelector("#een-vraag")).not.toBeNull();
    expect(container.querySelectorAll("[data-chapter]")).toHaveLength(4);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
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

  it("closes with PilotEnd at the place planning-end, with Inloggen (B.12)", () => {
    const { container } = renderPlanning();
    const closing = [...container.querySelectorAll<HTMLElement>("section[data-layout=end]")].at(-1)!;
    expect(closing.querySelector("[data-cta=planning-end] a")).toHaveAttribute("href", "/pilot");
    expect(closing.querySelector('a[href="/inloggen"]')).not.toBeNull();
  });
});

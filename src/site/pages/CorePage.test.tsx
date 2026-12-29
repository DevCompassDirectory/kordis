import { act, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { featureAnchors } from "~/site/anchors";
import { type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
import { stubIntersection, stubMedia, stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import CorePage from "./CorePage";
import FeaturesPage from "./FeaturesPage";
import { bannedWords } from "~shared/wording.ts";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.doUnmock("~/site/config");
  vi.resetModules();
});

// A query of a story asks for no-preference; one of Reveal for reduce. A width matches, as on a wide screen.
const still = (query: string) => (query.includes("no-preference") ? false : query.includes("reduce") ? true : query.includes("min-width"));

function renderCore(reduced = true) {
  if (reduced) stubMedia(still);
  else stubReducedMotion(false);
  const view = stubIntersection();
  return { ...renderUi(<CorePage />), view };
}

/** The anchors of A03 3, in the order of the work. */
const a03 = ["paspoort", "afspraken", "project", "uitvraag", "inhuren", "dossier", "uitkomst", "tekenen", "buitenland", "ketens", "documenten", "bundel"];

const parts = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>("main article[data-part]")];
const moving = (query: string) => (query.includes("no-preference") ? true : query.includes("reduce") ? false : query.includes("min-width"));

describe("Mensen en dossiers", () => {
  it("has the twelve parts of A03 once each, in the order of the work, in four chapters", () => {
    const { container } = renderCore();
    expect(parts(container).map((part) => part.id)).toEqual(a03);
    expect(Object.values(featureAnchors)).toEqual(a03);
    for (const id of a03) expect(container.querySelectorAll(`#${id}`)).toHaveLength(1);
    const chapters = [...container.querySelectorAll<HTMLElement>("[data-chapter]")];
    expect(chapters.map((chapter) => [chapter.dataset.chapter, chapter.querySelectorAll("article[data-part]").length])).toEqual([
      ["before", 3],
      ["find", 2],
      ["dossier", 3],
      ["more", 4],
    ]);
    for (const chapter of chapters) expect(within(chapter).getAllByRole("heading", { level: 2 })).toHaveLength(1);
  });

  it("gives every part a heading, its text and a picture, and no sketch and no number any more", () => {
    const { container } = renderCore();
    for (const part of parts(container)) {
      expect(within(part).getByRole("heading", { level: 3 })).toBeInTheDocument();
      expect(part.querySelectorAll("[data-window], [data-bundle]").length).toBeGreaterThanOrEqual(1);
    }
    expect(container.querySelector("[data-sketch]")).toBeNull();
    expect(container.textContent).not.toMatch(/schets|\{/);
  });

  it("tells every window in the world of Festival Zuid", () => {
    const { container } = renderCore();
    const bars = [...container.querySelectorAll("[data-window-bar]")].map((bar) => bar.textContent ?? "");
    expect(bars.length).toBeGreaterThanOrEqual(12);
    expect(bars.join(" ")).not.toContain("Zomerfestival");
  });

  it("has contents with the chapters and every part, that mark the one you read", () => {
    const { view } = renderCore();
    const toc = screen.getByRole("navigation", { name: "Op deze pagina" });
    expect(within(toc).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(a03.map((id) => `#${id}`));
    expect(toc).toHaveTextContent("Voordat de klus begint");
    act(() => view.enterAll());
    expect(within(toc).getByRole("link", { current: "location" })).toHaveAttribute("href", "#paspoort");
  });

  it("shows the three facts, each with its source, and a date it was checked when it is about rules", () => {
    const { container } = renderCore();
    const facts = [...container.querySelectorAll("[data-facts] li")];
    expect(facts).toHaveLength(3);
    for (const fact of facts) expect(fact.querySelector("[data-source]")!.textContent).not.toBe("");
    expect(facts[0]!.querySelector("[data-source]")).toHaveTextContent(/Nagekeken op \d{2}-\d{2}-\d{4}/);
  });

  it("names nothing that is not built yet (ARCHITECTUUR 3.148)", () => {
    const { container } = renderCore();
    expect(container.querySelector("main")!.textContent).not.toMatch(/akkoord en tekenen|tekenen in een knop|kostenraming|\braming\b|google|outlook|wisselen|erop terug/i);
  });

  it("shows no amount and no date ahead outside an example or a fact", () => {
    const { container } = renderCore();
    const copy = container.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("[data-example], [data-window], [data-bundle], [data-facts]").forEach((node) => node.remove());
    [...copy.querySelectorAll("section[data-layout=end]")].at(-1)!.remove();
    const text = copy.textContent ?? "";
    expect(text).not.toMatch(/€|\d+ euro|per uur \d|per dag \d/i);
    expect(text).not.toMatch(/\d{1,2}-\d{1,2}-\d{2,4}|\b20\d{2}\b/);
  });

  it("uses none of the words Kordis never uses, and no dashes or exclamation marks", () => {
    const { container } = renderCore();
    const text = (container.textContent ?? "").toLowerCase();
    for (const word of bannedWords) expect(text).not.toContain(word);
    expect(container.textContent).not.toMatch(/[!—–]/);
  });

  it("shows green and orange only on the outcome of a dossier", () => {
    const { container } = renderCore();
    for (const node of container.querySelectorAll("[class*='outcome-']")) {
      expect(node.closest("[data-outcome], [data-sheet=outcome], [data-example=outcomes]")).not.toBeNull();
    }
  });

  it("stands still with less motion: the opening filled, the questions with the twelve, the record and the bundle shown", () => {
    const { container } = renderCore(true);
    expect(container.querySelector("#een-keer")).toHaveAttribute("data-story", "still");
    expect(container.querySelectorAll("[data-seq=waiting]")).toHaveLength(0);
    expect(container.querySelector("[data-once-count]")).toHaveTextContent("9 van 12 bevestigd");
    expect(container.querySelectorAll("[data-once-person=waiting]")).toHaveLength(0);
    expect(container.querySelectorAll("[data-locked] [data-moment]")).toHaveLength(5);
    expect(container.querySelectorAll("[data-bundle] [data-sheet]")).toHaveLength(6);
  });

  it("follows the scroll on a large screen: the role answered, some people ready, none confirmed yet", async () => {
    stubMedia(moving);
    stubIntersection();
    vi.stubGlobal("innerHeight", 1000);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      // The run is 3000 high and 1000 is the screen: p = 600 / 2000 = 0.3, past the role and before the first confirmation.
      const top = (this as HTMLElement).parentElement?.id === "een-keer" ? -600 : 5000;
      return { top, bottom: top + 3000, height: 3000, left: 0, right: 0, width: 0, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
    });
    const { container } = renderUi(<CorePage />);
    await waitFor(() => expect(container.querySelector("#een-keer")).toHaveAttribute("data-story", "live"));
    await waitFor(() => expect(container.querySelector("[data-once-role]")).toHaveAttribute("data-on"));
    expect(container.querySelector("[data-once-count]")).toHaveTextContent("0 van 12 bevestigd");
    expect(container.querySelectorAll("[data-once-person=ready]").length).toBeGreaterThan(0);
    expect(container.querySelectorAll("[data-once-person=waiting]").length).toBeGreaterThan(0);
  });

  it("is an opening, the facts, the limit and the closing in the builds of E, with one h1", () => {
    const { container } = renderCore();
    const blocks = [...container.querySelectorAll<HTMLElement>("main section[data-layout]")].map((node) => ({
      layout: node.dataset.layout as SectionLayout,
      line: node.hasAttribute("data-line"),
    }));
    expect(blocks.map((block) => block.layout)).toEqual(["intro-split", "head", "head", "end"]);
    expect(sectionOrderErrors(blocks)).toEqual([]);
    expect(container.querySelector("[data-vow]")).toHaveTextContent("Jij beoordeelt. Kordis legt vast.");
    expect(container.querySelectorAll("h1")).toHaveLength(1);
  });

  it("is where the functions on Functies land", () => {
    stubReducedMotion(true);
    stubIntersection();
    const links = [...renderUi(<FeaturesPage />).container.querySelectorAll<HTMLAnchorElement>("a[href*='/functies/mensen-en-dossiers#']")];
    expect(links.length).toBeGreaterThanOrEqual(12);
    for (const link of links) expect(a03).toContain(link.getAttribute("href")!.split("#")[1]);
  });

  it("opens with core-hero and closes with PilotEnd at the place core-end, with Inloggen (B.12)", () => {
    const { container } = renderCore();
    expect(container.querySelector("[data-cta=core-hero] a")).toHaveAttribute("href", "/pilot");
    const closing = [...container.querySelectorAll<HTMLElement>("section[data-layout=end]")].at(-1)!;
    expect(closing.querySelector("[data-cta=core-end] a")).toHaveAttribute("href", "/pilot");
    expect(closing.querySelector('a[href="/inloggen"]')).not.toBeNull();
  });
});

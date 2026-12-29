import { act, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { featureAnchors } from "~/site/anchors";
import { type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
import { stubIntersection, stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import CorePage from "./CorePage";
import FeaturesPage from "./FeaturesPage";
import HomePage from "./HomePage";
import { bannedWords } from "~shared/wording.ts";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock("~/site/config");
  vi.resetModules();
});

function renderCore(reduced = true) {
  stubReducedMotion(reduced);
  const view = stubIntersection();
  return { ...renderUi(<CorePage />), view };
}

/** The anchors of A03 3, in the order of the work. */
const a03 = ["paspoort", "afspraken", "project", "uitvraag", "inhuren", "dossier", "uitkomst", "tekenen", "buitenland", "ketens", "documenten", "bundel"];

const parts = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>("main article[data-part]")];

describe("Mensen en dossiers", () => {
  it("has the twelve parts of A03 once each, in the order of the work, with room for the header", () => {
    const { container } = renderCore();
    expect(parts(container).map((part) => part.id)).toEqual(a03);
    expect(Object.values(featureAnchors)).toEqual(a03);
    for (const id of a03) expect(container.querySelectorAll(`#${id}`)).toHaveLength(1);
    for (const part of parts(container)) expect(part.className).toContain("scroll-mt-24");
  });

  it("gives every part a heading, its text, and an example or a sketch with its label", () => {
    const { container } = renderCore();
    for (const part of parts(container)) {
      expect(within(part).getByRole("heading", { level: 2 })).toBeInTheDocument();
      const visual = part.querySelectorAll("[data-example], [data-sketch]");
      expect(visual).toHaveLength(1);
      expect(visual[0]!.textContent).toMatch(/voorbeeld|schets, nog niet in de app/i);
    }
    expect(container.querySelectorAll("article [data-sketch]")).toHaveLength(6);
  });

  it("has a table of contents with every part, that marks the one you read", () => {
    const { container, view } = renderCore();
    const toc = screen.getByRole("navigation", { name: "Op deze pagina" });
    expect(within(toc).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(a03.map((id) => `#${id}`));
    act(() => view.enterAll());
    expect(within(toc).getByRole("link", { current: "location" })).toHaveAttribute("href", "#paspoort");
    expect(parts(container)).toHaveLength(12);
  });

  it("shows an amount only inside an example, and no date ahead outside one", () => {
    const { container } = renderCore();
    const copy = container.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("[data-example], [data-sketch]").forEach((node) => node.remove());
    const closing = [...copy.querySelectorAll("section[data-layout=end]")].at(-1)!;
    closing.remove();
    const text = copy.textContent ?? "";
    expect(text).not.toMatch(/€|\d+ euro|per uur \d|per dag \d/i);
    expect(text).not.toMatch(/\d{1,2}-\d{1,2}-\d{2,4}|\b20\d{2}\b/);
  });

  it("uses none of the words Kordis never uses, and no dashes or exclamation marks", () => {
    const { container } = renderCore();
    const text = (container.textContent ?? "").toLowerCase();
    for (const word of bannedWords) {
      expect(text).not.toContain(word);
    }
    expect(container.textContent).not.toMatch(/[!—–]/);
  });

  it("shows green and orange only on the outcomes of a dossier", () => {
    const { container } = renderCore();
    for (const node of container.querySelectorAll("[class*='outcome-']")) {
      expect(node.closest("[data-outcome]")).not.toBeNull();
    }
  });

  it("is an opening, the parts, the limit and the closing, with one h1", () => {
    const { container } = renderCore();
    const layouts = [...container.querySelectorAll<HTMLElement>("main > section[data-layout]")].map((node) => node.dataset.layout as SectionLayout);
    expect(layouts).toEqual(["hero", "spotlight", "quiet", "end"]);
    expect(container.querySelector("section[data-layout=spotlight] [data-diagram=once]")).not.toBeNull();
    expect(sectionOrderErrors(layouts)).toEqual([]);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
  });

  it("is where the cards on Home and the tiles on Functies land", () => {
    stubReducedMotion(true);
    stubIntersection();
    const links = [
      ...renderUi(<HomePage />).container.querySelectorAll<HTMLAnchorElement>("a[href*='/functies/mensen-en-dossiers#']"),
      ...renderUi(<FeaturesPage />).container.querySelectorAll<HTMLAnchorElement>("a[href*='/functies/mensen-en-dossiers#']"),
    ];
    expect(links.length).toBeGreaterThanOrEqual(6 + 12);
    for (const link of links) expect(a03).toContain(link.getAttribute("href")!.split("#")[1]);
  });

  it("closes with PilotEnd at the place core-end, with Inloggen (B.12)", async () => {
    const { container } = renderCore();
    const closing = [...container.querySelectorAll<HTMLElement>("section[data-layout=end]")].at(-1)!;
    expect(closing.querySelector("[data-cta=core-end] a")).toHaveAttribute("href", "/pilot");
    expect(closing.querySelector('a[href="/inloggen"]')).not.toBeNull();
  });
});

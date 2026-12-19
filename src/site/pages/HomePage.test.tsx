import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
import { featureAnchors } from "~/site/anchors";
import { stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import HomePage from "./HomePage";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock("~/site/config");
  vi.resetModules();
});

function renderHome() {
  stubReducedMotion(true);
  return renderUi(<HomePage />);
}

/** The visible text of the page without the examples and the sources, which carry their own dates. */
function pageText(container: HTMLElement): string {
  const copy = container.cloneNode(true) as HTMLElement;
  copy
    .querySelectorAll("[data-example], [data-source], [data-sketch]")
    .forEach((node) => node.remove());
  return copy.textContent ?? "";
}

describe("Home", () => {
  it("has the eleven blocks of A01, never the same build or coloured background twice in a row", () => {
    const { container } = renderHome();
    const layouts = [...container.querySelectorAll("section[data-layout]")].map(
      (node) => node.getAttribute("data-layout") as SectionLayout,
    );
    expect(layouts).toEqual([
      "hero",
      "band",
      "timeline",
      "halves",
      "quiet",
      "cards",
      "roadmap",
      "doors",
      "person",
      "statement",
      "band",
    ]);
    expect(sectionOrderErrors(layouts)).toEqual([]);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("puts the example right after the title, so a phone shows it without scrolling", () => {
    const { container } = renderHome();
    const hero = container.querySelector("section[data-layout=hero]")!;
    const title = hero.querySelector("h1")!;
    const media = hero.querySelector("[data-hero-media]")!;
    const lead = screen.getByText(/Kordis legt per klus vast/);
    expect(
      title.compareDocumentPosition(media) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      media.compareDocumentPosition(lead) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(media.querySelector("[data-example=project-people]")).not.toBeNull();
  });

  it("has no date ahead but oktober 2027, and a date of a check only next to its source", () => {
    const { container } = renderHome();
    const text = pageText(container);
    expect(text).not.toMatch(/\d{1,2}-\d{1,2}-\d{4}/);
    const months =
      /(januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december) (\d{4})/g;
    const ahead = [...text.matchAll(months)]
      .filter((match) => Number(match[2]) > 2026)
      .map((match) => match[0]);
    expect([...new Set(ahead)]).toEqual(["oktober 2027"]);
    for (const source of container.querySelectorAll("[data-source]")) {
      expect(source.textContent).toMatch(/\S/);
    }
    expect(container.querySelectorAll("[data-source]")).toHaveLength(3);
  });

  it("uses none of the words Kordis never uses", () => {
    const { container } = renderHome();
    const text = (container.textContent ?? "").toLowerCase();
    for (const word of [
      "goedgekeurd",
      "afgekeurd",
      "gecertificeerd",
      "gegarandeerd",
      "risicovrij",
      "veilig",
      "illegaal",
      "schijnzelfstandig",
      "conform de belastingdienst",
    ]) {
      expect(text).not.toContain(word);
    }
    expect(container.textContent).not.toMatch(/[!—–]/);
  });

  it("has one amount, the price of Kordis, and none for what is not for sale", () => {
    const { container } = renderHome();
    expect(
      [...new Set(pageText(container).match(/€\s?[\d.,]+/g))].map((amount) =>
        amount.replace(/\s/g, " "),
      ),
    ).toEqual(["€ 39,50"]);
    const later = container.querySelectorAll(
      "section[data-layout=roadmap] li[data-stage=later]",
    );
    expect(later).toHaveLength(6);
    for (const card of later) {
      expect(card.textContent).not.toMatch(/€|\d{4}/);
      expect(
        card.querySelector("[data-sketch], [data-example], img, svg"),
      ).toBeNull();
    }
    expect(
      container.querySelector("section[data-layout=roadmap] [data-sketch]"),
    ).toHaveTextContent("schets, nog niet in de app");
  });

  it("sends every card to its part on Mensen en dossiers", () => {
    const { container } = renderHome();
    const links = [
      ...container.querySelectorAll<HTMLAnchorElement>(
        "section[data-layout=cards] a[href*='#']",
      ),
    ];
    expect(links).toHaveLength(6);
    const anchors = new Set<string>(Object.values(featureAnchors));
    for (const link of links) {
      const [path, anchor] = link.getAttribute("href")!.split("#");
      expect(path).toBe("/functies/mensen-en-dossiers");
      expect(anchors.has(anchor!)).toBe(true);
    }
  });

  it("shows green and orange only on the outcomes of a dossier", () => {
    const { container } = renderHome();
    for (const node of container.querySelectorAll("[class*='outcome-']")) {
      expect(node.closest("[data-outcome]")).not.toBeNull();
    }
    expect(container.querySelectorAll("[data-outcome]")).toHaveLength(3);
  });

  it("speaks of the pilot during the pilot only", async () => {
    renderHome();
    expect(
      screen.getAllByRole("link", { name: "Meld je aan als pilot" }).length,
    ).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByText(/Tot oktober 2027 werken we/)).toHaveLength(2);

    vi.doMock("~/site/config", async (original) => ({
      ...(await original<object>()),
      siteMode: "open",
    }));
    const { default: OpenHome } = await import("./HomePage");
    const { container } = renderUi(<OpenHome />);
    expect(container.textContent).not.toMatch(
      /oktober 2027|Meld je aan als pilot/,
    );
    for (const link of screen.getAllByRole("link", {
      name: "Maak een account",
    }))
      expect(link).toHaveAttribute("href", "/registreren");
  });
});

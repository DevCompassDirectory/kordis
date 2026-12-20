import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { legalDocuments } from "~shared/legal.ts";
import { href, routePath } from "~/core/routing/paths";
import { legalPages } from "~/site/legal";
import { stubIntersection, stubReducedMotion } from "~/test/browser";
import LegalPage from "./LegalPage";

beforeEach(() => {
  stubReducedMotion(true);
  stubIntersection();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderPage(route: (typeof legalPages)[number]["route"]) {
  return render(
    <MemoryRouter initialEntries={[href(route)]}>
      <Routes>
        <Route path={routePath(route)} element={<LegalPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

const banned = [
  "goedgekeurd",
  "afgekeurd",
  "gecertificeerd",
  "gegarandeerd",
  "risicovrij",
  "veilig",
  "illegaal",
  "schijnzelfstandig",
  "conform de belastingdienst",
];

describe("the legal pages (V.16)", () => {
  it.each(legalPages)(
    "$route shows its version and the day it applies from",
    ({ route, document }) => {
      const { container } = renderPage(route);
      expect(
        container.querySelector(`[data-legal="${document}"]`),
      ).not.toBeNull();
      const facts =
        container.querySelector("[data-article-facts]")?.textContent ?? "";
      expect(facts).toContain(`Versie ${legalDocuments[document].version}`);
      expect(facts).toMatch(/Geldt vanaf \d{2}-\d{2}-\d{4}/);
    },
  );

  it.each(legalPages)(
    "$route fills in every detail and has no spot left open, no banned word and no dash",
    ({ route }) => {
      const { container } = renderPage(route);
      const words = (
        container.querySelector("article")?.textContent ?? ""
      ).toLowerCase();
      expect(words).not.toContain("{{");
      expect(words).not.toMatch(/\[[^\]]*\]/);
      for (const word of banned) expect(words).not.toContain(word);
      expect(words).not.toMatch(/[–—]/);
    },
  );

  it("gives Voorwaarden, Privacy, Verwerkersovereenkomst and Cookies In het kort, and Op deze pagina", () => {
    for (const route of ["terms", "privacy", "dpa", "cookies"] as const) {
      const { container, unmount } = renderPage(route);
      expect(container.querySelector("[data-summary]"), route).not.toBeNull();
      expect(
        container.querySelector("[data-article-toc]"),
        route,
      ).not.toBeNull();
      unmount();
    }
  });

  it("names the company with its address, KvK and VAT number in the Impressum", () => {
    const { container } = renderPage("imprint");
    const words = container.textContent ?? "";
    for (const part of [
      "Meers EventSupport",
      "Heinsberger Strasse 40",
      "52538 Saeffelen",
      "90062736",
      "NL004804447B31",
      "info@meers-eventsupport.nl",
    ]) {
      expect(words).toContain(part);
    }
  });

  it("says during the pilot on Voorwaarden that the definitive conditions follow", () => {
    const { container } = renderPage("terms");
    expect(container.querySelector("[data-legal-pilot]")).not.toBeNull();
  });

  it("lets the processing agreement be saved as a pdf, and only that one", () => {
    const print = vi.fn();
    vi.stubGlobal("print", print);
    const { unmount } = renderPage("dpa");
    screen.getByRole("button", { name: "Bewaar als pdf" }).click();
    expect(print).toHaveBeenCalledOnce();
    unmount();
    renderPage("privacy");
    expect(screen.queryByRole("button", { name: "Bewaar als pdf" })).toBeNull();
  });

  it("lists on Cookies what the site keeps today: the theme and the place on a page", () => {
    const { container } = renderPage("cookies");
    const rows = container.querySelectorAll("tbody tr");
    expect(rows).toHaveLength(2);
    expect(rows[0]?.textContent).toContain("licht of donker");
    expect(rows[1]?.textContent).toContain("tabblad");
  });
});

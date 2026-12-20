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
  it.each(legalPages)("$route shows its version and the day it applies from", ({ route, document }) => {
    const { container } = renderPage(route);
    expect(container.querySelector(`[data-legal="${document}"]`)).not.toBeNull();
    const facts = container.querySelector("[data-article-facts]")?.textContent ?? "";
    expect(facts).toContain(`Versie ${legalDocuments[document].version}`);
    expect(facts).toMatch(/Geldt vanaf \d{2}-\d{2}-\d{4}/);
  });

  it.each(legalPages)("$route fills in every detail and has no spot left open, no banned word and no dash", ({ route }) => {
    const { container } = renderPage(route);
    const words = (container.querySelector("article")?.textContent ?? "").toLowerCase();
    expect(words).not.toContain("{{");
    expect(words).not.toMatch(/\[[^\]]*\]/);
    for (const word of banned) expect(words).not.toContain(word);
    expect(words).not.toMatch(/[–—]/);
  });

  it("gives all five In het kort, and Op deze pagina", () => {
    for (const route of ["terms", "privacy", "imprint", "dpa", "cookies"] as const) {
      const { container, unmount } = renderPage(route);
      expect(container.querySelector("[data-summary]"), route).not.toBeNull();
      expect(container.querySelector("[data-article-toc]"), route).not.toBeNull();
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

  it("lets every legal text be saved as a pdf", () => {
    const print = vi.fn();
    vi.stubGlobal("print", print);
    for (const route of ["terms", "privacy", "imprint", "dpa", "cookies"] as const) {
      const { unmount } = renderPage(route);
      screen.getByRole("button", { name: "Bewaar als pdf" }).click();
      unmount();
    }
    expect(print).toHaveBeenCalledTimes(5);
  });

  it("numbers the headings of every legal text", () => {
    for (const route of ["terms", "privacy", "imprint", "dpa", "cookies"] as const) {
      const { container, unmount } = renderPage(route);
      const headings = [...container.querySelectorAll("article h2")].map((h) => h.textContent ?? "").filter((t) => t !== "In het kort");
      expect(headings.length, route).toBeGreaterThan(0);
      // An annex is called Bijlage and stands after the numbered parts.
      for (const heading of headings) expect(heading, route).toMatch(/^(\d+\. |Bijlage)/);
      unmount();
    }
  });

  it("lists on Cookies what the site keeps: the theme and the place on a page, and and the rows for logging in and an invitation", () => {
    const { container } = renderPage("cookies");
    const rows = [...container.querySelectorAll("tbody tr")].map((row) => row.textContent ?? "");
    expect(rows).toHaveLength(7);
    expect(rows[0]).toContain("licht of donker");
    expect(rows[1]).toContain("tabblad");
    expect(rows.slice(2, 5).every((row) => row.includes("Als je inlogt"))).toBe(true);
    expect(rows[5]).toContain("Als je een uitnodiging opent");
    expect(rows[6]).toContain("Als je een link aanvraagt");
  });
});

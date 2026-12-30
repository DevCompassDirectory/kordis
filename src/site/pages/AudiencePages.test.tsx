import { screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
import { fallbackPrices, priceValues } from "~/site/pricing";
import { stubIntersection, stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import { bannedWords } from "~shared/wording.ts";

beforeEach(() => {
  stubReducedMotion(true);
  stubIntersection();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock("~/site/config");
  vi.resetModules();
});

type Page = "CompaniesPage" | "WorkersPage" | "CrewPage";

async function renderPage(page: Page, mode?: "open") {
  if (mode) {
    vi.resetModules();
    vi.doMock("~/site/config", async (original) => ({ ...(await original<object>()), siteMode: mode }));
  }
  const { default: Component } = await import(`./${page}.tsx`);
  return renderUi(<Component />);
}

const layouts = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>("main > section[data-layout]")].map((node) => node.dataset.layout as SectionLayout);
const parts = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>("main article[data-part]")].map((node) => node.id);

const banned = bannedWords;

/** The words of the page itself: without the header, the footer and the examples with their made-up dates and amounts. */
function ownText(container: HTMLElement): string {
  const main = container.querySelector("main")!.cloneNode(true) as HTMLElement;
  for (const node of main.querySelectorAll("[data-example]")) node.remove();
  return main.textContent ?? "";
}

function rulesHold(container: HTMLElement) {
  const words = (container.textContent ?? "").toLowerCase();
  const own = ownText(container).toLowerCase();
  for (const word of banned) expect(words).not.toContain(word);
  expect(words).not.toMatch(/[–—]/);
  // No date but oktober 2027, the end of the pilot.
  expect(own.replace(/oktober 2027/g, "")).not.toMatch(
    /\b20\d{2}\b|\b(januari|februari|maart|april|mei|juni|juli|augustus|september|november|december)\b|binnenkort|kwartaal/,
  );
  // Green and orange only on an outcome of a dossier.
  for (const node of container.querySelectorAll("[class*='outcome-']")) expect(node.closest("[data-outcome]")).not.toBeNull();
  expect(sectionOrderErrors(layouts(container))).toEqual([]);
}

describe("the pages per audience", () => {
  it.each<Page>(["CompaniesPage", "WorkersPage", "CrewPage"])("%s opens with a picture and the primary action, and ends with the closing", async (page) => {
    const { container } = await renderPage(page);
    const found = layouts(container);
    expect(found[0]).toBe("hero");
    expect(found.at(-1)).toBe("end");
    expect(container.querySelector("section[data-layout=hero] [data-hero-media]")).not.toBeNull();
    expect(container.querySelector("section[data-layout=hero] [data-cta] a")).toHaveAttribute("href", "/pilot");
    const place = { CompaniesPage: "companies-end", WorkersPage: "workers-end", CrewPage: "crew-end" }[page];
    expect(container.querySelector(`section[data-layout=end] [data-cta=${place}] a`)).toHaveAttribute("href", "/pilot");
    rulesHold(container);
  });

  it.each<Page>(["CompaniesPage", "WorkersPage", "CrewPage"])("%s has its parts without contents beside them", async (page) => {
    const { container } = await renderPage(page);
    expect(container.querySelector("[data-parts]")).not.toBeNull();
    expect(container.querySelector("main nav")).toBeNull();
  });
});

describe("Voor bedrijven (A11)", () => {
  it("has the blocks of A11 3 in their order", async () => {
    const { container } = await renderPage("CompaniesPage");
    expect(layouts(container)).toEqual(["hero", "split", "spotlight", "split", "split-reverse", "quiet", "end"]);
    expect(container.querySelectorAll("[data-icon-cards=know] li")).toHaveLength(4);
    expect(parts(container)).toEqual(["afspraak", "uitvraag", "vragen", "stand"]);
  });

  it("shows a stand and a button in every picture, never a form, and no quote", async () => {
    const { container } = await renderPage("CompaniesPage");
    expect(container.querySelector("main input, main textarea, main select, main [data-example=question]")).toBeNull();
    expect(container.querySelector("[data-example=person-steps]")).toHaveTextContent("Wacht op Mark");
    expect(container.querySelector("blockquote")).toBeNull();
  });

  it("names a check once, and closes with the action and Inloggen (B.12)", async () => {
    const { container } = await renderPage("CompaniesPage");
    expect(ownText(container).match(/controle/gi) ?? []).toHaveLength(0);
    const closing = container.querySelector<HTMLElement>("section[data-layout=end]")!;
    expect(closing.querySelector("[data-cta=companies-end] a")).toHaveAttribute("href", "/pilot");
    expect(within(closing).getByRole("link", { name: "Inloggen" })).toHaveAttribute("href", "/inloggen");
  });
});

describe("Voor zzp'ers (A12)", () => {
  it("says it is free, and answers first what a client sees", async () => {
    const { container } = await renderPage("WorkersPage");
    expect(container.querySelector("section[data-layout=hero] [data-free]")).toHaveTextContent("Gratis, en dat blijft zo.");
    expect(parts(container)).toEqual(["paspoort", "voorwaarden", "tekenen", "klussen", "dossier", "waarom"]);
  });

  it("says nothing of a paid version for workers", async () => {
    const { container } = await renderPage("WorkersPage");
    expect(ownText(container)).not.toMatch(/€|per maand|betaald|abonnement/i);
  });

  it("shows why something is asked, and links to Met een eigen ploeg", async () => {
    const { container } = await renderPage("WorkersPage");
    expect(container.querySelector("[data-example=required]")).toHaveTextContent("Podiumbouw Noord vraagt dit voor de rol Rigger");
    expect(screen.getByRole("link", { name: "Lees dan Met een eigen ploeg." })).toHaveAttribute("href", "/eigen-ploeg");
  });

  it("says during the pilot that it is by invitation, and after it how to start", async () => {
    expect((await renderPage("WorkersPage")).container.querySelector("section[data-layout=end]")).toHaveTextContent("Nu alleen op uitnodiging");
    document.body.innerHTML = "";
    expect((await renderPage("WorkersPage", "open")).container.querySelector("section[data-layout=end]")).toHaveTextContent("Maak je paspoort aan");
  });
});

describe("Met een eigen ploeg (A13)", () => {
  it("never uses the word hoofdopdrachtnemer", async () => {
    const { container } = await renderPage("CrewPage");
    expect((container.textContent ?? "").toLowerCase()).not.toContain("hoofdopdrachtnemer");
    expect(parts(container)).toEqual(["keten", "erbij", "zien"]);
  });

  it("says exactly what the company above sees: the roles, the days, the price and a missing certificate", async () => {
    const { container } = await renderPage("CrewPage");
    const see = container.querySelector("article[data-part=see]")!;
    expect(see).toHaveTextContent("in welke rol, op welke dagen en voor welke prijs, en of er een vereist certificaat ontbreekt");
    expect(see).toHaveTextContent("Het ziet niet hun dossier, niet hun paspoort en niet de rest van jullie afspraken.");
  });

  it("takes the price from site/pricing.ts, and drops the line about the pilot after it", async () => {
    const { price } = priceValues(fallbackPrices);
    const pilot = (await renderPage("CrewPage")).container;
    expect(pilot.querySelector("[data-crew-cost]")).toHaveTextContent(`Dezelfde treden als een bedrijf, vanaf ${price.replace(/\s/g, " ")} per maand`);
    expect(pilot.textContent).not.toMatch(/tien dossiers/);
    expect(pilot.textContent).toContain("Tijdens de pilot kost het niets.");
    document.body.innerHTML = "";
    const open = (await renderPage("CrewPage", "open")).container;
    expect(open.textContent).not.toContain("Tijdens de pilot kost het niets.");
  });
});

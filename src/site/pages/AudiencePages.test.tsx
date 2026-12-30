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
  const blocks = [...container.querySelectorAll<HTMLElement>("main > section[data-layout]")].map((node) => ({
    layout: node.dataset.layout as SectionLayout,
    line: node.hasAttribute("data-line"),
  }));
  expect(sectionOrderErrors(blocks)).toEqual([]);
}

describe("the pages per audience", () => {
  it.each<Page>(["WorkersPage", "CrewPage"])("%s opens with a picture and the primary action, and ends with the closing", async (page) => {
    const { container } = await renderPage(page);
    const found = layouts(container);
    expect(found[0]).toBe("hero");
    expect(found.at(-1)).toBe("end");
    expect(container.querySelector("section[data-layout=hero] [data-hero-media]")).not.toBeNull();
    expect(container.querySelector("section[data-layout=hero] [data-cta] a")).toHaveAttribute("href", "/pilot");
    const place = { WorkersPage: "workers-end", CrewPage: "crew-end" }[page as "WorkersPage" | "CrewPage"];
    expect(container.querySelector(`section[data-layout=end] [data-cta=${place}] a`)).toHaveAttribute("href", "/pilot");
    rulesHold(container);
  });

  it.each<Page>(["WorkersPage", "CrewPage"])("%s has its parts without contents beside them", async (page) => {
    const { container } = await renderPage(page);
    expect(container.querySelector("[data-parts]")).not.toBeNull();
    expect(container.querySelector("main nav")).toBeNull();
  });
});

describe("Voor bedrijven (A11)", () => {
  it("has the blocks of B.20 in their order, in E, with the action at the top and at the end", async () => {
    const { container } = await renderPage("CompaniesPage");
    const { companiesBlocks } = await import("./CompaniesPage");
    expect(layouts(container)).toEqual(["intro-split", "head", "roles", "two", "head", "end"]);
    expect(container.querySelector("main > section#week[data-story]")).not.toBeNull();
    expect(sectionOrderErrors(companiesBlocks)).toEqual([]);
    expect(container.querySelector("section[data-layout=intro-split] [data-cta=companies-hero] a")).toHaveAttribute("href", "/pilot");
    expect(container.querySelector("section[data-layout=end] [data-cta=companies-end] a")).toHaveAttribute("href", "/pilot");
    rulesHold(container);
  });

  it("switches between Zoals nu and Met Kordis, with both views in the page", async () => {
    const { container, user } = await renderPage("CompaniesPage");
    const block = container.querySelector<HTMLElement>("[data-before-after]")!;
    const now = screen.getByRole("button", { name: "Zoals nu" });
    const kordis = screen.getByRole("button", { name: "Met Kordis" });
    expect(now).toHaveAttribute("aria-pressed", "true");
    expect(block.querySelector("[data-view=now]")).toHaveAttribute("data-shown");
    expect(block.querySelector("[data-view=next]")).toHaveTextContent("4 van 4 plekken hebben een ja");
    await user.click(kordis);
    expect(kordis).toHaveAttribute("aria-pressed", "true");
    expect(block.dataset.beforeAfter).toBe("next");
    expect(block.querySelector("[data-view=next]")).toHaveAttribute("data-shown");
    expect(block.querySelector("[data-view=now]")).not.toHaveAttribute("data-shown");
  });

  it("tells a week with Festival Zuid in five moments, each with a window or the notifications", async () => {
    const { container } = await renderPage("CompaniesPage");
    const week = container.querySelector<HTMLElement>("section#week")!;
    expect(within(week).getByRole("heading", { level: 2, name: "Een week met Festival Zuid" })).toBeInTheDocument();
    const moments = [...week.querySelectorAll<HTMLElement>("[data-moment]")];
    expect(moments.map((moment) => within(moment).getByRole("heading", { level: 3 }).textContent)).toEqual([
      "Je zet het project neer",
      "Een vraag naar je netwerk",
      "De antwoorden komen binnen",
      "Je zet ze op hun plek",
      "Rond, en vastgelegd",
    ]);
    expect(moments[0]).toHaveTextContent("Maandag 09:10");
    expect(moments[4]).toHaveTextContent("Vrijdag 16:00");
    expect(week.querySelector("[data-window]")).not.toBeNull();
    expect(week).toHaveTextContent("Alexandra Vlad stuurde 2 namen");
    expect(container.querySelector("main input, main textarea, main select")).toBeNull();
    expect(container.querySelector("blockquote")).toBeNull();
  });

  it("does not repeat the words of Home in its opening and its Herken je dit?", async () => {
    const { container } = await renderPage("CompaniesPage");
    const own = ownText(container);
    expect(own).not.toContain("Je belt, je appt en je houdt een lijst bij.");
    expect(own).not.toContain("Zo komt een project rond");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Weet op elk moment wie er komt.");
  });

  it("shows the four kinds of access with the word toegang, not rol", async () => {
    const { container } = await renderPage("CompaniesPage");
    const cards = [...container.querySelectorAll<HTMLElement>("[data-access]")];
    expect(cards.map((card) => card.dataset.access)).toEqual(["owner", "planner", "lead", "staff"]);
    expect(cards.map((card) => within(card).getByRole("heading", { level: 3 }).textContent)).toEqual(["Eigenaar", "Planner", "Projectleider", "Medewerker"]);
    const section = container.querySelector<HTMLElement>("section[data-layout=roles]")!;
    expect(section.textContent).toMatch(/toegang/);
    expect(section.textContent).not.toMatch(/\brol(len)?\b/i);
    expect(cards[2]).toHaveTextContent("alleen de projecten waar hij leider van is");
  });

  it("names the dossier with its limit and no threat, and closes with Inloggen (B.12)", async () => {
    const { container } = await renderPage("CompaniesPage");
    expect(ownText(container)).toContain("Het is een dossier en geen zekerheid.");
    expect(ownText(container).match(/controle|boete/gi) ?? []).toHaveLength(0);
    const closing = container.querySelector<HTMLElement>("section[data-layout=end]")!;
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

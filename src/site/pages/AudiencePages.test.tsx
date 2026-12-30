import { screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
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
    flip: node.querySelector("[data-flip]") !== null,
  }));
  expect(sectionOrderErrors(blocks)).toEqual([]);
}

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
    expect(week).toHaveTextContent("Ilse Verhoef stuurde 2 namen");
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
  it("has the blocks of B.21 in their order, in E, with the action at the top and at the end", async () => {
    const { container } = await renderPage("WorkersPage");
    const { workersBlocks } = await import("./WorkersPage");
    expect(layouts(container)).toEqual(["intro-split", "head", "two", "two", "roles", "head", "end"]);
    expect(container.querySelector("main > section#antwoord[data-story]")).not.toBeNull();
    expect(sectionOrderErrors(workersBlocks)).toEqual([]);
    expect(container.querySelector("section[data-layout=intro-split] [data-cta=workers-hero] a")).toHaveAttribute("href", "/pilot");
    expect(container.querySelector("section[data-layout=end] [data-cta=workers-end] a")).toHaveAttribute("href", "/pilot");
    rulesHold(container);
  });

  it("says it is free, and answers first what a client sees, as a switch", async () => {
    const { container, user } = await renderPage("WorkersPage");
    expect(container.querySelector("section[data-layout=intro-split] [data-free]")).toHaveTextContent("Gratis, en dat blijft zo.");
    const second = container.querySelectorAll<HTMLElement>("main > section")[1]!;
    expect(within(second).getByRole("heading", { level: 2 })).toHaveTextContent("Wat je opdrachtgever van je ziet");
    const block = second.querySelector<HTMLElement>("[data-before-after]")!;
    expect(block.querySelector("[data-view=next]")).toHaveTextContent("Niet met jou gedeeld");
    expect(block.querySelector("[data-view=next]")).not.toHaveTextContent("Privé");
    await user.click(screen.getByRole("button", { name: "Wat Podium Oost ziet" }));
    expect(block.querySelector("[data-view=next]")).toHaveAttribute("data-shown");
  });

  it("asks per shift with Ja, Nee and Andere tijden side by side, and answers it in four moments", async () => {
    const { container } = await renderPage("WorkersPage");
    const opening = container.querySelector<HTMLElement>("section[data-layout=intro-split]")!;
    const shifts = [...opening.querySelectorAll<HTMLElement>("[data-shift]")];
    expect(shifts).toHaveLength(2);
    for (const shift of shifts)
      expect([...shift.querySelectorAll<HTMLElement>("[data-choice]")].map((node) => node.dataset.choice)).toEqual(["yes", "no", "times"]);
    expect(opening.querySelector("[data-picked]")).toBeNull();
    const story = container.querySelector<HTMLElement>("section#antwoord")!;
    expect([...story.querySelectorAll("[data-moment] h3")].map((node) => node.textContent)).toEqual([
      "Je ziet wat er gevraagd wordt",
      "Per shift ja, nee of andere tijden",
      "Met jouw voorwaarden",
      "Je ja geldt zo lang als jij zegt",
    ]);
  });

  it("says nothing of a paid version, of Google or Outlook, or of a job before the dossier is done", async () => {
    const { container } = await renderPage("WorkersPage");
    const own = ownText(container);
    expect(own).not.toMatch(/€|per maand|betaald|abonnement/i);
    expect(own).not.toMatch(/google|outlook/i);
    expect(own).not.toMatch(/dossier nog niet rond|zonder dossier|ook zonder/i);
    expect(own).not.toContain("Je belt, je appt en je houdt een lijst bij.");
  });

  it("has a block for who works through a supplier or is in service, and links to Met een eigen ploeg", async () => {
    const { container } = await renderPage("WorkersPage");
    expect([...container.querySelectorAll<HTMLElement>("[data-via-part]")].map((node) => node.dataset.viaPart)).toEqual(["two", "own"]);
    expect(screen.getByRole("link", { name: "Lees Met een eigen ploeg." })).toHaveAttribute("href", "/eigen-ploeg");
  });

  it("says during the pilot that it is by invitation, and after it how to start", async () => {
    expect((await renderPage("WorkersPage")).container.querySelector("section[data-layout=end]")).toHaveTextContent("Nu alleen op uitnodiging");
    document.body.innerHTML = "";
    expect((await renderPage("WorkersPage", "open")).container.querySelector("section[data-layout=end]")).toHaveTextContent("Maak je paspoort aan");
  });
});

describe("Met een eigen ploeg (A13)", () => {
  it("has the blocks of B.22 in their order, in E, with the action at the top and at the end", async () => {
    const { container } = await renderPage("CrewPage");
    const { crewBlocks } = await import("./CrewPage");
    expect(layouts(container)).toEqual(["intro-split", "head", "two", "two", "head", "end"]);
    expect(container.querySelector("main > section#aanvraag[data-story]")).not.toBeNull();
    expect(sectionOrderErrors(crewBlocks)).toEqual([]);
    expect(container.querySelector("section[data-layout=intro-split] [data-cta=crew-hero] a")).toHaveAttribute("href", "/pilot");
    expect(container.querySelector("section[data-layout=end] [data-cta=crew-end] a")).toHaveAttribute("href", "/pilot");
    rulesHold(container);
  });

  it("tells a request of Dijkman in six moments: you ask your crew first, and only the yeses go to Dijkman", async () => {
    const { container } = await renderPage("CrewPage");
    const story = container.querySelector<HTMLElement>("section#aanvraag")!;
    expect([...story.querySelectorAll("[data-moment] h3")].map((node) => node.textContent)).toEqual([
      "De aanvraag komt binnen",
      "Je vraagt je crew",
      "Je crew zegt ja of nee",
      "Je stuurt de namen",
      "Dijkman kiest uit je namen",
      "Een wijziging komt eerst bij jou",
    ]);
    expect([...story.querySelectorAll<HTMLElement>("[data-shift]")]).toHaveLength(3);
    const friday = story.querySelector<HTMLElement>("[data-shift='vr 15 jan']")!;
    expect(friday.querySelector("[data-busy]")).toHaveTextContent("· bezet: Mila de Groot");
    expect(friday.querySelector("[data-no]")).toHaveTextContent("Sanne de Wit");
  });

  it("switches between what Dijkman sees and what Tom sees", async () => {
    const { container, user } = await renderPage("CrewPage");
    const block = container.querySelector<HTMLElement>("[data-before-after]")!;
    expect(block.querySelector("[data-view=now]")).toHaveTextContent("Wie nee zei of wie je niet stuurde, ziet Dijkman niet.");
    expect(block.querySelector("[data-view=next]")).toHaveTextContent("Wat Ilse met Dijkman afsprak, zie je niet.");
    await user.click(screen.getByRole("button", { name: "Wat Tom ziet" }));
    expect(block.querySelector("[data-view=next]")).toHaveAttribute("data-shown");
  });

  it("does not say what the company above sees of the price in a chain", async () => {
    const { container } = await renderPage("CrewPage");
    expect(container).not.toHaveTextContent("Waarom de prijs zichtbaar is");
    expect(container).not.toHaveTextContent("voor welke prijs");
  });

  it("uses no name of the owner of Kordis in its examples", async () => {
    const { container } = await renderPage("CrewPage");
    expect(container.querySelector("main")!.textContent).not.toMatch(/Meers|Alexandra|Vlad/);
  });

  it("says nothing of the beschermtermijn, no hoofdopdrachtnemer and no price in an example", async () => {
    const { container } = await renderPage("CrewPage");
    const words = (container.textContent ?? "").toLowerCase();
    expect(words).not.toContain("hoofdopdrachtnemer");
    expect(words).not.toContain("beschermtermijn");
    for (const window of container.querySelectorAll("[data-window]")) expect(window.textContent).not.toMatch(/€/);
  });

  it("shows the tiers from site/pricing.ts, and drops the line about the pilot after it", async () => {
    const pilot = (await renderPage("CrewPage")).container;
    const rows = [...pilot.querySelectorAll("[data-crew-tiers] li")].map((row) => row.textContent?.replace(/\s/g, " "));
    expect(rows).toEqual([
      "Klein · Tot 10 mensen in een maand€ 29 per maand",
      "Midden · Tot 50 mensen in een maand€ 79 per maand",
      "Groot · Meer dan 50 mensen in een maand€ 149 per maand",
    ]);
    expect(pilot.textContent).toContain("Tijdens de pilot kost het niets.");
    document.body.innerHTML = "";
    const open = (await renderPage("CrewPage", "open")).container;
    expect(open.textContent).not.toContain("Tijdens de pilot kost het niets.");
  });
});

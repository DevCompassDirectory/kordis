import { screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
import { faqGroups } from "~/site/faq";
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

async function load(mode?: "open") {
  if (mode) {
    vi.resetModules();
    vi.doMock("~/site/config", async (original) => ({ ...(await original<object>()), siteMode: mode }));
  }
  return import("./FaqPage.tsx");
}

async function renderFaq(mode?: "open") {
  const { default: FaqPage } = await load(mode);
  return renderUi(<FaqPage />).container;
}

const items = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>("[data-faq-item]")];
const question = (item: HTMLElement) => item.querySelector("summary")!.textContent ?? "";
const answer = (item: HTMLElement) => item.querySelector("details > div p")!.textContent ?? "";

/** The words of the answers and questions, without the sources and their dates. */
function ownText(container: HTMLElement) {
  const main = container.querySelector("main")!.cloneNode(true) as HTMLElement;
  for (const node of main.querySelectorAll("[data-faq-source]")) node.remove();
  return main.textContent ?? "";
}

describe("Veelgestelde vragen (A09)", () => {
  it("asks first whether Kordis gives certainty, and the answer starts with no", async () => {
    const first = items(await renderFaq())[0]!;
    expect(question(first)).toBe("Geeft Kordis mij zekerheid?");
    expect(answer(first)).toMatch(/^Nee\./);
  });

  it("has the five groups of A09 3 in their order, each with its first question open", async () => {
    const container = await renderFaq();
    const groups = [...container.querySelectorAll<HTMLElement>("[data-faq-group]")];
    expect(groups.map((group) => group.querySelector("h2")!.textContent)).toEqual([
      "Wat Kordis wel en niet is",
      "Het dossier",
      "Werken met zzp'ers",
      "Gegevens",
      "Meedoen",
    ]);
    for (const group of groups) {
      const details = [...group.querySelectorAll("details")];
      expect(details[0]!.open).toBe(true);
      expect(details.slice(1).every((node) => !node.open)).toBe(true);
    }
    expect(items(container)).toHaveLength(22);
    for (const group of faqGroups)
      expect(within(screen.getByRole("main")).getByRole("link", { name: groups.find((node) => node.id === group.anchor)!.querySelector("h2")!.textContent! })).toHaveAttribute(
        "href",
        `#${group.anchor}`,
      );
  });

  it("names no module, no expected date and no amount for the legal presumption", async () => {
    const text = ownText(await renderFaq());
    expect(text).not.toMatch(/\bmodule|planning|binnenkort|kwartaal|\bQ[1-4]\b/i);
    expect(text.replace(/oktober 2027/g, "")).not.toMatch(/\b20\d{2}\b|\d{1,2}-\d{1,2}-\d{2,4}/);
    const presumption = items(await renderFaq()).find((item) => question(item) === "Wat is het rechtsvermoeden?")!;
    expect(answer(presumption)).not.toMatch(/€|\d/);
    expect(answer(presumption)).toContain("op of onder een wettelijke grens");
  });

  it("drops the old questions about modules and when each part comes", async () => {
    const text = ownText(await renderFaq());
    expect(text).not.toContain("Is Kordis alleen bedoeld voor dossiers van zzp'ers?");
    expect(text).not.toContain("Wanneer komt welk deel?");
  });

  it("puts a source and the date it was checked under every answer about rules", async () => {
    const container = await renderFaq();
    const withSource = faqGroups.flatMap((group) => group.questions.filter((q) => q.source).map((q) => `${group.key}.${q.n}`));
    expect(withSource).toEqual(["dossier.3", "dossier.4", "workers.5"]);
    for (const key of withSource) {
      const source = container.querySelector(`[data-faq-item="${key}"] [data-faq-source]`);
      expect(source).toHaveTextContent(/Bron: .+, nagekeken op \d{2}-\d{2}-\d{4}/);
    }
    expect(container.querySelector('[data-faq-item="dossier.3"] [data-faq-source]')).toHaveTextContent("ECLI:NL:HR:2023:443");
    expect(container.querySelectorAll("[data-faq-source]")).toHaveLength(3);
  });

  it("takes the price from site/pricing.ts, and after the pilot drops the question about it", async () => {
    const { price } = priceValues(fallbackPrices);
    const pilot = items(await renderFaq());
    expect(answer(pilot.find((item) => question(item) === "Wat kost het daarna?")!)).toContain(`${price} per maand`);
    expect(pilot.some((item) => question(item) === "Wat houdt de pilot in?")).toBe(true);
    document.body.innerHTML = "";
    const open = items(await renderFaq("open"));
    expect(open).toHaveLength(21);
    expect(open.some((item) => question(item) === "Wat houdt de pilot in?")).toBe(false);
    expect(answer(open.find((item) => question(item) === "Kan ik Kordis nu gebruiken?")!)).toMatch(/^Ja\./);
    expect(open.some((item) => question(item) === "Wat kost het?")).toBe(true);
  });

  it("has the same questions and answers as structured data in the head", async () => {
    const { meta } = await load();
    type Entry = { name: string; acceptedAnswer: { text: string } };
    const data = (meta({}).find((tag) => "script:ld+json" in tag) as { "script:ld+json": { "@type": string; mainEntity: Entry[] } })[
      "script:ld+json"
    ];
    expect(data["@type"]).toBe("FAQPage");
    const container = await renderFaq();
    expect(data.mainEntity.map((entry: Entry) => entry.name)).toEqual(items(container).map(question));
    expect(data.mainEntity.map((entry: Entry) => entry.acceptedAnswer.text)).toEqual(items(container).map(answer));
  });

  it("links to Contact for a missing question, and keeps the rules of the site", async () => {
    const container = await renderFaq();
    expect(screen.getByRole("link", { name: "Stel hem via Contact." })).toHaveAttribute("href", "/contact");
    const layouts = [...container.querySelectorAll<HTMLElement>("main > section[data-layout]")].map((node) => node.dataset.layout as SectionLayout);
    expect(layouts).toEqual(["hero", "quiet", "end"]);
    expect(sectionOrderErrors(layouts)).toEqual([]);
    const words = (container.textContent ?? "").toLowerCase();
    for (const word of bannedWords)
      expect(words).not.toContain(word);
    expect(words).not.toMatch(/[–—]/);
    expect(container.querySelector("[data-cta] a")).toHaveAttribute("href", "/pilot");
  });

  it("closes with PilotEnd at the place faq-end, with Inloggen (B.12)", async () => {
    const container = await renderFaq();
    const closing = [...container.querySelectorAll<HTMLElement>("section[data-layout=end]")].at(-1)!;
    expect(closing.querySelector("[data-cta=faq-end] a")).toHaveAttribute("href", "/pilot");
    expect(closing.querySelector('a[href="/inloggen"]')).not.toBeNull();
  });
});

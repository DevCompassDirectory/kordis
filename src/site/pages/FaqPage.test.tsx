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
const question = (item: HTMLElement) => item.querySelector("button[aria-expanded] span")!.textContent ?? "";
const answer = (item: HTMLElement) => item.querySelector("[data-faq-answer] p")!.textContent ?? "";
const isOpen = (item: HTMLElement) => item.querySelector("button[aria-expanded]")!.getAttribute("aria-expanded") === "true";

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

  it("has the six groups in their order, Plannen among them, each with its first question open", async () => {
    const container = await renderFaq();
    const groups = faqGroups.map((group) => container.querySelector<HTMLElement>(`section#${group.anchor}`)!);
    expect(groups.map((group) => group.querySelector("h2")!.textContent)).toEqual([
      "Wat Kordis wel en niet is",
      "Het dossier",
      "Werken met zzp'ers",
      "Plannen",
      "Gegevens",
      "Meedoen",
    ]);
    for (const group of groups) {
      const list = items(group);
      expect(isOpen(list[0]!)).toBe(true);
      expect(list.slice(1).every((item) => !isOpen(item))).toBe(true);
    }
    expect(items(container)).toHaveLength(28);
    // The groups are links twice: beside the questions on a wide screen, in the opening on a phone.
    for (const group of faqGroups) {
      const name = container.querySelector(`section#${group.anchor} h2`)!.textContent!;
      const links = within(screen.getByRole("main")).getAllByRole("link", { name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`) });
      expect(links.length).toBeGreaterThanOrEqual(2);
      for (const link of links) expect(link).toHaveAttribute("href", `#${group.anchor}`);
    }
    expect(container.querySelector("section#plannen")).toHaveTextContent("7 vragen");
  });

  it("asks in Plannen about the inquiry, a yes, signing off, crew, certificates and the calendar", async () => {
    const container = await renderFaq();
    const planning = items(container.querySelector<HTMLElement>("section#plannen")!);
    expect(planning.map(question)).toEqual([
      "Wat is een uitvraag?",
      "Hoe lang geldt een ja?",
      "Wat als iemand zich afmeldt?",
      "Wat is crew leveren?",
      "Houdt een ontbrekend certificaat de planning tegen?",
      "Hoe koppel ik mijn agenda?",
      "Ziet mijn opdrachtgever wat er in mijn agenda staat?",
    ]);
    expect(answer(planning[4]!)).toMatch(/^Nee\./);
    expect(answer(planning[6]!)).toBe("Nee. Hij ziet alleen of je kunt of bezet bent, niet waarom.");
    const workers = items(container.querySelector<HTMLElement>("section#werken-met-zzpers")!);
    expect(workers.map(question)).not.toContain("Wat is een uitvraag?");
    expect(answer(workers.find((item) => question(item) === "Wat is een vaste afspraak?")!)).toContain("Akkoord en tekenen");
    // Nothing that is not built yet (ARCHITECTUUR 3.148).
    expect(ownText(container)).not.toMatch(/Google|Outlook|beschermtermijn|twee leveranciers/i);
  });

  it("opens the question a link points at, such as one from Contact", async () => {
    const { default: FaqPage } = await load();
    const { MemoryRouter } = await import("react-router");
    const { render } = await import("@testing-library/react");
    const { container } = render(
      <MemoryRouter initialEntries={["/veelgestelde-vragen#vraag-dossier-3"]}>
        <FaqPage />
      </MemoryRouter>,
    );
    const item = container.querySelector<HTMLElement>("#vraag-dossier-3")!;
    await vi.waitFor(() => expect(isOpen(item)).toBe(true));
    expect(isOpen(container.querySelector<HTMLElement>("#vraag-dossier-2")!)).toBe(false);
  });

  it("filters the questions as you type, opens what it finds, and says how many", async () => {
    const { default: FaqPage } = await load();
    const { user, container } = renderUi(<FaqPage />);
    const field = screen.getByRole("searchbox", { name: "Zoek een vraag" });
    const found = () => container.querySelector("[data-faq-found]")!.textContent;
    await user.type(field, "agenda");
    expect(items(container).map(question)).toEqual(["Hoe koppel ik mijn agenda?", "Ziet mijn opdrachtgever wat er in mijn agenda staat?"]);
    expect(items(container).every(isOpen)).toBe(true);
    expect(found()).toBe("2 vragen gevonden");
    expect(container.querySelectorAll("[data-faq-group]")).toHaveLength(1);
    await user.clear(field);
    await user.type(field, "Rechtsvermoeden");
    expect(found()).toBe("1 vraag gevonden");
    expect(container.querySelector("section#het-dossier")).toHaveTextContent("1 vraag");
    await user.clear(field);
    await user.type(field, "xyz");
    expect(items(container)).toHaveLength(0);
    expect(found()).toBe("Geen vraag gevonden met xyz.");
    await user.click(screen.getByRole("button", { name: "Wis de zoekterm" }));
    expect(items(container)).toHaveLength(28);
    expect(found()).toBe("");
  });

  it("offers words to try, and every one of them finds a question", async () => {
    const { default: FaqPage } = await load();
    const { user, container } = renderUi(<FaqPage />);
    const words = [...container.querySelectorAll<HTMLButtonElement>("[data-faq-try] button")].map((button) => button.textContent!);
    expect(words).toEqual(["uitvraag", "afmelden", "agenda", "certificaat", "rechtsvermoeden"]);
    for (const word of words) {
      await user.click(screen.getByRole("button", { name: word }));
      expect(items(container).length, word).toBeGreaterThan(0);
      await user.click(screen.getByRole("button", { name: "Wis de zoekterm" }));
    }
  });

  it("opens and closes a question with the mouse and the keyboard, and says so with aria-expanded", async () => {
    const { default: FaqPage } = await load();
    const { user } = renderUi(<FaqPage />);
    const button = screen.getByRole("button", { name: "Hoe lang geldt een ja?" });
    const panel = document.getElementById(button.getAttribute("aria-controls")!)!;
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(panel).not.toBeVisible();
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(panel).toBeVisible();
    button.focus();
    await user.keyboard("{Enter}");
    expect(button).toHaveAttribute("aria-expanded", "false");
    await user.keyboard(" ");
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(panel).toHaveTextContent("Zo lang als de zzp'er zelf instelt bij zijn voorwaarden.");
  });

  it("names no module, no expected date and no amount for the legal presumption", async () => {
    const text = ownText(await renderFaq());
    expect(text).not.toMatch(/\bmodule|binnenkort|kwartaal|\bQ[1-4]\b/i);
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
    expect(open).toHaveLength(27);
    expect(open.some((item) => question(item) === "Wat houdt de pilot in?")).toBe(false);
    expect(answer(open.find((item) => question(item) === "Kan ik Kordis nu gebruiken?")!)).toMatch(/^Ja\./);
    expect(open.some((item) => question(item) === "Wat kost het?")).toBe(true);
  });

  it("has the same questions and answers as structured data in the page, and none in the head", async () => {
    const { meta } = await load();
    type Entry = { name: string; acceptedAnswer: { text: string } };
    expect(meta().some((tag) => "script:ld+json" in tag)).toBe(false);
    const container = await renderFaq();
    const script = container.querySelector("script[type='application/ld+json']")!;
    const data = JSON.parse(script.innerHTML) as { "@type": string; mainEntity: Entry[] };
    expect(data["@type"]).toBe("FAQPage");
    expect(data.mainEntity.map((entry: Entry) => entry.name)).toEqual(items(container).map(question));
    expect(data.mainEntity.map((entry: Entry) => entry.acceptedAnswer.text)).toEqual(items(container).map(answer));
  });

  it("links to Contact for a missing question, and keeps the rules of the site", async () => {
    const container = await renderFaq();
    for (const link of screen.getAllByRole("link", { name: "Stel hem via Contact." })) expect(link).toHaveAttribute("href", "/contact");
    const blocks = [...container.querySelectorAll<HTMLElement>("main > section[data-layout]")].map((node) => ({
      layout: node.dataset.layout as SectionLayout,
      line: node.hasAttribute("data-line"),
    }));
    expect(blocks.map((block) => block.layout)).toEqual(["intro", "end"]);
    expect(sectionOrderErrors(blocks)).toEqual([]);
    const words = (container.textContent ?? "").toLowerCase();
    for (const word of bannedWords) expect(words).not.toContain(word);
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

import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
import { type SitePrices, fallbackPrices } from "~/site/pricing";
import { stubIntersection, stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import PricingPage from "./PricingPage";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
  vi.doUnmock("~/site/config");
});

function renderPricing(prices?: SitePrices, Page = PricingPage) {
  stubReducedMotion(true);
  stubIntersection();
  return renderUi(<Page loaderData={prices} />);
}

const flat = (text: string | null) => (text ?? "").replace(/\s/g, " ");
const layouts = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>("main > section[data-layout]")].map((node) => node.dataset.layout as SectionLayout);

const lined = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>("main > section[data-layout]")].map((node) => ({
    layout: node.dataset.layout as SectionLayout,
    line: node.hasAttribute("data-line"),
  }));

describe("Prijzen", () => {
  it("has the price from the cheapest tier in the opening, three tiers, what is in all of them, and the zzp'er", () => {
    const { container } = renderPricing();
    expect(flat(container.querySelector("section[data-layout=intro]")!.textContent)).toContain(
      "Vanaf € 29 per maand voor wie inhuurt, naar hoeveel mensen er op een klus staan. Gratis voor zzp'ers.",
    );
    const cards = [...container.querySelectorAll<HTMLElement>("[data-price-card]")];
    expect(cards.map((card) => card.dataset.priceCard)).toEqual(["small", "medium", "large", "worker", "crew"]);
    const [small, medium, large, worker, crew] = cards as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
    expect(flat(small.textContent)).toContain("Tot 10 mensen in een maand");
    expect(flat(small.textContent)).toContain("€ 29 per maand");
    expect(flat(medium.textContent)).toContain("Tot 50 mensen in een maand");
    expect(flat(medium.textContent)).toContain("of € 790 per jaar");
    expect(flat(large.textContent)).toContain("Meer dan 50 mensen in een maand");
    expect(flat(large.textContent)).toContain("€ 149 per maand");
    for (const card of [small, medium, large]) {
      expect(card).toHaveTextContent("zonder btw");
      expect(card.querySelectorAll("li")).toHaveLength(0);
    }
    const included = container.querySelector<HTMLElement>("[data-included]")!;
    expect(included).toHaveTextContent("In elke trede zit");
    expect(within(included).getAllByRole("listitem")).toHaveLength(10);
    expect(included).toHaveTextContent("De planning in dagen en shifts met je team");
    expect(worker).toHaveTextContent("Gratis, altijd");
    expect(worker).toHaveTextContent("Wat erin zit");
    expect(worker).not.toHaveTextContent("In elke trede zit");
    expect(within(worker).getAllByRole("listitem")).toHaveLength(6);
    expect(worker).toHaveTextContent("Werk je als crewlid via een leverancier, dan betaal je ook niets.");
    expect(crew).toHaveTextContent("Zzp'er met eigen mensen");
    expect(crew).toHaveTextContent("Dezelfde treden");
    expect(crew).toHaveTextContent("naar je eigen mensen op een shift");
    expect(container.textContent).not.toMatch(/tien dossiers/);
  });

  it("lights up the tier that fits the slider, the limit itself included", () => {
    const { container } = renderPricing();
    const slider = screen.getByRole("slider", { name: "Mensen op een shift in een drukke maand" });
    const on = () => [...container.querySelectorAll<HTMLElement>("[data-price-card][data-on]")].map((card) => card.dataset.priceCard);
    const fits = () => container.querySelector("[data-fits]")!.textContent;
    expect(on()).toEqual(["medium"]);
    expect(fits()).toBe("Daarbij past Midden.");
    fireEvent.change(slider, { target: { value: "10" } });
    expect(on()).toEqual(["small"]);
    expect(fits()).toBe("Daarbij past Klein.");
    fireEvent.change(slider, { target: { value: "51" } });
    expect(on()).toEqual(["large"]);
    fireEvent.change(slider, { target: { value: "200" } });
    expect(container.querySelector("[data-tier-picker] output")).toHaveTextContent("200+");
  });

  it("never breaks an amount: the euro sign and the number are held by a no-break space", () => {
    const { container } = renderPricing();
    const amounts = (container.querySelector("main")!.textContent ?? "").match(/€.[\d.,]+/g) ?? [];
    expect(amounts.length).toBeGreaterThan(0);
    for (const amount of amounts) expect(amount[1]).toBe("\u00a0");
  });

  it("shows the tiers from core_tiers, not the fallback, when they were read", () => {
    const { container } = renderPricing({
      ...fallbackPrices,
      source: "database",
      tiers: fallbackPrices.tiers.map((tier) => (tier.key === "small" ? { ...tier, monthCents: 3500, yearCents: 35000 } : tier)),
    });
    expect(flat(container.textContent)).toContain("Vanaf € 35 per maand voor wie inhuurt");
    expect(flat(container.querySelector("[data-price-card=small]")!.textContent)).toContain("of € 350 per jaar");
    expect(flat(container.textContent)).not.toContain("€ 29");
  });

  it("has the price of every module, and of nothing else", () => {
    const { container } = renderPricing();
    const main = container.querySelector("main")!;
    const amounts = flat(main.textContent).match(/€ [\d.,]+/g) ?? [];
    expect(new Set(amounts)).toEqual(new Set(["€ 29", "€ 290", "€ 79", "€ 790", "€ 149", "€ 1.490", "€ 25"]));
    expect(main.textContent).not.toMatch(/plafond|hoofdopdrachtnemer/);
    const block = main.querySelector<HTMLElement>("[data-pricing-modules]")!;
    const cards = [...block.querySelectorAll<HTMLElement>("[data-module]")];
    expect(cards.map((card) => card.dataset.module)).toEqual(["hours", "materials", "event", "accreditation", "ticketing", "rental"]);
    for (const card of cards) {
      expect(flat(card.textContent)).toContain("€ 25 per maand");
      expect(card.querySelector("[data-stage]")).not.toBeNull();
      expect(card.querySelector("a")!.getAttribute("href")).toMatch(/^\/functies#[a-z-]+$/);
    }
    expect(flat(main.querySelector("#modules")!.textContent)).toContain("elk voor € 25 per maand. Je betaalt alleen wat je aanzet.");
  });

  it("takes the price of a module from modules once one is public", () => {
    const { container } = renderPricing({
      ...fallbackPrices,
      source: "database",
      moduleMonthCents: 3000,
      modules: [{ key: "planning", name: "Planning", monthlyPriceCents: 3000 }],
    });
    const block = container.querySelector<HTMLElement>("[data-pricing-modules]")!;
    expect(flat(block.textContent)).toContain("€ 30 per maand");
    expect(flat(block.textContent)).not.toContain("€ 25");
  });

  it("switches the tiers between per month and per year, with the discount in a badge", async () => {
    const { user, container } = renderPricing();
    const group = screen.getByRole("group", {
      name: "Betaal per maand of per jaar",
    });
    const month = within(group).getByRole("button", { name: "Per maand" });
    const year = within(group).getByRole("button", { name: /Per jaar/ });
    expect(month).toHaveAttribute("aria-pressed", "true");
    expect(year.querySelector("[data-discount]")).toHaveTextContent("17% korting");
    // What shows: a text that changes stands twice in its cell, and only the shown one counts.
    const shown = (name: string) => {
      const copy = container.querySelector(`[data-price-card=${name}]`)!.cloneNode(true) as HTMLElement;
      copy.querySelectorAll("[aria-hidden=true]").forEach((node) => node.remove());
      return flat(copy.textContent);
    };
    expect(shown("medium")).toContain("€ 79 per maand");
    expect(shown("medium")).toContain("of € 790 per jaar");
    expect(shown("medium")).not.toContain("of € 79 per maand");
    const height = container.querySelector("[data-price-card=medium] [data-price]")!.innerHTML.length;
    await user.click(year);
    expect(year).toHaveAttribute("aria-pressed", "true");
    expect(month).toHaveAttribute("aria-pressed", "false");
    expect(shown("medium")).toContain("€ 790 per jaar");
    expect(shown("medium")).toContain("of € 79 per maand");
    expect(shown("large")).toContain("€ 1.490 per jaar");
    // Both periods stay in the same cell, so the card does not move: only which one shows changes.
    expect(container.querySelector("[data-price-card=medium] [data-price]")!.innerHTML.length).toBe(height);
    expect(shown("worker")).toContain("Gratis, altijd");
    expect(shown("crew")).toContain("Dezelfde treden");
  });

  it("answers the eight questions, among them who counts and going over a tier", async () => {
    const { user, container } = renderPricing();
    const faq = container.querySelector<HTMLElement>("[data-pricing-faq]")!;
    expect(faq.querySelectorAll("[data-faq-item]")).toHaveLength(8);
    expect([...faq.querySelectorAll("button[aria-expanded] span")].slice(0, 3).map((node) => node.textContent)).toEqual([
      "Betaal ik per dossier of per zzp'er?",
      "Wie telt mee in mijn trede?",
      "Wat als ik in een maand boven mijn trede kom?",
    ]);
    expect(faq).toHaveTextContent("Wie je alleen uitvraagt, telt niet mee.");
    expect(faq).toHaveTextContent("Heb je een jaar gekozen, dan betaal je voor die maand alleen het verschil.");
    const cancel = within(faq).getByRole("button", { name: "Kan ik maandelijks opzeggen?" });
    expect(cancel).toHaveAttribute("aria-expanded", "false");
    await user.click(cancel);
    expect(cancel).toHaveAttribute("aria-expanded", "true");
    expect(faq).toHaveTextContent("Ze blijven gratis te lezen en te exporteren.");
  });

  it("sends every button to the pilot sign-up during the pilot, and has the pilot block", () => {
    const { container } = renderPricing();
    const links = [...container.querySelectorAll<HTMLAnchorElement>("main [data-cta] a")];
    expect(links).toHaveLength(6);
    for (const link of links) {
      expect(link).toHaveAttribute("href", "/pilot");
      expect(link).toHaveTextContent("Meld je aan als pilot");
    }
    expect(screen.getByRole("heading", { name: "Tijdens de pilot" })).toBeInTheDocument();
    expect(layouts(container)).toEqual(["intro", "head", "head", "head", "end"]);
    expect(sectionOrderErrors(lined(container))).toEqual([]);
  });

  it("after the pilot drops its block, and the cards go to registering with the kind of account chosen", async () => {
    vi.doMock("~/site/config", async (original) => ({
      ...(await original<object>()),
      siteMode: "open",
    }));
    const { default: OpenPricing } = await import("./PricingPage");
    const { container } = renderPricing(undefined, OpenPricing);
    expect(container.textContent).not.toMatch(/Tijdens de pilot|Meld je aan als pilot/);
    const hrefOf = (name: string) => container.querySelector(`[data-cta=${name}] a`)!.getAttribute("href");
    for (const tier of ["small", "medium", "large"]) expect(hrefOf(`pricing-${tier}`)).toBe("/registreren/bedrijf");
    expect(hrefOf("pricing-worker")).toBe("/registreren/zzp");
    expect(hrefOf("pricing-crew")).toBe("/registreren/zzp");
    expect(container.querySelector("section[data-layout=end] h2")).toHaveTextContent("Begin met Kordis");
    expect(hrefOf("pricing-end")).toBe("/registreren");
    expect(container.textContent).not.toMatch(/oktober 2027/);
    expect(layouts(container)).toEqual(["intro", "head", "head", "end"]);
    expect(sectionOrderErrors(lined(container))).toEqual([]);
  });

  it("uses none of the words Kordis never uses, no dashes, no green or orange, and one h1", () => {
    const { container } = renderPricing();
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
      "hoofdopdrachtnemer",
    ]) {
      expect(text).not.toContain(word);
    }
    expect(container.textContent).not.toMatch(/[!—–]/);
    expect(container.querySelector("[class*='outcome-']")).toBeNull();
    expect(container.querySelectorAll("h1")).toHaveLength(1);
  });
});

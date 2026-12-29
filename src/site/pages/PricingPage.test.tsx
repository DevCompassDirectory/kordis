import { screen, within } from "@testing-library/react";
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
  [
    ...container.querySelectorAll<HTMLElement>("main > section[data-layout]"),
  ].map((node) => node.dataset.layout as SectionLayout);

describe("Prijzen", () => {
  it("has the price in the opening, and three cards with the same room for the zzp'er", () => {
    const { container } = renderPricing();
    expect(
      flat(container.querySelector("section[data-layout=hero]")!.textContent),
    ).toContain("€ 49,50 per maand voor wie inhuurt. Gratis voor zzp'ers.");
    const cards = [
      ...container.querySelectorAll<HTMLElement>("[data-price-card]"),
    ];
    expect(cards.map((card) => card.dataset.priceCard)).toEqual([
      "company",
      "worker",
      "crew",
    ]);
    expect(flat(cards[0]!.textContent)).toContain("€ 49,50 per maand");
    expect(flat(cards[0]!.textContent)).toContain("of € 495 per jaar");
    expect(cards[0]).toHaveTextContent("zonder btw");
    expect(cards[1]).toHaveTextContent("Gratis, altijd");
    expect(flat(cards[2]!.textContent)).toContain("daarna € 49,50 per maand");
    for (const card of cards) {
      expect(card.className).toContain("h-full");
      expect(card.querySelectorAll("li").length).toBeGreaterThan(0);
    }
    expect(within(cards[0]!).getAllByRole("listitem")).toHaveLength(10);
    expect(cards[0]).toHaveTextContent("De planning in dagen en shifts met je team");
    expect(within(cards[1]!).getAllByRole("listitem")).toHaveLength(5);
  });

  it("shows the price from modules, not the fallback, when modules was read", () => {
    const { container } = renderPricing({
      ...fallbackPrices,
      coreMonthCents: 4200,
      source: "modules",
    });
    expect(flat(container.textContent)).toContain(
      "€ 42 per maand voor wie inhuurt",
    );
    expect(flat(container.textContent)).not.toContain("49,50");
  });

  it("has the price of every module, and of nothing else", () => {
    const { container } = renderPricing();
    const main = container.querySelector("main")!;
    const amounts = flat(main.textContent).match(/€ [\d.,]+/g) ?? [];
    expect(new Set(amounts)).toEqual(new Set(["€ 49,50", "€ 495", "€ 25"]));
    expect(main.textContent).not.toMatch(/plafond|hoofdopdrachtnemer/);
    const block = main.querySelector<HTMLElement>("[data-pricing-modules]")!;
    const cards = [...block.querySelectorAll<HTMLElement>("[data-module]")];
    expect(cards.map((card) => card.dataset.module)).toEqual([
      "hours",
      "materials",
      "event",
      "accreditation",
      "ticketing",
      "rental",
    ]);
    for (const card of cards) {
      expect(flat(card.textContent)).toContain("€ 25 per maand");
      expect(card.querySelector("[data-stage]")).not.toBeNull();
      expect(card.querySelector("a")!.getAttribute("href")).toMatch(
        /^\/functies#[a-z-]+$/,
      );
    }
    expect(flat(main.querySelector("#modules")!.textContent)).toContain(
      "elk voor € 25 per maand. Je betaalt alleen wat je aanzet.",
    );
  });

  it("takes the price of a module from modules once one is public", () => {
    const { container } = renderPricing({
      ...fallbackPrices,
      source: "modules",
      moduleMonthCents: 3000,
      modules: [{ key: "planning", name: "Planning", monthlyPriceCents: 3000 }],
    });
    const block = container.querySelector<HTMLElement>(
      "[data-pricing-modules]",
    )!;
    expect(flat(block.textContent)).toContain("€ 30 per maand");
    expect(flat(block.textContent)).not.toContain("€ 25");
  });

  it("switches the company card between per month and per year, with the discount in a badge", async () => {
    const { user, container } = renderPricing();
    const group = screen.getByRole("group", {
      name: "Betaal per maand of per jaar",
    });
    const month = within(group).getByRole("button", { name: "Per maand" });
    const year = within(group).getByRole("button", { name: /Per jaar/ });
    expect(month).toHaveAttribute("aria-pressed", "true");
    expect(year.querySelector("[data-discount]")).toHaveTextContent(
      "17% korting",
    );
    const company = () =>
      flat(container.querySelector("[data-price-card=company]")!.textContent);
    const crew = () =>
      flat(container.querySelector("[data-price-card=crew]")!.textContent);
    expect(company()).toContain("€ 49,50 per maand");
    expect(company()).toContain("of € 495 per jaar");
    await user.click(year);
    expect(year).toHaveAttribute("aria-pressed", "true");
    expect(month).toHaveAttribute("aria-pressed", "false");
    expect(company()).toContain("€ 495 per jaar");
    expect(company()).toContain("of € 49,50 per maand");
    expect(crew()).toContain("daarna € 495 per jaar");
    expect(
      flat(container.querySelector("[data-price-card=worker]")!.textContent),
    ).toContain("Gratis, altijd");
  });

  it("answers the six questions, among them what happens when you cancel", async () => {
    const { user, container } = renderPricing();
    const faq = container.querySelector<HTMLElement>("[data-pricing-faq]")!;
    expect(faq.querySelectorAll("details")).toHaveLength(6);
    const cancel = within(faq).getByText("Kan ik maandelijks opzeggen?");
    await user.click(cancel);
    expect(cancel.closest("details")).toHaveAttribute("open");
    expect(cancel.closest("details")).toHaveTextContent(
      "Kies je voor een jaar, dan loopt het tot het einde van dat jaar.",
    );
    expect(faq).toHaveTextContent(
      "Ze blijven gratis te lezen en te exporteren.",
    );
  });

  it("sends every button to the pilot sign-up during the pilot, and has the pilot block", () => {
    const { container } = renderPricing();
    const links = [
      ...container.querySelectorAll<HTMLAnchorElement>("main [data-cta] a"),
    ];
    expect(links).toHaveLength(4);
    for (const link of links) {
      expect(link).toHaveAttribute("href", "/pilot");
      expect(link).toHaveTextContent("Meld je aan als pilot");
    }
    expect(
      screen.getByRole("heading", { name: "Tijdens de pilot" }),
    ).toBeInTheDocument();
    expect(layouts(container)).toEqual([
      "hero",
      "cards",
      "spotlight",
      "split",
      "spotlight",
      "end",
    ]);
    expect(sectionOrderErrors(layouts(container))).toEqual([]);
  });

  it("after the pilot drops its block, and the cards go to registering with the kind of account chosen", async () => {
    vi.doMock("~/site/config", async (original) => ({
      ...(await original<object>()),
      siteMode: "open",
    }));
    const { default: OpenPricing } = await import("./PricingPage");
    const { container } = renderPricing(undefined, OpenPricing);
    expect(container.textContent).not.toMatch(
      /Tijdens de pilot|Meld je aan als pilot/,
    );
    const hrefOf = (name: string) =>
      container.querySelector(`[data-cta=${name}] a`)!.getAttribute("href");
    expect(hrefOf("pricing-company")).toBe("/registreren/bedrijf");
    expect(hrefOf("pricing-worker")).toBe("/registreren/zzp");
    expect(hrefOf("pricing-crew")).toBe("/registreren/zzp");
    expect(container.querySelector("section[data-layout=end] h2")).toHaveTextContent("Begin met Kordis");
    expect(hrefOf("pricing-end")).toBe("/registreren");
    expect(container.textContent).not.toMatch(/oktober 2027/);
    expect(layouts(container)).toEqual([
      "hero",
      "cards",
      "spotlight",
      "split",
      "end",
    ]);
    expect(sectionOrderErrors(layouts(container))).toEqual([]);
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

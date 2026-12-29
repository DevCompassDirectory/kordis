import { screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type SectionLayout, sectionOrderErrors } from "~/site/blocks/Section";
import { stubIntersection, stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import FeaturesPage from "./FeaturesPage";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock("~/site/config");
  vi.resetModules();
});

function renderFeatures(reduced = true) {
  stubReducedMotion(reduced);
  const view = stubIntersection();
  return { ...renderUi(<FeaturesPage />), view };
}

const modules = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>("main [data-module]")];

describe("Functies", () => {
  it("has no date anywhere, but the end of the pilot in the closing and the made-up days inside an example", () => {
    const { container } = renderFeatures();
    const copy = container.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("[data-example]").forEach((node) => node.remove());
    const closing = [...copy.querySelectorAll("section[data-layout=end]")].at(-1)!;
    expect(closing.textContent).toContain("oktober 2027");
    closing.remove();
    const text = copy.textContent ?? "";
    expect(text).not.toMatch(/\d{1,2}-\d{1,2}-\d{2,4}/);
    expect(text).not.toMatch(/\b(19|20)\d{2}\b/);
    expect(text).not.toMatch(/\b(januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)\b/i);
    expect(text).not.toMatch(/\bQ[1-4]\b|kwartaal|binnenkort/i);
  });

  it("has no price at all", () => {
    const { container } = renderFeatures();
    expect(container.textContent).not.toMatch(/€|euro|per maand|\d per dag/i);
  });

  it("names nothing that is not built yet: no Kosten, Help, Google or Outlook, Wisselen or Ik kom erop terug (B.13)", () => {
    const { container } = renderFeatures();
    const copy = container.querySelector("main")!.textContent ?? "";
    expect(copy).not.toMatch(/kosten|raming|\bhelp\b|kennisbank|google|outlook|wissel|erop terug/i);
  });

  it("shows the eight modules in the order of A02 as one timeline, Planning now Beschikbaar in de pilot", () => {
    const { container } = renderFeatures();
    expect(modules(container).map((node) => [node.dataset.module, node.dataset.stage, node.id])).toEqual([
      ["core", "available", "mensen-en-dossiers"],
      ["planning", "available", "planning"],
      ["hours", "later", "uren-en-facturatie"],
      ["materials", "later", "materiaal"],
      ["event", "later", "evenement"],
      ["accreditation", "later", "accreditatie"],
      ["ticketing", "later", "ticketing"],
      ["rental", "later", "verhuur-en-offertes"],
    ]);
    expect(within(modules(container)[1]!).getByText("Beschikbaar in de pilot")).toBeInTheDocument();
    expect(modules(container)[1]!).toHaveTextContent("Hoort bij de kern.");
  });

  it("shows the four stages under the opening", () => {
    const { container } = renderFeatures();
    const legend = container.querySelector("[data-legend]")!;
    expect(legend).toHaveTextContent("Wat de standen betekenen");
    expect([...legend.querySelectorAll("[data-stage]")].map((node) => node.getAttribute("data-stage"))).toEqual(["available", "building", "next", "later"]);
  });

  it("links every function of Mensen en dossiers and Planning to its anchor, and Lees meer to the page", () => {
    const { container } = renderFeatures();
    const [core, planning, ...later] = modules(container);
    expect(within(core!).getByRole("link", { name: "Lees meer" })).toHaveAttribute("href", "/functies/mensen-en-dossiers");
    expect(within(planning!).getByRole("link", { name: "Lees meer" })).toHaveAttribute("href", "/functies/planning");
    expect(core!.querySelectorAll("[data-function]")).toHaveLength(12);
    expect(planning!.querySelectorAll("[data-function]")).toHaveLength(10);
    expect(within(core!).getByRole("link", { name: "De uitvraag" })).toHaveAttribute("href", "/functies/mensen-en-dossiers#uitvraag");
    expect(within(planning!).getByRole("link", { name: "Het planbord" })).toHaveAttribute("href", "/functies/planning#planbord");
    for (const module of later) {
      expect(module.querySelector("a, img, [data-example], [data-sketch], [data-function]")).toBeNull();
    }
  });

  it("folds in the functions of a later module on a phone, with a button to show them", () => {
    const { container } = renderFeatures();
    const hours = modules(container)[2]!;
    const summary = within(hours).getByText("Toon de functies");
    expect(summary.closest("details")).not.toHaveAttribute("open");
    expect(summary.closest(".sm\\:hidden")).not.toBeNull();
  });

  it("stands still with less motion: nothing waits to be revealed", () => {
    const { container } = renderFeatures(true);
    expect(container.querySelectorAll("[data-reveal=waiting]")).toHaveLength(0);
  });

  it("never has the same build twice in a row without a line, and one h1", () => {
    const { container } = renderFeatures();
    const blocks = [...container.querySelectorAll<HTMLElement>("section[data-layout]")].map((node) => ({
      layout: node.getAttribute("data-layout") as SectionLayout,
      line: node.hasAttribute("data-line"),
    }));
    expect(blocks.map((block) => block.layout)).toEqual(["intro-split", "head", "head", "end"]);
    expect(sectionOrderErrors(blocks)).toEqual([]);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("drops the pilot sentence after the pilot", async () => {
    vi.doMock("~/site/config", async (original) => ({ ...(await original<object>()), siteMode: "open" }));
    const { default: OpenFeatures } = await import("./FeaturesPage");
    stubReducedMotion(true);
    const { container } = renderUi(<OpenFeatures />);
    expect(container.textContent).not.toContain("oktober 2027");
  });

  it("closes with PilotEnd at the place features-end, with Inloggen (B.12)", async () => {
    const { container } = renderFeatures();
    const closing = [...container.querySelectorAll<HTMLElement>("section[data-layout=end]")].at(-1)!;
    expect(closing.querySelector("[data-cta=features-end] a")).toHaveAttribute("href", "/pilot");
    expect(closing.querySelector('a[href="/inloggen"]')).not.toBeNull();
  });
});

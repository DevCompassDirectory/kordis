import { act, screen, within } from "@testing-library/react";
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

  it("has no price at all, also in none of the examples behind the tabs", async () => {
    const { container, user } = renderFeatures();
    for (const tab of [...container.querySelectorAll<HTMLButtonElement>("[role=tab]")]) {
      await user.click(tab);
      expect(container.textContent).not.toMatch(/€|euro|per maand|\d per dag/i);
    }
  });

  it("shows the eight modules in the order of A02, with the stage of A02", () => {
    const { container } = renderFeatures();
    expect(modules(container).map((node) => [node.dataset.module, node.dataset.stage])).toEqual([
      ["core", "available"],
      ["planning", "building"],
      ["hours", "later"],
      ["materials", "later"],
      ["event", "later"],
      ["accreditation", "later"],
      ["ticketing", "later"],
      ["rental", "later"],
    ]);
    expect(within(modules(container)[1]!).getByText("Hier werken we aan")).toBeInTheDocument();
    expect(modules(container)[1]!).toHaveTextContent("Hoort bij de kern.");
  });

  it("links to a longer page only from Mensen en dossiers and Planning", () => {
    const { container } = renderFeatures();
    const [core, planning, ...later] = modules(container);
    expect(within(core!).getByRole("link", { name: /Lees meer/ })).toHaveAttribute("href", "/functies/mensen-en-dossiers");
    expect(within(planning!).getByRole("link", { name: /Lees meer/ })).toHaveAttribute("href", "/functies/planning");
    for (const module of later) {
      expect(module.querySelector("a, img, [data-example], [data-sketch]")).toBeNull();
      expect(module.querySelector("[data-function]")).toBeNull();
    }
    expect(core!.querySelectorAll("[data-function]")).toHaveLength(12);
    expect(planning!.querySelectorAll("[data-function]")).toHaveLength(10);
  });

  it("folds in the functions of a later module on a phone, with a button to show them", () => {
    const { container } = renderFeatures();
    const hours = modules(container)[2]!;
    const summary = within(hours).getByText("Toon de functies");
    expect(summary.closest("details")).not.toHaveAttribute("open");
    expect(summary.closest(".sm\\:hidden")).not.toBeNull();
  });

  it("keeps the bar with the eight modules in their order, each a link to its block", () => {
    const { container } = renderFeatures();
    const bar = screen.getByRole("navigation", { name: "Wat de standen betekenen" });
    const links = within(bar).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(modules(container).map((node) => `#${node.id}`));
    expect(links[1]).toHaveTextContent("Planning, Hier werken we aan");
  });

  it("stands still with less motion: everything shown, the sketch full, the examples do not move on", () => {
    vi.useFakeTimers();
    const { container } = renderFeatures(true);
    expect(container.querySelectorAll("[data-reveal=waiting]")).toHaveLength(0);
    expect(container.querySelector("[data-sketch]")).toHaveAttribute("data-filled", "true");
    const tab = () => container.querySelector("[role=tab][aria-selected=true] [data-tab-name]")!.textContent;
    const first = tab();
    act(() => vi.advanceTimersByTime(30_000));
    expect(tab()).toBe(first);
    vi.useRealTimers();
  });

  it("with motion, fills the sketch in view and moves the examples on until a tab is picked", async () => {
    vi.useFakeTimers();
    const { container, view } = renderFeatures(false);
    expect(container.querySelector("[data-sketch]")).not.toHaveAttribute("data-filled");
    act(() => view.enterAll());
    expect(container.querySelector("[data-sketch]")).toHaveAttribute("data-filled", "true");
    const tab = () => container.querySelector("[role=tab][aria-selected=true] [data-tab-name]")!.textContent;
    expect(tab()).toBe("Werk-paspoort");
    act(() => vi.advanceTimersByTime(6000));
    expect(tab()).toBe("De vragen en het dossier");
    act(() => (container.querySelectorAll<HTMLButtonElement>("[role=tab]")[3]!).click());
    act(() => vi.advanceTimersByTime(30_000));
    expect(tab()).toBe("Buitenland");
    vi.useRealTimers();
  });

  it("never has the same build or a coloured background twice in a row, and one h1", () => {
    const { container } = renderFeatures();
    const layouts = [...container.querySelectorAll("section[data-layout]")].map((node) => node.getAttribute("data-layout") as SectionLayout);
    expect(layouts).toEqual(["hero", "split", "spotlight", "cards", "quiet", "end"]);
    expect(sectionOrderErrors(layouts)).toEqual([]);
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

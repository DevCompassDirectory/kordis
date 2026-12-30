import { act, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { roadmapStages } from "~/core/status/enums";
import { stubIntersection, stubReducedMotion } from "~/test/browser";
import { renderUi } from "~/test/render";
import { AppExample } from "~/site/examples/AppExample";
import { FeatureCard } from "./FeatureCard";
import { PriceLine } from "./PriceLine";
import { Reveal } from "./Reveal";
import { RoadmapStageBadge } from "./RoadmapStageBadge";
import { Section, sectionOrderErrors } from "./Section";
import { Timeline } from "./Timeline";

const steps = ["a", "b", "c", "d"].map((key) => ({ key, title: `Stap ${key}`, body: "Uitleg" }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("less motion stops everything", () => {
  it("shows a Reveal at once, lights every step, and keeps the example still", () => {
    stubReducedMotion(true);
    stubIntersection();
    vi.useFakeTimers();
    const { container } = renderUi(
      <>
        <Reveal>
          <p>blok</p>
        </Reveal>
        <Timeline variant="steps" items={steps} />
        <AppExample name="project-dossiers" animate />
      </>,
    );
    expect(container.querySelector("[data-reveal]")).toHaveAttribute("data-reveal", "shown");
    expect(container.querySelectorAll("[data-lit]")).toHaveLength(4);
    const before = container.querySelector("[data-example]")!.textContent;
    act(() => vi.advanceTimersByTime(20_000));
    expect(container.querySelector("[data-example]")!.textContent).toBe(before);
    expect(container.querySelectorAll("[data-lit]")).toHaveLength(4);
  });

  it("with motion, waits for the view, then lights the steps one by one and stays lit", () => {
    stubReducedMotion(false);
    const view = stubIntersection();
    vi.useFakeTimers();
    const { container } = renderUi(
      <>
        <Reveal>
          <p>blok</p>
        </Reveal>
        <Timeline variant="steps" items={steps} />
      </>,
    );
    const lit = () => container.querySelectorAll("[data-lit]").length;
    expect(container.querySelector("[data-reveal]")).toHaveAttribute("data-reveal", "waiting");
    expect(lit()).toBe(1);
    act(() => view.enterAll());
    expect(container.querySelector("[data-reveal]")).toHaveAttribute("data-reveal", "shown");
    for (const expected of [2, 3, 4, 4]) {
      act(() => vi.advanceTimersByTime(1800));
      expect(lit()).toBe(expected);
    }
  });

  it("with motion, the example waits for the view, starts at the first step and changes every few seconds", () => {
    stubReducedMotion(false);
    const view = stubIntersection();
    vi.useFakeTimers();
    renderUi(<AppExample name="project-dossiers" animate />);
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByText("1 van de 4 dossiers compleet")).toBeInTheDocument();
    act(() => view.enterAll());
    act(() => vi.advanceTimersByTime(2500));
    expect(screen.getByText("1 van de 4 dossiers compleet")).toBeInTheDocument();
    for (const complete of [2, 3, 4, 1]) {
      act(() => vi.advanceTimersByTime(2600));
      expect(screen.getByText(`${complete} van de 4 dossiers compleet`)).toBeInTheDocument();
    }
  });
});

describe("Section", () => {
  it("never has the same build or a coloured background twice in a row", () => {
    expect(sectionOrderErrors(["hero", "band", "timeline", "halves", "quiet", "cards"])).toEqual([]);
    expect(sectionOrderErrors(["cards", "cards"])).toHaveLength(1);
    expect(sectionOrderErrors(["halves", "person"])).toEqual(["blocks 1 and 2 both have the background sunken"]);
  });

  it("has an h1 only in the opening", () => {
    stubReducedMotion(true);
    renderUi(
      <>
        <Section layout="hero" title="Opening" />
        <Section layout="band" title="Band" />
      </>,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Opening");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Band");
  });

  it("writes the quiet title in two tints", () => {
    stubReducedMotion(true);
    renderUi(<Section layout="quiet" title="Jij beoordeelt. Kordis legt vast." />);
    expect(screen.getByText("Kordis legt vast.").className).toContain("text-text-muted");
  });
});

describe("stages, prices and cards", () => {
  it("gives each stage its own word and form, without green, orange or red", () => {
    const { container } = renderUi(
      <>
        {roadmapStages.map((stage) => (
          <RoadmapStageBadge key={stage} stage={stage} />
        ))}
      </>,
    );
    const badges = [...container.querySelectorAll("[data-stage]")];
    expect(new Set(badges.map((badge) => badge.className)).size).toBe(4);
    expect(new Set(badges.map((badge) => badge.textContent)).size).toBe(4);
    for (const badge of badges) expect(badge.className).not.toMatch(/outcome|alert|danger/);
  });

  it("shows a price only for what is for sale", () => {
    const { container } = renderUi(<PriceLine labelKey="site.nav.pricing" amountCents={null} />);
    expect(container.querySelector("[data-price]")).toBeNull();
    renderUi(<PriceLine labelKey="site.nav.pricing" amountCents={3950} per="month" />);
    expect(screen.getByText(/39,50/)).toHaveTextContent("per maand");
  });

  it("gives a later module no picture", () => {
    renderUi(
      <Timeline
        variant="roadmap"
        moreLabel="Lees meer"
        items={[{ key: "later", title: "Materiaal", body: "Voorraad", stage: "later", media: <span data-picture="" />, href: "/functies" }]}
      />,
    );
    expect(document.querySelector("[data-picture]")).toBeNull();
    expect(screen.getByRole("link", { name: "Lees meer" })).toHaveAttribute("href", "/functies");
  });

  it("makes a card with a link one link, reached with Tab", async () => {
    const { user } = renderUi(<FeatureCard title="Werk-paspoort" body="Certificaten" href="/functies" />);
    await user.tab();
    expect(screen.getByRole("link", { name: /Werk-paspoort/ })).toHaveFocus();
  });
});

describe("AppExample", () => {
  it.each(["project-dossiers", "question", "outcomes", "passport", "terms", "foreign"] as const)(
    "%s is visibly an example",
    (name) => {
      stubReducedMotion(true);
      const { container } = renderUi(<AppExample name={name} />);
      expect(container.querySelector("[data-example-label]")).toHaveTextContent(/voorbeeld/i);
    },
  );

  it("shows no outcome in the list of people", () => {
    stubReducedMotion(true);
    const { container } = renderUi(<AppExample name="project-dossiers" />);
    expect(container.querySelector("[data-outcome]")).toBeNull();
  });
});

describe("the builds of E (B.6, O.12)", () => {
  it("every build of E renders its title, and two shows the example in a tint with Voorbeeld", () => {
    const { container } = renderUi(
      <>
        <Section layout="intro" title="Van een vraag aan je ploeg tot een rond project." titleLines={["Van een vraag aan je ploeg", "tot een rond project."]} lead="Kordis is planning en afspraken." note="Gratis voor zzp'ers." />
        <Section layout="intro-split" title="Prijzen" lead="Tijdens de pilot betaal je niets." />
        <Section layout="head" title="Zo werkt het" lead="Vier stappen." />
        <Section layout="two" title="Het dossier" lead="Per klus vastgelegd." media={<p>venster</p>} />
        <Section layout="two" flip line title="Het planbord" media={<p>bord</p>} tint="warm" />
        <Section layout="roles" title="Voor wie" line>
          <p>Bedrijven</p>
        </Section>
        <Section layout="board" title="Planbord" media={<p>raster</p>} />
        <Section layout="end" title="Doe mee aan de pilot" below={<p>Gebouwd vanuit de praktijk</p>} />
      </>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Van een vraag aan je ploeg tot een rond project." })).toBeTruthy();
    for (const name of ["Prijzen"]) expect(screen.getByRole("heading", { level: 1, name })).toBeTruthy();
    for (const name of ["Zo werkt het", "Het dossier", "Het planbord", "Voor wie", "Planbord", "Doe mee aan de pilot"])
      expect(screen.getByRole("heading", { level: 2, name })).toBeTruthy();
    expect(container.querySelectorAll("[data-tint=lila]")).toHaveLength(2);
    expect(container.querySelectorAll("[data-tint=warm]")).toHaveLength(1);
    expect(screen.getAllByText("Voorbeeld")).toHaveLength(3);
    expect(container.querySelector("[data-flip]")).toBeTruthy();
    expect(container.querySelectorAll("section[data-line]")).toHaveLength(2);
    expect(container.querySelector("[data-made]")).toHaveTextContent("Gebouwd vanuit de praktijk");
  });

  it("sectionOrderErrors in E: no two tints on the same side, no two lineless sections with the same build", () => {
    expect(
      sectionOrderErrors([
        { layout: "two" },
        { layout: "two" },
      ]),
    ).toEqual(["blocks 1 and 2 both have their tint on the right", "blocks 1 and 2 are both two without a line"]);
    expect(sectionOrderErrors([{ layout: "two" }, { layout: "two", flip: true, line: true }])).toEqual([]);
    expect(sectionOrderErrors([{ layout: "head" }, { layout: "head" }])).toEqual(["blocks 1 and 2 are both head without a line"]);
    expect(sectionOrderErrors([{ layout: "head" }, { layout: "head", line: true }])).toEqual([]);
  });

  it("the order of Home E gives no error", () => {
    expect(
      sectionOrderErrors([
        { layout: "intro" },
        { layout: "two" },
        { layout: "head" },
        { layout: "two", flip: true },
        { layout: "two", line: true },
        { layout: "board", line: true },
        { layout: "roles", line: true },
        { layout: "two", flip: true },
        { layout: "end" },
      ]),
    ).toEqual([]);
  });

  it("without script and with less motion a section of E stands in its end state", () => {
    stubReducedMotion(true);
    stubIntersection();
    const { container } = renderUi(<Section layout="head" title="Zo werkt het" />);
    expect(container.querySelector("[data-reveal]")).toHaveAttribute("data-reveal", "shown");
    expect(container.querySelector("[data-reveal]")!.className).not.toMatch(/opacity-0/);
  });

  it("Reveal has the entrance of E: 14 up over 0.7 seconds", () => {
    stubReducedMotion(false);
    stubIntersection();
    const { container } = renderUi(
      <Reveal>
        <p>blok</p>
      </Reveal>,
    );
    const box = container.querySelector("[data-reveal]")!;
    expect(box).toHaveClass("duration-700", "translate-y-3.5", "opacity-0");
  });
});

describe("PilotEnd (B.12, O.14)", () => {
  it("during the pilot: Doe mee aan de pilot, the line about the pilot, the action to /pilot and Inloggen", async () => {
    stubReducedMotion(true);
    const { PilotEnd } = await import("./PilotEnd");
    const { container } = renderUi(<PilotEnd placement="core-end" />);
    expect(screen.getByRole("heading", { level: 2, name: "Doe mee aan de pilot" })).toBeInTheDocument();
    expect(container).toHaveTextContent("Tot oktober 2027 werken we");
    expect(screen.getByRole("link", { name: "Meld je aan als pilot" })).toHaveAttribute("href", "/pilot");
    expect(container.querySelector("[data-cta=core-end]")).not.toBeNull();
    expect(screen.getByRole("link", { name: "Inloggen" })).toHaveAttribute("href", "/inloggen");
    expect(container.querySelector("[data-layout=end]")).not.toBeNull();
  });

  it("after the pilot: Begin met Kordis, to /registreren, and no word about the pilot", async () => {
    vi.doMock("~/site/config", async (original) => ({ ...(await original<object>()), siteMode: "open" }));
    vi.resetModules();
    stubReducedMotion(true);
    const { PilotEnd } = await import("./PilotEnd");
    const { container } = renderUi(<PilotEnd placement="core-end" />);
    expect(screen.getByRole("heading", { level: 2, name: "Begin met Kordis" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Maak een account" })).toHaveAttribute("href", "/registreren");
    expect(screen.getByRole("link", { name: "Inloggen" })).toHaveAttribute("href", "/inloggen");
    expect(container.textContent).not.toMatch(/pilot|oktober 2027/i);
    vi.doUnmock("~/site/config");
    vi.resetModules();
  });

  it("keeps the own title, line and extra of a page", async () => {
    stubReducedMotion(true);
    const { PilotEnd } = await import("./PilotEnd");
    renderUi(
      <PilotEnd placement="planning-end" title="Wil je meedenken?" body="Een regel.">
        <a href="/nieuwsbrief">Nieuwsbrief</a>
      </PilotEnd>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Wil je meedenken?" })).toBeInTheDocument();
    expect(screen.getByText("Een regel.")).toBeInTheDocument();
    expect(screen.queryByText(/Tot oktober 2027/)).toBeNull();
    expect(screen.getByRole("link", { name: "Nieuwsbrief" })).toBeInTheDocument();
  });
});

describe("BeforeAfter", () => {
  it("keeps both views in the page and switches which one is shown, without changing the space they take", async () => {
    const { BeforeAfter } = await import("./BeforeAfter");
    const { user, container } = renderUi(
      <BeforeAfter label="Bekijk" nowLabel="Zoals nu" nextLabel="Met Kordis" nowText="Rommel" nextText="Een lijst" now={<p>los</p>} next={<p>rond</p>} />,
    );
    const now = container.querySelector<HTMLElement>("[data-view=now]")!;
    const next = container.querySelector<HTMLElement>("[data-view=next]")!;
    expect(screen.getByRole("group", { name: "Bekijk" })).toBeInTheDocument();
    expect(now).toHaveAttribute("data-shown");
    expect(next.className).toContain("invisible");
    expect(screen.getByText("Een lijst")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Met Kordis" }));
    expect(screen.getByRole("button", { name: "Met Kordis" })).toHaveAttribute("aria-pressed", "true");
    expect(next).toHaveAttribute("data-shown");
    expect(now.className).toContain("invisible");
    // Both views stand in the same cell of the grid, so the block keeps one height.
    expect(now.className).toContain("row-start-1");
    expect(next.className).toContain("row-start-1");
  });
});

import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import "~/core/i18n/app";
import { PageShell } from "./PageShell";
import { PageTabs } from "./PageTabs";

const shell = (props: Partial<Parameters<typeof PageShell>[0]> = {}) =>
  render(
    <MemoryRouter initialEntries={["/projecten/p1/mensen"]}>
      <PageShell
        title="Lowlands 2027"
        primaryAction={{ label: "Persoon toevoegen", onClick: () => undefined }}
        {...props}
      >
        <p>inhoud</p>
      </PageShell>
    </MemoryRouter>,
  );

describe("PageShell (COMPONENTS 5.2)", () => {
  it("owns the h1 and the title in the tab", () => {
    shell();
    expect(
      screen.getByRole("heading", { level: 1, name: "Lowlands 2027" }),
    ).toBeTruthy();
    expect(document.title).toBe("Lowlands 2027 | Kordis");
  });

  it("places the handling top right, and on a phone in the bar at the bottom: hidden by width, so once on screen", () => {
    shell();
    const header = document.querySelector("header")!;
    expect(
      within(header)
        .getByRole("button", { name: "Persoon toevoegen" })
        .closest(".hidden.sm\\:flex"),
    ).toBeTruthy();
    expect(document.querySelector("[data-sticky-action]")?.className).toContain(
      "sm:hidden",
    );
  });

  it("puts the reason of a disabled handling in text, never a tooltip", () => {
    shell({
      primaryAction: {
        label: "Vastleggen",
        disabled: true,
        disabledReason: "Twee mensen missen nog een handtekening.",
      },
    });
    expect(
      screen.getAllByText("Twee mensen missen nog een handtekening.").length,
    ).toBeGreaterThan(0);
  });

  it("has no handling when there is none, and a placeholder while the title loads", () => {
    shell({ primaryAction: null, title: null });
    expect(screen.queryByRole("button")).toBeNull();
    expect(document.querySelector("[data-sticky-action]")).toBeNull();
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  });

  it("gives tabs their own address, the current one marked", () => {
    shell({
      tabs: (
        <PageTabs
          label="Onderdelen van het project"
          tabs={[
            { key: "overview", label: "Overzicht", href: "/projecten/p1" },
            {
              key: "people",
              label: "Mensen",
              count: 14,
              href: "/projecten/p1/mensen",
            },
          ]}
        />
      ),
    });
    expect(
      screen.getByRole("link", { name: /Mensen/ }).getAttribute("aria-current"),
    ).toBe("page");
    expect(
      screen
        .getByRole("link", { name: "Overzicht" })
        .getAttribute("aria-current"),
    ).toBeNull();
  });

  it("shows the notice after the title and before the tabs, never above the back link", () => {
    shell({
      back: { label: "Naar Dossiers", href: "/dossiers" },
      notice: <p>Vastgelegd op 26-12-2026.</p>,
      tabs: (
        <PageTabs
          label="Onderdelen"
          tabs={[
            { key: "people", label: "Mensen", href: "/projecten/p1/mensen" },
          ]}
        />
      ),
    });
    const back = screen.getByRole("link", { name: "Naar Dossiers" });
    const title = screen.getByRole("heading", { level: 1 });
    const notice = screen.getByText("Vastgelegd op 26-12-2026.");
    const tabs = screen.getByRole("navigation", { name: "Onderdelen" });
    const follows = (a: Node, b: Node) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(follows(back, title)).toBe(true);
    expect(follows(title, notice)).toBe(true);
    expect(follows(notice, tabs)).toBe(true);
  });

  it("puts the second handling in the bar on a phone as well, so it never disappears", () => {
    shell({
      secondaryAction: { label: "Groep maken", onClick: () => undefined },
    });
    const bar = document.querySelector<HTMLElement>("[data-sticky-action]")!;
    const names = within(bar)
      .getAllByRole("button")
      .map((button) => button.textContent);
    expect(names).toEqual(["Groep maken", "Persoon toevoegen"]);
    expect(
      within(document.querySelector("header")!).getByRole("button", {
        name: "Groep maken",
      }),
    ).toBeTruthy();
  });

  it("places both handlings under a form, the primary first", () => {
    shell({
      actionPlacement: "form",
      secondaryAction: { label: "Concept opslaan", onClick: () => undefined },
    });
    expect(
      within(document.querySelector("header")!).queryByRole("button"),
    ).toBeNull();
    const below = document.querySelector("header")!.parentElement!
      .lastElementChild as HTMLElement;
    expect(
      within(below)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual(["Persoon toevoegen", "Concept opslaan"]);
  });

  it("with actionPlacement bar shows the handlings only in the bar on a phone, nowhere from 640 pixels", () => {
    shell({
      actionPlacement: "bar",
      secondaryAction: { label: "Concept opslaan", onClick: () => undefined },
    });
    const bar = document.querySelector<HTMLElement>("[data-sticky-action]")!;
    expect(bar.className).toContain("sm:hidden");
    expect(
      within(bar)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual(["Concept opslaan", "Persoon toevoegen"]);
    // Once in the page: not in the header, and not under the content.
    expect(
      screen.getAllByRole("button", { name: "Persoon toevoegen" }),
    ).toHaveLength(1);
    expect(
      screen.getAllByRole("button", { name: "Concept opslaan" }),
    ).toHaveLength(1);
    expect(
      within(document.querySelector("header")!).queryByRole("button"),
    ).toBeNull();
    // The bar sticks in the column and takes its own room (O.10), so no extra room under the page.
    expect(document.querySelector("[data-page-shell]")!.className).not.toContain("pb-28");
    expect(document.querySelector("[data-sticky-action]")!.className).toContain("sticky");
  });

  it("puts the title and Meer at the top of their row, so a button of 34 pixels never moves the h1", () => {
    shell({ titleAside: <button type="button">Meer</button> });
    const row = screen.getByRole("heading", { level: 1 }).parentElement!;
    expect(row.contains(screen.getByRole("button", { name: "Meer" }))).toBe(
      true,
    );
    expect(row.className).toContain("items-start");
    expect(row.className).not.toContain("items-center");
  });

  it("keeps one frame of 1180 pixels and puts a narrow column at its left, so the title never moves", () => {
    shell({ width: "content" });
    const frame = document.querySelector<HTMLElement>("[data-page-shell]")!;
    expect(frame.className).toContain("max-w-[1180px]");
    expect(frame.className).toContain("mx-auto");
    const column = screen
      .getByRole("heading", { level: 1 })
      .closest(".max-w-\\[720px\\]")!;
    expect(column).toBeTruthy();
    expect(column.className).not.toContain("mx-auto");
  });

  it("starts the subtitle under the title, not under the mark", () => {
    shell({ mark: <span data-mark="">PM</span>, subtitle: "Meers" });
    const title = screen.getByRole("heading", { level: 1 });
    const column = screen.getByText("Meers").parentElement!;
    expect(column.contains(title)).toBe(true);
    expect(column.contains(document.querySelector("[data-mark]"))).toBe(false);
  });

  it("puts something at the end of the tabs on the same line", () => {
    shell({
      tabs: (
        <PageTabs
          label="Onderdelen"
          tabs={[
            { key: "people", label: "Mensen", href: "/projecten/p1/mensen" },
          ]}
          end={
            <a href="/instellingen/meldingen">Kies wat je per mail krijgt</a>
          }
        />
      ),
    });
    const nav = screen.getByRole("navigation", { name: "Onderdelen" });
    const line = nav.parentElement!;
    expect(line.className).toContain("border-b");
    expect(
      within(line).getByRole("link", { name: "Kies wat je per mail krijgt" }),
    ).toBeTruthy();
    expect(
      nav.contains(
        screen.getByRole("link", { name: "Kies wat je per mail krijgt" }),
      ),
    ).toBe(false);
  });
});

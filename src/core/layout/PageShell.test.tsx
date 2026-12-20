import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import "~/core/i18n/app";
import { PageShell } from "./PageShell";
import { PageTabs } from "./PageTabs";

const shell = (props: Partial<Parameters<typeof PageShell>[0]> = {}) =>
  render(
    <MemoryRouter initialEntries={["/projecten/p1/mensen"]}>
      <PageShell title="Lowlands 2027" primaryAction={{ label: "Persoon toevoegen", onClick: () => undefined }} {...props}>
        <p>inhoud</p>
      </PageShell>
    </MemoryRouter>,
  );

describe("PageShell (COMPONENTS 5.2)", () => {
  it("owns the h1 and the title in the tab", () => {
    shell();
    expect(screen.getByRole("heading", { level: 1, name: "Lowlands 2027" })).toBeTruthy();
    expect(document.title).toBe("Lowlands 2027 | Kordis");
  });

  it("places the handling top right, and on a phone in the bar at the bottom: hidden by width, so once on screen", () => {
    shell();
    const header = document.querySelector("header")!;
    expect(within(header).getByRole("button", { name: "Persoon toevoegen" }).closest(".hidden.sm\\:flex")).toBeTruthy();
    expect(document.querySelector("[data-sticky-action]")?.className).toContain("sm:hidden");
  });

  it("puts the reason of a disabled handling in text, never a tooltip", () => {
    shell({ primaryAction: { label: "Vastleggen", disabled: true, disabledReason: "Twee mensen missen nog een handtekening." } });
    expect(screen.getAllByText("Twee mensen missen nog een handtekening.").length).toBeGreaterThan(0);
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
            { key: "people", label: "Mensen", count: 14, href: "/projecten/p1/mensen" },
          ]}
        />
      ),
    });
    expect(screen.getByRole("link", { name: /Mensen/ }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Overzicht" }).getAttribute("aria-current")).toBeNull();
  });
});

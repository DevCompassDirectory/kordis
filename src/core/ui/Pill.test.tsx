// Pill, Badge and Avatar in the style of E (O.6).
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar } from "./Avatar";
import { Badge } from "./Badge";
import { Pill } from "./Pill";

describe("Pill", () => {
  it("never breaks or shrinks: a long label is cut", () => {
    render(<Pill>Wacht op het dossier van een heel lange naam</Pill>);
    const pill = screen.getByText(/Wacht op/).parentElement!;
    expect(pill.className).toContain("whitespace-nowrap");
    expect(pill.className).toContain("flex-none");
    expect(pill.className).toContain("rounded-sm");
  });

  it("has the tones neutral, brand and alert", () => {
    render(
      <>
        <Pill>Concept</Pill>
        <Pill tone="brand">Gekozen</Pill>
        <Pill tone="alert">Te laat</Pill>
      </>,
    );
    expect(screen.getByText("Concept").parentElement!.getAttribute("data-pill")).toBe("neutral");
    expect(screen.getByText("Gekozen").parentElement!.className).toContain("text-interactive");
    expect(screen.getByText("Te laat").parentElement!.className).toContain("text-danger-fg");
  });
});

describe("Badge", () => {
  it("is purple with white text, soft in soft purple, and nothing at zero", () => {
    const { container } = render(
      <>
        <Badge count={3} label="3 ongelezen" />
        <Badge count={120} variant="soft" />
        <Badge count={0} />
      </>,
    );
    expect(screen.getByLabelText("3 ongelezen").className).toContain("bg-interactive");
    expect(screen.getByText("99+").className).toContain("bg-interactive-subtle");
    expect(container.querySelectorAll("span")).toHaveLength(2);
  });
});

describe("Avatar", () => {
  it("shows the initials in tint with purple letters, for everyone the same", () => {
    render(<Avatar name="Anna de Bakker" size="xl" />);
    const avatar = screen.getByText("AB");
    expect(avatar.className).toContain("bg-surface-tint");
    expect(avatar.className).toContain("size-[52px]");
    expect(avatar.getAttribute("aria-hidden")).toBe("true");
  });

  it("is a dashed circle without letters for an open place", () => {
    const { container } = render(<Avatar name="Open plek" shape="open" />);
    const open = container.querySelector("[data-avatar=open]")!;
    expect(open.className).toContain("border-dashed");
    expect(open.textContent).toBe("");
  });
});

// StepTabs (COMPONENTS, ARCHITECTUUR 3.101): the steps of a project as tiles, with the one you are on and what waits.
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { StepTabs } from "./StepTabs";

const steps = [
  {
    key: "setup",
    number: 1,
    label: "Opzet",
    question: "Wat heb je nodig?",
    state: "3 rollen",
    href: "/p/rollen",
  },
  {
    key: "team",
    number: 2,
    label: "Inhuur",
    question: "Wie komt er?",
    state: "2 van de 4 plekken bezet",
    waiting: { count: 2, label: "2 wachten op jou" },
    href: "/p/team",
  },
  {
    key: "dossiers",
    number: 3,
    label: "Dossiers",
    question: "Is het geregeld?",
    state: "Nog geen dossiers",
    href: "/p/dossiers",
  },
];

describe("StepTabs", () => {
  it("is a list of links in order, with the current step marked and what waits in words", () => {
    render(
      <MemoryRouter>
        <StepTabs label="Stappen" steps={steps} current="team" />
      </MemoryRouter>,
    );
    const nav = screen.getByRole("navigation", { name: "Stappen" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((l) => l.getAttribute("href"))).toEqual([
      "/p/rollen",
      "/p/team",
      "/p/dossiers",
    ]);
    expect(links.map((l) => l.getAttribute("aria-current"))).toEqual([
      null,
      "step",
      null,
    ]);
    expect(within(links[1]!).getByText("2 wachten op jou")).toBeTruthy();
    expect(
      within(links[1]!).getByText("2 van de 4 plekken bezet"),
    ).toBeTruthy();
    // Nothing waits on Opzet: no count there.
    expect(within(links[0]!).queryByText(/wacht/)).toBeNull();
  });
});

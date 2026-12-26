import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AnswerOrigin } from "~/core/patterns/questions/AnswerOrigin";

describe("AnswerOrigin", () => {
  it("zegt waar een antwoord vandaan komt, met de toelichting", () => {
    render(
      <AnswerOrigin
        source="deviation"
        roleName="Rigger"
        note="Hier in een ploeg"
      />,
    );
    expect(screen.getByText("Afgeweken van de rol Rigger")).toBeTruthy();
    expect(screen.getByText("Hier in een ploeg")).toBeTruthy();
  });

  it("bij een keuze: wat elke rol antwoordde", () => {
    render(
      <AnswerOrigin
        source="chosen"
        roleValues={[
          { roleName: "Rigger", label: "Zelf" },
          { roleName: "Licht", label: "Samen" },
        ]}
      />,
    );
    expect(
      screen.getByText("Gekozen uit de rollen Rigger, Licht"),
    ).toBeTruthy();
    expect(screen.getByText("Licht: Samen")).toBeTruthy();
  });

  it("per persoon", () => {
    render(<AnswerOrigin source="person" />);
    expect(screen.getByText("Per persoon beantwoord")).toBeTruthy();
  });
});

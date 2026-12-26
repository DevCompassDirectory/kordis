import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { emptyTerms } from "~/core/patterns/fixtures.test-data";
import type { TermsValues } from "~/core/patterns/types";
import { renderUi } from "~/test/render";
import { TermsSummary } from "./TermsSummary";

const terms: TermsValues = {
  ...emptyTerms,
  rateCents: 38000,
  rateUnit: "day",
  hoursPerDay: 10,
  surcharges: {
    night: { kind: "percent", pct: 150 },
    weekend: { kind: "amount", cents: 500, unit: "hour" },
    holiday: { kind: "none" },
  },
  travelTimeOwnMinutes: 60,
  travelTimePaidPct: 50,
  travelCost: { kind: "per_km", centsPerKm: 23 },
  lodging: "hotel",
  meals: { breakfast: true, lunch: false, dinner: true },
  cancellation: "Binnen 7 dagen voor de klus de helft.",
  paymentTermDays: 30,
};

const normalise = (value: string | null) => (value ?? "").replace(/\s/g, " ");

describe("TermsSummary", () => {
  it("reads every term in words, without VAT, and the fee for mediating", () => {
    const { container } = renderUi(
      <TermsSummary
        terms={terms}
        origin={{
          kind: "standing_agreement",
          name: "Seizoen 2027",
          signedAt: "2026-11-02T14:30:00Z",
        }}
        referral={{
          orgName: "Crew Bureau",
          feeCents: 200,
          unit: "hour",
          payer: "hiring_org",
        }}
      />,
    );
    const content = normalise(container.textContent);
    const price = container.querySelector("[data-terms-price]")!;
    expect(normalise(price.textContent)).toBe(
      "Prijs€ 380,00per dag van 10 uurzonder btw",
    );
    const rows = [...container.querySelectorAll("dl > div")].map((row) => [
      normalise(row.querySelector("dt")!.textContent),
      normalise(row.querySelector("dd")!.textContent),
    ]);
    expect(rows).toEqual([
      ["Nacht", "150 procent van de prijs"],
      ["Weekend", "€ 5,00 per uur erbij"],
      [
        "Reisuren",
        expect.stringContaining(
          "De eerste 60 minuten per dag voor eigen rekening",
        ),
      ],
      ["Reiskosten", "€ 0,23 per kilometer"],
      ["Verblijf", "Hotel"],
      ["Maaltijden", "Ontbijt, Avondeten"],
      ["Betaaltermijn", "Binnen 30 dagen"],
      [
        "Annuleren",
        expect.stringContaining("Binnen 7 dagen voor de klus de helft."),
      ],
    ]);
    expect(content).toContain(
      "Crew Bureau krijgt voor het bemiddelen € 2,00 per uur. Dat betaalt de opdrachtgever.",
    );
    expect(content).toContain(
      "Dit is jullie vaste afspraak Seizoen 2027, getekend op 02-11-2026.",
    );
  });

  it("shows only price, unit and surcharges in the headline", () => {
    const { container } = renderUi(
      <TermsSummary terms={terms} density="headline" />,
    );
    const content = normalise(container.textContent);
    expect(content).toContain("€ 380,00 per dag");
    expect(content).toContain("Nacht");
    expect(content).not.toContain("Reiskosten");
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("leaves its title out when the card already says it, and has no line under the last row", () => {
    const { container } = renderUi(<TermsSummary terms={terms} />);
    expect(
      screen.getByRole("heading", { level: 3, name: "De afspraken" }),
    ).toBeTruthy();
    const dl = container.querySelector("dl")!;
    const classes = dl.className.split(" ");
    expect(classes).toContain("border-t");
    expect(classes).not.toContain("border-y");
    expect(classes).not.toContain("border-b");
    container.remove();
    renderUi(<TermsSummary terms={terms} heading={false} />);
    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.getByText("Betaaltermijn")).toBeTruthy();
  });

  it("is the same block whoever looks: it has no prop for a viewer", () => {
    const first = renderUi(<TermsSummary terms={terms} />).container.innerHTML;
    const second = renderUi(<TermsSummary terms={terms} />).container.innerHTML;
    expect(first).toBe(second);
  });
});

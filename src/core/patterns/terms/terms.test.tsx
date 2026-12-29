// The rules of step 1.4 (COMPONENTS 9.2): TermsForm starts empty and has no prop for an amount;
// termsSchema refuses a day price without hours and a surcharge with a percentage and an amount;
// PresumptionNotice shows nothing without an amount and nothing for a fixed price.
import { fireEvent, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import type { PresumptionInput, TermsValues } from "~/core/patterns/types";
import { renderUi } from "~/test/render";
import { PresumptionNotice } from "./PresumptionNotice";
import { TermsForm, type TermsFormProps } from "./TermsForm";
import {
  checkTerms,
  completeTerms,
  emptyTerms,
  fromRow,
  termsSchema,
  toRow,
} from "./termsSchema";
import { pickOption } from "~/test/pickOption";

const source = {
  note: "Staatscourant",
  version: "2027",
  lastCheckedAt: "2026-12-01",
  url: null,
};
const limit = (cents: number): PresumptionInput => ({
  threshold: { cents, source },
  startsOn: "2027-01-01",
});

function Controlled(props: Omit<TermsFormProps, "value" | "onChange">) {
  const [value, setValue] = useState(emptyTerms());
  return <TermsForm {...props} value={value} onChange={setValue} />;
}

describe("TermsForm", () => {
  it("starts empty: no field has an amount, a number or a text", () => {
    const { container } = renderUi(<Controlled context="own_terms" preview />);
    const fields = [
      ...container.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
        "input[type=text], input:not([type]), textarea",
      ),
    ];
    expect(fields.length).toBeGreaterThan(3);
    for (const field of fields) expect(field.value).toBe("");
    expect(
      [
        ...container.querySelectorAll<HTMLInputElement>("input[type=checkbox]"),
      ].every((box) => !box.checked),
    ).toBe(true);
    expect(container.querySelector("[data-terms-price]")).toBeNull();
  });

  it("has no prop to suggest an amount", () => {
    const props: TermsFormProps = {
      value: emptyTerms(),
      onChange: () => {},
      context: "own_terms",
      // @ts-expect-error there is no prop for an amount (COMPONENTS 4.5)
      suggestedCents: 4500,
    };
    expect(props.context).toBe("own_terms");
  });

  it("has no fixed price for own terms, and has it for a job", () => {
    renderUi(<Controlled context="own_terms" />);
    expect(
      screen.queryByRole("radio", { name: "een vast bedrag voor de klus" }),
    ).toBeNull();
    renderUi(<Controlled context="job" />);
    expect(
      screen.getByRole("radio", { name: "een vast bedrag voor de klus" }),
    ).toBeTruthy();
  });

  it("asks the hours of a day only for a day price, and the preview writes along", () => {
    const { container } = renderUi(<Controlled context="own_terms" preview />);
    expect(screen.queryByLabelText(/Uren die bij een dag horen/)).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "per dag" }));
    expect(screen.getByLabelText(/Uren die bij een dag horen/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/Bedrag, zonder btw/), {
      target: { value: "360" },
    });
    const price =
      container.querySelector("[data-terms-preview] [data-terms-price]")
        ?.textContent ?? "";
    expect(price).toMatch(/€\s360,00per dag/);
    expect(price).not.toMatch(/van\s+uur/);
  });
});

describe("TermsForm layout", () => {
  it("has one intro, which the page can leave out", () => {
    const { unmount } = renderUi(<Controlled context="job" />);
    expect(
      screen.getByText("Vul in wat jullie voor deze klus hebben afgesproken."),
    ).toBeTruthy();
    unmount();
    renderUi(<Controlled context="job" intro={false} />);
    expect(
      screen.queryByText(
        "Vul in wat jullie voor deze klus hebben afgesproken.",
      ),
    ).toBeNull();
  });

  it("a group with one field uses its title as the label, with optional after the title", () => {
    const { container } = renderUi(<Controlled context="job" />);
    for (const [title, label] of [
      ["Annuleren", "Annuleren (optioneel)"],
      ["Betaaltermijn", "Betaaltermijn (optioneel)"],
      ["Overig", "Overig (optioneel)"],
    ] as const) {
      const heading = screen.getByRole("heading", { level: 3, name: label });
      expect(heading.textContent).toBe(label);
      const field = screen.getByRole("textbox", { name: label });
      const visible = [...container.querySelectorAll("label")].filter(
        (element) =>
          element.htmlFor === field.id &&
          !element.className.includes("sr-only"),
      );
      expect(visible).toHaveLength(0);
      expect(
        [...container.querySelectorAll("h3, label")].filter(
          (element) =>
            !element.className.includes("sr-only") &&
            element.textContent?.startsWith(title),
        ),
      ).toHaveLength(1);
    }
  });

  it("Prijs and Reiskosten are a row of buttons, Verblijf two columns", () => {
    renderUi(<Controlled context="job" />);
    const rows = screen
      .getAllByRole("radiogroup")
      .filter((group) => group.className.includes("inline-flex"));
    expect(rows.map((group) => group.getAttribute("aria-labelledby"))).toEqual([
      screen.getByRole("heading", { name: "Prijs" }).id,
      screen.getByRole("heading", { name: "Reiskosten" }).id,
    ]);
    const lodging = screen.getByRole("radiogroup", {
      name: "Verblijf bij meerdaagse klussen",
    });
    expect(lodging.className).toContain("sm:grid-cols-2");
  });

  it("the three surcharges stand side by side while they are Geen; once one is chosen each gets a row, and the select keeps the focus", async () => {
    const { container, user } = renderUi(<Controlled context="job" />);
    const layout = () =>
      container.querySelector<HTMLElement>("[data-surcharge-layout]")!;
    expect(layout().dataset.surchargeLayout).toBe("side");
    expect(layout().className).toContain("sm:grid-cols-3");
    const weekend = screen.getByLabelText("Weekend");
    await pickOption(user, weekend, "Een percentage van de prijs");
    expect(layout().dataset.surchargeLayout).toBe("rows");
    expect(screen.getByLabelText("Weekend")).toBe(weekend);
    expect(weekend).toHaveFocus();
    expect(
      container.querySelector(
        "[data-surcharge=weekend] input[name=surcharge-weekend-pct]",
      ),
    ).toBeTruthy();
    expect(container.querySelector("[data-surcharge=night] input:not([type=hidden])")).toBeNull();
  });
});

describe("termsSchema", () => {
  const filled: TermsValues = { ...emptyTerms(), rateCents: 4500 };

  it("refuses a day price without hours", () => {
    expect(
      termsSchema.safeParse({ ...filled, rateUnit: "day", hoursPerDay: null })
        .success,
    ).toBe(false);
    expect(
      checkTerms(
        { ...filled, rateUnit: "day", hoursPerDay: null },
        "own_terms",
      ),
    ).toEqual({ hoursPerDay: "terms.rate.hoursPerDay.error" });
    expect(
      termsSchema.safeParse({ ...filled, rateUnit: "day", hoursPerDay: 8 })
        .success,
    ).toBe(true);
  });

  it("refuses a surcharge with a percentage and an amount", () => {
    const both = {
      ...filled,
      surcharges: {
        ...filled.surcharges,
        night: { kind: "percent", pct: 150, cents: 1000, unit: "hour" },
      },
    };
    expect(termsSchema.safeParse(both).success).toBe(false);
  });

  it("refuses a percentage below 100, a price that is missing, and half of the travel time", () => {
    expect(
      checkTerms(
        {
          ...filled,
          surcharges: {
            ...filled.surcharges,
            weekend: { kind: "percent", pct: 90 },
          },
        },
        "own_terms",
      ),
    ).toEqual({ "surcharges.weekend": "terms.surcharge.percent.error" });
    expect(checkTerms(emptyTerms(), "own_terms")).toEqual({
      rateCents: "terms.amount.error",
    });
    expect(
      checkTerms({ ...filled, travelTimeOwnMinutes: 30 }, "own_terms"),
    ).toEqual({ travelTimeOwnMinutes: "terms.travelTime.error" });
    expect(
      checkTerms({ ...filled, rateUnit: "fixed" }, "own_terms").rateUnit,
    ).toBeDefined();
    expect(checkTerms({ ...filled, rateUnit: "fixed" }, "job")).toEqual({});
  });

  it("goes to the columns and back unchanged", () => {
    const terms: TermsValues = {
      ...filled,
      rateUnit: "day",
      rateCents: 36000,
      hoursPerDay: 7.5,
      surcharges: {
        night: { kind: "percent", pct: 150 },
        weekend: { kind: "amount", cents: 2500, unit: "day" },
        holiday: { kind: "none" },
      },
      travelTimeOwnMinutes: 60,
      travelTimePaidPct: 50,
      travelCost: { kind: "per_km", centsPerKm: 23 },
      lodging: "hotel",
      meals: { breakfast: true, lunch: false, dinner: true },
      cancellation: "De helft",
      paymentTermDays: 14,
      note: "",
    };
    const row = toRow(terms);
    expect(row).toMatchObject({
      surcharge_night_pct: 150,
      surcharge_night_cents: null,
      surcharge_weekend_cents: 2500,
      surcharge_weekend_unit: "day",
      travel_cost_cents_per_km: 23,
      note: null,
    });
    expect(fromRow(row)).toEqual(terms);
  });

  it("leaves a chosen surcharge without a number out of the preview", () => {
    const half = {
      ...filled,
      surcharges: {
        ...filled.surcharges,
        night: { kind: "percent", pct: null as unknown as number },
      },
    } as TermsValues;
    expect(completeTerms(half).surcharges.night).toEqual({ kind: "none" });
  });
});

describe("PresumptionNotice", () => {
  const notice = (
    terms: Pick<TermsValues, "rateCents" | "rateUnit" | "hoursPerDay">,
    input: PresumptionInput,
  ) =>
    renderUi(
      <PresumptionNotice terms={terms} input={input} />,
    ).container.querySelector("[data-presumption]");

  it("shows nothing without an amount in the database", () => {
    expect(
      notice(
        { rateCents: 1000, rateUnit: "hour", hoursPerDay: null },
        { threshold: null, startsOn: "2027-01-01" },
      ),
    ).toBeNull();
  });

  it("shows nothing for a fixed price, or above the limit", () => {
    expect(
      notice(
        { rateCents: 1000, rateUnit: "fixed", hoursPerDay: null },
        limit(3900),
      ),
    ).toBeNull();
    expect(
      notice(
        { rateCents: 4000, rateUnit: "hour", hoursPerDay: null },
        limit(3900),
      ),
    ).toBeNull();
  });

  it("on or below the limit it describes, with the sum for a day price and what does not count", () => {
    expect(
      notice(
        { rateCents: 3900, rateUnit: "hour", hoursPerDay: null },
        limit(3900),
      )?.textContent,
    ).toMatch(/De grens is €\s39,00 per uur/);
    const day = notice(
      { rateCents: 30000, rateUnit: "day", hoursPerDay: 8 },
      limit(3900),
    );
    expect(day?.textContent).toMatch(
      /Omgerekend is dit €\s37,50 per uur: €\s300,00 per dag, gedeeld door 8 uur/,
    );
    expect(day?.textContent).toContain(
      "Toeslagen, reisuren, reiskosten en verblijf tellen niet mee.",
    );
    expect(day?.textContent).toContain("Staatscourant");
    expect(day?.querySelector("[data-variant=alert]")).toBeNull();
  });
});

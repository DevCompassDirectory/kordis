import { screen, within } from "@testing-library/react";
import { describe, expect, expectTypeOf, it } from "vitest";
import { renderUi } from "~/test/render";
import {
  AvailabilityStrip,
  type AvailabilityStripProps,
} from "./AvailabilityStrip";

const days = [
  { day: "2027-03-03", isAvailable: true },
  { day: "2027-03-04", isAvailable: false },
  { day: "2027-03-05", isAvailable: true },
];

describe("AvailabilityStrip", () => {
  it("says per day only whether someone can be asked", () => {
    renderUi(<AvailabilityStrip days={days} />);
    const list = screen.getByRole("list", { name: "Beschikbaarheid per dag" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveAccessibleName("wo 3 mrt: Kan gevraagd worden");
    expect(items[1]).toHaveAccessibleName("do 4 mrt: Niet beschikbaar");
  });

  it("stands on a grid of weekdays: a week a row on a phone, two weeks a row from 640 pixels", () => {
    renderUi(<AvailabilityStrip days={days} />);
    const list = screen.getByRole("list", { name: "Beschikbaarheid per dag" });
    expect(list).toHaveClass("grid", "grid-cols-7", "sm:grid-cols-14");
  });

  it("is never green or orange", () => {
    const { container } = renderUi(<AvailabilityStrip days={days} />);
    expect(container.innerHTML).not.toMatch(
      /outcome|green|orange|success|warning/,
    );
  });

  it("marks the days that matter, and with a name says that available is not a yes", () => {
    renderUi(
      <AvailabilityStrip
        days={days}
        highlight={{ from: "2027-03-04", to: "2027-03-05" }}
        name="Sam"
      />,
    );
    const items = screen.getAllByRole("listitem");
    expect(items[0]!.className).not.toContain("ring-2");
    expect(items[1]!.className).toContain("ring-2");
    expect(
      screen.getByText(
        "Beschikbaar betekent dat je Sam kunt vragen. Niet dat hij ja zegt.",
      ),
    ).toBeInTheDocument();
  });

  it("has no prop for a reason, for hours or for whom", () => {
    expectTypeOf<keyof AvailabilityStripProps>().toEqualTypeOf<
      "days" | "highlight" | "name"
    >();
    expectTypeOf<keyof AvailabilityStripProps["days"][number]>().toEqualTypeOf<
      "day" | "isAvailable"
    >();
  });
});

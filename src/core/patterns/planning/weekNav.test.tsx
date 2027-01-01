// WeekNav (COMPONENTS 4.19): Vorige, the period, Volgende and Deze week.
import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderUi } from "~/test/render";
import { shortPeriod } from "~/core/i18n/format";
import { WeekNav, weekNumber, weekStart } from "./WeekNav";

afterEach(() => vi.useRealTimers());

describe("WeekNav", () => {
  it("knows the Monday and the number of a week", () => {
    expect(weekStart("2027-01-14")).toBe("2027-01-11");
    expect(weekStart("2027-01-11")).toBe("2027-01-11");
    expect(weekStart("2027-01-17")).toBe("2027-01-11");
    expect(weekNumber("2027-01-11")).toBe(2);
    // The week of a Thursday decides the year: 1 January 2027 is in week 53 of 2026.
    expect(weekNumber("2027-01-01")).toBe(53);
  });

  it("says the week as short as it can", () => {
    expect(shortPeriod("2027-01-11", "2027-01-17", { weekday: false })).toEqual({ from: "11", to: "17 jan 2027" });
    expect(shortPeriod("2027-03-29", "2027-04-04", { weekday: false })).toEqual({ from: "29 mrt", to: "4 apr 2027" });
    expect(shortPeriod("2026-12-28", "2027-01-03", { weekday: false })).toEqual({ from: "28 dec 2026", to: "3 jan 2027" });
  });

  it("steps a week back and on, and shows the days", async () => {
    const onChange = vi.fn();
    renderUi(<WeekNav from="2027-01-11" unit="week" onChange={onChange} />);
    expect(
      screen.getByRole("navigation", { name: "Week kiezen" }),
    ).toBeTruthy();
    expect(document.querySelector("[data-week-title]")?.textContent).toBe(
      "11 tot 17 jan 2027",
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Vorige week" }));
    expect(onChange).toHaveBeenLastCalledWith("2027-01-04");
    await user.click(screen.getByRole("button", { name: "Volgende week" }));
    expect(onChange).toHaveBeenLastCalledWith("2027-01-18");
  });

  it("Deze week goes to the Monday of today, and is off in this week", async () => {
    vi.useFakeTimers({
      now: new Date("2027-01-13T10:00:00Z"),
      toFake: ["Date"],
    });
    const onChange = vi.fn();
    const { unmount } = renderUi(
      <WeekNav from="2027-03-01" unit="week" onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Deze week" }));
    expect(onChange).toHaveBeenLastCalledWith("2027-01-11");
    unmount();
    renderUi(<WeekNav from="2027-01-11" unit="week" onChange={onChange} />);
    expect(
      (screen.getByRole("button", { name: "Deze week" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it("a month steps a month and jumps to the first", () => {
    const onChange = vi.fn();
    renderUi(<WeekNav from="2027-01-01" unit="month" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Volgende" }));
    expect(onChange).toHaveBeenLastCalledWith("2027-02-01");
    fireEvent.click(screen.getByRole("button", { name: "Vorige" }));
    expect(onChange).toHaveBeenLastCalledWith("2026-12-01");
  });
});

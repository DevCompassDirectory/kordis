// WeekNav (COMPONENTS 4.19): Vorige, Volgende, Deze week, and a date that jumps to its week.
import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderUi } from "~/test/render";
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

  it("steps a week back and on, and shows the number and the days", async () => {
    const onChange = vi.fn();
    renderUi(<WeekNav from="2027-01-11" unit="week" onChange={onChange} />);
    expect(
      screen.getByRole("navigation", { name: "Week kiezen" }),
    ).toBeTruthy();
    expect(screen.getByText("Week 2")).toBeTruthy();
    expect(document.querySelector("[data-week-title]")?.textContent).toContain(
      "11-01 tot en met 17-01-2027",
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

  it("a date jumps to the week of that day", () => {
    const onChange = vi.fn();
    renderUi(<WeekNav from="2027-01-11" unit="week" onChange={onChange} />);
    const pick = screen.getByLabelText(/Kies een datum/);
    fireEvent.change(pick, { target: { value: "2027-02-19" } });
    expect(onChange).toHaveBeenLastCalledWith("2027-02-15");
  });

  it("a month steps a month and jumps to the first", () => {
    const onChange = vi.fn();
    renderUi(<WeekNav from="2027-01-01" unit="month" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Volgende" }));
    expect(onChange).toHaveBeenLastCalledWith("2027-02-01");
    fireEvent.click(screen.getByRole("button", { name: "Vorige" }));
    expect(onChange).toHaveBeenLastCalledWith("2026-12-01");
    fireEvent.change(screen.getByLabelText(/Kies een datum/), {
      target: { value: "2027-05-19" },
    });
    expect(onChange).toHaveBeenLastCalledWith("2027-05-01");
  });
});

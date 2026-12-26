import { describe, expect, it } from "vitest";
import { shiftMoment, shiftTimeOf } from "./ShiftLine";

describe("shift times in Dutch time", () => {
  it("turns a day and a time into a moment, in winter and in summer", () => {
    expect(shiftMoment("2027-03-03", "08:00")).toBe("2027-03-03T07:00:00.000Z");
    expect(shiftMoment("2027-07-03", "08:00")).toBe("2027-07-03T06:00:00.000Z");
    expect(shiftTimeOf("2027-07-03T06:00:00.000Z")).toBe("08:00");
  });

  it("puts an end before the start on the next day", () => {
    expect(shiftMoment("2027-07-03", "02:00", "2027-07-03T20:00:00.000Z")).toBe(
      "2027-07-04T00:00:00.000Z",
    );
  });
});

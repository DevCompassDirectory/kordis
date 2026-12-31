import { describe, expect, it } from "vitest";
import { daysBetween } from "./inquiry";

describe("daysBetween", () => {
  it("de dagen van een regel, beide meegeteld, ook over het einde van een maand", () => {
    expect(daysBetween("2027-02-27", "2027-03-02")).toEqual(["2027-02-27", "2027-02-28", "2027-03-01", "2027-03-02"]);
    expect(daysBetween("2027-03-05", "2027-03-05")).toEqual(["2027-03-05"]);
  });
});

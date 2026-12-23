import { describe, expect, it } from "vitest";
import { daysBetween, inquiryAnswerState } from "./inquiry";

const now = new Date("2027-03-10T10:00:00Z");

describe("inquiryAnswerState", () => {
  it("volgt de uitkomst, en een ja vervalt na de dag tot wanneer hij geldt", () => {
    expect(inquiryAnswerState(null, now)).toBe("waiting");
    expect(inquiryAnswerState({ answer: "yes", outcome: null, validUntil: "2027-03-10" }, now)).toBe("waiting");
    expect(inquiryAnswerState({ answer: "partly", outcome: null, validUntil: "2027-03-09" }, now)).toBe("lapsed");
    expect(inquiryAnswerState({ answer: "no", outcome: null, validUntil: "2027-03-01" }, now)).toBe("waiting");
    expect(inquiryAnswerState({ answer: "yes", outcome: "assigned", validUntil: "2027-03-01" }, now)).toBe("assigned");
    expect(inquiryAnswerState({ answer: "yes", outcome: "not_this_time", validUntil: null }, now)).toBe("not_this_time");
  });

  it("de dagen van een regel, beide meegeteld, ook over het einde van een maand", () => {
    expect(daysBetween("2027-02-27", "2027-03-02")).toEqual(["2027-02-27", "2027-02-28", "2027-03-01", "2027-03-02"]);
    expect(daysBetween("2027-03-05", "2027-03-05")).toEqual(["2027-03-05"]);
  });
});

import { describe, expect, it } from "vitest";
import {
  addDays,
  dayOfWeek,
  formatList,
  formatShortDay,
  shortPeriod,
  weekdayName,
  formatDay,
  formatMomentDate,
  formatMoney,
  formatTime,
  today,
} from "./format";

describe("format", () => {
  it("writes a day as dd-mm-jjjj and never shifts it", () => {
    expect(formatDay("2026-03-14")).toBe("14-03-2026");
    expect(() => formatDay("14-03-2026")).toThrow();
  });

  it("writes a moment in the time zone of the user, 24 hours", () => {
    const moment = "2026-08-11T12:22:00Z";
    expect(formatMomentDate(moment, "Europe/Amsterdam")).toBe("11-08-2026");
    expect(formatTime(moment, "Europe/Amsterdam")).toBe("14:22");
    expect(formatMomentDate("2026-08-11T23:30:00Z", "Europe/Amsterdam")).toBe(
      "12-08-2026",
    );
  });

  it("writes cents as euros with a comma", () => {
    expect(formatMoney(4750).replace(/\s/g, " ")).toBe("€ 47,50");
    expect(formatMoney(120000).replace(/\s/g, " ")).toBe("€ 1.200,00");
    expect(() => formatMoney(47.5)).toThrow();
  });

  it("knows today in a time zone, and adds days without time zones", () => {
    expect(today(new Date("2026-12-31T23:30:00Z"), "Europe/Amsterdam")).toBe(
      "2027-01-01",
    );
    expect(addDays("2026-12-20", 30)).toBe("2027-01-19");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  });
});

describe("formatMoney whole", () => {
  it("leaves the cents off a round amount only", () => {
    expect(formatMoney(39500, { whole: true }).replace(/\s/g, " ")).toBe(
      "€ 395",
    );
    expect(formatMoney(3950, { whole: true }).replace(/\s/g, " ")).toBe(
      "€ 39,50",
    );
  });
});

describe("shortPeriod", () => {
  it("names the month and the year of the first day only where they differ", () => {
    expect(shortPeriod("2027-01-15", "2027-01-17")).toEqual({ from: "vr 15", to: "zo 17 jan 2027" });
    expect(shortPeriod("2027-01-30", "2027-02-02")).toEqual({ from: "za 30 jan", to: "di 2 feb 2027" });
    expect(shortPeriod("2026-12-31", "2027-01-01")).toEqual({ from: "do 31 dec 2026", to: "vr 1 jan 2027" });
  });
});

describe("days of the week", () => {
  it("counts from Sunday as PostgreSQL does, and names the day", () => {
    expect(dayOfWeek("2027-03-07")).toBe(0);
    expect(dayOfWeek("2027-03-08")).toBe(1);
    expect(weekdayName(1)).toBe("maandag");
    expect(weekdayName(0, "short")).toBe("zo");
    expect(formatShortDay("2027-03-03")).toBe("wo 3 mrt");
    expect(formatList(["maandag", "dinsdag", "vrijdag"])).toBe("maandag, dinsdag en vrijdag");
  });
});

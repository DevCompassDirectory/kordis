import { describe, expect, it } from "vitest";
import { calendarWeeks, eventsOnDay, MAX_LANES, weekLanes, type CalendarSpan } from "./calendarLanes";

const week = ["2027-01-11", "2027-01-12", "2027-01-13", "2027-01-14", "2027-01-15", "2027-01-16", "2027-01-17"];
const span = (key: string, from: string, to: string): CalendarSpan => ({ key, from, to });

describe("calendarWeeks", () => {
  it("gives whole weeks from Monday that cover the month", () => {
    const weeks = calendarWeeks("2027-01");
    expect(weeks[0]![0]).toBe("2026-12-28");
    expect(weeks.at(-1)!.at(-1)).toBe("2027-01-31");
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(calendarWeeks("2027-02").at(-1)!.at(-1)).toBe("2027-02-28");
  });

  it("gives six weeks for a month that needs them, and four for a February that starts on a Monday", () => {
    const august = calendarWeeks("2027-08");
    expect(august).toHaveLength(6);
    expect(august[0]![0]).toBe("2027-07-26");
    expect(august.at(-1)!.at(-1)).toBe("2027-09-05");
    const february = calendarWeeks("2027-02");
    expect(february).toHaveLength(4);
    expect(february[0]![0]).toBe("2027-02-01");
    expect(february.at(-1)!.at(-1)).toBe("2027-02-28");
    // A leap year: February 2028 ends on the 29th.
    expect(calendarWeeks("2028-02").flat()).toContain("2028-02-29");
    expect(calendarWeeks("2028-02").flat()).not.toContain("2028-03-06");
  });
});

describe("weekLanes", () => {
  it("never puts two bars that share a day in one lane", () => {
    const events = [
      span("a", "2027-01-11", "2027-01-14"),
      span("b", "2027-01-13", "2027-01-15"),
      span("c", "2027-01-15", "2027-01-17"),
      span("d", "2027-01-16", "2027-01-16"),
    ];
    const { bars } = weekLanes(events, week);
    for (const x of bars)
      for (const y of bars)
        if (x !== y && x.lane === y.lane) expect(x.end < y.start || y.end < x.start).toBe(true);
    // First fit: c fits after a in the top lane.
    expect(bars.find((b) => b.event.key === "c")!.lane).toBe(0);
  });

  it("sorts by start and then the longest first", () => {
    const { bars } = weekLanes([span("short", "2027-01-12", "2027-01-12"), span("long", "2027-01-12", "2027-01-16")], week);
    expect(bars.find((b) => b.event.key === "long")!.lane).toBe(0);
    expect(bars.find((b) => b.event.key === "short")!.lane).toBe(1);
  });

  it("draws at most three lanes and counts the rest per day", () => {
    const events = [
      span("a", "2027-01-11", "2027-01-17"),
      span("b", "2027-01-11", "2027-01-15"),
      span("c", "2027-01-12", "2027-01-14"),
      span("d", "2027-01-13", "2027-01-14"),
      span("e", "2027-01-14", "2027-01-14"),
    ];
    const { bars, more } = weekLanes(events, week);
    expect(bars).toHaveLength(MAX_LANES);
    expect(Math.max(...bars.map((b) => b.lane))).toBe(2);
    expect(more).toEqual([0, 0, 1, 2, 0, 0, 0]);
  });

  it("counts a bar in the fourth lane on every day it covers, also under lanes that are empty there", () => {
    const events = [
      span("a", "2027-01-11", "2027-01-13"),
      span("b", "2027-01-11", "2027-01-13"),
      span("c", "2027-01-11", "2027-01-13"),
      span("d", "2027-01-13", "2027-01-15"),
    ];
    const { bars, more } = weekLanes(events, week);
    expect(bars.map((b) => b.event.key)).toEqual(["a", "b", "c"]);
    expect(more).toEqual([0, 0, 1, 1, 1, 0, 0]);
  });

  it("cuts a bar over the week: dashed where it began before, square where it goes on", () => {
    const { bars } = weekLanes([span("tour", "2027-01-08", "2027-01-20")], week);
    expect(bars[0]).toMatchObject({ start: 0, end: 6, cont: true, goes: true });
    const inside = weekLanes([span("beurs", "2027-01-12", "2027-01-13")], week).bars[0]!;
    expect(inside).toMatchObject({ start: 1, end: 2, cont: false, goes: false });
    expect(weekLanes([span("later", "2027-01-18", "2027-01-19")], week).bars).toHaveLength(0);
  });
});

describe("eventsOnDay", () => {
  it("gives what touches the day, in the order of the lanes", () => {
    const events = [span("b", "2027-01-13", "2027-01-13"), span("a", "2027-01-10", "2027-01-14"), span("c", "2027-01-15", "2027-01-15")];
    expect(eventsOnDay(events, "2027-01-13").map((e) => e.key)).toEqual(["a", "b"]);
  });
});

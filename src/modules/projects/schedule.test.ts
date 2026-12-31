// Moving and dropping (O.47b): the shifts and the period after it.
import { describe, expect, it } from "vitest";
import type { Planning } from "~/modules/projects/planning";
import { dayDropped, dayMoved, projectMoved } from "~/modules/projects/schedule";

const shift = (id: string, day: string) => ({ id, day, name: "Opbouw", startsAt: `${day}T07:00:00Z`, endsAt: `${day}T16:00:00Z`, needs: [], people: [] });
const plan: Planning = {
  projectId: "p1", startsOn: "2027-03-26", endsOn: "2027-03-29", confirmedAt: null, open: true, changedSinceConfirm: false,
  shifts: [shift("a", "2027-03-26"), shift("b", "2027-03-29")],
};
const before = new Date("2027-01-01T00:00:00Z");

describe("schedule", () => {
  it("moves the whole project by the same number of days, over the summer time", () => {
    expect(projectMoved(plan, "2027-04-02", before)).toEqual({
      moves: [{ shiftId: "a", day: "2027-04-02" }, { shiftId: "b", day: "2027-04-05" }], drops: [], startsOn: "2027-04-02", endsOn: "2027-04-05",
    });
    expect(projectMoved(plan, "2027-03-25", before).endsOn).toBe("2027-03-28");
  });

  it("leaves a shift that began, and keeps its day in the period", () => {
    expect(projectMoved(plan, "2027-04-02", new Date("2027-03-26T12:00:00Z"))).toEqual({
      moves: [{ shiftId: "b", day: "2027-04-05" }], drops: [], startsOn: "2027-03-26", endsOn: "2027-04-05",
    });
  });

  it("stretches the period for a day outside it, and the edge that empties falls off", () => {
    expect(dayMoved(plan, "2027-03-26", "2027-03-31")).toMatchObject({ startsOn: "2027-03-27", endsOn: "2027-03-31" });
    expect(dayMoved(plan, "2027-03-29", "2027-03-27")).toMatchObject({ startsOn: "2027-03-26", endsOn: "2027-03-28" });
    expect(dayMoved({ ...plan, endsOn: "2027-03-26" }, "2027-03-26", "2027-03-28")).toMatchObject({ startsOn: "2027-03-27", endsOn: "2027-03-28" });
  });

  it("drops an edge day from the period, and keeps one in the middle", () => {
    expect(dayDropped(plan, "2027-03-29")).toEqual({ moves: [], drops: ["b"], startsOn: "2027-03-26", endsOn: "2027-03-28" });
    expect(dayDropped(plan, "2027-03-27")).toMatchObject({ drops: [], startsOn: "2027-03-26", endsOn: "2027-03-29" });
  });
});

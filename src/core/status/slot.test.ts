import { describe, expect, it } from "vitest";
import { addCounts, slotCount, slotState } from "./slot";

describe("slotState", () => {
  it("names what the database gives", () => {
    expect(slotState({ kind: "employee", state: "employee" })).toBe("employee");
    expect(slotState({ kind: "booking", state: "invited" })).toBe("invited");
    expect(slotState({ kind: "booking", state: "awaiting_times" })).toBe("awaiting_times");
    expect(slotState({ kind: "booking", state: "signed_off" })).toBe("signed_off");
  });

  it("holds nothing for a concept, a lapsed shift or a declined one", () => {
    expect(slotState({ kind: "booking", state: null })).toBeNull();
    expect(slotState({ kind: "booking", state: "removed" })).toBeNull();
    expect(slotState({ kind: "booking", state: "declined" })).toBeNull();
  });

  it("gives the company only the words of a supplier for crew", () => {
    for (const state of ["crew", "accepted", "employee", "awaiting_times"]) {
      expect(slotState({ kind: "crew", state })).toBe("crew");
    }
    expect(slotState({ kind: "crew", state: "crew_change" })).toBe("crew_change");
  });
});

describe("slotCount", () => {
  it("counts filled, asked and open against what is needed", () => {
    expect(slotCount(4, ["employee", "accepted", "invited"])).toEqual({ filled: 2, asked: 1, open: 1, over: 0 });
    expect(slotCount(4, ["employee"], 2)).toEqual({ filled: 1, asked: 2, open: 1, over: 0 });
  });

  it("counts a zzp'er voorlopig on a place as filled (3.197)", () => {
    expect(slotState({ kind: "booking", state: "provisional" })).toBe("provisional");
    expect(slotCount(2, ["provisional"])).toEqual({ filled: 1, asked: 0, open: 1, over: 0 });
  });

  it("counts Afgemeld as open", () => {
    expect(slotCount(2, ["employee", "signed_off"])).toEqual({ filled: 1, asked: 0, open: 1, over: 0 });
  });

  it("counts too many apart, never below zero open", () => {
    expect(slotCount(2, ["employee", "employee", "accepted"])).toEqual({ filled: 3, asked: 0, open: 0, over: 1 });
    expect(slotCount(0, [])).toEqual({ filled: 0, asked: 0, open: 0, over: 0 });
  });

  it("adds up", () => {
    expect(addCounts([slotCount(2, ["employee"]), slotCount(3, ["invited"])])).toEqual({ filled: 1, asked: 1, open: 3, over: 0 });
  });
});

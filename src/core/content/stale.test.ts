import { describe, expect, it } from "vitest";
import { isStale, today } from "./stale";

describe("half a year since the check", () => {
  it("is stale from the same day six months later", () => {
    expect(isStale("2026-06-19", "2026-12-18")).toBe(false);
    expect(isStale("2026-06-19", "2026-12-19")).toBe(true);
    expect(isStale("2026-12-10", "2026-12-20")).toBe(false);
  });

  it("goes to the last day of a shorter month", () => {
    expect(isStale("2026-08-31", "2027-02-27")).toBe(false);
    expect(isStale("2026-08-31", "2027-02-28")).toBe(true);
  });

  it("takes today in Amsterdam", () => {
    expect(today(new Date("2026-12-19T23:30:00Z"))).toBe("2026-12-20");
  });
});

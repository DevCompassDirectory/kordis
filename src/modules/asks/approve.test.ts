// The rules of the akkoord (U.7): who stands voorlopig, how long the akkoord can, and why it did not go.
import { describe, expect, it } from "vitest";
import { approveErrorText, daysLeftText, placeAnswers, type Provisional } from "~/modules/asks/approve";

const yes = (id: string, extra: Partial<Provisional> = {}): Provisional => ({
  responseId: id,
  recipientId: `rc-${id}`,
  inquiryId: "inq1",
  connectionId: `c-${id}`,
  shiftId: "s1",
  roleId: "r1",
  name: id,
  businessName: null,
  answeredAt: "2099-05-02T10:00:00Z",
  validUntil: "2099-05-20",
  startsAt: null,
  endsAt: null,
  lapsed: false,
  lapsedOn: null,
  terms: null,
  ...extra,
});

describe("placeAnswers", () => {
  const list = [yes("a"), yes("b"), yes("c"), yes("d", { lapsed: true }), yes("e", { shiftId: "s2" })];

  it("the first in the order of the answers stand voorlopig, as many as there are open places", () => {
    const p = placeAnswers(list, "s1", "r1", 2);
    expect(p.provisional.map((a) => a.responseId)).toEqual(["a", "b"]);
    expect(p.others.map((a) => a.responseId)).toEqual(["c"]);
    expect(p.lapsed.map((a) => a.responseId)).toEqual(["d"]);
  });

  it("a pick goes first; no open place leaves everyone under Zei ook ja", () => {
    expect(placeAnswers(list, "s1", "r1", 1, ["c"]).provisional.map((a) => a.responseId)).toEqual(["c"]);
    expect(placeAnswers(list, "s1", "r1", 0).provisional).toEqual([]);
    expect(placeAnswers(list, "s1", "r1", 0).others).toHaveLength(3);
  });
});

describe("daysLeftText", () => {
  const now = new Date("2099-05-17T10:00:00Z");
  it("counts the days up to and including the date, and the last day has its own text", () => {
    expect(daysLeftText("2099-05-20", now)).toEqual({ key: "ask.approve.daysLeft", values: { count: 3 } });
    expect(daysLeftText("2099-05-17", now)).toEqual({ key: "ask.approve.today" });
  });
});

describe("approveErrorText", () => {
  it("lapsed, taken and changed get their own text; cannot_hire the text of the free dossiers", () => {
    expect(approveErrorText({ code: "conflict", reason: "lapsed" }, "Sven").key).toBe("ask.approve.error.lapsed");
    expect(approveErrorText({ code: "conflict", reason: "full" }, "Sven").key).toBe("ask.approve.error.taken");
    expect(approveErrorText({ code: "conflict", reason: "removed" }, "Sven")).toEqual({ key: "ask.approve.error.changed", values: { name: "Sven" } });
    expect(approveErrorText({ code: "cannot_hire", reason: "free_used" }, "Sven").key).toBe("common.error.cannotHire.freeUsed");
  });
});

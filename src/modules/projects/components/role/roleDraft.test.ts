import { describe, expect, it } from "vitest";
import { changedAnswers, choose, confirmAll, countChanges, nextOpen, type RoleDraft, setNote } from "./roleDraft";

const start: RoleDraft = {
  name: "Podiumbouwer",
  headcount: 4,
  certificates: [{ typeKey: "vca_basic", customName: null }],
  answers: { q1: { value: "a", note: "" }, q2: { value: "b", note: "Per dag" } },
  review: ["q2"],
};

describe("roleDraft", () => {
  it("counts nothing when nothing changed", () => {
    expect(countChanges(start, start, true)).toBe(0);
    expect(changedAnswers(start, start)).toEqual([]);
  });

  it("counts the name, the number and the certificates once each", () => {
    const draft = {
      ...start,
      name: " Podiumbouwer op ",
      headcount: 5,
      certificates: [{ typeKey: "vca_basic", customName: null }, { typeKey: "other", customName: "Eigen pas" }],
    };
    expect(countChanges(start, draft, true)).toBe(3);
    // In Onze rollen there is no number per shift.
    expect(countChanges(start, draft, false)).toBe(2);
  });

  it("does not count the same certificates in another order, or a name with only spaces around it", () => {
    const two = [{ typeKey: "forklift", customName: null }, { typeKey: "other", customName: "Eigen Pas" }];
    const a = { ...start, certificates: two };
    const b = { ...start, name: "Podiumbouwer ", certificates: [{ typeKey: "other", customName: "eigen pas " }, two[0]!] };
    expect(countChanges(a, b, true)).toBe(0);
  });

  it("counts a changed answer and a changed note", () => {
    const draft = setNote(choose(start, "q1", "c"), "q2", "Per week");
    expect(changedAnswers(start, draft)).toEqual([
      { questionId: "q1", value: "c", note: null },
      { questionId: "q2", value: "b", note: "Per week" },
    ]);
  });

  it("counts a proposal that is chosen again with the same answer: it is checked", () => {
    const draft = choose(start, "q2", "b");
    expect(draft.review).toEqual([]);
    expect(countChanges(start, draft, true)).toBe(1);
    expect(changedAnswers(start, draft)).toEqual([{ questionId: "q2", value: "b", note: "Per dag" }]);
  });

  it("a note on a proposal checks it", () => {
    const draft = setNote(start, "q2", "Alleen op zaterdag");
    expect(draft.review).toEqual([]);
    expect(changedAnswers(start, draft)).toEqual([{ questionId: "q2", value: "b", note: "Alleen op zaterdag" }]);
  });

  it("Alles klopt checks every proposal with the answer it has", () => {
    const draft = confirmAll(start);
    expect(draft.review).toEqual([]);
    expect(draft.answers).toEqual(start.answers);
    expect(changedAnswers(start, draft)).toEqual([{ questionId: "q2", value: "b", note: "Per dag" }]);
  });

  it("opens a question Na te lopen next, like one without an answer", () => {
    const order = ["q1", "q2", "q3"];
    const draft = { ...start, answers: { ...start.answers, q3: { value: "a", note: "" } }, review: ["q3"] };
    expect(nextOpen(order, draft, "q1")).toBe("q3");
    expect(nextOpen(order, { ...draft, review: [] }, "q1")).toBeNull();
  });

  it("opens the next question without an answer, and goes round to the first", () => {
    const order = ["q1", "q2", "q3", "q4"];
    const draft = { ...start, answers: { q1: { value: "a", note: "" }, q3: { value: "a", note: "" } } };
    expect(nextOpen(order, draft, "q1")).toBe("q2");
    expect(nextOpen(order, draft, "q3")).toBe("q4");
    expect(nextOpen(order, { ...draft, answers: { ...draft.answers, q4: { value: "a", note: "" } } }, "q4")).toBe("q2");
    const all = Object.fromEntries(order.map((id) => [id, { value: "a", note: "" }]));
    expect(nextOpen(order, { ...draft, answers: all, review: [] }, "q2")).toBeNull();
  });

  it("keeps a note away from a question without an answer", () => {
    expect(setNote(start, "q9", "x")).toBe(start);
  });
});

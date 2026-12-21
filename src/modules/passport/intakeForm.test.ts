// The rules of the intake form (F2, step 1.3).
import { describe, expect, it } from "vitest";
import type { IntakeQuestion } from "./intake";
import { answerLabel, finalAnswers, firstProblem, isAnswered, questionChanges } from "./intakeForm";

const year: IntakeQuestion = { key: "kvk_since", question: "Sinds wanneer?", help: "", type: "year", options: [] };
const single: IntakeQuestion = { key: "client_count", question: "Hoeveel?", help: "", type: "single", options: [{ value: "1", label: "1" }, { value: "2_3", label: "2 tot 3" }] };
const multiple: IntakeQuestion = { key: "acquisition", question: "Hoe?", help: "", type: "multiple", options: [{ value: "own_network", label: "Eigen netwerk" }, { value: "quotes", label: "Offertes" }] };
const questions = [year, single, multiple];

describe("the intake form", () => {
  it("knows which questions are new or changed in a new version", () => {
    expect(questionChanges(null, questions)).toEqual({ kvk_since: "new", client_count: "new", acquisition: "new" });
    const changed = { ...single, options: [...single.options, { value: "4_plus", label: "4 of meer" }] };
    expect(questionChanges(questions, [year, changed])).toEqual({ kvk_since: "same", client_count: "changed" });
  });

  it("checks an answer by its type", () => {
    expect(isAnswered(year, 2019, 2026)).toBe(true);
    expect(isAnswered(year, 2027, 2026)).toBe(false);
    expect(isAnswered(year, 1850, 2026)).toBe(false);
    expect(isAnswered(single, "2_3")).toBe(true);
    expect(isAnswered(single, "9")).toBe(false);
    expect(isAnswered(multiple, [])).toBe(false);
    expect(isAnswered(multiple, ["quotes", "quotes"])).toBe(false);
    expect(isAnswered(multiple, ["quotes", "own_network"])).toBe(true);
  });

  it("finds the first question that cannot be saved, and why", () => {
    expect(firstProblem(questions, { answers: { kvk_since: 2019 }, choices: {} }, null, 2026)).toEqual({ key: "client_count", problem: "skipped" });
    expect(firstProblem(questions, { answers: { kvk_since: 3000 }, choices: {} }, null, 2026)).toEqual({ key: "kvk_since", problem: "year" });
    expect(firstProblem(questions, { answers: { kvk_since: 2019, client_count: "1", acquisition: ["quotes"] }, choices: {} }, null, 2026)).toBeNull();
  });

  it("a renewal asks per question Klopt nog or Is veranderd, with no answer for all at once", () => {
    const renewal = { answers: { kvk_since: 2019, client_count: "1", acquisition: ["quotes"] }, changes: questionChanges(questions, questions) };
    expect(firstProblem(questions, { answers: {}, choices: {} }, renewal, 2026)).toEqual({ key: "kvk_since", problem: "choose" });
    const state = { answers: { client_count: "2_3" }, choices: { kvk_since: "same", client_count: "changed", acquisition: "same" } as const };
    expect(firstProblem(questions, state, renewal, 2026)).toBeNull();
    expect(finalAnswers(questions, state, renewal)).toEqual({ kvk_since: 2019, client_count: "2_3", acquisition: ["quotes"] });
  });

  it("a new question in a renewal is empty and must be answered", () => {
    const renewal = { answers: { kvk_since: 2019 }, changes: questionChanges([year], [year, single]) };
    expect(firstProblem([year, single], { answers: {}, choices: { kvk_since: "same" } }, renewal, 2026)).toEqual({ key: "client_count", problem: "skipped" });
  });

  it("says an answer in words", () => {
    expect(answerLabel(multiple, ["own_network", "quotes"])).toBe("Eigen netwerk, Offertes");
    expect(answerLabel(year, 2019)).toBe("2019");
  });
});

// The rules of the intake form (F2 4 and 5, ARCHITECTUUR 3.59), as pure functions so the page and the
// tests agree. A renewal shows the previous answer per question; the person picks Klopt nog or Is
// veranderd. A question that is new or changed in the version that holds starts empty.
import type { IntakeAnswer, IntakeAnswers, IntakeQuestion } from "./intake";

export type QuestionChange = "same" | "new" | "changed";

const shape = (q: IntakeQuestion) => JSON.stringify({ question: q.question, type: q.type, options: q.options });

export function questionChanges(previous: IntakeQuestion[] | null, current: IntakeQuestion[]): Record<string, QuestionChange> {
  const before = new Map((previous ?? []).map((q) => [q.key, q]));
  return Object.fromEntries(
    current.map((q) => {
      const old = before.get(q.key);
      return [q.key, !old ? "new" : shape(old) === shape(q) ? "same" : "changed"];
    }),
  );
}

export function isAnswered(q: IntakeQuestion, answer: IntakeAnswer | undefined, thisYear: number = new Date().getFullYear()): boolean {
  if (answer === undefined || answer === null) return false;
  const values = q.options.map((o) => o.value);
  if (q.type === "year") return typeof answer === "number" && Number.isInteger(answer) && answer >= 1900 && answer <= thisYear;
  if (q.type === "single") return typeof answer === "string" && values.includes(answer);
  return Array.isArray(answer) && answer.length > 0 && answer.every((a) => values.includes(a)) && new Set(answer).size === answer.length;
}

/** What a renewal answers per question: the previous answer for Klopt nog, otherwise what was typed. */
export interface FormState {
  answers: IntakeAnswers;
  /** Only when renewing, for a question that stayed the same. */
  choices: Record<string, "same" | "changed">;
}

export interface Renewal {
  answers: IntakeAnswers;
  changes: Record<string, QuestionChange>;
}

export function finalAnswers(questions: IntakeQuestion[], state: FormState, renewal: Renewal | null): IntakeAnswers {
  const out: IntakeAnswers = {};
  for (const q of questions) {
    const keepsOld = renewal && renewal.changes[q.key] === "same" && state.choices[q.key] === "same";
    const answer = keepsOld ? renewal.answers[q.key] : state.answers[q.key];
    if (answer !== undefined) out[q.key] = answer;
  }
  return out;
}

export type Problem = "skipped" | "choose" | "year";

/** The first question that cannot be saved yet, and why; null when all is answered. */
export function firstProblem(questions: IntakeQuestion[], state: FormState, renewal: Renewal | null, thisYear?: number): { key: string; problem: Problem } | null {
  for (const q of questions) {
    const asksChoice = renewal && renewal.changes[q.key] === "same";
    if (asksChoice && !state.choices[q.key]) return { key: q.key, problem: "choose" };
    if (asksChoice && state.choices[q.key] === "same") {
      if (isAnswered(q, renewal.answers[q.key], thisYear)) continue;
      return { key: q.key, problem: "skipped" };
    }
    const answer = state.answers[q.key];
    if (!isAnswered(q, answer, thisYear)) return { key: q.key, problem: q.type === "year" && answer !== undefined ? "year" : "skipped" };
  }
  return null;
}

export function answerLabel(q: IntakeQuestion, answer: IntakeAnswer | undefined): string {
  if (answer === undefined) return "";
  if (q.type === "year") return String(answer);
  const label = (value: string) => q.options.find((o) => o.value === value)?.label ?? value;
  return Array.isArray(answer) ? answer.map(label).join(", ") : label(String(answer));
}

// What was filled in stays in this browser until it is saved (F2 5, the cookie statement).
const draftKey = (userId: string, version: string) => `kordis.intakeDraft.${userId}.${version}`;

export function loadDraft(userId: string, version: string): FormState | null {
  try {
    const raw = localStorage.getItem(draftKey(userId, version));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FormState;
    return parsed && typeof parsed.answers === "object" && typeof parsed.choices === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function saveDraft(userId: string, version: string, state: FormState): void {
  try {
    localStorage.setItem(draftKey(userId, version), JSON.stringify(state));
  } catch {
    // A full or blocked storage only loses the draft.
  }
}

export function clearDraft(userId: string, version: string): void {
  try {
    localStorage.removeItem(draftKey(userId, version));
  } catch {
    // Nothing to clear.
  }
}

// What the role page keeps while you work (O.48, E11): the name, the number per shift, the certificates and the
// answers, next to how they stood. Nothing is saved until Opslaan; then everything goes in one call. A proposal
// (Na te lopen) counts as a change once you choose an answer for it, also the same one: then it is checked.
import type { RoleAnswerInput, RoleCertificate } from "~/core/roles/workRoles";

export interface DraftAnswer {
  value: string;
  note: string;
}

export interface RoleDraft {
  name: string;
  headcount: number;
  certificates: RoleCertificate[];
  answers: Record<string, DraftAnswer>;
  /** The questions whose answer came from an earlier project and is not checked yet. */
  review: string[];
}

const certificateKey = (c: RoleCertificate) => `${c.typeKey}:${(c.customName ?? "").trim().toLowerCase()}`;

export const sameCertificate = (a: RoleCertificate, b: RoleCertificate) => certificateKey(a) === certificateKey(b);

const sameCertificates = (a: RoleCertificate[], b: RoleCertificate[]) =>
  a.map(certificateKey).sort().join("|") === b.map(certificateKey).sort().join("|");

const sameAnswer = (a: DraftAnswer | undefined, b: DraftAnswer | undefined) =>
  (a?.value ?? null) === (b?.value ?? null) && (a?.note ?? "").trim() === (b?.note ?? "").trim();

/** The answers that go with Opslaan: each changed one, and each proposal that was checked. */
export function changedAnswers(start: RoleDraft, draft: RoleDraft): RoleAnswerInput[] {
  return Object.entries(draft.answers)
    .filter(([id, answer]) => !sameAnswer(answer, start.answers[id]) || (start.review.includes(id) && !draft.review.includes(id)))
    .map(([id, answer]) => ({ questionId: id, value: answer.value, note: answer.note.trim() || null }));
}

/** How many things changed: the name, the number, the certificates as one, and each answer. */
export function countChanges(start: RoleDraft, draft: RoleDraft, withHeadcount: boolean): number {
  return (
    (draft.name.trim() !== start.name.trim() ? 1 : 0) +
    (withHeadcount && draft.headcount !== start.headcount ? 1 : 0) +
    (sameCertificates(draft.certificates, start.certificates) ? 0 : 1) +
    changedAnswers(start, draft).length
  );
}

/** Choose an answer: it is no longer a proposal. */
export function choose(draft: RoleDraft, questionId: string, value: string): RoleDraft {
  return {
    ...draft,
    answers: { ...draft.answers, [questionId]: { value, note: draft.answers[questionId]?.note ?? "" } },
    review: draft.review.filter((id) => id !== questionId),
  };
}

export function setNote(draft: RoleDraft, questionId: string, note: string): RoleDraft {
  const answer = draft.answers[questionId];
  if (!answer) return draft;
  return { ...draft, answers: { ...draft.answers, [questionId]: { ...answer, note } } };
}

/** The first question after this one without an answer, or else the first one without; null when all have one. */
export function nextOpen(order: string[], draft: RoleDraft, after: string): string | null {
  const open = (id: string) => !draft.answers[id];
  const from = order.indexOf(after);
  return order.slice(from + 1).find(open) ?? order.find(open) ?? null;
}

export const answeredCount = (order: string[], draft: RoleDraft) => order.filter((id) => draft.answers[id]).length;

/** How a page starts: a new role is empty with one person per shift. */
export const emptyDraft = (): RoleDraft => ({ name: "", headcount: 1, certificates: [], answers: {}, review: [] });

/** From what the database gives for a role on a project, or for a role in Onze rollen (no proposals there). */
export function draftFrom(role: {
  name: string;
  headcount?: number;
  certificates: RoleCertificate[];
  answers: Array<{ questionId: string; value: string; note: string | null; isProposal?: boolean }>;
}): RoleDraft {
  return {
    name: role.name,
    headcount: role.headcount ?? 1,
    certificates: role.certificates,
    answers: Object.fromEntries(role.answers.map((a) => [a.questionId, { value: a.value, note: a.note ?? "" }])),
    review: role.answers.filter((a) => a.isProposal).map((a) => a.questionId),
  };
}

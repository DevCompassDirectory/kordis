import type { FaqSource } from "./faqSources";

// The questions of Veelgestelde vragen in the groups and the order of A09 3. Each question has its
// text keys `site.faq.<group>.<n>.question` and `.answer`. A question about rules names its source.
// After the pilot the question about the pilot goes and two others get their open text (ARCHITECTUUR 3.25).

export type FaqGroup = "about" | "dossier" | "workers" | "planning" | "data" | "join";

export interface FaqQuestion {
  n: number;
  source?: FaqSource;
  /** Only while the pilot runs. */
  pilotOnly?: boolean;
  /** Has a text of its own after the pilot: `.question.open` or `.answer.open`. */
  open?: "question" | "answer";
}

export const faqGroups: Array<{ key: FaqGroup; anchor: string; questions: FaqQuestion[] }> = [
  { key: "about", anchor: "wat-kordis-is", questions: [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 4 }, { n: 5 }] },
  {
    key: "dossier",
    anchor: "het-dossier",
    questions: [{ n: 1 }, { n: 2 }, { n: 3, source: "viewpoints" }, { n: 4, source: "presumption" }, { n: 5 }],
  },
  { key: "workers", anchor: "werken-met-zzpers", questions: [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 5, source: "foreign" }] },
  { key: "planning", anchor: "plannen", questions: [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 4 }, { n: 5 }, { n: 6 }, { n: 7 }] },
  { key: "data", anchor: "gegevens", questions: [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 4 }] },
  {
    key: "join",
    anchor: "meedoen",
    questions: [
      { n: 1, open: "answer" },
      { n: 2, pilotOnly: true },
      { n: 3, open: "question" },
    ],
  },
];

/** The questions as they stand on the page, during the pilot or after it. */
export function faqQuestions(pilot: boolean) {
  return faqGroups.map((group) => ({
    ...group,
    questions: group.questions
      .filter((question) => pilot || !question.pilotOnly)
      .map((question) => {
        const base = `site.faq.${group.key}.${question.n}`;
        return {
          ...question,
          questionKey: !pilot && question.open === "question" ? `${base}.question.open` : `${base}.question`,
          answerKey: !pilot && question.open === "answer" ? `${base}.answer.open` : `${base}.answer`,
        };
      }),
  }));
}

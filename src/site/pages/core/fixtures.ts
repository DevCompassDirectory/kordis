// The values of Mensen en dossiers (O.19): the same world as Home, Festival Zuid at Meers EventSupport.
// Names, days and times are made up and are data, not text keys.
import type { Tone } from "~/site/pages/home/fixtures";

export const coreOrg = "Meers EventSupport";
export const coreProject = { name: "Festival Zuid", when: "vr 15 tot zo 17 jan · Eindhoven", role: "Podiumbouwer" };

/** The dossiers in the opening: how far each one is, and the outcome of the one that is done. */
export const heroDossiers: Array<{ name: string; role: string; answered: number; tone: Tone; outcome?: "independent" }> = [
  { name: "Sven de Vries", role: "Podiumbouwer", answered: 13, tone: "brand", outcome: "independent" },
  { name: "Mark Jansen", role: "Podiumbouwer", answered: 11, tone: "blue" },
  { name: "Lotte Bakker", role: "Heftruckchauffeur", answered: 7, tone: "brand" },
  { name: "Daan Smit", role: "Podiumbouwer", answered: 4, tone: "grey" },
];
export const heroTotal = 13;

/** Twelve podiumbouwers: the questions of the role are answered once and stand ready with each of them. */
export const oncePeople = [
  "Sven de Vries",
  "Mark Jansen",
  "Daan Smit",
  "Ruben Kok",
  "Anna Bakker",
  "Tom Visser",
  "Femke de Wit",
  "Joris Mulder",
  "Sara Peters",
  "Bram Hendriks",
  "Noor Bos",
  "Kees Vermeulen",
];
export const onceRoleQuestions = 11;
/** How many are confirmed at the end, so the count says what is still to do. */
export const onceConfirmed = 9;

/** The invitation as the zzp'er sees it: the job, the days and the agreement, before he has an account. */
export const hireInvite = { person: "Ruben Kok", role: "Podiumbouwer", days: "vr 15 en za 16 jan", terms: "Vaste afspraak Podiumbouw" };

/** The proof with one signature. */
export const proof = { who: "Sven de Vries", when: "ma 11 jan · 14:37", what: "Opdrachtbevestiging Festival Zuid" };

/** Who comes via Vlad Crew, with role and one missing certificate. No amount: it would read as a price (CLAUDE.md). */
export const chain = {
  supplier: "Vlad Crew",
  people: [
    { name: "Anna Bakker", role: "Podiumbouwer", missing: false },
    { name: "Tom Visser", role: "Podiumbouwer", missing: false },
    { name: "Joris Mulder", role: "Heftruckchauffeur", missing: true },
  ],
};

/** A document that everyone on the project signs: who did, and who not yet. */
export const projectDocument = {
  name: "Werkinstructie Festival Zuid",
  people: [
    { name: "Sven de Vries", signed: "ma 11 jan" },
    { name: "Mark Jansen", signed: "ma 11 jan" },
    { name: "Lotte Bakker", signed: "di 12 jan" },
    { name: "Daan Smit", signed: null },
  ],
  total: 10,
  signedCount: 8,
};

/** What happened with the dossier of Sven de Vries, in order. */
export const record = [
  { key: "locked", when: "ma 11 jan · 10:02", by: coreOrg },
  { key: "sent", when: "ma 11 jan · 10:02" },
  { key: "signed", when: "ma 11 jan · 14:37" },
  { key: "proof", when: "ma 11 jan · 14:37" },
] as const;

export const bundleParts = ["terms", "answers", "outcome", "signatures", "documents"] as const;

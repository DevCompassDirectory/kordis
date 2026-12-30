import type { Tone } from "~/site/pages/home/fixtures";

// The answers for Opbouw Festival Zuid on za 16 jan, once as they go now and once in Kordis (c-ba in home E).
// Names and dates are the world of Festival Zuid of the other pages; the words of the app are keys.

export const now = {
  chat: {
    title: "Opbouw Festival Zuid",
    messages: [
      { from: "", body: "Wie kan za 16 jan bij Festival Zuid? Opbouw vanaf 8 uur." },
      { from: "Anna", body: "Ja" },
      { from: "Mark", body: "Denk het wel, laat ik morgen weten" },
      { from: "Lotte", body: "Tot 2 uur kan ik" },
      { from: "Mark", body: "Sorry, ik had al ja gezegd tegen een ander" },
    ],
  },
  sheet: {
    head: ["naam", "za 16", "ok?"],
    rows: [
      ["Sven", "ja", "ja"],
      ["Anna", "ja", "?"],
      ["Mark", "ja??", "bellen"],
      ["Daan", "via Alex", ""],
      ["Lotte", "halve dag", ""],
    ],
    /** The row that is wrong: the one you have to call about. */
    wrong: 2,
  },
  memo: { title: "Festival za", lines: ["nog 2 man", "Mark terugbellen", "Daan loopt via Alexandra", "Lotte alleen ochtend?"] },
};

export interface Answer {
  name: string;
  tone: Tone;
  yes: boolean;
  days: string;
  supplier?: string;
  until?: string;
  busyFrom?: string;
}

export const answers = {
  role: "Opbouw",
  day: "za 16 jan",
  places: 4,
  rows: [
    { name: "Sven de Vries", tone: "brand", yes: true, days: "za 16 jan", until: "ma 11 jan" },
    { name: "Anna Bakker", tone: "brand", yes: true, days: "za 16 jan", until: "di 12 jan" },
    { name: "Mark Jansen", tone: "brand", yes: true, days: "vr 15 en za 16 jan", until: "di 12 jan" },
    { name: "Daan Kok", tone: "blue", yes: true, days: "za 16 jan", supplier: "Alexandra Vlad", until: "wo 13 jan" },
    { name: "Lotte Visser", tone: "grey", yes: true, days: "za 16 jan", busyFrom: "14:00" },
    { name: "Ruben Jansen", tone: "grey", yes: false, days: "za 16 jan" },
  ] satisfies Answer[],
  no: "Ruben",
  part: { name: "Lotte", time: "14:00" },
  notice: { day: "zo 10 jan", names: "Anna en Mark", until: "di 12 jan" },
};

/** Een week met Festival Zuid: the moments, which pane of the project each shows, and where in the run it starts. */
export const week = {
  moments: [
    { n: 1, pane: 0, at: 0 },
    { n: 2, pane: 1, at: 0.18 },
    { n: 3, pane: 1, at: 0.36 },
    { n: 4, pane: 2, at: 0.56 },
    { n: 5, pane: 3, at: 0.78 },
  ] as const,
  /** Where each pane of the project builds up, from start to end of the run. */
  panes: [
    [0, 0.16],
    [0.2, 0.52],
    [0.58, 0.76],
    [0.8, 0.96],
  ] as const,
  /** The notifications that come in during the week, with the share of the run at which each arrives. */
  notes: [
    { kind: "yes", at: 0.4, name: "Anna Bakker", days: "vr en za" },
    { kind: "crew", at: 0.46, supplier: "Alexandra Vlad", count: 2 },
    { kind: "hold", at: 0.5, name: "Mark Jansen", until: "di 12 jan" },
    { kind: "signed", at: 0.9, name: "Sven de Vries" },
  ] as const,
};

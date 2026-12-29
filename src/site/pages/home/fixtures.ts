// The fixed values of the examples on Home, from home-E (OMBOUWPLAN B.9). The names are made up and
// the same as in the windows of the site (examples/fixtures.ts). Nothing is fetched.

export type Tone = "brand" | "blue" | "grey";

/** Zoals nu: the group chat, the sheet and the note, as they really are. */
export const chat = {
  title: "Opbouw Festival Zuid",
  messages: [
    { from: "", body: "Wie kan za 16 jan bij Festival Zuid? Opbouw vanaf 8 uur." },
    { from: "Anna", body: "Ja" },
    { from: "Mark", body: "Denk het wel, laat ik morgen weten" },
    { from: "Lotte", body: "Tot 2 uur kan ik" },
    { from: "Mark", body: "Sorry, ik had al ja gezegd tegen een ander" },
  ],
};

export const sheet = {
  head: ["", "A", "B", "C"],
  rows: [
    { cells: ["1", "naam", "za 16", "ok?"] },
    { cells: ["2", "Sven", "ja", "ja"] },
    { cells: ["3", "Anna", "ja", "?"] },
    { cells: ["4", "Mark", "ja??", "bellen"], struck: true },
    { cells: ["5", "Daan", "via Alex", ""] },
    { cells: ["6", "Lotte", "halve dag", ""] },
  ],
};

export const memo = { title: "Festival za", lines: ["nog 2 man", "Mark terugbellen", "Daan loopt via Alexandra", "Lotte alleen ochtend?"] };

export interface Answer {
  name: string;
  tone: Tone;
  via?: string;
  yesOn?: string;
  noOn?: string;
  holdUntil?: string;
  busyFrom?: string;
}

/** Met Kordis: the answers to Opbouw on za 16 jan. */
export const answers = {
  shift: "Opbouw · za 16 jan · 4 plekken",
  filled: 4,
  total: 4,
  rows: [
    { name: "Sven de Vries", tone: "brand", yesOn: "za 16 jan", holdUntil: "ma 11 jan" },
    { name: "Anna Bakker", tone: "brand", yesOn: "za 16 jan", holdUntil: "di 12 jan" },
    { name: "Mark Jansen", tone: "brand", yesOn: "vr 15 en za 16 jan", holdUntil: "di 12 jan" },
    { name: "Daan Kok", tone: "blue", via: "Alexandra Vlad", yesOn: "za 16 jan", holdUntil: "wo 13 jan" },
    { name: "Lotte Visser", tone: "grey", yesOn: "za 16 jan", busyFrom: "14:00" },
    { name: "Ruben Jansen", tone: "grey", noOn: "za 16 jan" },
  ] satisfies Answer[],
};

export const hold = { name: "Mark Jansen", yesOn: "vr 15 en za 16 jan", until: "di 12 jan", days: 7, held: 5, at: "Festival Zuid · 09:30" };

export const leave = {
  name: "Mark Jansen",
  shift: "za 16 jan · Opbouw 08:00 tot 17:00",
  quote: "Mijn dochter heeft die dag een wedstrijd. Ruben kan het overnemen.",
  instead: "Ruben Jansen",
};

export const dossier = { name: "Sven de Vries", project: "Festival Zuid · Podiumbouwer" };

/** The letters of a name, without the small words such as de and van. */
export const initials = (name: string) =>
  name
    .split(" ")
    .filter((part) => part[0] === part[0]?.toUpperCase())
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

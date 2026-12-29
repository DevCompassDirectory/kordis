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

/** The four panes of the tour (b-tour in E). `at` is the share of the step at which a part appears. */
export const tour = {
  roles: [
    { name: "Podiumbouwer", cert: "VCA Basis", at: 0.08 },
    { name: "Heftruckchauffeur", cert: "Heftruckcertificaat", at: 0.18 },
  ],
  days: [
    { day: "vr 15 jan", shift: "Opbouw · 07:30 tot 17:00", count: 4, role: "Podiumbouwer", at: 0.32 },
    { day: "za 16 jan", shift: "Opbouw · 08:00 tot 17:00", count: 4, role: "Podiumbouwer", at: 0.46 },
    { day: "zo 17 jan", shift: "Afbouw · 18:00 tot 23:00", count: 2, role: "Heftruckchauffeur", at: 0.58 },
  ],
  totalAt: 0.7,
  askDays: ["vr 15", "za 16", "zo 17"],
  asked: 6,
  answers: [
    { name: "Sven de Vries", tone: "brand", said: "ja op vr en za", days: ["yes", "yes", null], at: 0.2 },
    { name: "Anna Bakker", tone: "brand", said: "ja op vr en za", days: ["yes", "yes", null], at: 0.3 },
    { name: "Mark Jansen", tone: "brand", said: "vast tot di 12 jan", days: ["yes", "yes", null], at: 0.4 },
    { name: "Ruben Jansen", tone: "brand", said: "ja op vr, nee op za", days: ["yes", "no", null], at: 0.5 },
    { name: "Alexandra Vlad", tone: "blue", said: "Daan Kok op za, Mila de Groot op zo", crew: true, days: [null, "yes", "yes"], at: 0.62 },
    { name: "Lotte Visser", tone: "grey", days: [null, null, null] },
  ] as Array<{ name: string; tone: Tone; said?: string; crew?: boolean; days: Array<"yes" | "no" | null>; at?: number }>,
  plan: [
    {
      day: "vr 15 jan",
      shift: "Opbouw · 07:30 tot 17:00 · Podiumbouwer",
      slots: [
        { name: "Sven de Vries", at: 0.08, fixed: 0.5 },
        { name: "Anna Bakker", at: 0.13, fixed: 0.55 },
        { name: "Mark Jansen", at: 0.18, fixed: 0.6 },
        { name: "Ruben Jansen", at: 0.23, fixed: 0.65 },
      ],
    },
    {
      day: "za 16 jan",
      shift: "Opbouw · 08:00 tot 17:00 · Podiumbouwer",
      slots: [
        { name: "Sven de Vries", at: 0.28, fixed: 0.7 },
        { name: "Anna Bakker", at: 0.33, fixed: 0.74 },
        { name: "Mark Jansen", at: 0.38, fixed: 0.78 },
        { name: "Daan Kok", at: 0.43 },
      ],
    },
    {
      day: "zo 17 jan",
      shift: "Afbouw · 18:00 tot 23:00 · Heftruckchauffeur",
      slots: [
        { name: "Kees Bos", at: 0.46, fixed: 0.82 },
        { name: "Mila de Groot", at: 0.48 },
      ],
    },
  ] as Array<{ day: string; shift: string; slots: Array<{ name: string; at: number; fixed?: number }> }>,
  dossier: {
    name: "Sven de Vries",
    role: "Podiumbouwer · Festival Zuid",
    roleTicks: [0.05, 0.08, 0.11, 0.14, 0.17, 0.2, 0.23, 0.26, 0.29, 0.32, 0.35],
    personTicks: [0.41, 0.46],
    a1: { text: "Sven zelf, binnen wat er voor de klus is afgesproken.", at: 0.2 },
    a2: { text: "Vier tot zes, volgens zijn eigen opgave.", at: 0.46 },
    outcomeAt: 0.56,
    signedAt: 0.76,
    signedOn: "ma 11 jan",
  },
};

/** The loose notes that land on the Planbord (e-depth): where they float, as a share of the board. */
export const fragments = [
  { kind: "chat", x: 6, y: 12, body: "Sven, jij staat wo 13 en do 14 op Beurs Noord" },
  { kind: "note", x: 74, y: 4, title: "Festival Zuid", body: "Sven en Anna vr tot zo, Mark alleen za?" },
  { kind: "cell", x: 40, y: 70, cell: "B4", body: "Kees · Expo Hal 3 · ma tot wo" },
  { kind: "me", x: 62, y: 62, body: "Ik sta do op Beurs Noord, maar vr kan ik bij Festival Zuid" },
  { kind: "cell", x: 18, y: 58, cell: "C2", body: "Anna · Lowlands · ma, di" },
] as Array<{ kind: "chat" | "me" | "note" | "cell"; x: number; y: number; title?: string; cell?: string; body: string }>;

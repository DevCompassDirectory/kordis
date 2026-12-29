// The fixed values of the examples on Home, from home-F (OMBOUWPLAN O.17b). The names are made up and
// the same as in the windows of the site (examples/fixtures.ts). Nothing is fetched.

export type Tone = "brand" | "blue" | "grey";

export const hold = { name: "Mark Jansen", yesOn: "vr 15 en za 16 jan", until: "di 12 jan", days: 7, held: 5, at: "Festival Zuid · 09:30" };

export const dossier = {
  name: "Sven de Vries",
  project: "Festival Zuid · Podiumbouwer",
  roleQuestions: 11,
  personQuestions: 2,
  answers: [
    { q: "q0", a: "Voor een afgebakende klus met een begin en een eind", at: 0.06 },
    { q: "q1", a: "Hij bepaalt zelf de aanpak. Wij spreken af wat er klaar moet zijn.", at: 0.18 },
    { q: "q2", a: "Vier tot zes, volgens zijn eigen opgave", at: 0.42, person: true },
  ] as Array<{ q: "q0" | "q1" | "q2"; a: string; at: number; person?: boolean }>,
  /** When the beats light up, as a share of the story (data-at in home-F). */
  beats: [0, 0.36, 0.58, 0.78],
  outcomeAt: 0.58,
  othersAt: 0.64,
  signedAt: 0.78,
  signedOn: "ma 11 jan",
};

/** The phone of the zzp'er in the opening: the question of Meers, answered with ja on both days. */
export const phone = {
  time: "09:41",
  org: "Meers EventSupport",
  project: "Festival Zuid · Podiumbouwer",
  shifts: [
    { day: "vr 15 jan", time: "07:30 tot 17:00" },
    { day: "za 16 jan", time: "08:00 tot 17:00" },
  ],
  until: "di 12 jan",
};

export interface ChatMessage {
  /** Who wrote it; empty for the planner, whose messages stand on the right. */
  from: string;
  body: string;
}

/** Herken je dit? The three moments as they go now, in messages. */
export const pains = {
  ask: {
    title: "Crew Festival Zuid",
    members: 12,
    messages: [
      { from: "", body: "Wie kan vr 15 en za 16 jan, opbouw Festival Zuid?" },
      { from: "Sven", body: "vr wel" },
      { from: "Anna", body: "Allebei 👍" },
      { from: "Mark", body: "za misschien, ik laat het je weten" },
      { from: "", body: "Heeft er iemand een heftruckcertificaat?" },
      { from: "Kees", body: "Ik, maar alleen zondag" },
    ] satisfies ChatMessage[],
    memo: ["vr: Sven, Anna", "za: Anna, Mark??", "zo: Kees"],
  },
  double: {
    title: "Daan Kok",
    messages: [
      { from: "Licht & Klank", body: "Kun je vr 15 jan bij Beurs Noord?" },
      { from: "", body: "Ja hoor" },
      { from: "Meers EventSupport", body: "Vr 15 jan Festival Zuid, ben je erbij?" },
      { from: "", body: "Ja, ik ben erbij" },
    ] satisfies ChatMessage[],
    day: "vr 15 jan",
    jobs: ["Beurs Noord", "Festival Zuid"],
  },
  sick: {
    title: "Sven de Vries",
    at: "za 16 jan · 06:04",
    message: { from: "Sven", body: "Sorry, ik ben ziek. Ik kan vandaag niet komen." } satisfies ChatMessage,
    calls: [
      { name: "Mark Jansen", result: "none" },
      { name: "Ruben Jansen", result: "voicemail" },
      { name: "Lotte Visser", result: "none" },
      { name: "Kees Bos", result: "calling" },
    ] as Array<{ name: string; result: "none" | "voicemail" | "calling" }>,
  },
};

/** Iemand ziek? The example of za 16 jan: Sven reports sick, puts Tom forward, or you ask the place. */
export const sickDemo = {
  project: "Festival Zuid",
  day: "za 16 jan",
  shift: "Opbouw · 08:00 tot 17:00 · Podiumbouwer",
  askShift: "za 16 jan · Opbouw",
  sick: "Sven de Vries",
  sickShort: "Sven",
  team: ["Anna Bakker", "Mark Jansen", "Daan Kok"],
  at: "za 16 jan · 06:04",
  quote: "Ik ben ziek. Tom kan het overnemen.",
  forward: "Tom Smit",
  answers: [
    { name: "Lotte Visser", note: "ja op za", yes: true },
    { name: "Ruben Jansen", note: "nee", yes: false },
    { name: "Kees Bos", note: "nee, alleen zondag", yes: false },
  ],
};

/** Iedereen ziet zijn eigen deel: what each role sees in Kordis. */
export const roleScreens = {
  org: "Meers EventSupport",
  project: "Festival Zuid",
  waiting: [
    { kind: "expires", name: "Mark Jansen", meta: "Festival Zuid · vr en za" },
    { kind: "open", day: "za 16 jan", meta: "Festival Zuid · Podiumbouwer" },
    { kind: "noAnswer", name: "Lotte Visser", days: "vr, za en zo" },
  ] as Array<{ kind: "expires" | "open" | "noAnswer"; name?: string; day?: string; meta?: string; days?: string }>,
  agenda: {
    name: "Sven de Vries",
    month: "januari",
    days: [
      { day: "ma 11" },
      { day: "wo 13", job: "Beurs Noord", by: "Licht & Klank" },
      { day: "do 14", job: "Beurs Noord", by: "Licht & Klank" },
      { day: "vr 15", job: "Festival Zuid", by: "Meers EventSupport · 07:30", ours: true },
      { day: "za 16", job: "Festival Zuid", by: "Meers EventSupport · 08:00", ours: true },
      { day: "zo 17" },
    ] as Array<{ day: string; job?: string; by?: string; ours?: boolean }>,
  },
  crew: {
    name: "Alexandra Vlad",
    days: "za en zo",
    places: 2,
    people: [
      { name: "Daan Kok", yesOn: "za", send: true },
      { name: "Mila de Groot", yesOn: "zo", send: true },
      { name: "Jesse Bos", no: true },
    ] as Array<{ name: string; yesOn?: string; send?: boolean; no?: boolean }>,
  },
  staff: {
    name: "Kees Bos",
    shifts: [
      { day: "ma 11", job: "Expo Hal 3", when: "ma 11 tot wo 13 · 07:00 tot 16:00" },
      { day: "zo 17", job: "Festival Zuid · Afbouw", when: "18:00 tot 23:00 · Heftruckchauffeur" },
    ],
    passport: ["Heftruckcertificaat", "VCA Basis"],
  },
};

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
    outcomeAt: 0.4,
  },
};

/** The loose notes that land on the Planbord (e-depth): where they float, as a share of the board. */
export const fragments = [
  { kind: "chat", x: 6, y: 12, body: "Sven, jij staat wo 13 en do 14 op Beurs Noord" },
  { kind: "note", x: 74, y: 4, title: "Festival Zuid", body: "Sven en Anna vr tot zo, Mark alleen za?" },
  { kind: "cell", x: 40, y: 70, cell: "B4", body: "Kees · Expo Hal 3 · ma tot wo" },
  { kind: "me", x: 62, y: 62, body: "Ik sta vr op Beurs Noord, maar za kan ik bij Festival Zuid" },
  { kind: "cell", x: 18, y: 58, cell: "C2", body: "Anna · Lowlands · ma, di" },
] as Array<{ kind: "chat" | "me" | "note" | "cell"; x: number; y: number; title?: string; cell?: string; body: string }>;

/**
 * The quote of a pilot company (QuoteSlot). Empty until Pascal has a real one: then the name, the company
 * and the words as that person said them, with their permission.
 */
export const quote: { text: string; name: string; org: string } | null = null;

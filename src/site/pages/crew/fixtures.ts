// The world of Met een eigen ploeg (A13, O.26): Ilse Verhoef of Verhoef Crew and the request of Dijkman Events
// for Festival Zuid, taken from proef/alexandra. Names, days and times are example content; every word around them
// is a text key. No price in an example (ARCHITECTUUR 3.159).

export const supplier = { name: "Ilse Verhoef", first: "Ilse", org: "Verhoef Crew" };

export interface RequestShift {
  day: string;
  what: string;
  time: string;
  role: string;
  places: number;
  wish?: string;
  /** Who of the crew does this role and is busy that day, from their own calendar. */
  busy: string[];
  /** Who Ilse asks on (the free ones), who of them says no, the names she sends (the yeses) and who Dijkman chooses. */
  asked: string[];
  no: string[];
  sent: string[];
  chosen: string[];
}

export const request = {
  org: "Dijkman Events",
  short: "Dijkman",
  from: "Joris Dijkman",
  project: "Festival Zuid",
  place: "Park Zuid, Eindhoven",
  message: "Hoi Ilse, we zoeken 10 mensen voor het festival. Op vrijdag graag Anna erbij, die kent de bouw van vorig jaar. Kun je kijken wie er kan?",
  shifts: [
    {
      day: "vr 15 jan",
      what: "Opbouw",
      time: "07:30 tot 19:00",
      role: "Podiumbouwer",
      places: 4,
      wish: "Anna Bakker",
      busy: ["Mila de Groot"],
      asked: ["Anna Bakker", "Tom Bakker", "Ruben Jansen", "Sanne de Wit"],
      no: ["Sanne de Wit"],
      sent: ["Anna Bakker", "Tom Bakker", "Ruben Jansen"],
      chosen: ["Anna Bakker", "Tom Bakker", "Ruben Jansen"],
    },
    {
      day: "za 16 jan",
      what: "Opbouw",
      time: "08:00 tot 17:00",
      role: "Podiumbouwer",
      places: 4,
      busy: ["Anna Bakker", "Sanne de Wit"],
      asked: ["Tom Bakker", "Ruben Jansen", "Mila de Groot"],
      no: [],
      sent: ["Tom Bakker", "Ruben Jansen", "Mila de Groot"],
      chosen: ["Tom Bakker", "Ruben Jansen", "Mila de Groot"],
    },
    {
      day: "zo 17 jan",
      what: "Afbouw",
      time: "18:00 tot 23:00",
      role: "Heftruckchauffeur",
      places: 2,
      busy: ["Ruben Jansen"],
      asked: ["Daan Kok", "Mila de Groot"],
      no: [],
      sent: ["Daan Kok", "Mila de Groot"],
      chosen: ["Daan Kok"],
    },
  ] as RequestShift[],
  change: { day: "za 16 jan", time: "07:00 tot 17:00" },
};

/** Where the story is at a share of the run: the moments, and when each part of the pane moves. */
export const requestStory = {
  moments: [
    { n: 1, at: 0 },
    { n: 2, at: 0.14 },
    { n: 3, at: 0.3 },
    { n: 4, at: 0.46 },
    { n: 5, at: 0.64 },
    { n: 6, at: 0.82 },
  ],
  steps: {
    pool: 0.16,
    ask: 0.24,
    answer: [0.32, 0.36, 0.4] as number[],
    send: [0.48, 0.52, 0.56] as number[],
    chosen: 0.66,
    change: 0.84,
    changeOk: 0.93,
  },
};

export const crew = {
  count: 8,
  linked: 7,
  people: [
    { name: "Anna Bakker", kind: "payroll", roles: "Podiumbouwer", linked: true },
    { name: "Tom Bakker", kind: "zzp", roles: "Podiumbouwer, Rigger", linked: true },
    { name: "Ruben Jansen", kind: "payroll", roles: "Podiumbouwer", linked: true },
    { name: "Daan Kok", kind: "zzp", roles: "Heftruckchauffeur", linked: true },
    { name: "Kim de Vries", kind: "zzp", roles: "Rigger", linked: false, invited: true },
  ] as { name: string; kind: "zzp" | "payroll"; roles: string; linked: boolean; invited?: boolean }[],
};

/** Tom on Festival Zuid, as he sees it. */
export const member = { name: "Tom Bakker", first: "Tom", shift: "za 16 jan · Opbouw", time: "07:00 tot 17:00", role: "Podiumbouwer" };

/** What Dijkman sees of the names Verhoef Crew sent, with certificates. */
export const sentNames = [
  { name: "Tom Bakker", role: "Podiumbouwer", days: "vr en za", certificates: "VCA Basis" },
  { name: "Ruben Jansen", role: "Podiumbouwer", days: "vr en za", certificates: "VCA Basis" },
  { name: "Daan Kok", role: "Heftruckchauffeur", days: "zo", certificates: "Heftruck" },
];

export const chain = [
  { name: "Dijkman Events", what: "Festival Zuid" },
  { name: "Verhoef Crew", what: "Ilse Verhoef" },
  { name: "Tom Bakker", what: "Podiumbouwer" },
];

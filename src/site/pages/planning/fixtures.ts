// The made-up world of the windows on Planning (O.20): the same Festival Zuid as on Home, Mensen en
// dossiers and Functies, with the same people. No amounts.
export const reuse = {
  roles: ["Podiumbouwer", "Heftruckchauffeur"],
  date: "vr 14 tot zo 16 jan",
};

export const staff = [
  { name: "Iris de Boer", role: "Projectleider", days: "vr, za en zo" },
  { name: "Kees Bos", role: "Heftruckchauffeur", days: "zo" },
  { name: "Mila de Groot", role: "Heftruckchauffeur", days: "zo" },
];

export const crewAsk = {
  supplier: "Vlad Crew",
  count: 2,
  role: "Podiumbouwer",
  day: "za 16 jan",
  names: [
    { name: "Anna Bakker", picked: true },
    { name: "Tom Visser", picked: true },
    { name: "Joris Mulder", picked: false },
  ],
};

export const chat = [
  {
    name: "Iris de Boer",
    own: true,
    key: "site.planning.win.chat.m1",
    at: "16:12",
  },
  {
    name: "Sven de Vries",
    own: false,
    key: "site.planning.win.chat.m2",
    at: "16:20",
  },
  {
    name: "Anna Bakker",
    own: false,
    key: "site.planning.win.chat.m3",
    at: "16:31",
  },
] as const;

/** A week of Sven: his own calendar says busy, Kordis says which klus. */
export const calendar = {
  name: "Sven de Vries",
  days: [
    { day: "ma 11", busy: true },
    { day: "di 12", busy: false },
    { day: "wo 13", busy: true },
    { day: "do 14", busy: false },
    { day: "vr 15", klus: "Festival Zuid" },
    { day: "za 16", klus: "Festival Zuid" },
    { day: "zo 17", busy: false },
  ],
};

export const review = {
  name: "Sven de Vries",
  short: "Sven",
  company: "Meers EventSupport",
};

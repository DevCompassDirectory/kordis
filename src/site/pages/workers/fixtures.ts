// The world of Voor zzp'ers (A12, O.25): Sven de Vries and the question of Podium Oost for the Bouwbeurs Utrecht,
// taken from proef/sven. Names, days and times are example content; every word around them is a text key.

export const sven = { name: "Sven de Vries", first: "Sven", org: "De Vries Podiumtechniek" };

export interface AskShift {
  day: string;
  time: string;
  what: string;
  /** The answer Sven gives in the story. */
  answer: "yes" | "times";
  clash?: string;
  /** Until when he is on the other job. */
  clashUntil?: string;
  /** The times he puts forward instead. */
  other?: string;
}

export const ask = {
  org: "Podium Oost",
  from: "Karin de Boer",
  project: "Bouwbeurs Utrecht",
  place: "Jaarbeurs, Utrecht",
  role: "Podiumbouwer",
  message: "Hoi Sven, we bouwen twee podia in hal 3. Donderdag de opbouw, vrijdagavond breken we af. Laat je weten of je kunt?",
  shifts: [
    { day: "do 14 jan", time: "07:00 tot 17:00", what: "Opbouw · Hal 3", answer: "yes" },
    {
      day: "vr 15 jan",
      time: "18:00 tot 23:00",
      what: "Afbouw · Hal 3",
      answer: "times",
      clash: "Festival Zuid",
      clashUntil: "19:00",
      other: "20:00 tot 23:00",
    },
  ] as AskShift[],
  sets: [{ name: "Podiumbouw", picked: true }, { name: "Weekend en festivals" }],
  holdDays: 5,
};

/** Where the story of the answer is at a share of the run: the moments, and when each part of the pane moves. */
export const answerStory = {
  moments: [
    { n: 1, at: 0 },
    { n: 2, at: 0.22 },
    { n: 3, at: 0.52 },
    { n: 4, at: 0.74 },
  ],
  /** Thursday ja, Friday andere tijden, the times, the set, the hold, sent. */
  steps: { yes: 0.28, times: 0.38, other: 0.44, set: 0.58, hold: 0.78, sent: 0.9 },
};

export interface SeenDay {
  day: string;
  /** What Sven has in his own calendar, or nothing when he is free. */
  mine?: string;
  theirs: "can" | "busy";
}

export const seen = {
  days: [
    { day: "do 14 jan", theirs: "can" },
    { day: "vr 15 jan", mine: "Festival Zuid · 07:30 tot 19:00", theirs: "busy" },
    { day: "za 16 jan", mine: "Privé · verjaardag", theirs: "busy" },
  ] as SeenDay[],
  certificates: ["VCA Basis", "BHV", "Werken op hoogte", "Heftruck", "Rijbewijs BE"],
  sharedWith: "Meers EventSupport",
};

export const agreement = {
  name: "Podium en heftruck",
  with: "Meers EventSupport",
  roles: "Podiumbouwer en Heftruckchauffeur",
  pay: "factuur binnen 14 dagen",
  signed: "door jou en Meers, zo 3 jan",
};

export const leave = {
  project: "Andre Rieu",
  org: "Meers EventSupport",
  day: "wo 13 jan",
  time: "08:00 tot 18:00 · Opbouw · Hal 1",
  propose: "Jeroen Kok",
  email: "jeroen@voorbeeld.nl",
};

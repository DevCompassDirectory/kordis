// The fixed values of the examples from the app (COMPONENTS 7.4). The names are made up. Nothing is
// fetched. There is no amount for the legal presumption in any example while it is not official.
import type { DeadlineRowProps, PartyRef, SourceRef, TermsValues, ViewpointDirection } from "~/core/patterns";
import type { PersonStep } from "~/core/status/enums";

/** The moment the examples count as now, so a date in an example never runs out. */
export const exampleNow = new Date("2027-05-20T10:00:00Z");
export const exampleTimeZone = "Europe/Amsterdam";

export const exampleProject = { name: "Zomerfestival, opbouw", days: { from: "2027-06-12", to: "2027-06-14" } };

export interface ExamplePerson {
  person: PartyRef;
  waitingOn: string;
  /** One step per frame: the steps change every few seconds, as on a real project (DESIGN-SITE 7). */
  steps: PersonStep[];
}

export const exampleRoles: Array<{ role: string; people: ExamplePerson[] }> = [
  {
    role: "Rigger",
    people: [
      { person: { name: "Mark de Vries", orgName: "De Vries Rigging" }, waitingOn: "Mark", steps: ["waiting_worker", "waiting_worker", "waiting_worker", "complete"] },
      { person: { name: "Sanne Jacobs", orgName: "Jacobs Hoogtewerk" }, waitingOn: "Sanne", steps: ["you_complete", "complete", "complete", "complete"] },
    ],
  },
  {
    role: "Stagehand",
    people: [{ person: { name: "Tom Peeters", orgName: "Peeters Podium" }, waitingOn: "Tom", steps: ["you_complete", "you_complete", "complete", "complete"] }],
  },
  {
    role: "Heftruckchauffeur",
    people: [{ person: { name: "Lotte Bakker", orgName: "Bakker Logistiek" }, waitingOn: "Lotte", steps: ["complete", "complete", "complete", "complete"] }],
  },
];

/** The project fills up one dossier per frame: 1, 2, 3 and then 4 of the 4. */
export const exampleFrames = 4;

export const exampleSource: SourceRef = {
  note: "Afwegingskader Beoordeling arbeidsrelaties",
  version: "2026.1",
  lastCheckedAt: "2027-04-01",
  url: null,
};

export const exampleQuestion = {
  number: 4,
  total: 13,
  viewpointName: "Werkwijze",
  question: "Wie bepaalt hoe het werk wordt uitgevoerd?",
  options: [
    { value: "own", label: "De zzp'er bepaalt zelf hoe hij het werk doet" },
    { value: "result", label: "Wij geven aanwijzingen over het resultaat" },
    { value: "method", label: "Wij bepalen ook de manier van werken" },
  ],
  hints: ["Een rigger kiest zelf hoe hij de truss ophangt, binnen de regels van de locatie."],
};

const viewpointNames = ["Werktijden", "Materiaal", "Inbedding", "Werkwijze", "Vervanging", "Ondernemersrisico", "Duur", "Meer opdrachtgevers", "Beloning"];
export const exampleViewpoints: ViewpointDirection[] = viewpointNames.map((name, index) => ({
  key: name,
  name,
  direction: index < 2 ? "employment" : index === 2 ? "neutral" : "independent",
}));

export const exampleAssessment = { state: "locked" as const, by: { name: "Pascal Vermeer" }, at: "2027-06-03T12:22:00Z" };

export const examplePassport: DeadlineRowProps[] = [
  { kind: "certificate", title: "VCA Basis", held: true, date: "2029-03-01" },
  { kind: "certificate", title: "Rigging niveau 2", held: true, date: "2027-06-08", startsOn: "2027-06-12" },
  { kind: "certificate", title: "BHV", held: true, date: "2027-06-10" },
  { kind: "insurance", title: "Beroepsaansprakelijkheid", held: true, date: null },
  { kind: "certificate", title: "IPAF", held: false, date: null },
];

export const exampleForeign: DeadlineRowProps[] = [
  { kind: "foreign_item", title: "A1-verklaring", state: "submitted", date: null },
  { kind: "foreign_item", title: "Limosa, België", state: "to_submit", date: "2027-06-05" },
  { kind: "foreign_item", title: "Melding in Duitsland", state: "self_check", date: null },
];

export const exampleTerms: TermsValues = {
  rateCents: 38000,
  rateUnit: "day",
  hoursPerDay: 10,
  surcharges: { night: { kind: "percent", pct: 150 }, weekend: { kind: "none" }, holiday: { kind: "percent", pct: 200 } },
  travelTimeOwnMinutes: 60,
  travelTimePaidPct: 50,
  travelCost: { kind: "per_km", centsPerKm: 23 },
  lodging: "hotel",
  meals: { breakfast: true, lunch: true, dinner: false },
  cancellation: "Tot 14 dagen voor de klus kosteloos, daarna de helft van de dagen.",
  paymentTermDays: 30,
  note: "",
};

/** One person in each of the three stands, for Per persoon een stand en een knop (A11 3). */
export const examplePersonSteps: Array<{ person: PartyRef; waitingOn: string; step: PersonStep }> = [
  { person: { name: "Mark de Vries", orgName: "De Vries Rigging" }, waitingOn: "Mark", step: "waiting_worker" },
  { person: { name: "Sanne Jacobs", orgName: "Jacobs Hoogtewerk" }, waitingOn: "Sanne", step: "you_complete" },
  { person: { name: "Lotte Bakker", orgName: "Bakker Logistiek" }, waitingOn: "Lotte", step: "complete" },
];

/** What a client asks, and why: a certificate with the client and the role (A12 3, blok 7). */
export const exampleRequired: DeadlineRowProps[] = [
  { kind: "certificate", title: "Rigging niveau 2", held: true, date: "2028-02-01", requiredFor: { orgName: "Podiumbouw Noord", roles: ["Rigger"] } },
  { kind: "certificate", title: "VCA Basis", held: true, date: "2029-03-01", requiredFor: { orgName: "Podiumbouw Noord", roles: ["Rigger", "Stagehand"] } },
  { kind: "insurance", title: "Beroepsaansprakelijkheid", held: true, date: null, requiredFor: { orgName: "Podiumbouw Noord", roles: ["Rigger"] } },
];

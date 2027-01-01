// Dossiers of the project per party (E4.1, O.53a, ARCHITECTUUR 3.201), read through project_parties: per zzp'er
// with whom the company itself has an accepted job, his afspraken, his documents, where his dossier stands and
// the people he brought along. The step comes from personStep on the same facts as everywhere (3.69). Never an
// outcome, never a price.
import { getSupabase } from "~/core/data/supabase";
import { today } from "~/core/i18n/format";
import type { PersonStep } from "~/core/status/enums";
import { personStep, type StepFacts, stepInput } from "~/core/status/personStep";
import type { PeopleViewer } from "~/modules/projects/people";

export interface PartyDocuments {
  total: number;
  signed: number;
  /** The titles still to sign. */
  open: string[];
}

export interface PartyPerson {
  bookingId: string;
  name: string;
  documents: PartyDocuments;
}

export interface Party {
  bookingId: string;
  name: string;
  /** The shifts he has a place on. */
  shifts: number;
  /** The places he was signed off from (Afmelden): with no shift left he is afgemeld. */
  signedOff: number;
  step: PersonStep;
  signatureRequestId: string | null;
  /** He works under a signed vaste afspraak; deviates when this job has other terms. */
  standing: boolean;
  deviates: boolean;
  /** Days, in the time zone of the user: a moment just after midnight is that day, not the one before. */
  lockedOn: string | null;
  signedOn: string | null;
  /** The day of the last dossier with him on another project. */
  previousOn: string | null;
  documents: PartyDocuments;
  /** Whom he brought along: their documents go through him. */
  people: PartyPerson[];
}

export interface Parties {
  viewer: PeopleViewer;
  firstShiftOn: string | null;
  parties: Party[];
}

type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : null);
const day = (v: unknown) => (typeof v === "string" ? v.slice(0, 10) : null);
/** The day of a moment with a time zone, where the user is. */
const dayOf = (v: unknown) => (typeof v === "string" ? today(new Date(v)) : null);

function documentsFrom(raw: unknown): PartyDocuments {
  const r = (raw ?? {}) as Raw;
  return {
    total: Number(r.total ?? 0),
    signed: Number(r.signed ?? 0),
    open: Array.isArray(r.open) ? (r.open as unknown[]).map(String) : [],
  };
}

export function partiesFrom(raw: unknown): Parties | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  const viewer: PeopleViewer = r.viewer === "project_lead" ? "project_lead" : "manager";
  return {
    viewer,
    firstShiftOn: day(r.firstShiftOn),
    parties: (Array.isArray(r.parties) ? (r.parties as Raw[]) : []).map((p) => ({
      bookingId: String(p.bookingId),
      name: String(p.name ?? ""),
      shifts: Number(p.shifts ?? 0),
      signedOff: Number(p.signedOff ?? 0),
      step: personStep(stepInput(p.step as StepFacts, viewer)),
      signatureRequestId: str(p.signatureRequestId),
      standing: p.standing === true,
      deviates: p.deviates === true,
      lockedOn: dayOf(p.lockedAt),
      signedOn: dayOf(p.signedAt),
      previousOn: dayOf(p.previousAt),
      documents: documentsFrom(p.documents),
      people: (Array.isArray(p.people) ? (p.people as Raw[]) : []).map((x) => ({
        bookingId: String(x.bookingId),
        name: String(x.name ?? ""),
        documents: documentsFrom(x.documents),
      })),
    })),
  };
}

export const partiesKey = (projectId: string) => ["projectParties", projectId] as const;

export async function fetchParties(projectId: string): Promise<Parties | null> {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  const { data, error } = await c.rpc("project_parties" as never, { p_project: projectId } as never);
  if (error) throw error;
  return partiesFrom(data);
}

/** Signed off from every place he had: his dossier no longer waits on anyone (R.4). */
export const isSignedOff = (p: Party) => p.shifts === 0 && p.signedOff > 0;
/** Afronden or Vastleggen: the two steps that are the planner's (E4.1 3). A project lead locks nothing. */
export const isMine = (p: Party) => (p.step === "you_complete" || p.step === "you_lock") && !isSignedOff(p);
export const isRound = (p: Party) => p.step === "complete";

/** What the page counts, from the one list (as the proef: the band, Hoe het staat and the table agree). */
export function partyTotals(parties: Party[]) {
  const everyone = parties.flatMap((p) => [p.documents, ...p.people.map((x) => x.documents)]);
  return {
    round: parties.filter(isRound).length,
    mine: parties.filter(isMine).length,
    documentsOpen: everyone.reduce((n, d) => n + (d.total - d.signed), 0),
    people: everyone.length,
  };
}

/** Whole days from today to the first shift; null without shifts. */
export function daysUntil(today: string, first: string | null): number | null {
  if (!first) return null;
  const ms = Date.parse(`${first}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

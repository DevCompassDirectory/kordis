// The four steps of a project (E4, ARCHITECTUUR 3.101, 3.134): Opzet, Uitvragen, Inplannen and Rond maken; what each
// tile counts, what waits on you there, and where /projecten/:id opens. One place, so the head of the project, its opening and the row on Projecten (E2)
// count the same. Waiting is only what is the reader's own: a reminder waits on someone else and does not count.
import type { PersonStep } from "~/core/status/enums";
import { type PersonStepInput, personStep } from "~/core/status/personStep";
import type { SlotCount } from "~/core/status/slot";

export type ProjectStep = "setup" | "ask" | "team" | "dossiers";

/** The parts of Dossiers, as anchor; each is also the old address of its tab (E4 6). */
export const dossierSections = ["documenten", "buitenland", "keten"] as const;

/** In Inhuur a concept to finish and a proposal about the terms wait on you (J2 3). */
export const teamWaitingSteps: PersonStep[] = ["draft", "proposal"];
/** In Dossiers a dossier to complete and one to lock (E4.1 3). A project lead locks nothing: his is waiting_planner. */
export const dossierWaitingSteps: PersonStep[] = ["you_complete", "you_lock"];

export interface StepFigures {
  /** Jobs that were accepted: who comes, for a project without shifts. */
  hired: number;
  teamWaiting: number;
  dossiers: { total: number; complete: number };
  dossiersWaiting: number;
  /** Jobs of any kind: a concept counts, the project is past Opzet. */
  jobs: number;
}

/** The figures of Inhuur and Dossiers from the jobs of the project that were not declined or cancelled. */
export function stepFigures(people: PersonStepInput[]): StepFigures {
  const rows = people.map((input) => ({ input, step: personStep(input) }));
  const accepted = rows.filter((r) => r.input.bookingState === "accepted");
  return {
    hired: accepted.length,
    teamWaiting: rows.filter((r) => teamWaitingSteps.includes(r.step)).length,
    dossiers: {
      total: accepted.length,
      complete: accepted.filter((r) => r.step === "complete").length,
    },
    dossiersWaiting: rows.filter((r) => dossierWaitingSteps.includes(r.step))
      .length,
    jobs: rows.length,
  };
}

/** The places filled, never more than needed per shift and role: 43 people on 42 places is 42 of 42. */
export const filledPlaces = (count: SlotCount) => count.filled - count.over;

/**
 * Where the project opens (E4 5): Opzet while there is nothing to hire for; Uitvragen while nobody stands on a
 * place yet; then the step where something waits on you, Inplannen before Rond maken, and otherwise Inplannen.
 */
export function openingStep(input: {
  roles: number;
  shifts: number;
  /** Places with someone on them, or asked: without any, the project starts with asking. */
  taken?: number;
  figures: StepFigures;
}): ProjectStep {
  const { roles, shifts, figures } = input;
  if (roles === 0 || (shifts === 0 && figures.jobs === 0)) return "setup";
  if (shifts > 0 && figures.jobs === 0 && (input.taken ?? 0) === 0) return "ask";
  if (figures.teamWaiting > 0) return "team";
  if (figures.dossiersWaiting > 0) return "dossiers";
  return "team";
}

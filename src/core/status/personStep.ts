import type { TextKey } from "~/core/i18n/resources";
import type { AgreementState, BookingState, DossierState, PersonStep } from "./enums";
import { personStepActionKey, statusLabelKey } from "./labels";

export interface PersonStepInput {
  bookingState: BookingState;
  hasOpenProposal: boolean;
  /** Whose open proposal waits: his, or the company's back after his (ARCHITECTUUR 3.69). */
  proposalSide?: "worker" | "hiring_org" | null;
  missingRequired: number;
  hasValidIntake: boolean;
  dossierState: DossierState | null;
  dossierHasOutcome: boolean;
  agreementState: AgreementState | null;
  viewer: "manager" | "project_lead" | "worker";
}

/**
 * Where a person stands, in one place (KORDIS-COMPONENTS 3.5, E4.1). The Startpunt, the tab Mensen,
 * Mijn klussen and the example on Home all use this function. The derivation is ARCHITECTUUR 3.16.
 */
export function personStep(input: PersonStepInput): PersonStep {
  switch (input.bookingState) {
    case "draft":
      return "draft";
    case "declined":
      return "declined";
    case "cancelled":
      return "cancelled";
    case "sent":
      if (input.proposalSide === "hiring_org") return "proposal_back";
      return input.hasOpenProposal ? "proposal" : "invited";
    case "accepted":
      break;
  }
  if (input.hasOpenProposal) return "proposal";
  // A missing certificate is his to upload, and it does not stop the company: the dossier goes on, with what is
  // missing below the step (ARCHITECTUUR 3.144). For him it stays his action.
  if ((input.missingRequired > 0 && input.viewer === "worker") || !input.hasValidIntake) return "waiting_worker";
  if (input.dossierState === "locked") {
    return input.agreementState === "signed" ? "complete" : "awaiting_signature";
  }
  // No dossier yet, a draft, or a withdrawn one: the next dossier is to be completed.
  if (input.dossierState === "draft" && input.dossierHasOutcome) {
    return input.viewer === "project_lead" ? "waiting_planner" : "you_lock";
  }
  return "you_complete";
}

export interface PersonStepText {
  /** The words of the step. Values: name, orgName, date. */
  label: TextKey;
  /** The one action, or none. */
  action: TextKey | null;
}

/**
 * The words for whoever looks. For the worker they turn around: what is "Wacht op Mark" for the
 * planner is Mark's own action (COMPONENTS 3.5). What the company does reads as one busy step.
 */
export function personStepText(step: PersonStep, viewer: PersonStepInput["viewer"]): PersonStepText {
  if (viewer !== "worker") {
    return { label: statusLabelKey.person_step[step], action: personStepActionKey[step] };
  }
  switch (step) {
    case "invited":
      return { label: "status.step.worker.invited", action: "status.step.worker.action.invited" };
    case "proposal":
      return { label: "status.step.worker.proposal", action: null };
    case "proposal_back":
      return { label: "status.step.worker.proposalBack", action: "status.step.worker.action.proposalBack" };
    case "waiting_worker":
      return { label: "status.step.worker.waiting_worker", action: "status.step.worker.action.waiting_worker" };
    case "you_complete":
    case "you_lock":
    case "waiting_planner":
      return { label: "status.step.worker.busy", action: null };
    case "awaiting_signature":
      return { label: "status.step.worker.awaiting_signature", action: "status.step.worker.action.awaiting_signature" };
    case "complete":
      return { label: "status.step.worker.complete", action: "status.step.worker.action.complete" };
    case "draft":
    case "declined":
    case "cancelled":
      return { label: statusLabelKey.person_step[step], action: null };
  }
}

/** The facts for a step as booking_step_inputs gives them: the same object for every reader. */
export interface StepFacts {
  booking_state: PersonStepInput["bookingState"];
  has_open_proposal: boolean;
  proposal_side?: "worker" | "hiring_org" | null;
  missing_required: number | string;
  has_valid_intake: boolean;
  dossier_state: DossierState | null;
  dossier_has_outcome: boolean;
  agreement_state: AgreementState | null;
}

/** The input of personStep from the facts, for whoever looks (ARCHITECTUUR 3.69). */
export function stepInput(facts: StepFacts, viewer: PersonStepInput["viewer"]): PersonStepInput {
  return {
    bookingState: facts.booking_state,
    hasOpenProposal: facts.has_open_proposal,
    proposalSide: facts.proposal_side ?? null,
    missingRequired: Number(facts.missing_required),
    hasValidIntake: facts.has_valid_intake,
    dossierState: facts.dossier_state,
    dossierHasOutcome: facts.dossier_has_outcome,
    agreementState: facts.agreement_state,
    viewer,
  };
}

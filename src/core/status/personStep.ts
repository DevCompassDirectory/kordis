import type { TextKey } from "~/core/i18n/resources";
import type { AgreementState, BookingState, DossierState, PersonStep } from "./enums";
import { personStepActionKey, statusLabelKey } from "./labels";

export interface PersonStepInput {
  bookingState: BookingState;
  hasOpenProposal: boolean;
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
      return input.hasOpenProposal ? "proposal" : "invited";
    case "accepted":
      break;
  }
  if (input.hasOpenProposal) return "proposal";
  if (input.missingRequired > 0 || !input.hasValidIntake) return "waiting_worker";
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

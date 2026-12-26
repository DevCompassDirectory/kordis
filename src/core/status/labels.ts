import type { TextKey } from "~/core/i18n/resources";
import type {
  AgreementState,
  BookingState,
  ConnectionState,
  DocumentState,
  DossierOutcome,
  DossierState,
  ForeignItemState,
  InquiryAnswerState,
  InquiryState,
  OrgRole,
  PersonStep,
  RoadmapStage,
  StandingAgreementState,
} from "./enums";

// The register of status words (KORDIS-COMPONENTS 1.6): one word hangs on one enum value, in one place.
// Every value needs a key: a missing one is a type error. The words are in TEKSTEN-APP-M2A and -M2C.

type Labels<S extends string> = { readonly [K in S]: TextKey };

export const statusLabelKey = {
  dossier_outcome: {
    independent: "status.outcome.independent",
    attention: "status.outcome.attention",
    doubt: "status.outcome.doubt",
  } satisfies Labels<DossierOutcome>,
  dossier_state: {
    draft: "status.dossier.draft",
    locked: "status.dossier.locked",
    withdrawn: "status.dossier.withdrawn",
  } satisfies Labels<DossierState>,
  booking_state: {
    draft: "status.booking.draft",
    sent: "status.booking.sent",
    accepted: "status.booking.accepted",
    declined: "status.booking.declined",
    cancelled: "status.booking.cancelled",
  } satisfies Labels<BookingState>,
  agreement_state: {
    draft: "status.agreement.draft",
    awaiting_signature: "status.agreement.awaiting_signature",
    signed: "status.agreement.signed",
    withdrawn: "status.agreement.withdrawn",
  } satisfies Labels<AgreementState>,
  document_state: {
    added: "status.document.added",
    awaiting_signature: "status.document.awaiting_signature",
    signed: "status.document.signed",
  } satisfies Labels<DocumentState>,
  connection_state: {
    invited: "status.connection.invited",
    active: "status.connection.active",
    ended: "status.connection.ended",
  } satisfies Labels<ConnectionState>,
  standing_agreement_state: {
    draft: "status.standing.draft",
    proposed: "status.standing.proposed",
    awaiting_signature: "status.standing.awaiting_signature",
    signed: "status.standing.signed",
    ended: "status.standing.ended",
  } satisfies Labels<StandingAgreementState>,
  inquiry_state: {
    draft: "status.inquiry.draft",
    sent: "status.inquiry.sent",
    closed: "status.inquiry.closed",
    cancelled: "status.inquiry.cancelled",
  } satisfies Labels<InquiryState>,
  inquiry_answer: {
    waiting: "status.answer.waiting",
    assigned: "status.answer.assigned",
    not_this_time: "status.answer.not_this_time",
    lapsed: "status.answer.lapsed",
  } satisfies Labels<InquiryAnswerState>,
  foreign_item_state: {
    not_required: "status.foreign.not_required",
    to_submit: "status.foreign.to_submit",
    submitted: "status.foreign.submitted",
    overdue: "status.foreign.overdue",
    self_check: "status.foreign.self_check",
  } satisfies Labels<ForeignItemState>,
  person_step: {
    draft: "status.step.draft",
    invited: "status.step.invited",
    proposal: "status.step.proposal",
    // The company proposed back: it waits for him, as when something is missing (ARCHITECTUUR 3.69).
    proposal_back: "status.step.proposal_back",
    waiting_worker: "status.step.waiting_worker",
    you_complete: "status.step.you_complete",
    you_lock: "status.step.you_lock",
    waiting_planner: "status.step.waiting_planner",
    awaiting_signature: "status.step.awaiting_signature",
    complete: "status.step.complete",
    declined: "status.step.declined",
    cancelled: "status.step.cancelled",
  } satisfies Labels<PersonStep>,
  roadmap_stage: {
    available: "site.stage.available",
    building: "site.stage.building",
    next: "site.stage.next",
    later: "site.stage.later",
  } satisfies Labels<RoadmapStage>,
} as const;

/** The one action that is next for a person (KORDIS-COMPONENTS 3.5). A step without an action has none. */
export const personStepActionKey = {
  draft: "status.step.action.draft",
  invited: "status.step.action.invited",
  proposal: "status.step.action.proposal",
  proposal_back: "status.step.action.proposal_back",
  waiting_worker: "status.step.action.waiting_worker",
  you_complete: "status.step.action.you_complete",
  you_lock: "status.step.action.you_lock",
  waiting_planner: null,
  awaiting_signature: "status.step.action.awaiting_signature",
  complete: "status.step.action.complete",
  declined: null,
  cancelled: null,
} as const satisfies { readonly [K in PersonStep]: TextKey | null };

/** The roles within a company. `crew` is called Crewlid (D1, P.13). */
export const orgRoleLabelKey = {
  owner: "common.role.owner",
  planner: "common.role.planner",
  project_lead: "common.role.project_lead",
  employee: "common.role.employee",
  crew: "common.role.crew",
} as const satisfies { readonly [K in OrgRole]: TextKey | null };

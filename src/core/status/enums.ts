// The enums of the database, copied from docs/sql/01_tables.sql (KORDIS-DATABASE 2.1).
// From step F.3 a test checks them against the types Supabase makes from the schema.
// A status in the interface is always one of these, literally (KORDIS-COMPONENTS 1.5).

export const orgKinds = ["company", "sole_trader"] as const;
export const orgRoles = ["owner", "planner", "project_lead", "employee", "crew"] as const;
export const dossierOutcomes = ["independent", "attention", "doubt"] as const;
export const dossierStates = ["draft", "locked", "withdrawn"] as const;
export const bookingStates = ["draft", "sent", "accepted", "declined", "cancelled"] as const;
export const agreementStates = ["draft", "awaiting_signature", "signed", "withdrawn"] as const;
export const documentStates = ["added", "awaiting_signature", "signed"] as const;
export const crewRequestStates = ["new", "viewed", "assigned", "declined", "expired", "cancelled"] as const;
export const connectionStates = ["invited", "active", "ended"] as const;
export const standingAgreementStates = ["draft", "proposed", "awaiting_signature", "signed", "ended"] as const;
export const inquiryStates = ["draft", "sent", "closed", "cancelled"] as const;
export const foreignItemStates = ["not_required", "to_submit", "submitted", "overdue", "self_check"] as const;
export const chainKinds = ["direct", "subcontract"] as const;

export type OrgKind = (typeof orgKinds)[number];
export type OrgRole = (typeof orgRoles)[number];
export type DossierOutcome = (typeof dossierOutcomes)[number];
export type DossierState = (typeof dossierStates)[number];
export type BookingState = (typeof bookingStates)[number];
export type AgreementState = (typeof agreementStates)[number];
export type DocumentState = (typeof documentStates)[number];
export type CrewRequestState = (typeof crewRequestStates)[number];
export type ConnectionState = (typeof connectionStates)[number];
export type StandingAgreementState = (typeof standingAgreementStates)[number];
export type InquiryState = (typeof inquiryStates)[number];
export type ForeignItemState = (typeof foreignItemStates)[number];
export type ChainKind = (typeof chainKinds)[number];

// Not in the database: derived in the interface (KORDIS-COMPONENTS 3.3, 3.5 and 7.2).
export const inquiryAnswerStates = ["waiting", "assigned", "not_this_time", "lapsed"] as const;
export const personSteps = [
  "draft",
  "invited",
  "proposal",
  "proposal_back",
  "waiting_worker",
  "you_complete",
  "you_lock",
  "waiting_planner",
  "awaiting_signature",
  "complete",
  "declined",
  "cancelled",
] as const;
export const roadmapStages = ["available", "building", "next", "later"] as const;

export type InquiryAnswerState = (typeof inquiryAnswerStates)[number];
export type PersonStep = (typeof personSteps)[number];
export type RoadmapStage = (typeof roadmapStages)[number];

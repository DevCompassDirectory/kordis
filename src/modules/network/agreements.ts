// The data of the standing agreements of a relation (E12, F9, D5, ARCHITECTUUR 3.66). Read through
// connection_agreements and connection_agreement_states (0042_standing_agreements.sql). Proposing,
// answering and ending go through propose-terms, respond-to-terms and end-standing-agreement: a set of
// terms never changes, and the browser writes none of these rows itself.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { fromRow, toRow, type TermsRow } from "~/core/patterns/terms/termsSchema";
import type { TermsValues } from "~/core/patterns/types";
import type { Side } from "./network";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export type AgreementState = "draft" | "proposed" | "awaiting_signature" | "signed" | "ended";
export type ListState = "none" | "proposed" | "awaiting_signature" | "signed";

export interface OpenProposal {
  id: string;
  side: Side;
  proposedBy: string;
  proposedAt: string;
  note: string | null;
  /** This person may answer: he is on the other side. */
  mine: boolean;
  terms: TermsValues;
  /** What lay on the table before; null for the first proposal. */
  before: TermsValues | null;
}

export interface Agreement {
  id: string;
  name: string;
  state: AgreementState;
  effectiveFrom: string | null;
  signedAt: string | null;
  endedAt: string | null;
  endedReason: string | null;
  supersedesName: string | null;
  createdAt: string;
  terms: TermsValues | null;
  proposal: OpenProposal | null;
  proposals: number;
  /** Which side you are on this relation: only the company puts it up for signing (E12 4). */
  side: Side | null;
  /** The document to sign, from the moment it was put up (2.12). */
  signing: AgreementSigning | null;
  /** The work roles it holds for; empty is every role (ARCHITECTUUR 3.143). */
  workRoles: Array<{ id: string; name: string }>;
}

export interface AgreementSigning {
  documentId: string;
  state: "awaiting_signature" | "signed";
  myRequestId: string | null;
  signers: Array<{ requestId: string; name: string; signedAt: string | null }>;
}

const terms = (row: unknown): TermsValues | null => (row ? fromRow(row as TermsRow) : null);

interface ProposalRow {
  id: string;
  side: Side;
  proposed_by: string;
  proposed_at: string;
  note: string | null;
  mine: boolean;
  terms: TermsRow;
  before: TermsRow | null;
}

interface AgreementRow {
  id: string;
  name: string;
  state: AgreementState;
  effective_from: string | null;
  signed_at: string | null;
  ended_at: string | null;
  ended_reason: string | null;
  supersedes_name: string | null;
  created_at: string;
  terms: TermsRow | null;
  proposal: ProposalRow | null;
  proposals: number;
  side?: Side | null;
  work_roles?: Array<{ id: string; name: string }> | null;
  signing?: { document_id: string; state: "awaiting_signature" | "signed"; my_request_id: string | null; signers: Array<{ requestId: string; name: string; signedAt: string | null }> } | null;
}

export function toAgreement(a: AgreementRow): Agreement {
  return {
    id: a.id,
    name: a.name,
    state: a.state,
    effectiveFrom: a.effective_from,
    signedAt: a.signed_at,
    endedAt: a.ended_at,
    endedReason: a.ended_reason,
    supersedesName: a.supersedes_name,
    createdAt: a.created_at,
    terms: terms(a.terms),
    proposal: a.proposal
      ? {
          id: a.proposal.id,
          side: a.proposal.side,
          proposedBy: a.proposal.proposed_by,
          proposedAt: a.proposal.proposed_at,
          note: a.proposal.note,
          mine: a.proposal.mine,
          terms: fromRow(a.proposal.terms),
          before: terms(a.proposal.before),
        }
      : null,
    proposals: a.proposals,
    side: a.side ?? null,
    workRoles: a.work_roles ?? [],
    signing: a.signing
      ? { documentId: a.signing.document_id, state: a.signing.state, myRequestId: a.signing.my_request_id, signers: a.signing.signers ?? [] }
      : null,
  };
}

/** The agreements of one relation. A project lead gets an empty list. */
export async function fetchAgreements(connectionId: string): Promise<Agreement[]> {
  const { data, error } = await client().rpc("connection_agreements", { p_connection: connectionId });
  if (error) throw error;
  return ((data as unknown as AgreementRow[] | null) ?? []).map(toAgreement);
}

/** Per relation of this organisation the most advanced state, for the lists of E10 and F9. */
export async function fetchAgreementStates(orgId: string): Promise<Map<string, { state: ListState; count: number }>> {
  const { data, error } = await client().rpc("connection_agreement_states", { p_org: orgId });
  if (error) throw error;
  return new Map(
    (data ?? []).map((r: { connection_id: string; agreement_state: string; agreements: number }) => [
      r.connection_id,
      { state: r.agreement_state as ListState, count: r.agreements },
    ]),
  );
}

export interface ProposeInput {
  connectionId?: string;
  agreementId?: string;
  name?: string;
  effectiveFrom?: string;
  terms?: TermsValues;
  ownTermsId?: string;
  supersedesId?: string;
  note?: string;
  /** From the company side: the work roles it holds for. Empty is every role. */
  workRoleIds?: string[];
}

/** A new agreement, a counter on an open proposal, or the zzp'er's own terms. */
export async function proposeTerms(input: ProposeInput): Promise<FunctionResult<{ agreementId: string; proposalId: string }>> {
  const { terms: values, ...rest } = input;
  return callWithSession("propose-terms", { ...rest, ...(values ? { terms: toRow(values) } : {}) });
}

export async function respondToTerms(proposalId: string, action: "accept" | "decline"): Promise<FunctionResult<{ agreementId: string }>> {
  return callWithSession("respond-to-terms", { proposalId, action });
}

export async function endAgreement(agreementId: string): Promise<FunctionResult<{ agreementId: string }>> {
  return callWithSession("end-standing-agreement", { agreementId });
}

/** The first proposal that came with an invitation, as D5 shows it. */
export interface IntroTerms {
  agreementId: string;
  proposalId: string;
  name: string;
  effectiveFrom: string | null;
  terms: TermsValues;
}

export const introTerms = (raw: unknown): IntroTerms | null => {
  if (!raw) return null;
  const r = raw as { agreementId: string; proposalId: string; name: string; effectiveFrom: string | null; terms: TermsRow };
  return { ...r, terms: fromRow(r.terms) };
};

/** Klaarzetten om te tekenen (E12 4): the company side makes the document; both get a request. */
export function prepareAgreementSignature(agreementId: string) {
  return callWithSession<{ documentId: string; mailed: boolean }>("request-agreement-signature", { agreementId });
}

/** Intrekken while it waits for signatures: it can be put up again afterwards. */
export function withdrawAgreementDocument(documentId: string) {
  return callWithSession("withdraw-agreement", { documentId });
}

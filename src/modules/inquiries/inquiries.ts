// The inquiry, at both sides (E13, F7, F8, D4, DATABASE 5.10 and 16, ARCHITECTUUR 3.76 and 3.135). Read through
// inquiry_overview at the company, my_inquiries and my_inquiry at the zzp'er, and get-inquiry-by-token for the
// link. Since U.8 every inquiry belongs to a project: asking, what came back and the akkoord are in the asks
// module, answering is askAnswer.ts. The browser writes no state itself.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { today } from "~/core/i18n/format";
import { fromRow, type TermsRow } from "~/core/patterns/terms/termsSchema";
import type { TermsValues } from "~/core/patterns/types";
import type { InquiryState } from "~/core/status/enums";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

/** The functions of 0055 are not in the generated types until the migration is on the project. */
async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(name as never, args as never);
  if (error) throw error;
  return data as T;
}

export type Answer = "yes" | "partly" | "no";
export type Outcome = "assigned" | "not_this_time";

/** A line as both sides read it. On a shift line (P.11) the shift and its times; null on a day line or a period. */
export interface ItemBase {
  id: string;
  projectId: string;
  projectName: string;
  roleId: string;
  roleName: string;
  startsOn: string;
  endsOn: string;
  countryCode: string;
  place: string | null;
  projectStartsOn: string;
  shiftId?: string | null;
  shiftName?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
}

/** A line as the company reads it (inquiry_item_view): with how many it asks. */
export interface Item extends ItemBase {
  places: number;
  /** Only on a shift line: as places. */
  slotCount?: number | null;
  /** A shift removed after sending: the line can no longer be assigned (P.11). */
  removedAt?: string | null;
}

export interface Response {
  id: string;
  itemId: string;
  recipientId: string;
  answer: Answer;
  days: string[] | null;
  note: string | null;
  respondedAt: string;
  changedAt: string | null;
  validUntil: string | null;
  outcome: Outcome | null;
  decidedAt: string | null;
  agreementId: string | null;
  agreementName: string | null;
  proposedTerms: TermsValues | null;
  termsNote: string | null;
  /** A yes on other times in an inquiry of a project (U.5): his own start and end. */
  startsAt?: string | null;
  endsAt?: string | null;
  /** Lapsed because the company changed the shift after he answered (0105): he can answer again. */
  shiftChanged?: boolean;
  bookingId: string | null;
  bookingState: string | null;
}

function responseFrom(raw: Record<string, unknown> | null): Response | null {
  if (!raw) return null;
  const r = raw as unknown as Response & { proposedTerms: TermsRow | null };
  return { ...r, proposedTerms: r.proposedTerms ? fromRow(r.proposedTerms as TermsRow) : null };
}

// ------------------------------------------------------------------ E13
export interface InquiryRow {
  id: string;
  title: string | null;
  state: InquiryState;
  createdAt: string;
  sentAt: string | null;
  closedAt: string | null;
  feedbackBy: string;
  /** An inquiry of a project (J16): its row opens Uitvragen of that project. */
  projectId: string | null;
  lines: number;
  people: number;
  answered: number;
  places: number;
  assigned: number;
  toAssign: number;
  from: string | null;
  to: string | null;
}

export async function fetchInquiries(orgId: string): Promise<InquiryRow[]> {
  return (await rpc<InquiryRow[] | null>("inquiry_overview", { p_org: orgId })) ?? [];
}

export type CompanyTab = "draft" | "running" | "closed";

export function companyTab(row: Pick<InquiryRow, "state">): CompanyTab {
  return row.state === "draft" ? "draft" : row.state === "sent" ? "running" : "closed";
}

/** Past the date and not everything assigned: the yeses no longer hold, so it goes on top (E13 5). */
export function lapsedOpen(row: InquiryRow, now: Date = new Date()): boolean {
  return row.state === "sent" && row.feedbackBy < today(now) && row.assigned < row.places;
}


/** E13 5: an empty network goes first. Whether the company has no active relation yet. */
export async function fetchNetworkEmpty(orgId: string): Promise<boolean> {
  const { count, error } = await client()
    .from("connections")
    .select("id", { count: "exact", head: true })
    .eq("hiring_org_id", orgId)
    .eq("state", "active");
  if (error) throw error;
  return (count ?? 0) === 0;
}

// ------------------------------------------------------------------ F7
export interface MyInquiryRow {
  id: string;
  title: string | null;
  state: InquiryState;
  orgName: string;
  sentAt: string;
  feedbackBy: string;
  lines: number;
  projects: number;
  from: string | null;
  to: string | null;
  answered: number;
  assigned: number;
  notThisTime: number;
  open: number;
  holdUntil: string | null;
  /** An inquiry of a project (J16, 0105): its project and how his answers stand. */
  projectId?: string | null;
  projectName?: string | null;
  place?: string | null;
  yes?: number;
  no?: number;
  lapsed?: number;
  changed?: number;
}

export async function fetchMyInquiries(orgId: string): Promise<MyInquiryRow[]> {
  return (await rpc<MyInquiryRow[] | null>("my_inquiries", { p_org: orgId })) ?? [];
}

// ------------------------------------------------------------------ F8 and D4
export interface Agreement {
  id: string;
  name: string;
  from: string;
  /** Its terms, as the database gives them (0105). */
  terms?: TermsRow | null;
}

/** His view of a line: never how many are needed (D4 10). */
export interface MyItem extends ItemBase {
  agreements: Agreement[];
  response: Response | null;
  /**
   * Only in the app (F8): what clashes in his own diary. Never in the answer. A shift line is checked by its
   * times; own is the name of a calendar of his that is busy then (answer.agenda.own).
   */
  agenda?: { jobs: string[]; block: boolean; holds: string[]; own?: string | null };
}

export interface MyInquiry {
  id: string;
  title: string | null;
  message: string | null;
  state: InquiryState;
  sentAt: string;
  closedAt: string | null;
  feedbackBy: string;
  orgName: string;
  senderName: string | null;
  holdDays: number;
  holdUntil: string | null;
  /** Asked per shift or per day from Inhuur (P.11): one agreement per project, no Kan ik deels. */
  perShift?: boolean;
  /** An inquiry of a project (J16): answered per shift with Ja, Nee or other times (U.5). */
  projectId?: string | null;
  items: MyItem[];
}

type RawMyInquiry = Omit<MyInquiry, "items"> & { items: Array<Omit<MyItem, "response"> & { response: Record<string, unknown> | null }> };

export function myInquiryFrom(raw: RawMyInquiry): MyInquiry {
  return { ...raw, items: raw.items.map((it) => ({ ...it, response: responseFrom(it.response) })) };
}

export async function fetchMyInquiry(inquiryId: string): Promise<MyInquiry | null> {
  const raw = await rpc<RawMyInquiry | null>("my_inquiry", { p_inquiry: inquiryId });
  return raw ? myInquiryFrom(raw) : null;
}

export type InquiryLink =
  | { state: "open"; status: "ok" | "mine" | "wrong_account"; email: string; inquiryId: string | null; inquiry: MyInquiry }
  | { state: "expired" | "revoked"; inquiryId: string | null; orgName: string | null }
  | { state: "blocked" | "invalid" };

export async function viewInquiry(token: string): Promise<FunctionResult<InquiryLink>> {
  const result = await callWithSession<InquiryLink & { inquiry?: RawMyInquiry }>("get-inquiry-by-token", { token });
  if (!result.ok || result.data.state !== "open") return result as FunctionResult<InquiryLink>;
  return { ok: true, data: { ...result.data, inquiry: myInquiryFrom(result.data.inquiry as unknown as RawMyInquiry) } };
}

/** The project of an inquiry, for an address that was mailed (U.8). Null when it is not found or not his to read. */
export async function fetchInquiryProject(inquiryId: string): Promise<string | null> {
  const { data, error } = await client().from("inquiries").select("project_id").eq("id", inquiryId).maybeSingle();
  if (error) throw error;
  return (data as { project_id: string | null } | null)?.project_id ?? null;
}

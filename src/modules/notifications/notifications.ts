// Meldingen (G3) and Meldingsvoorkeuren (H5), step 3.3, ARCHITECTUUR 3.84. A notification holds a kind and a
// reference; notification_feed gives with it what the reader may see: the values of the sentence and where it
// leads. The sentence is made here, from the TEKSTEN keys. Pure functions, so the pages, the bell and their
// tests share them.
import { getSupabase } from "~/core/data/supabase";
import { formatDay, formatMomentDate, today } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { href } from "~/core/routing/paths";

export type NotificationGroup = "booking" | "dossier" | "network" | "inquiry" | "planning" | "messages" | "crew" | "account" | "deadline" | "signing";

export interface NotificationTarget {
  side?: "worker" | "hiring" | "signer" | "member" | "owner" | "supplier" | "messages";
  /** A conversation in Berichten (J8), with its kind. */
  conversationId?: string;
  kind?: "project" | "connection" | "colleague" | "supplier";
  bookingId?: string;
  projectId?: string;
  documentId?: string;
  dossierId?: string;
  connectionId?: string;
  inquiryId?: string;
  /** A relation with a crew supplier (J10), seen from side hiring or supplier. */
  supplierConnectionId?: string;
  agreementId?: string;
  /** A crew request, seen from the supplier (J12). */
  crewRequestId?: string;
  /** The step of the project: team is Inhuur (J2). */
  tab?: string;
  /** The day of a shift in the agenda (G1). */
  date?: string;
  /** The Planbord (J5), which comes with P.15. */
  board?: boolean;
  /** Terugblik on the job of bookingId (J9, P.16). */
  review?: boolean;
}

export interface NotificationItem {
  id: string;
  kind: string;
  group: NotificationGroup;
  createdAt: string;
  read: boolean;
  deadline: boolean;
  /** False when the reader may no longer see what it is about: then there are no values and no target. */
  ok: boolean;
  vars: Record<string, string>;
  target: NotificationTarget;
}

export interface OtherOrg {
  orgId: string;
  orgName: string;
}

export interface NotificationFeed {
  items: NotificationItem[];
  more: boolean;
  unread: number;
  otherOrgs: OtherOrg[];
}

export interface NotificationCount {
  unread: number;
  otherOrgs: OtherOrg[];
}

/**
 * The groups of H5 that can be turned off, in the order of the page: Planning and Crew leveren after Uitvraag and
 * before Account (H5 10), with Berichten between them since P.14 (TEKSTEN-APP-MPB 5). Crew leveren is there only for who supplies crew:
 * my_mail_preferences leaves it out otherwise, and so does fetchPreferences.
 */
export const mailGroups = ["booking", "dossier", "network", "inquiry", "planning", "messages", "crew", "account"] as const;
export type MailGroup = (typeof mailGroups)[number];
export type MailPreferences = Partial<Record<MailGroup, boolean>>;

/** The panel behind the bell shows the last ten (G3 3). */
export const panelSize = 10;
/** A page of G3. */
export const pageSize = 50;

async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const client = getSupabase();
  if (!client) throw new Error("no_client");
  const { data, error } = await client.rpc(name as never, args as never);
  if (error) throw error;
  return data as T;
}

export async function fetchFeed(orgId: string, options: { before?: string; unread?: boolean; limit?: number } = {}): Promise<NotificationFeed> {
  const feed = await rpc<NotificationFeed | null>("notification_feed", {
    p_org: orgId,
    p_before: options.before ?? null,
    p_unread: options.unread ?? false,
    p_limit: options.limit ?? pageSize,
  });
  if (!feed) throw new Error("no_feed");
  return feed;
}

export async function fetchCount(orgId: string): Promise<NotificationCount> {
  return (await rpc<NotificationCount | null>("notification_count", { p_org: orgId })) ?? { unread: 0, otherOrgs: [] };
}

/** One (id) or all of this company (no id). */
export async function markRead(orgId: string, id?: string): Promise<number> {
  return (await rpc<number | null>("mark_notifications_read", { p_org: orgId, p_id: id ?? null })) ?? 0;
}

export async function fetchPreferences(): Promise<MailPreferences> {
  const data = await rpc<Partial<MailPreferences> | null>("my_mail_preferences", {});
  return Object.fromEntries(
    mailGroups.filter((group) => group !== "crew" || typeof data?.crew === "boolean").map((group) => [group, data?.[group] ?? true]),
  ) as MailPreferences;
}

export async function savePreference(group: MailGroup, byEmail: boolean): Promise<void> {
  const saved = await rpc<boolean>("set_mail_preference", { p_group: group, p_by_email: byEmail });
  if (!saved) throw new Error("not_saved");
}

/** The query keys: the bell, the panel and the page, per company. */
export const notificationKeys = {
  all: ["notifications"] as const,
  count: (orgId: string | null) => ["notifications", "count", orgId] as const,
  feed: (orgId: string | null, unread: boolean) => ["notifications", "feed", orgId, unread] as const,
  panel: (orgId: string | null) => ["notifications", "panel", orgId] as const,
  preferences: ["notifications", "preferences"] as const,
};

type SentenceKey = TextKey & `notification.${string}`;

const sentences: Record<string, SentenceKey> = {
  job_invited: "notification.booking.invited",
  job_accepted: "notification.booking.accepted",
  job_declined: "notification.booking.declined",
  job_cancelled: "notification.booking.cancelled",
  job_withdrew: "notification.booking.withdrew",
  job_message: "notification.booking.message",
  job_reminder: "notification.booking.reminder",
  project_changed: "notification.project.changed",
  role_requirement_added: "notification.role.requirement",
  dossier_ready: "notification.dossier.ready",
  dossier_locked: "notification.dossier.locked",
  dossier_withdrawn: "notification.dossier.withdrawn",
  // Herinner {naam} on Dossiers (O.53b): to the party, about his people who still have to sign.
  dossier_documents_reminder: "notification.dossier.documentsReminder",
  signature_requested: "notification.signature.requested",
  document_signed: "notification.signature.signed",
  signature_declined: "notification.signature.declined",
  document_withdrawn: "notification.document.withdrawn",
  connection_invited: "notification.connection.invited",
  connection_accepted: "notification.connection.accepted",
  connection_declined: "notification.connection.declined",
  connection_ended: "notification.connection.ended",
  terms_proposed: "notification.terms.proposed",
  terms_agreed: "notification.terms.agreed",
  terms_declined: "notification.terms.declined",
  terms_signed: "notification.terms.signed",
  standing_ended: "notification.terms.ended",
  inquiry_received: "notification.inquiry.received",
  inquiry_answered: "notification.inquiry.answered",
  inquiry_assigned: "notification.inquiry.assigned",
  inquiry_not_this_time: "notification.inquiry.notThisTime",
  inquiry_closed: "notification.inquiry.closed",
  inquiry_cancelled: "notification.inquiry.cancelled",
  // The inquiry of a project (J16, TEKSTEN-MAILS 8c): the database gives these kinds for it (0103).
  ask_received: "notification.ask.received",
  ask_answered: "notification.ask.answered",
  ask_not_this_time: "notification.ask.notThisTime",
  ask_closed: "notification.ask.closed",
  ask_shift_changed: "notification.ask.shiftChanged",
  ask_shift_removed: "notification.ask.shiftRemoved",
  ask_lapsed: "notification.ask.lapsed",
  ask_lapsing: "notification.ask.lapsing",
  // A sent inquiry changed for him, or he was taken out of it (U.9): that line has no link.
  ask_changed: "notification.ask.changed",
  ask_removed: "notification.ask.removed",
  // Other terms at his answer: what the company decided, without the terms (O.49a).
  ask_terms_accepted: "notification.ask.termsAccepted",
  ask_terms_declined: "notification.ask.termsDeclined",
  deadline_certificate: "notification.deadline.certificate",
  deadline_certificate_other: "notification.deadline.certificateOther",
  deadline_intake: "notification.deadline.intake",
  deadline_abroad: "notification.deadline.abroad",
  deadline_abroad_other: "notification.deadline.abroadOther",
  deadline_inquiry: "notification.deadline.inquiry",
  deadline_response: "notification.deadline.response",
  deadline_dossier_open: "notification.deadline.dossierOpen",
  member_joined: "notification.account.memberJoined",
  member_role_changed: "notification.account.roleChanged",
  member_declined: "notification.account.memberDeclined",
  link_requested: "notification.account.linkRequested",
  terms_version: "notification.account.terms",
  export_ready: "notification.export.ready",
  copy_ready: "notification.copy.ready",
  // A crew supplier and the agreement (J10). Never a price or a surcharge.
  supplier_added: "notification.supplier.added",
  supplier_accepted: "notification.supplier.accepted",
  supplier_proposed: "notification.supplier.proposed",
  supplier_countered: "notification.supplier.countered",
  supplier_confirmed: "notification.supplier.confirmed",
  supplier_ending: "notification.supplier.ending",
  // Planning (TEKSTEN-APP-MPB 4): a medewerker or a crewlid in service, to the agenda; a zzp'er, to his job; who
  // plans, to Inhuur. {orgName} is who gave the shift: the company, or the supplier.
  shift_planned: "notification.shift.planned",
  shift_changed: "notification.shift.changed",
  shift_removed: "notification.shift.removed",
  planning_confirmed: "notification.planning.confirmed",
  shift_change_proposed: "notification.shift.changeProposed",
  shift_proposal_to_worker: "notification.shift.proposalToWorker",
  shift_proposal_accepted: "notification.shift.proposalAccepted",
  shift_proposal_declined: "notification.shift.proposalDeclined",
  shift_added: "notification.shift.added",
  shift_signed_off: "notification.shift.signedOff",
  shift_signed_off_crew: "notification.shift.signedOffCrew",
  // To a zzp'er about someone he took along (P.23), to his own job.
  shift_chain_signed_off: "notification.shift.chainSignedOff",
  shift_chain_removed: "notification.shift.chainRemoved",
  shift_proposal: "notification.shift.proposal",
  shift_times_declined: "notification.shift.timesDeclined",
  shift_no_answer: "notification.shift.noAnswer",
  staff_slots_opened: "notification.staff.slotsOpened",
  // A replacement proposed when signing off (3.139): to who plans, to Inplannen; in a chain to the zzp'er above
  // him, to his job (proposedChain); Dit keer niet to whoever proposed. Never his address.
  replacement_proposed: "notification.replacement.proposed",
  replacement_declined: "notification.replacement.declined",
  // A crew request: to the company that hires (Inhuur) and to the supplier (J12). Never a price, never a message.
  crew_request_names: "notification.crewRequest.names",
  crew_request_new_name: "notification.crewRequest.newName",
  crew_request_unfilled: "notification.crewRequest.unfilled",
  crew_request_declined: "notification.crewRequest.declined",
  crew_request_received: "notification.crewRequest.received",
  crew_request_more: "notification.crewRequest.more",
  crew_request_shift_changed: "notification.crewRequest.shiftChanged",
  crew_request_cancelled: "notification.crewRequest.cancelled",
  crew_request_slot_cancelled: "notification.crewRequest.slotCancelled",
  crew_request_name_returned: "notification.ask.nameReturned",
  crew_request_closed: "notification.ask.supplierClosed",
  // A zzp'er who said no to one or more shifts of the job the supplier gave him (0085): to the request (J12).
  crew_job_shifts_declined: "notification.crewRequest.jobShiftsDeclined",
  // Berichten (J8, P.14): never the text of a message. {name} is the other, as Berichten calls him.
  chat_new: "notification.chat.new",
  message_new: "notification.message.new",
  // Terugblik (J9, P.16): never what anyone chose or wrote (J9 8). {name} is the other.
  review_ask: "notification.review.ask",
  review_readable: "notification.review.readable",
};

/** The sentences with a count of shifts: _one and _other. */
const counted = new Set<string>(["shift_signed_off", "shift_signed_off_crew"]);

/** A day or a moment, the way the app writes a date. */
function asDate(value: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDay(value) : formatMomentDate(value);
}

export interface Sentence {
  key: TextKey;
  values: Record<string, string | number>;
}

/**
 * The sentence of a line, or the line that says it is gone. Values that need a text of their own (a role, a
 * country, an inquiry without a name) come in through `name`, so the caller passes its useText.
 */
export function sentenceOf(item: NotificationItem, name: (key: TextKey) => string): Sentence {
  const key = sentences[item.kind];
  if (!item.ok || !key) return { key: "notifications.gone", values: {} };
  // A proposal on a job reads differently from one for a standing agreement.
  const chosen: TextKey =
    item.kind === "terms_proposed" && item.target.bookingId
      ? "notification.booking.proposal"
      : item.kind === "replacement_proposed" && item.target.side === "worker"
        ? "notification.replacement.proposedChain"
        : key;
  const v = item.vars;
  const values: Record<string, string | number> = { ...v };
  if (counted.has(item.kind)) values.count = Math.max(1, Number(v.count ?? 1) || 1);
  if (v.date) values.date = asDate(v.date);
  if (v.role) values.role = name(`common.role.${v.role}` as TextKey).toLowerCase();
  if (v.countryCode) values.country = name(`common.country.${v.countryCode.toLowerCase()}` as TextKey);
  if (!v.inquiryName) values.inquiryName = name("notifications.unnamedInquiry");
  return { key: chosen, values };
}

/** Where a line leads, or null when it is gone or leads nowhere. */
export function targetOf(item: NotificationItem): string | null {
  if (!item.ok) return null;
  const t = item.target;
  const worker = t.side === "worker";
  switch (item.kind) {
    case "deadline_certificate":
      return href("passport");
    case "deadline_intake":
      return href("intake");
    case "deadline_certificate_other":
    case "deadline_dossier_open":
      return t.projectId ? href("projectDossiers", { id: t.projectId }) : null;
    case "deadline_abroad":
    case "deadline_abroad_other":
      if (worker && t.bookingId) return href("job", { id: t.bookingId });
      return t.projectId ? `${href("projectDossiers", { id: t.projectId })}#buitenland` : null;
    case "export_ready":
      return `${href("dossiers")}?export=ready`;
    case "copy_ready":
      return href("settingsPrivacy");
    case "member_declined":
    case "link_requested":
    case "member_joined":
      return href("settingsTeam");
    case "member_role_changed":
      return href("start");
  }
  // Berichten (J8): the chat by its project, which works for everyone; a person or a company by the conversation.
  if (t.side === "messages") {
    if (t.kind === "project") return t.projectId ? href("conversation", { soort: "project", id: t.projectId }) : href("messages");
    if (!t.conversationId) return href("messages");
    return href("conversation", { soort: t.kind === "supplier" ? "bedrijf" : "persoon", id: t.conversationId });
  }
  // Terugblik (J9): the job, on both sides.
  if (t.review) return t.bookingId ? href("review", { id: t.bookingId }) : href("reviews");
  // A crew request at the supplier (J12), also the job of a zzp'er he hired for it.
  if (t.crewRequestId) return href("crewRequest", { id: t.crewRequestId });
  if (t.board) return href("projects");
  // A crew supplier (J10): the company to Mijn leveranciers, the supplier to Mijn opdrachtgevers, with the agreement
  // open when the line is about one.
  if (t.supplierConnectionId) {
    const query = new URLSearchParams();
    if (t.side === "supplier") query.set("tab", "opdrachtgevers");
    if (t.agreementId) query.set("afspraak", t.agreementId);
    const search = query.toString();
    return `${href("networkSuppliers")}${search ? `?${search}` : ""}`;
  }
  if (item.kind === "signature_requested") return t.documentId ? href("signingDocument", { id: t.documentId }) : href("signing");
  if (t.inquiryId) return worker ? href("myInquiry", { id: t.inquiryId }) : href("inquiry", { id: t.inquiryId });
  if (t.connectionId && !t.projectId) return worker ? href("client", { id: t.connectionId }) : href("networkPerson", { id: t.connectionId });
  if (t.dossierId && !worker) return href("dossier", { id: t.dossierId });
  if (t.documentId && t.projectId) return `${href("projectDossiers", { id: t.projectId })}#documenten`;
  if (worker && t.bookingId) return href("job", { id: t.bookingId });
  if (t.projectId) {
    if (t.bookingId) return `${href("projectTeam", { id: t.projectId })}?persoon=${t.bookingId}`;
    // What a supplier answers to a request waits in Uitvragen, where the request was made (P.24).
    if (askAnswers.has(item.kind) || t.tab === "ask") return href("projectAsk", { id: t.projectId });
    return t.tab === "team" ? href("projectTeam", { id: t.projectId }) : href("project", { id: t.projectId });
  }
  if (t.side === "member") return href("agenda");
  return null;
}

const askAnswers = new Set(["crew_request_names", "crew_request_new_name", "crew_request_unfilled", "crew_request_declined"]);

/** The day of a moment in the time zone of the user, as 2026-12-24. */
export function dayOf(moment: string): string {
  return today(new Date(moment));
}

export interface DayGroup {
  day: string;
  items: NotificationItem[];
}

/** G3 3: newest first, per day. */
export function groupByDay(items: NotificationItem[]): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const item of items) {
    const day = dayOf(item.createdAt);
    const last = groups.at(-1);
    if (last && last.day === day) last.items.push(item);
    else groups.push({ day, items: [item] });
  }
  return groups;
}

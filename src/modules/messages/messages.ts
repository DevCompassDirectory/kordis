// Berichten (J8) and the chat of a project (J4), step P.14, ARCHITECTUUR 3.110. Reading, marking as read and muting
// are plain functions with auth.uid() (0069, 0086); starting and writing go through the edge functions
// start-conversation and post-conversation-message. The messages of a job stay booking_messages, with
// booking_messages_for and post-booking-message (ARCHITECTUUR 3.69). Nothing of this reaches a dossier.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { href } from "~/core/routing/paths";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

// One small helper for the RPCs of this module, which all return jsonb; the shape is parsed below (as in notifications.ts).
async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(name as never, args as never);
  if (error) throw error;
  return data as T;
}

export type ConversationKind = "project" | "connection" | "colleague" | "supplier";
export type ClosedReason = "archived" | "connection_ended" | "colleague_gone" | "supplier_ended";
/** The part of the address /berichten/:soort/:id (J8). These words never change: they go in mails. */
export type Soort = "project" | "klus" | "persoon" | "bedrijf";
export const soorten: readonly Soort[] = ["project", "klus", "persoon", "bedrijf"];
export const isSoort = (value: string | undefined): value is Soort => soorten.includes(value as Soort);

/** One line of Berichten (my_conversations). */
export interface ConversationItem {
  kind: ConversationKind | "job";
  /** The conversation, or for a job the booking. */
  id: string;
  projectId: string | null;
  projectName: string | null;
  name: string;
  otherProfileId: string | null;
  otherOrgId: string | null;
  jobState: string | null;
  lastBody: string | null;
  lastMine: boolean;
  lastAt: string | null;
  unread: number;
  muted: boolean;
  closed: ClosedReason | null;
}

type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : null);

export function itemFrom(raw: Raw): ConversationItem {
  return {
    kind: (str(raw.kind) ?? "project") as ConversationItem["kind"],
    id: str(raw.id) ?? "",
    projectId: str(raw.projectId),
    projectName: str(raw.projectName),
    name: str(raw.name) ?? "",
    otherProfileId: str(raw.otherProfileId),
    otherOrgId: str(raw.otherOrgId),
    jobState: str(raw.jobState),
    lastBody: str(raw.lastBody),
    lastMine: raw.lastMine === true,
    lastAt: str(raw.lastAt),
    unread: Number(raw.unread ?? 0) || 0,
    muted: raw.muted === true,
    closed: (str(raw.closed) as ClosedReason | null) ?? null,
  };
}

/** The soort in the address of a line: a project chat by its project, a job by its booking, the rest by the conversation. */
export function soortOf(kind: ConversationItem["kind"]): Soort {
  if (kind === "project") return "project";
  if (kind === "job") return "klus";
  if (kind === "supplier") return "bedrijf";
  return "persoon";
}

/** The address of a line in Berichten. */
export function itemHref(item: Pick<ConversationItem, "kind" | "id" | "projectId">): string {
  const soort = soortOf(item.kind);
  return href("conversation", { soort, id: soort === "project" ? (item.projectId ?? item.id) : item.id });
}

export async function fetchConversations(orgId: string): Promise<ConversationItem[]> {
  const data = await rpc<Raw[] | null>("my_conversations", { p_org: orgId });
  if (data === null) throw new Error("not_member");
  return (Array.isArray(data) ? data : []).map(itemFrom);
}

export interface UnreadCount {
  orgId: string;
  orgName: string;
  count: number;
}

/** Per company of the reader: how many conversations have something unread that he did not mute (J8 2). */
export async function fetchUnread(): Promise<UnreadCount[]> {
  const data = await rpc<Raw[] | null>("my_conversations_unread", {});
  return (Array.isArray(data) ? data : []).map((r) => ({ orgId: str(r.orgId) ?? "", orgName: str(r.orgName) ?? "", count: Number(r.count ?? 0) || 0 }));
}

export interface ConversationMessage {
  id: string;
  body: string;
  createdAt: string;
  mine: boolean;
  senderName: string;
  senderRole: "owner" | "planner" | "project_lead" | null;
  senderOrgName: string | null;
}

export interface Reader {
  profileId: string;
  name: string;
  group: "org" | "employees" | "workers" | "suppliers";
  /** The company: of the reader's own company and of a supplier (0144). */
  orgName: string | null;
  orgId: string | null;
  /** For group org the role in the company (owner, planner, project_lead); else the role on the project, or null. */
  role: string | null;
  /** Someone of the company, or who manages a supplier; false for his crew and for a zzp'er. */
  lead: boolean;
}

/** One open conversation (conversation_messages_for). */
export interface Conversation {
  id: string;
  kind: ConversationKind;
  projectId: string | null;
  projectName: string | null;
  name: string;
  side: "org" | "person" | "hiring" | "supplier" | null;
  orgName: string;
  closed: ClosedReason | null;
  canWrite: boolean;
  muted: boolean;
  readUntil: string | null;
  readerCount: number;
  /** Only for who manages the project (owner, planner, project lead). */
  readers: Reader[] | null;
  messages: ConversationMessage[];
}

export function conversationFrom(raw: Raw): Conversation {
  const messages = Array.isArray(raw.messages) ? (raw.messages as Raw[]) : [];
  const readers = Array.isArray(raw.readers) ? (raw.readers as Raw[]) : null;
  return {
    id: str(raw.id) ?? "",
    kind: (str(raw.kind) ?? "project") as ConversationKind,
    projectId: str(raw.projectId),
    projectName: str(raw.projectName),
    name: str(raw.name) ?? "",
    side: (str(raw.side) as Conversation["side"]) ?? null,
    orgName: str(raw.orgName) ?? "",
    closed: (str(raw.closed) as ClosedReason | null) ?? null,
    canWrite: raw.canWrite === true,
    muted: raw.muted === true,
    readUntil: str(raw.readUntil),
    readerCount: Number(raw.readerCount ?? 0) || 0,
    readers: readers
      ? readers.map((r) => ({
          profileId: str(r.profileId) ?? "",
          name: str(r.name) ?? "",
          group: (str(r.group) ?? "org") as Reader["group"],
          orgName: str(r.orgName),
          orgId: str(r.orgId),
          role: str(r.role),
          // Before 0144 there is no lead: the company counts as lead, a supplier too, as the old readers were.
          lead: typeof r.lead === "boolean" ? r.lead : str(r.group) !== "workers" && str(r.group) !== "employees",
        }))
      : null,
    messages: messages.map((m) => ({
      id: str(m.id) ?? "",
      body: str(m.body) ?? "",
      createdAt: str(m.createdAt) ?? "",
      mine: m.mine === true,
      senderName: str(m.senderName) ?? "",
      senderRole: (str(m.senderRole) as ConversationMessage["senderRole"]) ?? null,
      senderOrgName: str(m.senderOrgName),
    })),
  };
}

/** Null when he may not read it: common.error.notFound. */
export async function fetchConversation(conversationId: string): Promise<Conversation | null> {
  const data = await rpc<Raw | null>("conversation_messages_for", { p_conversation: conversationId });
  return data ? conversationFrom(data) : null;
}

/** The chat of a project: every project has one from the start (0069). Null when he does not read it. */
export async function projectConversationId(projectId: string): Promise<string | null> {
  const { data, error } = await client().from("conversations").select("id").eq("kind", "project").eq("project_id", projectId).maybeSingle();
  if (error) throw error;
  return (data as { id: string } | null)?.id ?? null;
}

export async function fetchProjectChat(projectId: string): Promise<Conversation | null> {
  const id = await projectConversationId(projectId);
  return id ? fetchConversation(id) : null;
}

export type Target = { conversationId: string } | { bookingId: string };
const targetArgs = (target: Target) =>
  "conversationId" in target ? { p_conversation: target.conversationId, p_booking: null } : { p_conversation: null, p_booking: target.bookingId };

/** Up to the newest message. Not a transition of a state: a plain function (0069). */
export async function markRead(target: Target): Promise<void> {
  await rpc<string>("mark_conversation_read", targetArgs(target));
}

export async function setMuted(target: Target, muted: boolean): Promise<boolean> {
  return (await rpc<string>("set_conversation_muted", { ...targetArgs(target), p_muted: muted })) === "ok";
}

export async function postConversationMessage(conversationId: string, body: string): Promise<FunctionResult<{ conversationId: string; messageId: string }>> {
  return callWithSession("post-conversation-message", { conversationId, body: body.trim() });
}

export type StartKind = "connection" | "colleague" | "supplier";

/** Opens the conversation there is, or starts it (start-conversation). */
export async function startConversation(orgId: string, kind: StartKind, withId: string): Promise<FunctionResult<{ conversationId: string; created: boolean }>> {
  return callWithSession("start-conversation", { orgId, kind, withId });
}

/** The address of a conversation with a person or a company. */
export const conversationHref = (kind: StartKind, conversationId: string) =>
  href("conversation", { soort: kind === "supplier" ? "bedrijf" : "persoon", id: conversationId });

// ------------------------------------------------------------------ the messages of a job (booking_messages)
export interface JobMessages {
  messages: ConversationMessage[];
  readUntil: string | null;
  muted: boolean;
}

/** Null when he may not read the job (booking_messages_for gives null): the page says it is not there. */
export async function fetchJobMessages(bookingId: string): Promise<JobMessages | null> {
  const { data, error } = await client().rpc("booking_messages_for", { p_booking: bookingId });
  if (error) throw error;
  if (!Array.isArray(data)) return null;
  const rows = data as unknown as Raw[];
  const read = await client().from("conversation_reads").select("read_until, muted").eq("booking_id", bookingId).maybeSingle();
  const r = (read.data as { read_until: string | null; muted: boolean } | null) ?? null;
  return {
    messages: rows.map((m) => ({
      id: str(m.id) ?? "",
      body: str(m.body) ?? "",
      createdAt: str(m.createdAt) ?? "",
      mine: m.mine === true,
      senderName: str(m.senderName) ?? "",
      senderRole: null,
      senderOrgName: null,
    })),
    readUntil: r?.read_until ?? null,
    muted: r?.muted === true,
  };
}

export async function postJobMessage(bookingId: string, body: string): Promise<FunctionResult<{ bookingId: string }>> {
  return callWithSession("post-booking-message", { bookingId, body: body.trim() });
}

// ------------------------------------------------------------------ Nieuw bericht (conversation_contacts)
export interface Contact {
  kind: StartKind;
  withId: string;
  name: string;
  conversationId: string | null;
  relation?: "supplier" | "client";
}

export interface Contacts {
  people: Contact[];
  companies: Contact[];
  clients: Contact[];
  colleagues: Contact[];
}

export async function fetchContacts(orgId: string): Promise<Contacts> {
  const data = await rpc<Record<string, Raw[]> | null>("conversation_contacts", { p_org: orgId });
  const list = (key: keyof Contacts): Contact[] =>
    (Array.isArray(data?.[key]) ? data![key]! : []).map((c) => ({
      kind: (str(c.kind) ?? "connection") as StartKind,
      withId: str(c.withId) ?? "",
      name: str(c.name) ?? "",
      conversationId: str(c.conversationId),
      ...(str(c.relation) ? { relation: str(c.relation) as "supplier" | "client" } : {}),
    }));
  return { people: list("people"), companies: list("companies"), clients: list("clients"), colleagues: list("colleagues") };
}

/** The relation behind a page of the network (E12, F9): who the company is and who the person. */
export async function connectionParties(connectionId: string): Promise<{ hiringOrgId: string; workerProfileId: string } | null> {
  const { data, error } = await client().from("connections").select("hiring_org_id, worker_profile_id").eq("id", connectionId).maybeSingle();
  if (error) throw error;
  const row = data as { hiring_org_id: string | null; worker_profile_id: string | null } | null;
  return row?.hiring_org_id && row.worker_profile_id ? { hiringOrgId: row.hiring_org_id, workerProfileId: row.worker_profile_id } : null;
}

// ------------------------------------------------------------------ live
type Channel = { on: (event: string, filter: Record<string, string>, callback: () => void) => Channel; subscribe: () => unknown };

/**
 * A new message while he looks stands there at once (J4 5, J8 5): Realtime row changes on conversation_messages for
 * this conversation (ARCHITECTUUR 3.91); the reading is the function again, under his rights.
 */
export function watchConversation(conversationId: string, onChange: () => void): () => void {
  const c = getSupabase() as unknown as { channel?: (name: string) => Channel; removeChannel?: (channel: unknown) => unknown } | null;
  if (!c?.channel) return () => undefined;
  const channel = c
    .channel(`conversation-${conversationId}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "conversation_messages", filter: `conversation_id=eq.${conversationId}` }, onChange)
    .subscribe();
  return () => void c.removeChannel?.(channel);
}

export const messagesKeys = {
  all: ["messages"] as const,
  list: (orgId: string | null) => ["messages", "list", orgId] as const,
  unread: ["messages", "unread"] as const,
  conversation: (id: string) => ["messages", "conversation", id] as const,
  projectChat: (projectId: string) => ["messages", "projectChat", projectId] as const,
  job: (bookingId: string) => ["messages", "job", bookingId] as const,
  contacts: (orgId: string | null) => ["messages", "contacts", orgId] as const,
};

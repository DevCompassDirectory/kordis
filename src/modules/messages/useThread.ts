// One open conversation, whatever its soort (J4, J8): what it is called, where it belongs, its rule, its messages and
// its field. A project chat, a conversation with a person or a company read conversation_messages_for; the messages of
// a job read booking_messages_for and write through post-booking-message, as on F4 (ARCHITECTUUR 3.69).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import type { TextFunction } from "~/core/i18n/useText";
import type { ThreadMessage } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import {
  type ClosedReason,
  type Conversation,
  type ConversationItem,
  type ConversationMessage,
  fetchConversation,
  fetchJobMessages,
  fetchProjectChat,
  markRead,
  messagesKeys,
  postConversationMessage,
  postJobMessage,
  type Soort,
  type Target,
  watchConversation,
} from "~/modules/messages/messages";

export interface ThreadModel {
  /** Keys the thread, so the line Nieuwe berichten is set again for another conversation. */
  key: string;
  space: "chat" | "messages";
  kind: Conversation["kind"] | "job";
  title: string;
  projectId: string | null;
  projectName: string | null;
  /** The other, as Berichten calls him. */
  name: string;
  messages: ThreadMessage[];
  lastReadAt: string | null;
  muted: boolean;
  /** Null when he can write. */
  closed: string | null;
  rules: string[];
  fieldLabel: string;
  empty?: string;
  readers: { count: number; names: Conversation["readers"]; projectName: string } | null;
  /** Only for owner, planner and project lead: zzp'ers lees mee (chat.rule.company). */
  manager: boolean;
  target: Target;
  job: JobFacts | null;
  conversation: Conversation | null;
}

export interface JobFacts {
  bookingId: string;
  projectId: string | null;
  /** The company that hires him reads it as hiring; he reads it as worker. */
  side: "hiring" | "worker";
  state: string | null;
  /** A job of a zzp'er a crew supplier hired for a request: the supplier finds it at the request (J12). */
  crewRequestId: string | null;
}

const asThread = (m: ConversationMessage): ThreadMessage => ({
  id: m.id,
  body: m.body,
  sentAt: m.createdAt,
  own: m.mine,
  name: m.senderName,
  role: m.senderRole,
  orgName: m.senderOrgName,
});

async function fetchJobFacts(bookingId: string, orgId: string): Promise<JobFacts | null> {
  const client = getSupabase();
  if (!client) return null;
  const { data } = await client.from("bookings").select("hiring_org_id, project_id, state, crew_request_id").eq("id", bookingId).maybeSingle();
  const row = data as { hiring_org_id: string; project_id: string; state: string; crew_request_id: string | null } | null;
  if (!row) return null;
  return {
    bookingId,
    projectId: row.project_id,
    side: row.hiring_org_id === orgId ? "hiring" : "worker",
    state: row.state,
    crewRequestId: row.crew_request_id ?? null,
  };
}

/** Why nobody writes here any more (TEKSTEN-APP-MPB 1 and 2). */
export function closedText(reason: ClosedReason | null, c: Pick<Conversation, "name" | "orgName">, text: TextFunction): string | null {
  switch (reason) {
    case "archived":
      return text("chat.archived");
    case "connection_ended":
      return text("messages.closed.connection", { name: c.name });
    case "colleague_gone":
      return text("messages.closed.colleague", { name: c.name, orgName: c.orgName });
    case "supplier_ended":
      return text("messages.closed.supplier", { orgName: c.name });
    default:
      return null;
  }
}

/** Which rule stands with which conversation (TEKSTEN-APP-MPB 2). */
export function rulesOf(c: Conversation, text: TextFunction): string[] {
  switch (c.kind) {
    case "project":
      return [text("chat.rule"), ...(c.readers !== null ? [text("chat.rule.company")] : [])];
    case "connection":
      return [
        text("messages.rule.worker"),
        text("messages.rule.agreement"),
        c.side === "person" ? text("messages.readers.otherOrg", { orgName: c.name }) : text("messages.readers.ownOrg", { orgName: c.orgName }),
      ];
    case "supplier":
      return [text("messages.rule.supplier"), text("messages.readers.orgs")];
    case "colleague":
      return [text("messages.readers.colleagues"), text("messages.rule.dossier")];
  }
}

export function sendError(result: FunctionResult<unknown>, space: "chat" | "messages", text: TextFunction): true | string {
  if (result.ok) return true;
  const e = result.error;
  if (e.code === "rate_limited") return text("common.error.tooMany", { minutes: e.minutes ?? 60 });
  if (e.code === "not_found") return text("common.error.notFound");
  if (e.code === "invalid_input") return text(`${space}.error.long`);
  return text(`${space}.error.failed`);
}

/** Reads the conversation, marks it read, and listens for new messages while it is open. */
export function useThread(soort: Soort, id: string, orgId: string | null, text: TextFunction, item?: ConversationItem | null) {
  const queryClient = useQueryClient();
  const job = soort === "klus";
  const conversation = useQuery({
    queryKey: soort === "project" ? messagesKeys.projectChat(id) : messagesKeys.conversation(id),
    queryFn: () => (soort === "project" ? fetchProjectChat(id) : fetchConversation(id)),
    enabled: !job && id !== "",
  });
  const jobMessages = useQuery({ queryKey: messagesKeys.job(id), queryFn: () => fetchJobMessages(id), enabled: job && id !== "" });
  const jobFacts = useQuery({ queryKey: ["messages", "jobFacts", id, orgId], queryFn: () => fetchJobFacts(id, orgId!), enabled: job && orgId !== null });

  const c = conversation.data ?? null;
  const conversationId = c?.id ?? null;
  const newest = job ? jobMessages.data?.messages.at(-1)?.id : c?.messages.at(-1)?.id;

  // Opening marks it read up to the newest message; so does a new message while it is open.
  useEffect(() => {
    const target: Target | null = job ? (jobMessages.data ? { bookingId: id } : null) : conversationId ? { conversationId } : null;
    if (!target) return;
    void markRead(target)
      .then(() => {
        void queryClient.invalidateQueries({ queryKey: messagesKeys.unread });
        void queryClient.invalidateQueries({ queryKey: ["messages", "list"] });
      })
      .catch(() => undefined);
  }, [job, id, conversationId, newest, jobMessages.data, queryClient]);

  useEffect(() => {
    if (!conversationId) return;
    return watchConversation(conversationId, () => void conversation.refetch());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  const query = job ? jobMessages : conversation;
  let model: ThreadModel | null = null;
  if (job && jobMessages.data) {
    const facts = jobFacts.data ?? null;
    const name = item?.name ?? "";
    const projectName = item?.projectName ?? null;
    const state = facts?.state ?? item?.jobState ?? null;
    model = {
      key: `klus-${id}`,
      space: "messages",
      kind: "job",
      title: item ? text("messages.item.job", { name, projectName: projectName ?? "" }) : text("messages.kind.job"),
      projectId: facts?.projectId ?? item?.projectId ?? null,
      projectName,
      name,
      messages: jobMessages.data.messages.map(asThread),
      lastReadAt: jobMessages.data.readUntil,
      muted: jobMessages.data.muted,
      closed: state === "cancelled" ? text("messages.job.cancelled") : state === "declined" ? text("messages.job.declined") : null,
      rules: [text("messages.rule.worker")],
      // The kind is for the title only; the field has the name, else the label without one.
      fieldLabel: name ? text("messages.field.label", { name }) : text("messages.field.labelPlain"),
      readers: null,
      manager: false,
      target: { bookingId: id },
      job: facts,
      conversation: null,
    };
  } else if (!job && c) {
    const space = c.kind === "project" ? "chat" : "messages";
    model = {
      key: `${c.kind}-${c.id}`,
      space,
      kind: c.kind,
      title: c.kind === "project" ? text("chat.name", { projectName: c.projectName ?? c.name }) : c.name,
      projectId: c.projectId,
      projectName: c.projectName,
      name: c.name,
      messages: c.messages.map(asThread),
      lastReadAt: c.readUntil,
      muted: c.muted,
      closed: c.canWrite ? null : (closedText(c.closed, c, text) ?? text("common.error.notFound")),
      rules: rulesOf(c, text),
      fieldLabel: c.kind === "project" ? text("chat.field.label") : text("messages.field.label", { name: c.name }),
      empty: c.kind === "project" ? text("chat.empty") : undefined,
      readers: c.kind === "project" ? { count: c.readerCount, names: c.readers, projectName: c.projectName ?? c.name } : null,
      manager: c.readers !== null,
      target: { conversationId: c.id },
      job: null,
      conversation: c,
    };
  }

  /** True when it is sent; else the text that says why not, while what he typed stays. */
  async function send(body: string): Promise<true | string> {
    if (!model) return text("messages.error.failed");
    const space = model.space;
    const result = "bookingId" in model.target ? await postJobMessage(model.target.bookingId, body) : await postConversationMessage(model.target.conversationId, body);
    if (result.ok) {
      await query.refetch();
      return true;
    }
    // Closed in between: read it again, so the page says why.
    if (result.error.code === "locked") void query.refetch();
    return sendError(result, space, text);
  }

  return {
    model,
    /** Null after loading: he may not read it (common.error.notFound). */
    missing: query.isSuccess && (job ? jobMessages.data === null : c === null),
    isError: query.isError,
    isPending: query.isPending,
    retry: () => void query.refetch(),
    send,
  };
}

/** Where a conversation belongs (J8 4 Naar de plek), or null when there is no page for him. */
export function placeOf(model: ThreadModel, text: TextFunction): { label: string; href: string } | null {
  if (model.kind === "project" && model.projectId && model.manager) return { label: text("messages.goTo.project"), href: href("projectChat", { id: model.projectId }) };
  if (model.kind === "job" && model.job) {
    if (model.job.side === "worker") return { label: text("messages.goTo.job"), href: href("job", { id: model.job.bookingId }) };
    if (model.job.crewRequestId) return { label: text("messages.goTo.job"), href: href("crewRequest", { id: model.job.crewRequestId }) };
    if (model.job.projectId) return { label: text("messages.goTo.job"), href: `${href("projectTeam", { id: model.job.projectId })}?persoon=${model.job.bookingId}` };
  }
  if (model.kind === "supplier" && model.conversation) {
    const clients = model.conversation.side === "supplier";
    return { label: text("messages.goTo.supplier", { orgName: model.name }), href: `${href("networkSuppliers")}${clients ? "?tab=opdrachtgevers" : ""}` };
  }
  return null;
}

/**
 * The page of the person or the colleague (E12, F9, J6), found through the relation; null when there is none for him.
 * A colleague only for the owner and the planners, and only when he is an employee: J6 Eigen personeel is theirs.
 */
export function usePersonPlace(
  model: ThreadModel | null,
  item: ConversationItem | null | undefined,
  orgId: string | null,
  text: TextFunction,
  readerRole: string | null = null,
) {
  const kind = model?.kind;
  const side = model?.conversation?.side ?? null;
  const other = item?.otherProfileId ?? null;
  const otherOrg = item?.otherOrgId ?? null;
  const staff = readerRole === "owner" || readerRole === "planner";
  const enabled =
    orgId !== null && ((kind === "connection" && (side === "person" ? otherOrg !== null : other !== null)) || (kind === "colleague" && other !== null && staff));
  const place = useQuery({
    queryKey: ["messages", "place", kind, side, other, otherOrg, orgId, staff],
    enabled,
    queryFn: async (): Promise<{ label: string; href: string } | null> => {
      const client = getSupabase();
      if (!client || !model) return null;
      if (kind === "colleague") {
        const { data } = await client.from("org_members").select("id, role").eq("org_id", orgId!).eq("profile_id", other!).maybeSingle();
        const row = data as { id: string; role: string } | null;
        const id = row?.role === "employee" ? row.id : null;
        return id ? { label: text("messages.goTo.person", { name: model.name }), href: `${href("networkStaff")}?medewerker=${id}` } : null;
      }
      const query = client.from("connections").select("id").eq("state", "active");
      const { data } = side === "person" ? await query.eq("hiring_org_id", otherOrg!).eq("worker_org_id", orgId!).maybeSingle() : await query.eq("hiring_org_id", orgId!).eq("worker_profile_id", other!).maybeSingle();
      const id = (data as { id: string } | null)?.id;
      if (!id) return null;
      return { label: text("messages.goTo.person", { name: model.name }), href: side === "person" ? href("client", { id }) : href("networkPerson", { id }) };
    },
  });
  return place.data ?? null;
}

// The list of Berichten and the number in the menu (J8 2). A message_new or chat_new signal reads both again (Signals,
// ARCHITECTUUR 3.87); every five minutes the number asks again, in case a signal did not arrive.
import { useQuery } from "@tanstack/react-query";
import { fetchConversations, fetchUnread, messagesKeys } from "~/modules/messages/messages";

export const unreadRefreshMs = 5 * 60_000;

export function useConversations(orgId: string | null) {
  return useQuery({ queryKey: messagesKeys.list(orgId), queryFn: () => fetchConversations(orgId!), enabled: orgId !== null });
}

export function useUnread(enabled = true) {
  return useQuery({ queryKey: messagesKeys.unread, queryFn: fetchUnread, enabled, refetchInterval: unreadRefreshMs });
}

/** The number by Berichten for the company you work for, and the other companies with something unread. */
export function useMessagesCount(orgId: string | null) {
  const unread = useUnread(orgId !== null);
  const rows = unread.data ?? [];
  return {
    count: rows.find((r) => r.orgId === orgId)?.count ?? 0,
    otherOrgs: rows.filter((r) => r.orgId !== orgId && r.count > 0),
  };
}

/** The unread of the chat of one project, for the tab Chat (E4 3). */
export function useProjectChatUnread(orgId: string | null, projectId: string | null): number {
  const list = useConversations(projectId ? orgId : null);
  return list.data?.find((i) => i.kind === "project" && i.projectId === projectId)?.unread ?? 0;
}

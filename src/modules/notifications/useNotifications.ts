// The queries of the bell, the panel and G3, and marking read. A new notification comes at once with a signal
// (step 3.5, ARCHITECTUUR 3.87); every five minutes the count asks again, in case a signal did not arrive.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchCount, markRead, notificationKeys } from "~/modules/notifications/notifications";

export const countRefreshMs = 5 * 60_000;

export function useNotificationCount(orgId: string | null) {
  return useQuery({
    queryKey: notificationKeys.count(orgId),
    queryFn: () => fetchCount(orgId!),
    enabled: orgId !== null,
    refetchInterval: countRefreshMs,
  });
}

/** Opening one (with an id) or Alles gelezen (without): afterwards the bell, the panel and G3 ask again. */
export function useMarkRead(orgId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id?: string) => markRead(orgId!, id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}

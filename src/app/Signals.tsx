// Listening in the app (ARCHITECTUUR 3.87): on your own channel, and on the channel of the company when you
// are its owner or planner (DATABASE 10.5). A signal carries nothing, so on any signal what is on the
// screen reads again with your own rights: the bell, the numbers in the menu and the page that is open.
// Queries that are not on the screen only become stale, and read again when they are used.
import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import type { OrgRole } from "~/core/status/enums";
import { useSignal } from "~/core/data/signals";

export function Signals({ profileId, orgId, role }: { profileId: string | null; orgId: string; role: OrgRole }) {
  const queryClient = useQueryClient();
  const refresh = useCallback(() => void queryClient.invalidateQueries(), [queryClient]);
  useSignal(profileId ? `profile:${profileId}` : null, refresh);
  useSignal(role === "owner" || role === "planner" ? `org:${orgId}` : null, refresh);
  return null;
}

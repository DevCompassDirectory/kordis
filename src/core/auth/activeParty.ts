// The company you work for right now (COMPONENTS 5.4, ARCHITECTUUR 3.4 and 3.36). The app follows that
// company, not the user. The choice is remembered in the browser; security never depends on it, the
// database looks at the membership. The site never imports this file (eslint).
import { type QueryClient, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useSyncExternalStore } from "react";
import { today } from "~/core/i18n/format";
import { getSupabase } from "~/core/data/supabase";
import type { OrgKind, OrgRole } from "~/core/status/enums";
import { useSession } from "./session";

export interface ActiveParty {
  orgId: string;
  name: string;
  kind: OrgKind;
  canHostProjects: boolean;
  /** Crew leveren aan (H4 10): organizations.can_supply_crew. Absent counts as off. */
  canSupplyCrew?: boolean;
  /**
   * Since when Crew leveren was first turned on (organizations.crew_supply_since, 0084). The group Crew leveren
   * stays in the menu once it is set, also after turning it off (H4 10). Absent or null: never on.
   */
  crewSupplySince?: string | null;
  role: OrgRole;
  /** The modules that are on, by key: core, planning. */
  entitlements: string[];
}

interface Membership extends ActiveParty {
  joinedAt: string | null;
}

export const storageKey = "kordis-org";

/**
 * Which company counts: the one remembered, if you still belong to it; else the one you own; else the
 * first you joined. A remembered company you left is forgotten, so nobody lands somewhere they no
 * longer belong.
 */
export function pickActiveParty(memberships: Membership[], remembered: string | null): ActiveParty | null {
  if (memberships.length === 0) return null;
  const byJoin = [...memberships].sort((a, b) => (a.joinedAt ?? "").localeCompare(b.joinedAt ?? ""));
  const chosen = byJoin.find((m) => m.orgId === remembered) ?? byJoin.find((m) => m.role === "owner") ?? byJoin[0]!;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { joinedAt, ...party } = chosen;
  return party;
}

// The remembered choice, as a small store, so a switch shows at once everywhere.
const listeners = new Set<() => void>();
export function readRemembered(): string | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}
/** Remember the company to work for, such as the one just joined from an invitation (D1). */
export function writeRemembered(orgId: string | null) {
  try {
    if (orgId) window.localStorage.setItem(storageKey, orgId);
    else window.localStorage.removeItem(storageKey);
  } catch {
    // Storage can be closed (a private window): the choice then lasts as long as the page.
  }
  for (const listener of listeners) listener();
}
function subscribeRemembered(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Your active memberships with their company and modules, read with your own rights. */
export async function fetchMemberships(userId: string, now: Date = new Date()): Promise<Membership[]> {
  const client = getSupabase();
  if (!client) return [];
  const [members, entitlements] = await Promise.all([
    client
      .from("org_members")
      .select("org_id, role, joined_at, organizations(name, kind, can_host_projects, can_supply_crew, crew_supply_since)")
      .eq("profile_id", userId)
      .eq("is_active", true),
    client.from("org_entitlements").select("org_id, module_key, valid_until").eq("is_active", true),
  ]);
  if (members.error) throw members.error;
  if (entitlements.error) throw entitlements.error;
  const day = today(now);
  const on = new Map<string, string[]>();
  for (const row of entitlements.data) {
    if (row.valid_until && row.valid_until < day) continue;
    on.set(row.org_id, [...(on.get(row.org_id) ?? []), row.module_key]);
  }
  return members.data.flatMap((row) => {
    const org = row.organizations;
    if (!org) return [];
    return [
      {
        orgId: row.org_id,
        name: org.name,
        kind: org.kind,
        canHostProjects: org.can_host_projects,
        canSupplyCrew: org.can_supply_crew,
        crewSupplySince: org.crew_supply_since ?? null,
        role: row.role,
        entitlements: on.get(row.org_id) ?? [],
        joinedAt: row.joined_at,
      },
    ];
  });
}

export type ActivePartyState =
  | { status: "loading" }
  | { status: "failed"; retry: () => void }
  | { status: "none" }
  | { status: "ready"; party: ActiveParty; parties: ActiveParty[] };

export function useActiveParty(): ActivePartyState {
  const session = useSession();
  const userId = session.status === "signed_in" ? session.userId : null;
  const remembered = useSyncExternalStore(subscribeRemembered, readRemembered, () => null);
  const query = useQuery({
    queryKey: ["memberships", userId],
    queryFn: () => fetchMemberships(userId!),
    enabled: userId !== null,
  });
  if (session.status === "loading" || (userId && query.isPending)) return { status: "loading" };
  if (!userId) return { status: "none" };
  if (query.isError) return { status: "failed", retry: () => void query.refetch() };
  const party = pickActiveParty(query.data ?? [], remembered);
  if (!party) return { status: "none" };
  const parties = (query.data ?? []).map((m) => pickActiveParty([m], null)!);
  return { status: "ready", party, parties };
}

/**
 * Work for another company: remember it and throw away everything read for the one before
 * (COMPONENTS 5.4). The page then goes to the start of that company (AppFrame, 0.6).
 */
export function switchParty(queryClient: QueryClient, orgId: string): void {
  writeRemembered(orgId);
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "memberships" });
}

export function useSwitchParty() {
  const queryClient = useQueryClient();
  return useCallback((orgId: string) => switchParty(queryClient, orgId), [queryClient]);
}

/** On signing out the choice is forgotten, with everything that was read. */
export function forgetParty(queryClient: QueryClient): void {
  writeRemembered(null);
  queryClient.clear();
}

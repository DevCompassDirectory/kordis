// Whether you lead a project: the "own" in the rights (COMPONENTS 6.6, E00 1). Read from project_leads,
// with your own rights: a row of yourself is always readable.
import { useQuery } from "@tanstack/react-query";
import { getSupabase } from "~/core/data/supabase";
import { useSession } from "./session";

export function useIsProjectLead(projectId: string | undefined): boolean | null {
  const session = useSession();
  const userId = session.status === "signed_in" ? session.userId : null;
  const query = useQuery({
    queryKey: ["projectLead", projectId, userId],
    enabled: Boolean(projectId && userId),
    queryFn: async () => {
      const client = getSupabase();
      if (!client) return false;
      const { data, error } = await client
        .from("project_leads")
        .select("project_id")
        .eq("project_id", projectId!)
        .eq("profile_id", userId!)
        .maybeSingle();
      if (error) throw error;
      return data !== null;
    },
  });
  if (!projectId) return false;
  return query.data ?? null;
}

/** The name of the owner of a company, for I2 (migration 0014). */
export function useOwnerName(orgId: string | null): string | null {
  const query = useQuery({
    queryKey: ["ownerName", orgId],
    enabled: orgId !== null,
    queryFn: async () => {
      const client = getSupabase();
      if (!client) return null;
      const { data, error } = await client.rpc("org_owner_name", { target_org: orgId! });
      if (error) throw error;
      return data ?? null;
    },
  });
  return query.data ?? null;
}

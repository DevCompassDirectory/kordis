// The name of the owner, for the page that says who can give you access (I2).
import { useQuery } from "@tanstack/react-query";
import { getSupabase } from "~/core/data/supabase";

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

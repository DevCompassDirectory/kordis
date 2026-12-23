// The numbers in the menu (COMPONENTS 5.4). Each one from its own function, never counted in the browser.
import { getSupabase } from "~/core/data/supabase";

/** What waits on your signature in this company (G2 8). */
export async function fetchSigningWaiting(orgId: string): Promise<number> {
  const client = getSupabase();
  if (!client) return 0;
  const { data, error } = await client.rpc("signing_waiting" as never, { p_org: orgId } as never);
  if (error) throw error;
  return typeof data === "number" ? data : 0;
}

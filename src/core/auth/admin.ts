// Who may enter the admin (ARCHITECTUUR 3.46): a flag for Kordis itself, apart from the roles of a
// company. The database decides; this only asks. Every function of the admin checks it again.
import { getSupabase } from "~/core/data/supabase";

export async function fetchIsAdmin(): Promise<boolean> {
  const client = getSupabase();
  if (!client) return false;
  const { data, error } = await client.rpc("is_kordis_admin");
  if (error) throw error;
  return data === true;
}

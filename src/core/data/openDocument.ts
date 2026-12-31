// Opens a file of the bucket documents in a new tab, with a link that holds a minute. Who may read it, the database says.
import { getSupabase } from "~/core/data/supabase";

export async function openDocument(path: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase is not configured");
  // Before the link is there: a browser blocks a tab that opens later.
  const opened = window.open("", "_blank");
  const { data, error } = await supabase.storage.from("documents").createSignedUrl(path, 60);
  if (error || !data) {
    opened?.close();
    throw error ?? new Error("no link");
  }
  if (opened) opened.location.href = data.signedUrl;
  else window.location.assign(data.signedUrl);
}

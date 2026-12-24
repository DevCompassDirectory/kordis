// After a run: the files of the run go through the Storage API, folder by folder (step 2.19). The rows in
// the database are sealed after locking and signing; supabase/admin/e2e-opruimen.sql removes those, in
// Supabase, for every address of the form e2e-...@kordis-proef.invalid.
import { listAll, type ListPage } from "../../supabase/functions/process-account-deletions/files.ts";
import { admin } from "./admin.ts";

const BUCKETS = ["avatars", "certificates", "documents", "exports", "foreign", "insurances"];

const page: ListPage = async (bucket, folder, offset, limit) => {
  const { data, error } = await admin().storage.from(bucket).list(folder, { offset, limit });
  if (error) throw new Error(`storage list ${bucket}: ${error.message}`);
  return (data ?? []).map((entry) => ({ name: entry.name, id: entry.id ?? null }));
};

/** Removes every file under these folders (an org id or a profile id) in every bucket. */
export async function removeFiles(folders: string[]): Promise<number> {
  let removed = 0;
  for (const bucket of BUCKETS) {
    for (const folder of folders) {
      const paths = await listAll(page, bucket, folder);
      for (let i = 0; i < paths.length; i += 100) {
        const { error } = await admin().storage.from(bucket).remove(paths.slice(i, i + 100));
        if (error) throw new Error(`storage remove ${bucket}: ${error.message}`);
      }
      removed += paths.length;
    }
  }
  return removed;
}

/** The ids of the profiles and organizations of a run, by the mark in their addresses. */
export async function runFolders(run: string): Promise<string[]> {
  const db = admin();
  const { data: people, error } = await db.from("profiles").select("id").like("email", `e2e-${run}-%@kordis-proef.invalid`);
  if (error) throw new Error(`profiles: ${error.message}`);
  const ids = (people ?? []).map((row: { id: string }) => row.id);
  if (ids.length === 0) return [];
  const { data: members, error: memberError } = await db.from("org_members").select("org_id").in("profile_id", ids);
  if (memberError) throw new Error(`org_members: ${memberError.message}`);
  return [...new Set([...ids, ...(members ?? []).map((row: { org_id: string }) => row.org_id)])];
}

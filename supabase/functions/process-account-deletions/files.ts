// All files under a folder of a bucket, also in the folders inside it (step 2.18). Storage.list in _shared
// lists one level; the Storage API itself gives a folder as an entry without an id, so we go into it.
// Files go through the Storage API, never through SQL.

export interface Entry {
  name: string;
  id: string | null;
}

/** One page of the entries directly in a folder. */
export type ListPage = (bucket: string, folder: string, offset: number, limit: number) => Promise<Entry[]>;

export const PAGE = 1000;
const MAX_DEPTH = 8;

/** The paths of every file under `folder`, depth first. */
export async function listAll(page: ListPage, bucket: string, folder: string, depth = 0): Promise<string[]> {
  const paths: string[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const entries = await page(bucket, folder, offset, PAGE);
    for (const entry of entries) {
      const path = `${folder}/${entry.name}`;
      if (entry.id) paths.push(path);
      else if (depth < MAX_DEPTH) paths.push(...(await listAll(page, bucket, path, depth + 1)));
    }
    if (entries.length < PAGE) return paths;
  }
}

/** The list call of the Storage API, with the key with all rights. */
export function storagePage(url: string, serviceKey: string, doFetch: typeof fetch = fetch): ListPage {
  return async (bucket, folder, offset, limit) => {
    const response = await doFetch(`${url}/storage/v1/object/list/${bucket}`, {
      method: "POST",
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ prefix: folder, limit, offset }),
    });
    if (!response.ok) throw new Error(`storage list: ${response.status}`);
    return (await response.json()) as Entry[];
  };
}

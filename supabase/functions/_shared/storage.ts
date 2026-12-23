// A bucket for the functions (documents, or exports for the bundle), with the service key (DATABASE 7.1). Never in the browser.
export interface Storage {
  upload: (path: string, bytes: Uint8Array) => Promise<void>;
  download: (path: string) => Promise<Uint8Array>;
  /** A link to the file that holds for a few minutes. With a name, the browser saves it under that name. */
  signUrl: (path: string, downloadName?: string) => Promise<string>;
  /** The paths of the files directly in a folder. */
  list: (folder: string) => Promise<string[]>;
  remove: (paths: string[]) => Promise<void>;
}

export function documentsStorage(url: string, serviceKey: string, bucket = "documents"): Storage {
  const auth = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
  return {
    async upload(path, bytes) {
      const response = await fetch(`${url}/storage/v1/object/${bucket}/${path}`, {
        method: "POST",
        headers: { ...auth, "Content-Type": "application/pdf", "x-upsert": "true" },
        body: new Uint8Array(bytes),
      });
      if (!response.ok) throw new Error(`storage upload: ${response.status}`);
    },
    async download(path) {
      const response = await fetch(`${url}/storage/v1/object/${bucket}/${path}`, { headers: auth });
      if (!response.ok) throw new Error(`storage download: ${response.status}`);
      return new Uint8Array(await response.arrayBuffer());
    },
    async signUrl(path, downloadName) {
      const response = await fetch(`${url}/storage/v1/object/sign/${bucket}/${path}`, {
        method: "POST",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify({ expiresIn: 300 }),
      });
      if (!response.ok) throw new Error(`storage sign: ${response.status}`);
      const body = (await response.json()) as { signedURL?: string };
      if (!body.signedURL) throw new Error("storage sign: no link");
      const link = `${url}/storage/v1${body.signedURL}`;
      return downloadName ? `${link}&download=${encodeURIComponent(downloadName)}` : link;
    },
    async list(folder) {
      const response = await fetch(`${url}/storage/v1/object/list/${bucket}`, {
        method: "POST",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify({ prefix: folder, limit: 1000 }),
      });
      if (!response.ok) throw new Error(`storage list: ${response.status}`);
      const body = (await response.json()) as Array<{ name: string; id: string | null }>;
      // A folder inside the folder has no id: only the files count.
      return body.filter((f) => f.id).map((f) => `${folder}/${f.name}`);
    },
    async remove(paths) {
      if (!paths.length) return;
      const response = await fetch(`${url}/storage/v1/object/${bucket}`, {
        method: "DELETE",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify({ prefixes: paths }),
      });
      if (!response.ok) throw new Error(`storage remove: ${response.status}`);
    },
  };
}

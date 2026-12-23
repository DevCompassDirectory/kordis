// The bucket documents for the functions, with the service key (DATABASE 7.1). Never in the browser.
export interface Storage {
  upload: (path: string, bytes: Uint8Array) => Promise<void>;
  download: (path: string) => Promise<Uint8Array>;
  /** A link to the file that holds for a few minutes. */
  signUrl: (path: string) => Promise<string>;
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
    async signUrl(path) {
      const response = await fetch(`${url}/storage/v1/object/sign/${bucket}/${path}`, {
        method: "POST",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify({ expiresIn: 300 }),
      });
      if (!response.ok) throw new Error(`storage sign: ${response.status}`);
      const body = (await response.json()) as { signedURL?: string };
      if (!body.signedURL) throw new Error("storage sign: no link");
      return `${url}/storage/v1${body.signedURL}`;
    },
  };
}

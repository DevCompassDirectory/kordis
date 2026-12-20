// Reading and writing a file of content/ in the repository on GitHub (step B.4, ARCHITECTUUR 3.49). The
// token exists only here, as a secret of Supabase (GITHUB_CONTENT_TOKEN), never in the browser. GitHub
// cannot limit a token to one folder: the paths come from contentPath, never from outside.

export type ContentFolder = "blog" | "uitleg";
export const contentFolders: readonly ContentFolder[] = ["blog", "uitleg"];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The only paths save-post reads or writes: content/blog/<slug>.md and content/uitleg/<slug>.md. */
export function contentPath(folder: string, slug: string): string | null {
  if (!contentFolders.includes(folder as ContentFolder)) return null;
  if (slug.length > 80 || !SLUG.test(slug)) return null;
  return `content/${folder}/${slug}.md`;
}

export interface RepoFile {
  path: string;
  sha: string;
  text: string;
}

export type PutResult = { ok: true; sha: string } | { ok: false; reason: "conflict" | "failed" };

export interface Repo {
  /** The Markdown files of a folder, without their text. */
  list(folder: ContentFolder): Promise<Array<{ path: string; sha: string }>>;
  /** null when the file does not exist. */
  read(path: string): Promise<RepoFile | null>;
  /** sha null: a new file. A file that changed meanwhile, or that exists already, gives conflict. */
  write(path: string, text: string, sha: string | null, message: string): Promise<PutResult>;
}

export class RepoUnavailable extends Error {}

function toBase64(text: string): string {
  let binary = "";
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function fromBase64(value: string): string {
  const binary = atob(value.replace(/\s/g, ""));
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}

/** The committer of every change: Kordis, not a person (T05 3). */
export const committer = { name: "Kordis", email: "noreply@kordis.invalid" };

export function githubRepo(repo: string, token: string, branch = "main", doFetch: typeof fetch = fetch): Repo {
  const base = `https://api.github.com/repos/${repo}/contents`;
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "kordis-save-post",
  };
  async function get(path: string): Promise<Response> {
    if (!token || !repo) throw new RepoUnavailable("no token");
    const response = await doFetch(`${base}/${path}?ref=${encodeURIComponent(branch)}`, { headers });
    if (response.status !== 404 && !response.ok) throw new RepoUnavailable(`github ${response.status}`);
    return response;
  }
  return {
    async list(folder) {
      const response = await get(`content/${folder}`);
      if (response.status === 404) return [];
      const items = (await response.json()) as Array<{ type: string; name: string; path: string; sha: string }>;
      return items.filter((item) => item.type === "file" && item.name.endsWith(".md")).map(({ path, sha }) => ({ path, sha }));
    },
    async read(path) {
      const response = await get(path);
      if (response.status === 404) return null;
      const body = (await response.json()) as { sha: string; content: string; encoding: string };
      return { path, sha: body.sha, text: fromBase64(body.content) };
    },
    async write(path, text, sha, message) {
      if (!token || !repo) return { ok: false, reason: "failed" };
      const response = await doFetch(`${base}/${path}`, {
        method: "PUT",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ message, content: toBase64(text), branch, committer, author: committer, ...(sha ? { sha } : {}) }),
      });
      // 409: the sha is no longer the newest. 422: the file exists, and no sha was given.
      if (response.status === 409 || response.status === 422) return { ok: false, reason: "conflict" };
      if (!response.ok) return { ok: false, reason: "failed" };
      const body = (await response.json()) as { content: { sha: string } };
      return { ok: true, sha: body.content.sha };
    },
  };
}

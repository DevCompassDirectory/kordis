import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contentPath, githubRepo, type Repo } from "../_shared/github.ts";
import { type Deps, handle } from "./handle.ts";

const good = `---
title: Een nieuw bericht
description: Waar het over gaat.
date: 2026-12-20
category: tips
---

Dit is veilig de tekst.
`;

function setup(files: Record<string, string> = {}) {
  const store = new Map(Object.entries(files).map(([path, text]) => [path, { sha: `sha-${path}`, text }]));
  const writes: Array<{ path: string; sha: string | null; message: string }> = [];
  const repo: Repo = {
    list: async (folder) => [...store.keys()].filter((p) => p.startsWith(`content/${folder}/`)).map((path) => ({ path, sha: store.get(path)!.sha })),
    read: async (path) => (store.has(path) ? { path, ...store.get(path)! } : null),
    write: async (path, text, sha, message) => {
      writes.push({ path, sha, message });
      const current = store.get(path);
      if ((current && current.sha !== sha) || (!current && sha)) return { ok: false, reason: "conflict" };
      store.set(path, { sha: `sha-${writes.length}`, text });
      return { ok: true, sha: `sha-${writes.length}` };
    },
  };
  const deps: Deps = {
    getUser: async (authorization) => (authorization?.startsWith("Bearer eyJ") ? { id: authorization.includes("gewoon") ? "user-2" : "admin-1", email: "a@kordis.nl" } : null),
    isAdmin: async (actor) => actor === "admin-1",
    repo,
    origins: ["https://kordis-iota.vercel.app"],
  };
  return { deps, writes, store };
}

const jwt = (aal = "aal2", name = "beheer") => `Bearer eyJ${name}.${btoa(JSON.stringify({ aal })).replace(/=+$/, "")}.handtekening`;
const call = (body: unknown, authorization: string | null = jwt()) =>
  new Request("https://f/save-post", { method: "POST", headers: authorization ? { authorization } : {}, body: JSON.stringify(body) });

describe("save-post", () => {
  it("a head that does not pass the check is not saved, and GitHub is not called", async () => {
    const { deps, writes } = setup();
    const response = await handle(call({ action: "save", folder: "blog", slug: "kapot", source: "---\ntitle: Alleen een titel\n---\nTekst", sha: null }), deps);
    const body = await response.json();
    expect(body.data.saved).toBe(false);
    expect(body.data.issues.map((i: { field: string }) => i.field)).toEqual(expect.arrayContaining(["description", "date", "category"]));
    expect(writes).toEqual([]);
  });

  it("a post about rules without a source or an explanation is not saved", async () => {
    const { deps, writes } = setup();
    const source = good.replace("category: tips", "category: tips\naboutRules: true");
    const body = await (await handle(call({ action: "save", folder: "blog", slug: "regels", source, sha: null }), deps)).json();
    expect(body.data.issues.map((i: { code: string }) => i.code)).toEqual(["rules_source", "rules_learn"]);
    expect(writes).toEqual([]);
  });

  it("a post that points to an explanation that does not exist is not saved", async () => {
    const { deps, writes } = setup();
    const source = good.replace("category: tips", "category: tips\nlearn: bestaat-niet");
    const body = await (await handle(call({ action: "save", folder: "blog", slug: "verwijst", source, sha: null }), deps)).json();
    expect(body.data.issues).toEqual([{ field: "learn", code: "learn_unknown", message: "dit artikel staat niet in Uitleg" }]);
    expect(writes).toEqual([]);
  });

  it("saves a good head in content/blog as Kordis, and reports a banned word", async () => {
    const { deps, writes } = setup();
    const body = await (await handle(call({ action: "save", folder: "blog", slug: "een-nieuw-bericht", source: good, sha: null }), deps)).json();
    expect(body.data).toEqual({ saved: true, sha: "sha-1", wording: { words: ["veilig"], dash: false } });
    expect(writes).toEqual([{ path: "content/blog/een-nieuw-bericht.md", sha: null, message: "Backstage: Een nieuw bericht" }]);
  });

  it("writes only in content/blog and content/uitleg, with a plain address", async () => {
    for (const [folder, slug] of [["juridisch", "voorwaarden"], ["blog", "../juridisch/voorwaarden"], ["blog", "Hoofdletters"], ["blog", "a/b"], ["src", "x"]]) {
      const { deps, writes } = setup();
      const response = await handle(call({ action: "save", folder, slug, source: good, sha: null }), deps);
      expect(response.ok).toBe(false);
      expect(writes).toEqual([]);
    }
    expect(contentPath("uitleg", "twijfel")).toBe("content/uitleg/twijfel.md");
    expect(contentPath("juridisch", "voorwaarden")).toBeNull();
  });

  it("a file that changed meanwhile, or an address that exists, gives conflict", async () => {
    const { deps } = setup({ "content/blog/een-nieuw-bericht.md": good });
    const stale = await handle(call({ action: "save", folder: "blog", slug: "een-nieuw-bericht", source: good, sha: "oud" }), deps);
    expect((await stale.json()).error.code).toBe("conflict");
    const exists = await handle(call({ action: "save", folder: "blog", slug: "een-nieuw-bericht", source: good, sha: null }), deps);
    expect((await exists.json()).error.code).toBe("conflict");
  });

  it("lists both folders with title, category, day and concept, and gets one file", async () => {
    const { deps } = setup({
      "content/blog/een-nieuw-bericht.md": good.replace("category: tips", "category: tips\ndraft: true"),
      "content/uitleg/twijfel.md": "---\ntitle: Twijfel\n---\n",
    });
    const list = (await (await handle(call({ action: "list" }), deps)).json()).data.posts;
    expect(list).toEqual([
      expect.objectContaining({ folder: "blog", slug: "een-nieuw-bericht", title: "Een nieuw bericht", category: "tips", date: "2026-12-20", draft: true, invalid: false }),
      expect.objectContaining({ folder: "uitleg", slug: "twijfel", title: "Twijfel", invalid: true }),
    ]);
    const got = (await (await handle(call({ action: "get", folder: "uitleg", slug: "twijfel" }), deps)).json()).data;
    expect(got).toEqual({ source: "---\ntitle: Twijfel\n---\n", sha: "sha-content/uitleg/twijfel.md" });
  });

  it("only the admin with the code: anyone else gets not_found and nothing is read", async () => {
    for (const authorization of [null, jwt("aal1"), jwt("aal2", "gewoon")]) {
      const { deps } = setup({ "content/blog/een-nieuw-bericht.md": good });
      const response = await handle(call({ action: "list" }, authorization), deps);
      expect((await response.json()).error.code).toBe("not_found");
    }
  });

  it("GitHub unreachable: unavailable, and nothing is saved", async () => {
    const { deps } = setup();
    deps.repo.write = async () => ({ ok: false, reason: "failed" });
    const response = await handle(call({ action: "save", folder: "blog", slug: "een-nieuw-bericht", source: good, sha: null }), deps);
    expect((await response.json()).error.code).toBe("unavailable");
  });

  it("the GitHub helper sends the token only to GitHub, as Kordis, in base64", async () => {
    const seen: Array<{ url: string; init: RequestInit }> = [];
    const fakeFetch = (async (url: string, init: RequestInit) => {
      seen.push({ url, init });
      return new Response(JSON.stringify({ content: { sha: "nieuw" } }), { status: 201 });
    }) as unknown as typeof fetch;
    const repo = githubRepo("DevCompassDirectory/kordis", "geheim-token", "main", fakeFetch);
    expect(await repo.write("content/blog/x.md", "Één tekst", null, "Backstage: X")).toEqual({ ok: true, sha: "nieuw" });
    expect(seen[0]!.url).toBe("https://api.github.com/repos/DevCompassDirectory/kordis/contents/content/blog/x.md");
    const sent = JSON.parse(String(seen[0]!.init.body));
    expect(sent.committer).toEqual({ name: "Kordis", email: "noreply@kordis.invalid" });
    expect(new TextDecoder().decode(Uint8Array.from(atob(sent.content), (c) => c.charCodeAt(0)))).toBe("Één tekst");
    expect((seen[0]!.init.headers as Record<string, string>).Authorization).toBe("Bearer geheim-token");
  });

  it("the token stands only in the function: no code of the browser names it", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
    const named = files("src").filter((file) => /GITHUB_CONTENT_TOKEN|api\.github\.com/.test(readFileSync(file, "utf8")));
    expect(named).toEqual([]);
  });
});

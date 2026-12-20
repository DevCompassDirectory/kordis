// save-post: the articles of Backstage from the admin (T5, step B.4, ARCHITECTUUR 3.49). Three actions:
// list, get and save. Only the admin of Kordis with the code (aal2), checked again in the database
// (kordis_admin_check). Anyone else gets not_found. Saving checks the head with the schema of the build;
// a head that fails is not saved, and GitHub is not called. Only content/blog and content/uitleg.
import { z } from "zod";
import { checkHead, type HeadIssue, readHead } from "../_shared/contentHead.ts";
import { type ContentFolder, contentFolders, contentPath, type Repo } from "../_shared/github.ts";
import { corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { type GetUser, sessionAal } from "../_shared/session.ts";
import { wordingIssues } from "../_shared/wording.ts";

export interface Deps {
  getUser: GetUser;
  isAdmin: (actor: string) => Promise<boolean>;
  repo: Repo;
  origins: string[];
}

export interface PostSummary {
  folder: ContentFolder;
  slug: string;
  sha: string;
  title: string;
  category: string | null;
  date: string | null;
  lastCheckedAt: string | null;
  draft: boolean;
  /** The head does not pass the check: the build would stop on it. */
  invalid: boolean;
}

const folder = z.enum(contentFolders as [ContentFolder, ...ContentFolder[]]);
const slug = z.string().min(1).max(80);
const request = z.discriminatedUnion("action", [
  z.object({ action: z.literal("list") }),
  z.object({ action: z.literal("get"), folder, slug }),
  z.object({
    action: z.literal("save"),
    folder,
    slug,
    source: z.string().min(1).max(200_000),
    sha: z.string().min(1).max(64).nullable(),
  }),
]);

const kindOf = (f: ContentFolder) => (f === "blog" ? "post" : "learn") as "post" | "learn";
const slugOf = (path: string) => path.replace(/^.*\//, "").replace(/\.md$/, "");

function summary(f: ContentFolder, path: string, sha: string, text: string): PostSummary {
  const check = checkHead(text, kindOf(f));
  const meta = check.ok ? check.meta : (readHead(text) ?? {});
  const value = (key: string) => (typeof meta[key] === "string" ? (meta[key] as string) : null);
  return {
    folder: f,
    slug: slugOf(path),
    sha,
    title: value("title") ?? slugOf(path),
    category: value("category"),
    date: value("date"),
    lastCheckedAt: value("lastCheckedAt"),
    draft: meta.draft === true,
    invalid: !check.ok,
  };
}

export async function handle(req: Request, deps: Deps): Promise<Response> {
  const headers = corsHeaders(req.headers.get("origin"), deps.origins);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return fail({ code: "not_found" }, headers);

  const authorization = req.headers.get("authorization");
  try {
    const user = await deps.getUser(authorization);
    if (!user || sessionAal(authorization) !== "aal2" || !(await deps.isAdmin(user.id))) return fail({ code: "not_found" }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = request.safeParse((await readObject(req, 250_000)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input" }, headers);
  const input = parsed.data;

  try {
    if (input.action === "list") {
      const posts: PostSummary[] = [];
      for (const f of contentFolders) {
        for (const item of await deps.repo.list(f)) {
          const file = await deps.repo.read(item.path);
          if (file) posts.push(summary(f, item.path, file.sha, file.text));
        }
      }
      return ok({ posts }, headers);
    }

    const path = contentPath(input.folder, input.slug);
    if (!path) return fail({ code: "invalid_input", field: "slug" }, headers);

    if (input.action === "get") {
      const file = await deps.repo.read(path);
      if (!file) return fail({ code: "not_found" }, headers);
      return ok({ source: file.text, sha: file.sha }, headers);
    }

    const check = checkHead(input.source, kindOf(input.folder));
    if (!check.ok) return ok({ saved: false, issues: check.issues }, headers);
    const issues: HeadIssue[] = [];
    if (kindOf(input.folder) === "post" && typeof check.meta.learn === "string") {
      const learnPath = contentPath("uitleg", check.meta.learn);
      if (!learnPath || !(await deps.repo.read(learnPath))) issues.push({ field: "learn", code: "learn_unknown", message: "dit artikel staat niet in Uitleg" });
    }
    if (issues.length > 0) return ok({ saved: false, issues }, headers);

    const title = String(check.meta.title);
    const result = await deps.repo.write(path, input.source, input.sha, `Backstage: ${title}`);
    if (!result.ok) return fail({ code: result.reason === "conflict" ? "conflict" : "unavailable" }, headers);
    return ok({ saved: true, sha: result.sha, wording: wordingIssues(input.source) }, headers);
  } catch {
    // RepoUnavailable, or the network: nothing was saved.
    return fail({ code: "unavailable" }, headers);
  }
}

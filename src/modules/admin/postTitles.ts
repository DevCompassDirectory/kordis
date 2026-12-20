// The titles of the articles in Backstage for T4 (ARCHITECTUUR 3.48). The database knows no titles; only
// the articles in the top ten are loaded, each as its own chunk, without anything of the site.
import type { CompiledContent } from "~/core/content/types";
import { paths } from "~/core/routing/paths";

const posts = import.meta.glob<CompiledContent | null>("/content/blog/*.md", { import: "default" });
const prefix = paths.blogPost.path.replace(":slug", "");

export async function postTitles(pagePaths: string[]): Promise<Record<string, string>> {
  const titles: Record<string, string> = {};
  await Promise.all(
    pagePaths
      .filter((path) => path.startsWith(prefix) && path.length > prefix.length)
      .map(async (path) => {
        const load = posts[`/content/blog/${path.slice(prefix.length)}.md`];
        const post = load ? await load().catch(() => null) : null;
        if (post) titles[path] = post.meta.title;
      }),
  );
  return titles;
}

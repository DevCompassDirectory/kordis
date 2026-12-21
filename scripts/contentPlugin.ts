import type { Plugin } from "vite";
import { readFileSync, readdirSync } from "node:fs";
import { compileContent, isDraft, parseDetails } from "../src/core/content/compile";
import { today } from "../src/core/content/stale";

/** The day of the build in Amsterdam, as __BUILD_DAY__: the page and its hydration see the same day. */
export function buildDay(): string {
  return today();
}

/** The version of the app in a report of an error (ARCHITECTUUR 3.37): the commit on Vercel, dev elsewhere. */
export function release(): string {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA;
  return sha && /^[0-9a-f]{7,}$/.test(sha) ? sha.slice(0, 7) : "dev";
}

/** The slugs of a folder in content/, for the pages built in advance. A concept is left out. */
export function contentSlugs(folder: "uitleg" | "blog" | "juridisch"): string[] {
  try {
    return readdirSync(new URL(`../content/${folder}`, import.meta.url))
      .filter((file) => file.endsWith(".md"))
      .filter((file) => !isDraft(readFileSync(new URL(`../content/${folder}/${file}`, import.meta.url), "utf8")))
      .map((file) => file.slice(0, -3));
  } catch {
    return [];
  }
}

// Turns every imported .md file into its head, HTML and reading time while building (ARCHITECTUUR 3.26).
// A file whose head does not match its kind stops the build, with the file and the field.
// A legal text gets the details of the company filled in from content/juridisch/gegevens.yaml (ARCHITECTUUR 3.30).
const detailsFile = new URL("../content/juridisch/gegevens.yaml", import.meta.url);

export function readDetails() {
  return parseDetails(readFileSync(detailsFile, "utf8"));
}

export function contentPlugin(): Plugin {
  return {
    name: "kordis-content",
    enforce: "pre",
    transform(code, id) {
      const file = id.split("?")[0]!;
      if (!file.endsWith(".md")) return null;
      const legal = /[/\\]juridisch[/\\]/.test(file);
      if (legal) this.addWatchFile(detailsFile.pathname);
      const compiled = compileContent(code, file, legal ? readDetails() : {});
      // A concept is checked like any file, but its text never reaches the bundle (ARCHITECTUUR 3.33).
      // `title` is the one thing the app needs of an article (HelpLink, step 1.1): a glob on it leaves the text out.
      if (!legal && isDraft(code)) return { code: "export default null;\nexport const title = null;", map: null };
      return { code: `export default ${JSON.stringify(compiled)};\nexport const title = ${JSON.stringify(compiled.meta.title)};`, map: null };
    },
  };
}

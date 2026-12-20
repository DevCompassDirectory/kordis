import type { Config } from "@react-router/dev/config";
import { contentSlugs } from "./scripts/contentPlugin";
import { files, href, isPrerenderedPath } from "./src/core/routing/paths";

// ARCHITECTUUR 3.1: no server. Public pages are prerendered, the app loads in the browser.
// Which pages are prerendered follows from the register in src/core/routing/paths.ts.
export default {
  appDirectory: "src",
  ssr: false,
  // The entries of Backstage are built in advance too, one page per file in content/uitleg and content/blog,
  // without the concepts (ARCHITECTUUR 3.28 and 3.33). And the three files for search engines and readers.
  prerender: ({ getStaticPaths }) => [
    ...getStaticPaths().filter(isPrerenderedPath),
    ...[...contentSlugs("uitleg"), ...contentSlugs("blog")].map((slug) => href("blogPost", { slug })),
    ...Object.values(files),
  ],
} satisfies Config;

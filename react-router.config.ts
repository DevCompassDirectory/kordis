import type { Config } from "@react-router/dev/config";
import { contentSlugs } from "./scripts/contentPlugin";
import { href, isPrerenderedPath } from "./src/core/routing/paths";

// ARCHITECTUUR 3.1: no server. Public pages are prerendered, the app loads in the browser.
// Which pages are prerendered follows from the register in src/core/routing/paths.ts.
export default {
  appDirectory: "src",
  ssr: false,
  // The articles of Leren are built in advance too, one page per file in content/leren (ARCHITECTUUR 3.27).
  prerender: ({ getStaticPaths }) => [
    ...getStaticPaths().filter(isPrerenderedPath),
    ...[...contentSlugs("uitleg"), ...contentSlugs("blog")].map((slug) => href("blogPost", { slug })),
  ],
} satisfies Config;

import type { Config } from "@react-router/dev/config";

// ARCHITECTUUR 3.1: no server. Public pages are prerendered, the app loads in the browser.
// From F.2 the prerender list comes from the route register in src/core/routing/paths.ts.
export default {
  appDirectory: "src",
  ssr: false,
  prerender: ["/"],
} satisfies Config;

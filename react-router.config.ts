import type { Config } from "@react-router/dev/config";
import { isPrerenderedPath } from "./src/core/routing/paths";

// ARCHITECTUUR 3.1: no server. Public pages are prerendered, the app loads in the browser.
// Which pages are prerendered follows from the register in src/core/routing/paths.ts.
export default {
  appDirectory: "src",
  ssr: false,
  prerender: ({ getStaticPaths }) => getStaticPaths().filter(isPrerenderedPath),
} satisfies Config;

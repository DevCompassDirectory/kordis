import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { buildDay, contentPlugin, release } from "./scripts/contentPlugin";

// Separate from vite.config.ts so the React Router plugin stays out of the tests.
// Plain tests run in node. A component test (.test.tsx) runs in happy-dom (ARCHITECTUUR 3.15).
export default defineConfig({
  plugins: [contentPlugin()],
  define: { __BUILD_DAY__: JSON.stringify(buildDay()), __RELEASE__: JSON.stringify(release()) },
  resolve: {
    alias: {
      "~shared": fileURLToPath(new URL("./supabase/functions/_shared", import.meta.url)),
      "~": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: { name: "node", environment: "node", include: ["src/**/*.test.ts"] },
      },
      {
        // The logic of the functions, without Deno and without the network (ARCHITECTUUR 3.23).
        extends: true,
        test: { name: "functions", environment: "node", include: ["supabase/functions/**/*.test.ts"] },
      },
      {
        extends: true,
        test: {
          name: "dom",
          environment: "happy-dom",
          include: ["src/**/*.test.tsx"],
          setupFiles: ["src/test/setup.ts"],
        },
      },
    ],
  },
});

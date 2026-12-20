import { fileURLToPath } from "node:url";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { buildDay, contentPlugin, release } from "./scripts/contentPlugin";

export default defineConfig({
  plugins: [contentPlugin(), tailwindcss(), reactRouter()],
  define: { __BUILD_DAY__: JSON.stringify(buildDay()), __RELEASE__: JSON.stringify(release()) },
  resolve: {
    alias: {
      "~shared": fileURLToPath(new URL("./supabase/functions/_shared", import.meta.url)),
      "~": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});

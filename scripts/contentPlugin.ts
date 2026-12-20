import type { Plugin } from "vite";
import { compileContent } from "../src/core/content/compile";

// Turns every imported .md file into its head, HTML and reading time while building (ARCHITECTUUR 3.26).
// A file whose head does not match its kind stops the build, with the file and the field.
export function contentPlugin(): Plugin {
  return {
    name: "kordis-content",
    enforce: "pre",
    transform(code, id) {
      const file = id.split("?")[0]!;
      if (!file.endsWith(".md")) return null;
      return { code: `export default ${JSON.stringify(compileContent(code, file))};`, map: null };
    },
  };
}

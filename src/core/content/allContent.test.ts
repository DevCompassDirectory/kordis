import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { compileContent, parseDetails } from "./compile";

// Every file in content/ builds, so `npm run check` stops on an article without a source or a check
// date before the build does (BOUWPLAN V.12).

const root = join(process.cwd(), "content");
const files = readdirSync(root, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".md") && !file.endsWith("LEESMIJ.md"))
  .map((file) => join("content", file));

const details = parseDetails(
  readFileSync(join(root, "juridisch", "gegevens.yaml"), "utf8"),
);

describe("the files in content/", () => {
  it("are all in a folder uitleg, blog or juridisch, with a head that matches", () => {
    for (const file of files)
      expect(() =>
        compileContent(readFileSync(file, "utf8"), file, details),
      ).not.toThrow();
  });
});

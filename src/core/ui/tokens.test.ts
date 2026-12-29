import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/* ARCHITECTUUR 3.146: the letter, the breakpoints and the radii of E. */
const css = readFileSync(join(process.cwd(), "src", "index.css"), "utf8");

describe("The tokens of E (O.3)", () => {
  it("uses Public Sans and no Instrument Sans", () => {
    expect(css).toContain('--font-sans: "Public Sans Variable"');
    expect(css).not.toMatch(/Instrument Sans/);
  });
  it("breaks at 700, 960 and 1100 pixels", () => {
    expect(css).toContain("--breakpoint-sm: 43.75rem;");
    expect(css).toContain("--breakpoint-md: 60rem;");
    expect(css).toContain("--breakpoint-lg: 68.75rem;");
  });
  it("has the radii of E, with 2xl for the band", () => {
    for (const r of ["--radius-sm: 6px;", "--radius-md: 9px;", "--radius-lg: 10px;", "--radius-xl: 14px;", "--radius-2xl: 16px;"]) expect(css).toContain(r);
  });
  it("sets the body text to 14.5 on 21", () => {
    expect(css).toMatch(/font-size: 14\.5px;\s*line-height: 21px;/);
  });
});

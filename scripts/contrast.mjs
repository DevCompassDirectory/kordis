#!/usr/bin/env node
// Checks every text-on-background pair of the design tokens against WCAG AA (4.5:1), in light and dark.
// The tokens are read from the light (:root) and dark ([data-theme="dark"]) blocks of a file:
// docs/KORDIS-DESIGN.html by default, or the path given (D.4: src/index.css).
import { readFileSync } from "node:fs";

const file = process.argv[2] ?? "docs/KORDIS-DESIGN.html";
const source = readFileSync(file, "utf8");

/** All custom properties in blocks whose selector matches. Later blocks win. */
function block(selectorTest) {
  const vars = {};
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(source))) {
    if (!selectorTest(m[1].trim())) continue;
    for (const d of m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) vars[d[1]] = d[2].trim();
  }
  return vars;
}

const light = block((s) => /(^|\n|\*\/)\s*:root$/.test(s) || s === ":root");
const dark = { ...light, ...block((s) => s.endsWith('[data-theme="dark"]')) };

function resolve(vars, name, depth = 0) {
  const v = vars[name];
  if (v === undefined) throw new Error(`${file}: token ${name} is missing`);
  const ref = v.match(/^var\((--[\w-]+)\)$/);
  if (ref && depth < 10) return resolve(vars, ref[1], depth + 1);
  if (!/^#[0-9a-f]{6}$/i.test(v)) throw new Error(`${file}: token ${name} is not a hex colour (${v})`);
  return v;
}

function luminance(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = c.map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const grounds = [
  "--surface",
  "--surface-ground",
  "--surface-sunken",
  "--surface-raised",
  "--surface-overlay",
  "--surface-side",
  "--surface-tint",
  "--surface-tint-strong",
];
const texts = ["--text-primary", "--text-secondary", "--text-muted", "--interactive", "--alert-fg"];
const pairs = [];
for (const t of texts) for (const g of grounds) pairs.push([t, g]);
// A hovered item in the side bar turns its text dark (proef app-E.css), so muted text never sits on it.
for (const t of texts) if (t !== "--text-muted") pairs.push([t, "--surface-side-hover"]);
pairs.push(
  ["--on-interactive", "--interactive"],
  ["--on-interactive", "--interactive-hover"],
  ["--interactive", "--interactive-subtle"],
  ["--outcome-independent-fg", "--outcome-independent-bg"],
  ["--outcome-attention-fg", "--outcome-attention-bg"],
  ["--outcome-doubt-fg", "--outcome-doubt-bg"],
  ["--accent-pink-fg", "--accent-pink-bg"],
  ["--accent-sky-fg", "--accent-sky-bg"],
  ["--accent-lila-fg", "--accent-lila-bg"],
  ["--danger-fg", "--danger-bg"],
  ["--on-interactive", "--danger-fg"],
  ["--interactive", "--fill-track"],
);

let failed = 0;
for (const [theme, vars] of [["licht", light], ["donker", dark]]) {
  for (const [fg, bg] of pairs) {
    if (!(fg in vars) || !(bg in vars)) {
      console.error(`ontbreekt (${theme}): ${fg in vars ? bg : fg}`);
      failed++;
      continue;
    }
    const r = ratio(resolve(vars, fg), resolve(vars, bg));
    if (r < 4.5) {
      console.error(`te weinig contrast (${theme}): ${fg} op ${bg} is ${r.toFixed(2)}:1`);
      failed++;
    }
  }
}
if (failed) {
  console.error(`${failed} paren halen WCAG AA niet in ${file}`);
  process.exit(1);
}
console.log(`contrast: ${pairs.length * 2} paren halen WCAG AA in ${file}`);

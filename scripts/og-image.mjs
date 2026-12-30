// Draws the image for a shared link (ARCHITECTUUR 3.164): public/og.png, 1200 by 630, the mark, the
// name and the tagline of the footer on the paper of E, in Public Sans. The words come from the texts,
// so the image never says something the site does not. Run again when the tagline or the colours change:
//   node scripts/og-image.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("..", import.meta.url));
const site = JSON.parse(readFileSync(`${root}src/core/i18n/locales/nl/site.json`, "utf8"));
const brand = site["brand"];
const tagline = site["footer.tagline"];
if (!brand || !tagline) throw new Error("site.brand or site.footer.tagline is missing");

const font = `${root}node_modules/@fontsource-variable/public-sans/files/public-sans-latin-wght-normal.woff2`;
const mark = readFileSync(`${root}public/favicon.svg`, "utf8");
const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "Public Sans"; src: url("file://${font}") format("woff2"); font-weight: 100 900; }
html, body { margin: 0; width: 1200px; height: 630px; }
body { background: #f8f6f1; color: #17152b; font-family: "Public Sans", sans-serif; display: flex; flex-direction: column; justify-content: space-between; box-sizing: border-box; padding: 88px 96px; }
.brand { display: flex; align-items: center; gap: 22px; font-size: 52px; font-weight: 650; letter-spacing: -0.02em; }
.brand svg { width: 76px; height: 76px; }
h1 { margin: 0; max-width: 15em; font-size: 74px; line-height: 1.06; font-weight: 620; letter-spacing: -0.025em; text-wrap: balance; }
.line { height: 10px; width: 160px; border-radius: 5px; background: #5b4ee6; }
</style></head><body>
<div class="brand">${mark}<span>${escape(brand)}</span></div>
<h1>${escape(tagline)}</h1>
<div class="line"></div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => globalThis.document.fonts.ready);
await page.screenshot({ path: `${root}public/og.png`, type: "png" });
await browser.close();
console.log("og-image: public/og.png, 1200 x 630");

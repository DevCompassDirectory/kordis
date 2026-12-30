// Draws the image for a shared link (ARCHITECTUUR 3.164): src/site/assets/og.png, 1200 by 630, the mark, the
// name and the tagline of the footer on the paper of E, in Public Sans, with the week of the Planbord
// of the site faded behind them. The words come from the texts,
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

// The week of the Planbord on the site (src/site/examples/fixtures.ts), faded behind the words.
const { eBoard, eBoardDays } = await import(`${root}src/site/examples/fixtures.ts`);
const bar = {
  fixed: "background:#5b4ee6;color:#fff",
  provisional: "background:#efedf9;color:#5b4ee6;box-shadow:inset 0 0 0 1.5px #e1def3",
  open: "background:repeating-linear-gradient(135deg,#f4f1ea 0 6px,#fff 6px 12px);color:#8a8799;box-shadow:inset 0 0 0 1px #e3dfd5",
  double: "background:#fff;color:#17152b;box-shadow:inset 0 0 0 2px #17152b",
};
const cols = "grid-template-columns:118px repeat(7,1fr)";
const board = [
  `<div class="row head" style="${cols}"><span></span>${eBoardDays.map((day) => `<span class="day">${escape(day)}</span>`).join("")}</div>`,
  ...eBoard.map(
    (row) =>
      `<div class="row" style="${cols}"><span class="name">${escape(row.name ?? site["example.state.open"])}</span>${row.bars
        .map((item) => `<i style="grid-column:${item.from + 1} / ${item.to + 2};${bar[item.state]}">${escape(item.label)}</i>`)
        .join("")}</div>`,
  ),
].join("");

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "Public Sans"; src: url("file://${font}") format("woff2"); font-weight: 100 900; }
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
body { position: relative; background: #f8f6f1; color: #17152b; font-family: "Public Sans", sans-serif; }
.board { position: absolute; top: 104px; left: 470px; width: 790px; background: #fff; border-radius: 22px; padding: 14px 18px 18px; box-shadow: 0 0 0 1px rgb(30 25 80 / 0.08), 0 24px 50px -30px rgb(40 30 120 / 0.35); font-size: 15px; opacity: 0.62; }
.row { display: grid; align-items: center; column-gap: 8px; min-height: 62px; border-top: 1px solid #ece9e1; }
.row.head { min-height: 44px; border-top: 0; }
.day { color: #8a8799; font-size: 14px; padding: 0 8px; }
.name { grid-column: 1; grid-row: 1; font-weight: 600; padding: 0 8px; white-space: nowrap; overflow: hidden; }
i { grid-row: 1; font-style: normal; font-weight: 600; border-radius: 9px; padding: 9px 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fade { position: absolute; inset: 0; background: linear-gradient(90deg, #f8f6f1 0%, #f8f6f1 42%, rgb(248 246 241 / 0.75) 58%, rgb(248 246 241 / 0.12) 82%, rgb(248 246 241 / 0) 100%); }
.words { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 88px 96px; }
.brand { display: flex; align-items: center; gap: 22px; font-size: 52px; font-weight: 650; letter-spacing: -0.02em; }
.brand svg { width: 76px; height: 76px; }
h1 { margin: 0; max-width: 11em; font-size: 68px; line-height: 1.06; font-weight: 620; letter-spacing: -0.025em; text-wrap: balance; }
.line { height: 10px; width: 160px; border-radius: 5px; background: #5b4ee6; }
</style></head><body>
<div class="board" aria-hidden="true">${board}</div>
<div class="fade"></div>
<div class="words">
<div class="brand">${mark}<span>${escape(brand)}</span></div>
<h1>${escape(tagline)}</h1>
<div class="line"></div>
</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => globalThis.document.fonts.ready);
await page.screenshot({ path: `${root}src/site/assets/og.png`, type: "png" });
await browser.close();
console.log("og-image: src/site/assets/og.png, 1200 x 630");

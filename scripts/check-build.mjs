// The check after building (ARCHITECTUUR 3.33), the last part of npm run check. It reads build/client and
// stops with every problem it finds:
//   every prerendered page has a title, a description, a fixed address on SITE_ORIGIN, og:title and og:image;
//   while the site is closed for search engines every page says noindex, and vercel.json sends the header;
//   once open, no prerendered page says noindex, and robots.txt points to the list of pages;
//   the page for an unknown address always says noindex;
//   the list of pages names exactly the pages that are built, with the day an explanation was checked, and
//   the feed has an item per entry;
//   no script of a prerendered page contains the code that signs in;
//   the letter is Public Sans with its licence, and Instrument Sans is gone;
//   the CSS has no gradient between colours: E stands on flat paper (B.12), only a pattern of dots may stay.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { parse as parseYaml } from "yaml";

const root = process.cwd();
const out = join(root, "build", "client");
const config = readFileSync(join(root, "src", "site", "config.ts"), "utf8");
const origin = /SITE_ORIGIN = "([^"]+)"/.exec(config)?.[1];
const mode = /searchEngines: SearchEngines = "(closed|open)"/.exec(config)?.[1];
const problems = [];
const fail = (message) => problems.push(message);

if (!origin || !mode) {
  console.error("check-build: SITE_ORIGIN of searchEngines niet gevonden in src/site/config.ts");
  process.exit(1);
}

function pagesIn(folder) {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) return name === "assets" ? [] : pagesIn(path);
    return name === "index.html" ? [path] : [];
  });
}

const attr = (html, pattern) => pattern.exec(html)?.[1];
const pages = pagesIn(out);
const builtPaths = new Set();

for (const file of pages) {
  const path = `/${relative(out, file).split(sep).slice(0, -1).join("/")}`.replace(/\/$/, "") || "/";
  builtPaths.add(path);
  const html = readFileSync(file, "utf8");
  const title = attr(html, /<title>([^<]*)<\/title>/);
  const description = attr(html, /<meta name="description" content="([^"]*)"/);
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
  const robots = attr(html, /<meta name="robots" content="([^"]*)"/) ?? "";
  if (!title?.trim()) fail(`${path}: geen titel`);
  if (!description?.trim()) fail(`${path}: geen omschrijving`);
  if (canonical !== `${origin}${path === "/" ? "/" : path}`) fail(`${path}: het vaste adres is ${canonical ?? "er niet"}`);
  if (!/<meta property="og:title"/.test(html)) fail(`${path}: geen og:title`);
  // The image of a shared link (ARCHITECTUUR 3.164): WhatsApp and Telegram show nothing without it.
  const image = new RegExp(`<meta property="og:image" content="${origin}(/assets/og-[^"]+\\.png)"`).exec(html);
  if (!image) fail(`${path}: geen og:image`);
  else if (!existsSync(join(out, image[1]))) fail(`${path}: ${image[1]} is niet gebouwd`);
  if (mode === "closed" && !robots.includes("noindex")) fail(`${path}: geen noindex, terwijl de site dicht is voor zoekmachines`);
  if (mode === "open" && robots.includes("noindex")) fail(`${path}: noindex, terwijl de site open is voor zoekmachines`);
}

const fallback = join(out, "__spa-fallback.html");
if (!existsSync(fallback) || !/<meta name="robots" content="[^"]*noindex/.test(readFileSync(fallback, "utf8")))
  fail("__spa-fallback.html: geen noindex voor een onbekend adres");

for (const name of ["sitemap.xml", "feed.xml", "robots.txt"]) if (!existsSync(join(out, name))) fail(`${name} is niet gebouwd`);

if (existsSync(join(out, "sitemap.xml"))) {
  const listed = [...readFileSync(join(out, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].slice(origin.length) || "/");
  for (const path of listed) if (!builtPaths.has(path)) fail(`sitemap.xml noemt ${path}, maar die pagina is niet gebouwd`);
  for (const path of builtPaths) if (!listed.includes(path)) fail(`sitemap.xml mist ${path}`);
  // An explanation carries the day it was last checked as its date in the list (O.27).
  const sitemap = readFileSync(join(out, "sitemap.xml"), "utf8");
  for (const file of readdirSync(join(root, "content", "uitleg")).filter((name) => name.endsWith(".md"))) {
    const head = /^---\n([\s\S]*?)\n---/.exec(readFileSync(join(root, "content", "uitleg", file), "utf8"))?.[1] ?? "";
    const checked = String(parseYaml(head)?.lastCheckedAt ?? "").slice(0, 10);
    const slug = file.replace(/\.md$/, "");
    const lastmod = new RegExp(`<loc>[^<]*/blog/${slug}</loc>\\s*<lastmod>([^<]+)</lastmod>`).exec(sitemap)?.[1];
    if (lastmod !== checked) fail(`sitemap.xml geeft /blog/${slug} de datum ${lastmod}, het artikel is nagekeken op ${checked}`);
  }
}

if (existsSync(join(out, "feed.xml"))) {
  const feed = readFileSync(join(out, "feed.xml"), "utf8");
  const items = (feed.match(/<item>/g) ?? []).length;
  const entries = [...builtPaths].filter((path) => path.startsWith("/blog/")).length;
  if (items !== entries) fail(`feed.xml heeft ${items} items, er zijn ${entries} artikelen gebouwd`);
}

if (existsSync(join(out, "robots.txt"))) {
  const robots = readFileSync(join(out, "robots.txt"), "utf8");
  if (mode === "open" && !robots.includes(`Sitemap: ${origin}/sitemap.xml`)) fail("robots.txt wijst niet naar de lijst van pagina's");
  if (mode === "closed" && robots.includes("Sitemap:")) fail("robots.txt wijst naar de lijst van pagina's, terwijl de site dicht is");
}

// A concept never reaches the bundle: its title is in no file of build/client (ARCHITECTUUR 3.33).
const assets = join(out, "assets");
const bundle = existsSync(assets)
  ? readdirSync(assets)
      .filter((name) => name.endsWith(".js"))
      .map((name) => readFileSync(join(assets, name), "utf8"))
      .join("\n")
  : "";
for (const folder of ["uitleg", "blog"]) {
  const dir = join(root, "content", folder);
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir).filter((file) => file.endsWith(".md"))) {
    const head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, name), "utf8"))?.[1] ?? "";
    const data = parseYaml(head) ?? {};
    if (data.draft === true && data.title && bundle.includes(JSON.stringify(String(data.title)).slice(1, -1)))
      fail(`content/${folder}/${name} is een concept, maar de tekst staat in de bundel`);
  }
}

// A visitor of the site never loads the client of Supabase or the session (ARCHITECTUUR 3.36): no file a
// prerendered page asks for contains the code that signs in.
const signsIn = /GoTrueClient|supabase\.auth\.token|@supabase\/auth-js/;
const loaded = new Set();
for (const file of pages) {
  const html = readFileSync(file, "utf8");
  for (const [, src] of html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.js)"/g)) loaded.add(src);
  for (const [, src] of html.matchAll(/import\("\/(assets\/[^"]+\.js)"\)/g)) loaded.add(src);
}
for (const src of loaded) {
  const path = join(out, src);
  const code = existsSync(path) ? readFileSync(path, "utf8") : "";
  if (signsIn.test(code)) fail(`${src}: de code van het inloggen zit in een bestand van de site`);
  // The texts of logging in load per part (ARCHITECTUUR 3.38): never in a file of the site.
  if (code.includes("Stuur de link") || code.includes("Bezig met inloggen")) fail(`${src}: de teksten van het inloggen zitten in een bestand van de site`);
  // Nor the texts of the app (ARCHITECTUUR 3.40).
  if (code.includes("Menu inklappen") || code.includes("Wissel naar {name}")) fail(`${src}: de teksten van de app zitten in een bestand van de site`);
  if (code.includes("Maak een account en ga verder") || code.includes("Deze link is geblokkeerd"))
    fail(`${src}: de teksten van de linkpagina's zitten in een bestand van de site`);
  if (code.includes("Uitloggen op alle apparaten")) fail(`${src}: de teksten van Instellingen zitten in een bestand van de site`);
}
if (loaded.size === 0) fail("geen enkel script gevonden in de vooraf gebouwde pagina's");

const vercel = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
const header = (vercel.headers ?? []).some(
  (rule) => rule.source === "/(.*)" && rule.headers.some((h) => h.key === "X-Robots-Tag" && h.value.includes("noindex")),
);
if (mode === "closed" && !header) fail("vercel.json stuurt geen X-Robots-Tag noindex, terwijl de site dicht is");
if (mode === "open" && header) fail("vercel.json stuurt X-Robots-Tag noindex, terwijl de site open is");

// The letter (ARCHITECTUUR 3.146): Public Sans from our own build, with its licence; Instrument Sans is gone.
const assetFiles = existsSync(assets) ? readdirSync(assets) : [];
if (!assetFiles.some((name) => /^public-sans-latin-wght-normal.*\.woff2$/.test(name))) fail("de letter Public Sans ontbreekt in assets");
if (assetFiles.some((name) => /instrument-sans/i.test(name))) fail("Instrument Sans staat nog in assets");
if (!existsSync(join(out, "licenties", "public-sans-OFL.txt"))) fail("de licentie licenties/public-sans-OFL.txt ontbreekt");

// No gradient (B.12, O.14). A radial gradient may only be a pattern of dots: a colour to transparent at 1px.
for (const name of assetFiles.filter((file) => file.endsWith(".css"))) {
  const css = readFileSync(join(assets, name), "utf8");
  for (const match of css.matchAll(/radial-gradient\(([^)]*\)?[^)]*)\)/g)) {
    if (!/transparent 1px\s*$/.test(match[1].trim())) fail(`${name}: een verloop (${match[0].slice(0, 60)})`);
  }
}

if (problems.length) {
  console.error(`check-build: ${problems.length} probleem/problemen in build/client\n${problems.map((p) => `  ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(`check-build: ${pages.length} pagina's, de lijst, de feed en robots kloppen. Zoekmachines: ${mode === "closed" ? "dicht" : "open"}.`);

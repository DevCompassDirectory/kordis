// Serves the built site the way Vercel does (ARCHITECTUUR 3.14): a file or a prerendered page
// if it exists, otherwise the fallback that loads the app, with the redirects and headers from vercel.json.
// Only for looking at a build locally.
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";

const root = join(process.cwd(), "build", "client");
const port = Number(process.env.PORT ?? 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

// The headers from vercel.json. A source is "/(.*)" or "/folder/(.*)", or an exact path.
const config = JSON.parse(readFileSync(join(process.cwd(), "vercel.json"), "utf8"));

function headersFor(urlPath) {
  const headers = {};
  for (const rule of config.headers ?? []) {
    const prefix = rule.source.endsWith("(.*)") ? rule.source.slice(0, -4) : null;
    const matches = prefix === null ? urlPath === rule.source : urlPath.startsWith(prefix);
    if (matches) for (const { key, value } of rule.headers) headers[key] = value;
  }
  return headers;
}

// The redirects from vercel.json. A source is an exact path, or ends in /:slug for one more part.
function redirectFor(urlPath) {
  for (const rule of config.redirects ?? []) {
    if (rule.source.endsWith("/:slug")) {
      const prefix = rule.source.slice(0, -":slug".length);
      const rest = urlPath.startsWith(prefix) ? urlPath.slice(prefix.length).replace(/\/$/, "") : "";
      if (rest && !rest.includes("/")) return rule.destination.replace(":slug", rest);
    } else if (urlPath.replace(/\/$/, "") === rule.source) return rule.destination;
  }
  return null;
}

function resolve(urlPath) {
  const path = normalize(join(root, decodeURIComponent(urlPath)));
  if (path !== root && !path.startsWith(root + sep)) return null;
  if (existsSync(path) && statSync(path).isFile()) return path;
  const page = join(path, "index.html");
  if (existsSync(page)) return page;
  const fallback = join(root, "__spa-fallback.html");
  return existsSync(fallback) ? fallback : null;
}

createServer((req, res) => {
  const urlPath = new URL(req.url ?? "/", "http://localhost").pathname;
  const target = redirectFor(urlPath);
  if (target) {
    res.writeHead(308, { location: target }).end();
    return;
  }
  const file = resolve(urlPath);
  if (!file || !existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { ...headersFor(urlPath), "content-type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`build/client on http://localhost:${port}`));

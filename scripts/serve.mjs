// Serves the built site the way the host will (BOUWPLAN 2, keuze 2): a prerendered page if it
// exists, otherwise the fallback that loads the app. Only for looking at a build locally.
import { createReadStream, existsSync, statSync } from "node:fs";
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
};

function resolve(urlPath) {
  const path = normalize(join(root, decodeURIComponent(urlPath)));
  if (path !== root && !path.startsWith(root + sep)) return null;
  if (existsSync(path) && statSync(path).isFile()) return path;
  const page = join(path, "index.html");
  if (existsSync(page)) return page;
  const fallback = join(root, "__spa-fallback.html");
  return existsSync(fallback) ? fallback : join(root, "index.html");
}

createServer((req, res) => {
  const file = resolve(new URL(req.url ?? "/", "http://localhost").pathname);
  if (!file || !existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`build/client on http://localhost:${port}`));

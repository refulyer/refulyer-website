const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "_site");
const PORT = Number(process.env.PORT) || 6223;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
};

function resolve(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const candidate = path.normalize(path.join(ROOT, decoded));
  if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)) return null;
  return candidate;
}

function pick(target) {
  for (const candidate of [target, path.join(target, "index.html"), `${target}.html`]) {
    try {
      const stats = fs.statSync(candidate);
      if (stats.isFile()) return candidate;
    } catch {}
  }
  return null;
}

function send(response, status, file) {
  const headers = { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" };
  response.writeHead(status, headers);
  fs.createReadStream(file).pipe(response);
}

http
  .createServer((request, response) => {
    const target = resolve(request.url || "/");
    const file = target && pick(target);

    if (file) return send(response, 200, file);

    const notFound = path.join(ROOT, "404.html");
    if (fs.existsSync(notFound)) return send(response, 404, notFound);

    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("404");
  })
  .listen(PORT, "0.0.0.0", () => {
    console.log(`refulyer.com.br serving ${ROOT} on :${PORT}`);
  });

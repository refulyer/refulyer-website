// Servidor simples, para ver o site já gerado na pasta _site/.
// Antes, rode: bundle exec jekyll build
// Depois: node serve.js, e abra http://localhost:6223
// No dia a dia, prefira "jekyll serve", que gera o site de novo a cada mudança.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "_site");
const PORT = Number(process.env.PORT) || 6223;
// 127.0.0.1 só aceita este computador. Para testar no celular, na mesma rede:
// HOST=0.0.0.0 node serve.js
const HOST = process.env.HOST || "127.0.0.1";

// O navegador usa o Content-Type, e não a extensão, para saber o que recebeu.
const CONTENT_TYPES = {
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

function toSafePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const candidate = path.normalize(path.join(ROOT, decoded));
  // Segurança: um endereço com "../" poderia sair de _site/ e ler outros
  // arquivos do computador. Aqui isso é barrado.
  if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)) return null;
  return candidate;
}

// /sobre/ não é um arquivo: tentamos o caminho, a pasta com index.html e .html.
function findFile(target) {
  for (const candidate of [target, path.join(target, "index.html"), `${target}.html`]) {
    try {
      const stats = fs.statSync(candidate);
      if (stats.isFile()) return candidate;
    } catch {}
  }
  return null;
}

function sendFile(response, status, file) {
  const headers = { "Content-Type": CONTENT_TYPES[path.extname(file)] || "application/octet-stream" };
  response.writeHead(status, headers);
  fs.createReadStream(file).pipe(response);
}

http
  .createServer((request, response) => {
    // Um endereço malformado (como "/%") gera erro. Sem o try, um único pedido
    // assim derrubaria o servidor.
    let target = null;
    try {
      target = toSafePath(request.url);
    } catch {}
    const file = target && findFile(target);

    if (file) return sendFile(response, 200, file);

    const notFound = path.join(ROOT, "404.html");
    if (fs.existsSync(notFound)) return sendFile(response, 404, notFound);

    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("404");
  })
  .listen(PORT, HOST, () => {
    console.log(`refulyer.com.br serving ${ROOT} on http://${HOST}:${PORT}`);
  });

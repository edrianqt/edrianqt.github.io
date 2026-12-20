// Static preview that mirrors Cloudflare Pages closely enough for tests:
// directories resolve to index.html, /path redirects to /path/ when that directory exists,
// /v4/* redirects to /* (see public-v6/_redirects), and unknown paths get 404.html with status 404.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.json': 'application/json',
};
const port = Number(process.env.PORT || 4173);

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/v4' || url.pathname.startsWith('/v4/')) {
    res.writeHead(301, { Location: url.pathname.replace(/^\/v4/, '') || '/' }).end();
    return;
  }
  const file = normalize(join(dist, decodeURIComponent(url.pathname.slice(1))));
  if (!file.startsWith(dist)) return res.writeHead(403).end();
  try {
    let target = file;
    if ((await stat(file)).isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        res.writeHead(308, { Location: url.pathname + '/' + url.search }).end();
        return;
      }
      target = join(file, 'index.html');
    }
    const body = await readFile(target);
    res.writeHead(200, { 'Content-Type': types[extname(target)] || 'application/octet-stream' }).end(body);
  } catch {
    const body = await readFile(join(dist, '404.html')).catch(() => 'Not found');
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }).end(body);
  }
}).listen(port, () => console.log(`serving dist at http://localhost:${port}/`));

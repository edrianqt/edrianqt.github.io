// Renders every route to static HTML so deep links, refreshes and crawlers get real content on GitHub Pages.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
import { readdirSync } from 'node:fs';
const fonts = readdirSync(join(dist, 'assets')).filter((f) =>
  /^(big-shoulders|space-grotesk|inter|jetbrains-mono)-latin-wght-normal-.*\.woff2$/.test(f),
);
const preload = fonts
  .map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin>`)
  .join('\n    ');
const template = readFileSync(join(dist, 'index.html'), 'utf8').replace(
  '<!--app-head-->',
  preload + '\n    <!--app-head-->',
);
const { render, routes } = await import(pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href);

for (const url of routes) {
  const { html, head } = render(url);
  const page = template.replace('<!--app-head-->', head).replace('<!--app-html-->', html);
  const rel = url.replace(/^\//, '');
  const out = join(dist, rel, 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, page);
  console.log('prerendered', url);
}

// Real 404 page: Cloudflare Pages serves 404.html (with status 404) for unknown paths.
{
  const { html, head } = render('/404/');
  writeFileSync(join(dist, '404.html'), template.replace('<!--app-head-->', head.replace(/<link rel="canonical"[^>]*>/, '') + '\n    <meta name="robots" content="noindex">').replace('<!--app-html-->', html));
  console.log('prerendered 404.html');
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>https://edrian.dev${r}</loc></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://edrian.dev/sitemap.xml\n');
rmSync(join(root, 'dist-ssr'), { recursive: true, force: true });
